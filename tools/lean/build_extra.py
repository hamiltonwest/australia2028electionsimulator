"""Adds survey, legislature and population data to assets/wiki-studio/us-lean-data.js (run after build.py).
m: Caughey & Warshaw mass economic and social liberalism (1936–2014; carried back with less weight to 1900), per state,
   standardised each year (vote-weighted mean 0, sd 1; + = liberal) — scaled to points in the browser.
a: Tausanovitch & Warshaw American Ideology Project state ideology (2008–2020; one axis), standardised, + = liberal.
g: Shor & McCarty state legislature ideology (1993–2018; median of the two chambers), standardised, + = liberal.
x: estimated share of each state's adult population shut out of voting because of race (slavery, Jim Crow), 0–1.
"""
import json, re, math, pandas as pd, numpy as np, openpyxl
P = '/home/claude/repo/assets/wiki-studio/us-lean-data.js'
js = open(P).read()
i0 = js.index('window.WS_US.leanData = ') + len('window.WS_US.leanData = '); LD, e0 = json.JSONDecoder().raw_decode(js[i0:])
E = json.load(open('/tmp/E.json')); STATES = json.load(open('/tmp/D.json'))['states']
NAME2 = {v['name']: k for k, v in STATES.items()}
yr = lambda l: int(re.match(r'\d{4}', l).group())
num = lambda v: float(re.sub(r'[^0-9.]', '', str(v))) if re.sub(r'[^0-9.]', '', str(v or '')) else 0.0
def wstd(vals, label):
    st = E[label]['states']; ks = [k for k in vals if num(st.get(k, {}).get('total'))] or list(vals)
    w = np.array([num(st.get(k, {}).get('total')) or 1 for k in ks]); x = np.array([vals[k] for k in ks])
    m = np.average(x, weights=w); sd = math.sqrt(np.average((x - m) ** 2, weights=w)) or 1
    return {k: round(float((v - m) / sd), 3) for k, v in vals.items()}
# Caughey & Warshaw
cw = pd.read_stata('/home/claude/data/cw/f3149760'); cw['year'] = cw.year.astype(int); cw['stpo'] = cw.stpo.astype(str)
def cwyear(y):
    t = cw[cw.year == y].dropna(subset=['masseconlib_est', 'masssociallib_est']); return {r.stpo: (r.masseconlib_est, r.masssociallib_est) for r in t.itertuples()}
early = {}
for y in range(1936, 1949):
    for k, v in cwyear(y).items(): early.setdefault(k, []).append(v)
early = {k: (np.mean([a for a, b in v]), np.mean([b for a, b in v])) for k, v in early.items()}
for l in LD:
    Y = yr(l); d = None; wt = 1
    if 1936 <= Y <= 2014: d = cwyear(Y)
    elif 1900 <= Y < 1936: d = early; wt = .8 if Y >= 1932 else .6 if Y >= 1928 else .4   # opinion before polling: carried back, trusted less
    if d:
        ze = wstd({k: v[0] for k, v in d.items()}, l); zs = wstd({k: v[1] for k, v in d.items()}, l)
        LD[l]['m'] = {k: [ze[k], zs[k]] for k in d}; LD[l]['mw'] = wt
        if Y < 1928: LD[l]['m'] = {k: [0, v[1]] for k, v in LD[l]['m'].items()}   # before 1928 only the (stable) social pattern is carried back
# American Ideology Project
aip = pd.read_csv('/home/claude/data/extra/aip_states.tab', sep='\t')
def aipyear(y):
    t = aip[aip.presidential_year == y]; return {r.abb: -r.mrp_ideology for r in t.itertuples()} if len(t) else None
for l in LD:
    Y = yr(l)
    if Y < 2008: continue
    d = aipyear(Y) or (aipyear(2020) if Y > 2020 else None)
    if Y == 2012: a, b = aipyear(2008), aipyear(2016); d = {k: (a[k] + b[k]) / 2 for k in a if k in b}
    if d: LD[l]['a'] = wstd(d, l)
