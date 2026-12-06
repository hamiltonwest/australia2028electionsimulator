#!/usr/bin/env python3
"""Fits how each type of late vote moves the two-candidate result, from the AEC's real 2025 two-candidate counts by vote type (assets/js/booths-2025.js).
Usage: python3 -I scripts/fit-late-tcp.py assets/js/booths-2025.js assets/js/votetype-2025.js
Prints `LATE_FX`, per party group, the points of two-candidate share that a seat's absent, provisional, pre-poll and postal votes add for that group relative to ordinary votes,
fitted by ridge regression across 150 seats (final share minus ordinary share = sum of vote-type mix x (group effect for the winner - group effect for the runner-up))."""
import json,re,sys,math
import numpy as np
B=json.loads(re.search(r'=(\{.*\});',open(sys.argv[1]).read()).group(1)); V=json.loads(re.search(r'=(\{.*\});',open(sys.argv[2]).read()).group(1))
PG={'ALP':'ALP','LP':'COA','LNP':'COA','NP':'COA','CLP':'COA','GRN':'GRN','GVIC':'GRN','ON':'ON','IND':'IND','XEN':'IND','KAP':'IND'}
pg=lambda a:PG.get(a,'OTH')
rows=[]
for n,d in B.items():
    t=d['t']; sh=lambda a:a[0]/(a[0]+a[1])*100
    tot=[sum(t[k][i] for k in t) for i in (0,1)]
    late=tot[0]/sum(tot)*100-sh(t['o'])
    mix=[0]*5
    for c in V['seats'][n]['c']:
        for i in range(5): mix[i]+=c[2+i]
    s=sum(mix); rows.append((pg(d['f'][0][1]),pg(d['f'][1][1]),[x/s for x in mix],late))
G=sorted({r[0] for r in rows}|{r[1] for r in rows}); gi={g:i for i,g in enumerate(G)}
def x(r):
    v=np.zeros(len(G)*4)
    for k in range(4): v[gi[r[0]]*4+k]+=r[2][k+1]; v[gi[r[1]]*4+k]-=r[2][k+1]
    return v
X=np.array([x(r) for r in rows]); y=np.array([r[3] for r in rows])
def loo(lam):
    e=[]
    for i in range(len(rows)):
        m=np.arange(len(rows))!=i; A=X[m]; w=np.linalg.solve(A.T@A+lam*np.eye(A.shape[1]),A.T@y[m]); e.append((y[i]-X[i]@w)**2)
    return math.sqrt(np.mean(e))
best=min((loo(l),l) for l in (1e-4,1e-3,1e-2,1e-1,1))
print('# zero-model RMSE %.2f, leave-one-seat-out RMSE %.2f (lambda %g)'%(math.sqrt(np.mean(y**2)),best[0],best[1]),file=sys.stderr)
w=np.linalg.solve(X.T@X+best[1]*np.eye(X.shape[1]),X.T@y)
print('const LATE_FX = '+json.dumps({g:[round(float(v),2) for v in w[gi[g]*4:gi[g]*4+4]] for g in G},separators=(',',':'))+';')
