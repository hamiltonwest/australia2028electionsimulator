#!/usr/bin/env python3
"""Seat-by-seat scale for the Monte Carlo's seat-level noise, from how much the 2022-to-2025 swing varied between polling places inside each seat.
Usage: python3 -I scripts/fit-local-spread.py assets/js/booths-2025.js
Prints `const LOCAL_SD = {...};` for assets/js/engine.js. Seats whose polling places swung very differently from one another (mixed electorates, independents' seats)
get a bigger share of seat-level noise, tidy ones a smaller one. The scale is shrunk halfway to 1, kept within 0.75 to 1.4, and normalised so the
average noise variance across all seats is unchanged."""
import json,re,math,statistics as st,sys
d=json.loads(re.search(r'=(\{.*\});',open(sys.argv[1]).read()).group(1))
sd={}
for n,v in d.items():
    b=[x for x in v['b'] if x[6] is not None and x[8] and x[2]>=300]
    if len(b)<5: continue
    W=sum(x[2] for x in b); m=sum(x[6]*x[2] for x in b)/W
    sd[n]=math.sqrt(sum(x[2]*(x[6]-m)**2 for x in b)/W)
med=st.median(sd.values())
k={n:min(1.4,max(0.75,1+0.5*(s/med-1))) for n,s in sd.items()}
norm=math.sqrt(sum(v*v for v in k.values())/len(k))
print('const LOCAL_SD = '+json.dumps({n:round(v/norm,2) for n,v in sorted(k.items())},separators=(',',':'))+';')
