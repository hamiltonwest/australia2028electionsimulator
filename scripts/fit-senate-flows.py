#!/usr/bin/env python3
"""Refits the Senate micro-party preference flows from the AEC's 2025 Senate distribution-of-preferences downloads (SenateStateDOPDownload-31496-*.csv).
Usage: python3 scripts/fit-senate-flows.py <folder with the CSVs> assets/js/sim-data.js
Prints the SEN_ROWS, SEN_EX and SEN_EX_POOL constants used in assets/js/engine.js. Ticket letters are matched to model groups by nearest first-preference share."""
import csv,collections,json,subprocess,sys,math,os
SRC=sys.argv[1]; SIM=os.path.abspath(sys.argv[2])
sim=json.loads(subprocess.check_output(['node','-e',"global.window={};require('"+SIM+"');const s=window.SIM.DATA.sen2;console.log(JSON.stringify({states:s.states,groups:s.groups.map(g=>g.k),base:s.base,flows:s.flows,ex:s.groups.map(g=>g.ex)}))"]))
G=sim['groups'];OTH=G.index('OTH');NG=len(G);EXH=NG
events=[]   # (e, alive set, gains dict incl EXH, out)
for j,st in enumerate(sim['states']):
    rows=list(csv.DictReader(open(f'{SRC}/SenateStateDOPDownload-31496-{st}.csv',encoding='utf-8-sig')))
    tot=int(rows[0]['Total Formal Papers'])
    c1=collections.defaultdict(int)
    for r in rows:
        if r['Count']=='1': c1[r['Ticket'].strip() or 'UG']+=int(r['Papers'])
    base=[(g,v) for g,v in enumerate(sim['base'][j]) if v>0];used=set();m={}
    for t,v in sorted(c1.items(),key=lambda x:-x[1]):
        s=v/tot;c=[x for x in base if x[0] not in used and abs(x[1]-s)<(0.05 if s>0.2 else 0.0155)]
        if s>0.004 and c: g=min(c,key=lambda x:abs(x[1]-s));m[t]=g[0];used.add(g[0])
        else: m[t]=OTH
    tk=lambda r:(r['Ticket'].strip() or 'UG')
    by=collections.defaultdict(list)
    for r in rows: by[int(r['Count'])].append(r)
    prev=None
    for c in sorted(by):
        rs=by[c]
        if prev is not None:
            neg=[r for r in rs if int(r['VoteTransferred'])<0 and r['Status']=='Excluded']
            tick={tk(r) for r in neg}
            if neg and len(tick)==1 and 'Exhausted' not in tick:
                et=tick.pop();e=m[et];out=-sum(int(r['VoteTransferred']) for r in neg)
                # alive tickets from previous count: a candidate neither elected nor excluded
                alive=set()
                for r in prev:
                    if r['Surname']=='Exhausted' or tk(r)==et: continue
                    if r['Status']=='' : alive.add(m[tk(r)])
                alive.discard(e)
                gain=collections.defaultdict(float);stay=0
                for r in rs:
                    v=int(r['VoteTransferred'])
                    if v<=0: continue
                    if 'Exhausted' in r['Surname'] or 'xhaust' in r['Surname']: gain[EXH]+=v; continue
                    if tk(r)==et: stay+=v; continue
                    gain[m[tk(r)]]+=v
                if alive and sum(gain.values())>0: events.append((e,sorted(alive),dict(gain),out-stay,st))
        prev=rs
ev=[[e,a,g,o,s] for e,a,g,o,s in events]

NG=len(G)
def mle(E,e,prior,iters=300):
    O=[x for x in E if x[0]==e]
    w=[1.0/NG]*NG
    for _ in range(iters):
        num=[1e-6]*NG;den=[1e-9]*NG
        for _,alive,gain,out,st in O:
            V=sum(v for g,v in gain.items() if g!=EXH);S=sum(w[j] for j in alive)
            for g,v in gain.items():
                if g!=EXH and g in alive: num[g]+=v
            for j in alive: den[j]+=V/S
        w=[num[j]/den[j] if den[j]>1e-8 else prior[j] for j in range(NG)]
        w=[max(x,1e-6) for x in w];s=sum(w);w=[x/s for x in w]
    return w

srcs=[e for e in range(NG) if sum(x[3] for x in ev if x[0]==e)>=60000 and G[e] not in ('ALP','COA')]
agg=collections.defaultdict(lambda:[0,0])
for e,a,g,o,s in ev: agg[e][0]+=o;agg[e][1]+=g.get(EXH,0)
rows={};ex={};pool=[0,0]
for e in srcs:
    old=sim['flows'][e];s=sum(old);old=[x/s for x in old]
    w=mle(ev,e,old);obs=sorted({j for x in ev if x[0]==e for j in x[1]})
    r=sum(w[j] for j in obs)/max(1e-9,sum(old[j] for j in obs))
    full=[w[j] if j in obs and w[j]>0.0005 else old[j]*r for j in range(NG)];t=sum(full)
    rows[G[e]]=[round(x/t,4) for x in full];ex[G[e]]=round(agg[e][1]/agg[e][0],3)
    if G[e]!='HMP': pool[0]+=agg[e][1];pool[1]+=agg[e][0]
print('const SEN_ROWS = '+json.dumps(rows,separators=(',',':'))+';')
print('const SEN_EX = '+json.dumps(ex,separators=(',',':'))+';')
print('const SEN_EX_POOL = '+str(round(pool[0]/pool[1],3))+';')