# Shor & McCarty
sm = pd.read_csv('/home/claude/data/extra/shormccarty.tab', sep='\t')
for l in LD:
    Y = yr(l)
    if Y < 1996: continue
    yy = min(Y, int(sm.year.max())); t = sm[sm.year.between(yy - 1, yy)]
    d = {}
    for st, g in t.groupby('st'):
        v = pd.concat([g.hou_chamber, g.sen_chamber]).dropna()
        if len(v): d[st] = -float(v.mean())
    if d: LD[l]['g'] = wstd(d, l)
# census: Black share of the population by state and census year
wb = openpyxl.load_workbook('/home/claude/data/extra/census.xlsx', read_only=True); BS = {}
for name in wb.sheetnames:
    k = NAME2.get(name) or ('DC' if 'District' in name else None)
    if not k: continue
    for r in wb[name].iter_rows(values_only=True):
        if not r or not isinstance(r[0], str): continue
        m = re.match(r'\s*(1[789]\d0|19\d0)\b', r[0])
        if not m or r[0].strip().startswith('.'): continue
        y = int(m.group(1)); tot, blk = r[1], r[3]
        if isinstance(tot, (int, float)) and isinstance(blk, (int, float)) and tot and y not in BS.get(k, {}): BS.setdefault(k, {})[y] = blk / tot
def bshare(k, Y):
    s = BS.get(k);
    if not s: return 0
    ys = sorted(s); Y = max(ys[0], min(ys[-1], Y)); lo = max(y for y in ys if y <= Y); hi = min(y for y in ys if y >= Y)
    return s[lo] if lo == hi else s[lo] + (s[hi] - s[lo]) * (Y - lo) / (hi - lo)
SOUTH = {'AL', 'AR', 'FL', 'GA', 'LA', 'MS', 'NC', 'SC', 'TN', 'TX', 'VA'}; BORDER = {'KY', 'MO', 'MD', 'WV', 'OK', 'DE', 'DC'}
SLAVE = SOUTH | {'KY', 'MO', 'MD', 'DE'}
def shut(k, Y):
    """share of Black adults who could not vote (slavery; then Jim Crow disenfranchisement, which the 1944 white-primary ruling
    began and the 1965 Voting Rights Act largely ended); estimates from the history of Black registration in the South"""
    if Y < 1866: return 1.0 if k in SLAVE else .8          # most free Black men could not vote either before the Civil War
    if k in SOUTH:
        pts = [(1866, 1), (1868, .15), (1876, .3), (1890, .6), (1904, .95), (1940, .95), (1948, .85), (1956, .75), (1964, .6), (1968, .3), (1972, .15), (1976, 0)]
    elif k in BORDER: pts = [(1866, .6), (1870, .1), (1900, .1), (1960, .05), (1968, 0)]
    else: pts = [(1866, .3), (1870, 0)]
    for (a, x), (b, y) in zip(pts, pts[1:]):
        if a <= Y <= b: return x + (y - x) * (Y - a) / (b - a)
    return pts[-1][1] if Y > pts[-1][0] else pts[0][1]
for l in LD:
    Y = yr(l); x = {k: round(bshare(k, Y) * shut(k, Y), 3) for k in STATES}
    x = {k: v for k, v in x.items() if v > .003}
    if x: LD[l]['x'] = x
out = js[:i0] + json.dumps(LD, separators=(',', ':')) + js[i0 + e0:]
out = out.replace("d: Senate and House two-party vote, 1976 onwards, in the same points.", """d: Senate and House two-party vote, 1976 onwards, in the same points ·
   m: Caughey & Warshaw mass [economic, social] liberalism, standardised (mw: how much it is trusted that year) · a: American Ideology Project state
   ideology, standardised · g: Shor & McCarty state legislature ideology, standardised (all + = liberal) · x: estimated share of each state's
   population shut out of voting because of race (Census race counts × history of disenfranchisement).""")
out = out.replace("   MIT Election Data and Science Lab, U.S. Senate statewide 1976–2024 and U.S. House 1976–2024 (Harvard Dataverse). */", """   MIT Election Data and Science Lab, U.S. Senate statewide 1976–2024 and U.S. House 1976–2024 (Harvard Dataverse);
   Caughey & Warshaw (2018) replication data, doi:10.7910/DVN/K3QWZW; Tausanovitch & Warshaw, Subnational ideology (v2022), doi:10.7910/DVN/BQKU4M;
   Shor & McCarty, Aggregate state legislator ideology (July 2020), doi:10.7910/DVN/AP54NE; Gibson & Jung, US Census Bureau Working Paper 56. */""")
