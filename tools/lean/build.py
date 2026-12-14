"""Builds assets/wiki-studio/us-lean-data.js: the data-driven parts of the ideological lean.
Sources: Voteview HSall_members.csv (Lewis et al.), MIT Election Data + Science Lab Senate 1976–2024 and House 1976–2024."""
import pandas as pd, numpy as np, json, re, math, sys
sys.path.insert(0, '/home/claude/scripts/lean')
import vv
E = vv.E; LABELS = vv.LABELS; yr = vv.yr
STATES = json.load(open('/tmp/D.json'))['states']
num = lambda v: float(re.sub(r'[^0-9.]', '', str(v))) if re.sub(r'[^0-9.]', '', str(v or '')) else 0.0
C = {l: vv.comps(l) for l in LABELS}
C = {l: c for l, c in C.items() if c}
# ---- carry the social (race) dimension back into the Jim Crow era, when it rarely came to a roll-call vote ----
ref = [l for l in C if 1938 <= yr(l) <= 1956]
refS = {}; refO = {}
for l in ref:
    for s, v in C[l]['c'].items(): refS.setdefault(s, []).append(v[1])
    for s, o in C[l]['off'].items():
        for p, v in o.items(): refO.setdefault((s, p), []).append(v[1])
refS = {s: float(np.mean(v)) for s, v in refS.items()}; refO = {k: float(np.mean(v)) for k, v in refO.items()}
def carry(Y): return .85 if 1877 <= Y <= 1937 else .5 if 1868 <= Y < 1877 else 0
# parties' national social position in the reference years (the 1940s–50s Democrats were split North/South on race)
refP = {}
for l in ref:
    for p, v in C[l]['party'].items(): refP.setdefault(p, []).append(v[1])
refP = {p: float(np.mean(v)) for p, v in refP.items()}
for l, c in C.items():
    k = carry(yr(l))
    if not k: continue
    for s, v in c['c'].items():
        if s in refS: v[1] = (1 - k) * v[1] + k * refS[s]
    for s, o in c['off'].items():
        for p, v in o.items():
            pp = 100 if p == 555 else p
            if (s, pp) in refO: v[1] = (1 - k) * v[1] + k * refO[(s, pp)]
    for p, v in c['party'].items():
        pp = 100 if p == 555 else p
        if pp in refP: v[1] = (1 - k) * v[1] + k * refP[pp]
    # race was the defining divide of Jim Crow-era politics even when Congress rarely voted on it
    c['w'] = [.5, .5] if k >= .85 else [min(c['w'][0], .6), max(c['w'][1], .4)]
# ---- down-ballot: Senate (3 cycles around the election) and House (that election), two-party, 1976+ ----
sen = pd.read_csv('/home/claude/data/dv1/1976-2024-senate-state.csv'); sen = sen[sen.stage.str.lower() == 'gen']
hou = pd.read_csv('/home/claude/data/dv2/1976-2024-house.tab', low_memory=False); hou = hou[(hou.stage == 'GEN') & (~hou.special)]
def two(df, key):
    g = df[df[key].isin(['DEMOCRAT', 'REPUBLICAN'])].groupby(['state_po', 'district' if 'district' in df else 'state_po', key] if False else None)
def downballot(Y):
    out = {}
    s = sen[sen.year.isin([Y - 2, Y, Y + 2])]
    sd = {}
    for (st, y, sp), g in s.groupby(['state_po', 'year', 'special']):
        d = g[g.party_simplified == 'DEMOCRAT'].candidatevotes.sum(); r = g[g.party_simplified == 'REPUBLICAN'].candidatevotes.sum()
        if d > 0 and r > 0: sd.setdefault(st, []).append((d / (d + r), d + r))
    h = hou[hou.year == Y]; hd = {}; dist = {}
    for (st, ds), g in h.groupby(['state_po', 'district']):
        d = g[g.party == 'DEMOCRAT'].candidatevotes.sum(); r = g[g.party == 'REPUBLICAN'].candidatevotes.sum()
        if d > 0 and r > 0:
            hd.setdefault(st, [0, 0]); hd[st][0] += d; hd[st][1] += d + r
            if st in ('ME', 'NE'): dist[f'{st}-{int(ds):02d}'] = d / (d + r)
    for st in set(sd) | set(hd):
        parts = []
        if st in sd: parts.append(np.average([x[0] for x in sd[st]], weights=[x[1] for x in sd[st]]))
        if st in hd: parts.append(hd[st][0] / hd[st][1])
        out[st] = float(np.mean(parts))
    out.update(dist); return out
DB = {l: downballot(yr(l)) for l in LABELS if yr(l) >= 1976}
def party_ideo(l, code):
    P = C[l]['party']; return P.get(code) or [(-.5 if code in (100, 555, 13) else .5), 0]
