"""Voteview → per-election congressional ideology components (Ec, Sc), party 2-D ideology and per-state party offsets."""
import pandas as pd, numpy as np, json, re
m = pd.read_csv('/home/claude/data/members.csv')
m = m[(m.chamber != 'President') & m.nominate_dim1.notna()].copy()
E = json.load(open('/tmp/E.json'))
LABELS = list(E.keys())
yr = lambda l: int(re.match(r'\d{4}', l).group())
def code(key, c, cand=''):
    return {'dem': 100 if c >= 25 else 555, 'nr': 1275 if c >= 21 else 22, 'whig': 29, 'rep': 200, 'nu': 200, 'lr': 100,
            'fed': 1 if c >= 4 else 5000, 'dr': 13 if c >= 4 else 4000, 'am': 26}.get(key)
def comps(label):
    Y = yr(label); n0 = max(1, (Y - 1787) // 2); cs = [c for c in (n0, n0 + 1) if c <= m.congress.max()]
    x = m[m.congress.isin(cs)]
    if x.empty: return None
    big = x.party_code.value_counts().index[:2].tolist()
    pm = x.groupby('party_code')[['nominate_dim1', 'nominate_dim2']].mean()
    a, b = pm.loc[big[0]], pm.loc[big[1]]
    gap1 = abs(a.nominate_dim1 - b.nominate_dim1) or .5
    ratio = x.nominate_dim1.std() / max(.05, x.nominate_dim2.std())
    mid1 = (a.nominate_dim1 + b.nominate_dim1) / 2; mid2 = (a.nominate_dim2 + b.nominate_dim2) / 2
    nat1, nat2 = x.nominate_dim1.mean(), x.nominate_dim2.mean()
    unit = lambda d1, d2: [(d1 - mid1) / gap1, (d2 - mid2) * ratio / gap1]
    party = {int(k): unit(v.nominate_dim1, v.nominate_dim2) for k, v in pm.iterrows() if (x.party_code == k).sum() >= 3}
    # state components: mean of chamber means
    st = {}
    for (s, ch), g in x.groupby(['state_abbrev', 'chamber']):
        st.setdefault(s, []).append((g.nominate_dim1.mean(), g.nominate_dim2.mean()))
    cE = {s: [-(np.mean([v[0] for v in L]) - nat1) / gap1 * 100, -(np.mean([v[1] for v in L]) - nat2) * ratio / gap1 * 100] for s, L in st.items()}
    # districts for ME / NE (House member of each district)
    for s in ('ME', 'NE'):
        for dc, g in x[(x.state_abbrev == s) & (x.chamber == 'House') & (x.district_code > 0)].groupby('district_code'):
            cE[f'{s}-{int(dc):02d}'] = [-(g.nominate_dim1.mean() - nat1) / gap1 * 100, -(g.nominate_dim2.mean() - nat2) * ratio / gap1 * 100]
    # per-state party offsets (how far a state's members of a party sit from the party nationally)
    off = {}
    for (s, p), g in x.groupby(['state_abbrev', 'party_code']):
        if int(p) not in party: continue
        u = unit(g.nominate_dim1.mean(), g.nominate_dim2.mean()); P = party[int(p)]
        if len(g) < 2: continue
        k = .7 * len(g) / (len(g) + 6)   # shrink hard: a few members (one moderate senator, say) say little about a party's voters
        off.setdefault(s, {})[int(p)] = [k * (u[0] - P[0]), k * (u[1] - P[1])]
    gS = abs(party[int(big[0])][1] - party[int(big[1])][1]) if int(big[0]) in party and int(big[1]) in party else .2
    wS = max(.1, min(.6, gS / (1 + gS)))
    return {'cs': cs, 'party': party, 'c': cE, 'off': off, 'w': [1 - wS, wS]}
if __name__ == '__main__':
    for l in ['1860', '1896', '1912', '1936', '1948', '1964', '1980', '2024']:
        r = comps(l); P = r['party']
        print(l, r['cs'], 'w', [round(v, 2) for v in r['w']], 'dem', [round(v, 2) for v in P.get(100, P.get(555, [0, 0]))], 'rep', [round(v, 2) for v in P.get(200, [0, 0])],
              'MS', [round(v) for v in r['c'].get('MS', [0, 0])], 'MA', [round(v) for v in r['c'].get('MA', [0, 0])], 'VT', [round(v) for v in r['c'].get('VT', [0, 0])],
              'MSdem off', [round(v, 2) for v in r['off'].get('MS', {}).get(100, [0, 0])])