open(P, 'w').write(out)
print('m', sum('m' in v for v in LD.values()), 'a', sum('a' in v for v in LD.values()), 'g', sum('g' in v for v in LD.values()), 'x', sum('x' in v for v in LD.values()), 'KB', len(out) // 1024)
print('MS x', {l: LD[l].get('x', {}).get('MS') for l in ['1860', '1900', '1948', '1964', '1972']}, 'BS MS', {y: round(v, 2) for y, v in BS['MS'].items() if y % 40 == 0})

# ---- House vote before 1976 (Tamas, 1840–1974): two-party vote in contested districts, scored like the 1976+ data ----
js = open(P).read(); i0 = js.index('window.WS_US.leanData = ') + len('window.WS_US.leanData = '); LD, e0 = json.JSONDecoder().raw_decode(js[i0:])
h = pd.read_csv('/home/claude/data/dv4/US House Election Results 1840-1974.txt', sep='\t', dtype=str)
h['vote'] = pd.to_numeric(h.vote.str.replace(',', ''), errors='coerce').fillna(0); h['year'] = h.year.astype(int)
h['k'] = h.state.map(lambda n: NAME2.get(str(n).strip()))
def side(row, opp):
    ps = [str(row[c]).strip() for c in ('party', 'party2', 'party3', 'party4') if isinstance(row[c], str)]
    if 'Democrat' in ps: return 'D'
    if opp in ps: return 'R'
    return None
for l in LD:
    Y = yr(l)
    if Y < 1840 or Y > 1974 or 'd' in LD[l]: continue
    opp = 'Whig' if Y < 1856 else 'Republican'; oc = '29' if Y < 1856 else '200'
    t = h[(h.year == Y) & h.k.notna()].copy()
    if t.empty: continue
    t['s'] = t.apply(lambda r: side(r, opp), axis=1)
    acc = {}
    for (k, dist), g in t.groupby(['k', 'district']):
        dv = g[g.s == 'D'].vote.sum(); rv = g[g.s == 'R'].vote.sum()
        if dv > 0 and rv > 0: a = acc.setdefault(k, [0, 0]); a[0] += dv; a[1] += dv + rv   # contested districts only
    if len(acc) < 10: continue
    p = LD[l]['p']; D0 = p.get('100') or [-.5, 0]; R0 = p.get(oc) or [.5, 0]; o = LD[l].get('o', {})
    sc = {}
    for k, (dv, tv) in acc.items():
        sh = dv / tv; oD = o.get(k, {}).get('100', [0, 0]); oR = o.get(k, {}).get(oc, [0, 0])
        sc[k] = np.array([sh * (D0[0] + oD[0]) + (1 - sh) * (R0[0] + oR[0]), sh * (D0[1] + oD[1]) + (1 - sh) * (R0[1] + oR[1])])
    w = np.array([acc[k][1] for k in sc]); nat = np.average(np.array(list(sc.values())), axis=0, weights=w)
    LD[l]['d'] = {k: [round(float(-(v[0] - nat[0]) * 100), 1), round(float(-(v[1] - nat[1]) * 100), 1)] for k, v in sc.items()}
open(P, 'w').write(js[:i0] + json.dumps(LD, separators=(',', ':')) + js[i0 + e0:].replace("d: Senate and House two-party vote, 1976 onwards, in the same points", "d: Senate and House two-party vote (House only before 1976: Tamas, 1840–1974), contested races, in the same points"))
print('house pre-1976 added for', sum(1 for l in LD if 'd' in LD[l] and yr(l) < 1976), 'elections')

# ---- county-level placement of the Libertarian and Green parties, 2000–2024 (MIT Election Lab county returns) ----
# Within each state, does the party do better in more Democratic or more Republican counties? That slope, converted to the
# engine's scale, shifts the party's combined position (capped at 0.3, like the state-level fit).
cp = pd.read_csv('/home/claude/data/dv5/countypres_2000-2024.csv', low_memory=False)
cp = cp.groupby(['year', 'state_po', 'county_fips', 'party'], as_index=False).candidatevotes.sum()
TP = '/home/claude/repo/assets/wiki-studio/us-thirds.js'; tj = open(TP).read()
j0 = tj.index('const T = US.thirds = ') + len('const T = US.thirds = '); T, je = json.JSONDecoder().raw_decode(tj[j0:])
js = open(P).read(); i0 = js.index('window.WS_US.leanData = ') + len('window.WS_US.leanData = '); LD, e0 = json.JSONDecoder().raw_decode(js[i0:])
rep = []
for l, L in T.items():
    Y = yr(l)
    if Y < 2000: continue
    for t in L:
        party = {'lib': 'LIBERTARIAN', 'grn': 'GREEN'}.get(t['k'])
        if not party: continue
        c = cp[cp.year == Y]; wide = c.pivot_table(index=['state_po', 'county_fips'], columns='party', values='candidatevotes', aggfunc='sum').fillna(0)
        if party not in wide: continue
        tot = wide.sum(axis=1); wide = wide[(wide[party] > 0) & (tot > 0) & (wide.get('DEMOCRAT', 0) + wide.get('REPUBLICAN', 0) > 0)]
        if len(wide) < 200: continue
        dsh = wide['DEMOCRAT'] / (wide['DEMOCRAT'] + wide['REPUBLICAN']); ls = np.log(wide[party] / tot[wide.index])
        st = wide.index.get_level_values(0)
        x = (dsh - dsh.groupby(st).transform('mean')) * 100; yv = ls - ls.groupby(st).transform('mean')   # within-state
        b = float(np.polyfit(x, yv, 1)[0]); cf = max(-1, min(1, -b / .04))
        w = LD.get(l, {}).get('w', [.85, .15]); c0 = w[0] * t['e'] + w[1] * t['s']; delta = max(-.3, min(.3, .8 * (cf - c0))); n = w[0] ** 2 + w[1] ** 2
        e1, s1 = max(-1, min(1, t['e'] + delta * w[0] / n)), max(-1, min(1, t['s'] + delta * w[1] / n))
        rep.append((l, t['n'], (t['e'], t['s']), round(cf, 2), (round(e1, 2), round(s1, 2)), len(wide))); t['e'], t['s'] = round(e1, 2), round(s1, 2)
open(TP, 'w').write(tj[:j0] + json.dumps(T, ensure_ascii=False, separators=(',', ':')) + tj[j0 + je:])
for r in rep: print('county fit', *r)

# ---- population weights for the national baseline (census totals by state, interpolated; to 1990) ----
js = open(P).read(); i0 = js.index('window.WS_US.leanData = ') + len('window.WS_US.leanData = '); LD, e0 = json.JSONDecoder().raw_decode(js[i0:])
TOT = {}
for name in wb.sheetnames:
    k = NAME2.get(name) or ('DC' if 'District' in name else None)
    if not k: continue
    for r in wb[name].iter_rows(values_only=True):
        if not r or not isinstance(r[0], str) or r[0].strip().startswith('.'): continue
        m = re.match(r'\s*(1[789]\d0|19\d0)\b', r[0])
        if m and isinstance(r[1], (int, float)) and int(m.group(1)) not in TOT.get(k, {}): TOT.setdefault(k, {})[int(m.group(1))] = r[1]
def pop(k, Y):
    s = TOT.get(k)
    if not s or Y < min(s) - 2: return None
    ys = sorted(s); Y = min(ys[-1], max(ys[0], Y)); lo = max(y for y in ys if y <= Y); hi = min(y for y in ys if y >= Y)
    return s[lo] if lo == hi else s[lo] + (s[hi] - s[lo]) * (Y - lo) / (hi - lo)
for l in LD:
    Y = yr(l)
    if Y > 1990: continue
    pw = {k: round(pop(k, Y) / 1000) for k in STATES if pop(k, Y)}
    if pw: LD[l]['pw'] = pw
open(P, 'w').write(js[:i0] + json.dumps(LD, separators=(',', ':')) + js[i0 + e0:].replace("x: estimated share of each state's", "pw: state population in thousands (census, to 1990) for the national baseline · x: estimated share of each state's"))
print('pw added')