def score_db(l, k, dsh):
    st = k[:2]; o = C[l]['off'].get(st, {})
    D = np.add(party_ideo(l, 100), o.get(100, [0, 0])); R = np.add(party_ideo(l, 200), o.get(200, [0, 0]))
    return dsh * D + (1 - dsh) * R
for l, db in DB.items():
    tot = {k: num(E[l]['states'].get(k[:2], {}).get('total')) or 1 for k in db}
    sc = {k: score_db(l, k, v) for k, v in db.items()}
    sk = [k for k in sc if len(k) == 2]; w = np.array([tot[k] for k in sk])
    nat = np.average(np.array([sc[k] for k in sk]), axis=0, weights=w)
    C[l]['d'] = {k: [-(v[0] - nat[0]) * 100, -(v[1] - nat[1]) * 100] for k, v in sc.items()}
# ---- put the congressional measure on the same scale as the vote-based measures (1976–2024) ----
rat = []
for l in DB:
    ks = [k for k in C[l]['d'] if k in C[l]['c'] and len(k) == 2]
    a = np.std([C[l]['c'][k][0] for k in ks]); b = np.std([C[l]['d'][k][0] for k in ks])
    if a: rat.append(b / a)
SCALE = float(np.median(rat)); print('congress scale', round(SCALE, 3), file=sys.stderr)
for l, c in C.items():
    for k, v in c['c'].items(): c['c'][k] = [v[0] * SCALE, v[1] * SCALE]
# ---- fit third parties' and minor candidates' ideology from where they did well (against the congressional measure) ----
PRIOR = {'liberty': (-.2, -1), 'fs': (-.3, -.9), 'kn': (.2, .7), 'sd': (.3, 1), 'cu': (.3, .4), 'sod': (.5, .5), 'gb': (-.6, 0), 'proh': (0, .5),
 'ul': (-.6, -.1), 'sl': (-1, -.4), 'nd': (.6, .2), 'soc': (-.9, -.5), 'pop': (-.6, .1), 'indl': (-.2, 0), 'prog': (-.4, -.1), 'fl': (-.7, -.1),
 'amer': (.3, .6), 'comm': (-1, -.6), 'union': (-.4, .5), 'sr': (.4, 1), 'unp': (.4, .95), 'wprog': (-.8, -.7), 'aip': (.2, .95), 'lib': (.6, -.5),
 'cit': (-.7, -.6), 'nap': (-.7, -.6), 'grn': (-.8, -.8), 'cons': (.8, .9), 'nl': (0, 0), 'ref': (.1, .2), 'ind': (0, 0), 'fed': (.5, .2), 'am': (.2, -.2),
 'null': (.5, .9), 'dix': (.4, 1), 'whig': (.5, -.2)}
SPEC = {('2000', 'buchanan'): (.3, .9), ('2004', 'nader'): (-.7, -.6), ('2008', 'nader'): (-.7, -.6), ('1976', 'mccarthy'): (-.4, -.4), ('2016', 'mcmullin'): (.4, .3),
 ('2024', 'kennedy'): (.1, .2), ('1912', 'debs'): (-.9, -.4), ('1912', 'roosevelt'): (-.4, -.1), ('1924', 'follette'): (-.7, -.2), ('1980', 'anderson'): (.1, -.4),
 ('1992', 'perot'): (.1, .1), ('1996', 'perot'): (.1, .2), ('1968', 'wallace'): (.2, .95), ('1948', 'thurmond'): (.4, 1), ('1948', 'wallace'): (-.8, -.7),
 ('1960', 'byrd'): (.4, .95), ('1856', 'fillmore'): (.2, .7), ('1860', 'breckinridge'): (.3, 1), ('1860', 'bell'): (.3, .4), ('1848', 'buren'): (-.3, -.9),
 ('1892', 'weaver'): (-.6, .1), ('1832', 'wirt'): (.2, -.2), ('1832', 'floyd'): (.5, .9), ('1824', 'crawford'): (.4, .6), ('1824', 'clay'): (.4, -.2), ('1912', 'taft'): None}
