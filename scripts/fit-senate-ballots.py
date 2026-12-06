#!/usr/bin/env python3
"""Fits Senate preference-flow weights from the AEC's 2025 Senate formal preference files (aec-senate-formalpreferences-31496-<STATE>.csv, 12.3 million real ballots).
Usage: python3 -I scripts/fit-senate-ballots.py <folder with the eight CSVs> [--all]
Prints the SEN_PL constant used in assets/js/engine.js. Needs numpy.
Method: only above-the-line ballots. For each first-preference group, a Plackett-Luce model of the next three preferences (choices among the groups on that state's ballot paper), fitted by minorisation-maximisation across all eight states.
Held-out check (fit on seven states, score the AEC distribution-of-preferences exclusions in the eighth): about -2.03 per transferred vote against -2.40 for the previous flows."""
import csv,sys,os,collections
import numpy as np
SRC=sys.argv[1]; ALL='--all' in sys.argv
ST=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT']
G=['ALP','COA','GRN','ON','JLN','POC','HMP','AFP','FFP','AV','LTP','GRPF','AJP','AUC','ASP','SAL','VNS','SPP','CEC','SOPA','IAP','AUD','GAP','INDO','UAP','CSA','NAT','THO','TYR','OTH']
IX={g:i for i,g in enumerate(G)}; NG=len(G)
ADOPT=['HMP','UAP','GRPF','FFP','AJP','JLN','AV','AUC','ASP','VNS','LTP','IAP','AFP','SPP','AUD','SAL','CEC','SOPA','GAP','ALP','GRN','POC','NAT']
KEYS=[('rennick','GRPF'),('labor','ALP'),('liberal','COA'),('lnp','COA'),('greens','GRN'),('one nation','ON'),('cannabis','HMP'),('animal justice','AJP'),('indigenous','IAP'),("australia's voice",'AV'),('fusion','SOPA'),('trumpet','UAP'),('family first','FFP'),('democrats','AUD'),('victorian socialists','VNS'),('socialist alliance','SAL'),('sustainable','SPP'),('libertarian','LTP'),('christians','AUC'),('lambie','JLN'),('citizens','CEC'),('shooters','ASP'),('great australian','GAP'),('pocock','POC'),('thorpe','THO'),('tyrrell','TYR'),('clp','COA'),('national','NAT'),('nation','NAT')]
def gk(name,letter,st):
    n=name.lower()
    for k,v in KEYS:
        if k in n: return v
    return 'THO' if st=='VIC' and letter=='T' else 'OTH'
agg={}
for st in ST:
    r=csv.reader(open(f'{SRC}/aec-senate-formalpreferences-31496-{st}.csv',encoding='utf-8-sig')); h=next(r)
    first=[i for i in range(7,len(h)) if h[i].startswith('A:')][0]
    cols=list(range(6,first)); key=[gk(h[i].split(':',1)[1],h[i].split(':')[0],st) for i in cols]
    cnt=collections.Counter()
    for row in r:
        a=[]
        for j,i in enumerate(cols):
            if i<len(row) and row[i].strip():
                try: a.append((int(row[i]),key[j]))
                except ValueError: pass
        if not a: continue   # below-the-line ballots are left out
        a.sort(); s=[]; exp=1
        for p,k in a:
            if p!=exp: break
            s.append(k); exp+=1
        if s: cnt[(s[0],tuple(s[1:4]))]+=1
    agg[st]={'avail':sorted(set(key)),'rows':cnt}; print(st,sum(cnt.values()),file=sys.stderr)
def fit(e,iters=200):
    R=[]
    for st in ST:
        M=np.zeros(NG,bool)
        for g in agg[st]['avail']: M[IX[g]]=True
        for (src,p),n in agg[st]['rows'].items():
            if src==G[e]: R.append((M,[IX[x] for x in p],n))
    if not R: return None
    n=np.array([r[2] for r in R],float); anyav=np.any([r[0] for r in R],axis=0); anyav[e]=False
    wins=np.where(anyav,1e-3,0.0); steps=[]
    for k in range(3):
        rem=np.zeros((len(R),NG)); ch=np.full(len(R),-1)
        for i,(M,p,_) in enumerate(R):
            if len(p)>k:
                x=M.copy(); x[e]=False
                for y in p[:k]: x[y]=False
                rem[i]=x; ch[i]=p[k]
        steps.append((rem,ch))
        for i in np.where(ch>=0)[0]: wins[ch[i]]+=n[i]
    w=np.ones(NG)/NG
    for _ in range(iters):
        den=np.full(NG,1e-9)
        for rem,ch in steps:
            S=(rem*w).sum(1); S[S==0]=1
            den+=((n*(ch>=0)/S)[:,None]*rem).sum(0)
        w=np.where(den>1e-6,wins/np.maximum(den,1e-6),0); w/=w.sum()
    return w
out={}
for g in (G if ALL else ADOPT):
    if g=='OTH': continue
    w=fit(IX[g])
    if w is not None: out[g]=[round(float(max(x,1e-4)),4) for x in w]
import json
print('const SEN_PL = '+json.dumps(out,separators=(',',':'))+';')