thirds_js = open('/home/claude/repo/assets/wiki-studio/us-thirds.js').read()
i0 = thirds_js.index('const T = US.thirds = ') + len('const T = US.thirds = ')
T, end = json.JSONDecoder().raw_decode(thirds_js[i0:])
def sname(n): n = re.sub(r'\b(Jr|Sr|II|III)\b\.?', '', str(n or '')); t = n.split(); return t[-1].lower() if t else ''
def fit(l, votes, prior):
    """Shift a party along the combined left-right axis by how its state-by-state vote follows the congressional lean.
    Only the combined position is fitted (the data cannot separate the two axes reliably before 1960); the shift is shrunk
    towards the starting value and capped at 0.3, so the data refine the placement rather than overturn it."""
    c = C.get(l)
    if not c or yr(l) < 1936: return prior, None   # before the New Deal the congressional measure mostly tracks party, not voters
    st = E[l]['states']; wE, wS = c['w']; xs = []
    for k, v in votes.items():
        if k in c['c'] and num(st.get(k, {}).get('total')) and v > 0: xs.append((math.log(v / num(st[k]['total'])), wE * c['c'][k][0] + wS * c['c'][k][1]))
    if len(xs) < 8: return prior, None
    y = np.array([x[0] for x in xs]); X = np.column_stack([np.ones(len(xs)), [x[1] for x in xs]])
    b, *_ = np.linalg.lstsq(X, y, rcond=None)
    c0 = wE * prior[0] + wS * prior[1]; cf = max(-1, min(1, -b[1] / .04))
    k = len(xs) / (len(xs) + 20) * .7; delta = max(-.3, min(.3, k * (cf - c0)))
    n = wE * wE + wS * wS; e = max(-1, min(1, prior[0] + delta * wE / n * (wE))); s_ = max(-1, min(1, prior[1] + delta * wS / n * (wS)))
    # keep the combined shift equal to delta: move each axis in proportion to its weight
    e = max(-1, min(1, prior[0] + delta * wE / n)); s_ = max(-1, min(1, prior[1] + delta * wS / n))
    return (round(float(e), 2), round(float(s_), 2)), (round(float(cf), 2), round(float(c0), 2), len(xs))
report = []
for l, L in T.items():
    for t in L:
        pr = SPEC.get((l, sname(t['n']))) or PRIOR.get(t['k'], (t.get('e', t.get('i', 0)), t.get('s', t.get('i', 0))))
        (t['e'], t['s']), raw = fit(l, t['v'], pr); t.pop('i', None)
        report.append((l, t['n'] or t['p'], pr, (t['e'], t['s']), raw))
CF = {}
for l, e in E.items():
    for ci, c in enumerate(e['cands']):
        key = c[1]; sn = sname(c[0])
        if key in ('dem', 'rep', 'dr', 'fed', 'whig', 'nr', 'nu', 'lr') and (l, sn) not in SPEC: continue
        pr = SPEC.get((l, sn)) or PRIOR.get(key, (0, 0))
        if pr is None: continue
        votes = {k: num((v.get('votes') or {}).get('c%d' % (ci + 1))) for k, v in e['states'].items()}
        (fe, fs), raw = fit(l, {k: v for k, v in votes.items() if v}, pr)
        CF.setdefault(l, {})[sn] = [fe, fs]; report.append((l, c[0], pr, (fe, fs), raw))
for r in report:
    if r[4]: print(*r, file=sys.stderr)
thirds_js = thirds_js[:i0] + json.dumps(T, ensure_ascii=False, separators=(',', ':')) + thirds_js[i0 + end:]
open('/home/claude/repo/assets/wiki-studio/us-thirds.js', 'w').write(thirds_js)
# ---- write the data file ----
R = lambda v, n=1: round(float(v), n)
out = {}
for l, c in C.items():
    o = {'w': [R(c['w'][0], 2), R(c['w'][1], 2)], 'p': {str(k): [R(v[0], 2), R(v[1], 2)] for k, v in c['party'].items() if k in (100, 200, 555, 1275, 22, 29, 1, 13, 5000, 4000, 26)},
         'c': {k: [R(v[0]), R(v[1])] for k, v in c['c'].items() if k in STATES or re.match(r'(ME|NE)-\d\d$', k)},
         'o': {s: {str(p): [R(v[0], 2), R(v[1], 2)] for p, v in ps.items() if p in (100, 200, 555, 1275, 22, 29, 1, 13)} for s, ps in c['off'].items() if s in STATES}}
    if 'd' in c: o['d'] = {k: [R(v[0]), R(v[1])] for k, v in c['d'].items()}
    out[l] = o
js = '''/* Hidden Wikipedia Studio — data behind the ideological lean (generated by scripts/lean/build.py; do not edit by hand).
   w: weight of the economic and social axes for that election · p: ideology of the parties in Congress (Voteview party code → [economic, social],
   −1 left … +1 right; the two biggest parties sit at ±0.5 on the economic axis) · c: each state's congressional delegation (and Maine/Nebraska
   districts' House members), points left (+) or right (−) of the nation · o: how far each state's members of a party sit from that party nationally ·
   d: Senate and House two-party vote, 1976 onwards, in the same points.
   Sources: Lewis, Poole, Rosenthal, Boche, Rudkin & Sonnet, Voteview: Congressional Roll-Call Votes Database (voteview.com);
   MIT Election Data and Science Lab, U.S. Senate statewide 1976–2024 and U.S. House 1976–2024 (Harvard Dataverse). */
window.WS_US = window.WS_US || {};
window.WS_US.leanData = %s;
window.WS_US.candFit = %s;
''' % (json.dumps(out, separators=(',', ':')), json.dumps(CF, separators=(',', ':')))
open('/home/claude/repo/assets/wiki-studio/us-lean-data.js', 'w').write(js)
print('wrote', len(js) // 1024, 'KB', file=sys.stderr)
