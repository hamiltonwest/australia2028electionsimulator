import random,statistics as st,json
C=json.load(open('/home/claude/australia2028electionsimulator/campaign-v2/collection/catalogue.json'))['cards']
cand=[c for c in C if c['kind']=='candidate'];lead=[c for c in C if c['kind']=='leader']
pools={}
for c in cand:pools.setdefault(c['pool'],[]).append(c['id'])
allc=[c['id'] for c in cand];L=[c['id'] for c in lead];LP={}
for c in lead:LP.setdefault(c['pool'],[]).append(c['id'])
D=dict(P=360,A=360,B=200,C=120,D=80,E=50,F=50,V=360);gr={c['id']:c['grade'] for c in C}
TOK=3 # average tokens a campaign
def today(R):
 own={'candidate:richard_marles','leader:anthony_albanese'};tok=0;t50=None
 while True:
  mc=[k for k in pools if any(x not in own for x in pools[k])];ml=[k for k in LP if any(x not in own for x in LP[k])]
  if not mc and not ml:return tok
  if ml and (R.random()<.4 or not mc):k=R.choice(ml);g=LP[k];tok+=2;ch=[R.choice([x for x in g if x not in own])];ch+=R.sample([x for x in g if x not in ch],2)
  else:k=R.choice(mc);g=pools[k];tok+=1;ch=[R.choice([x for x in g if x not in own])];rest=[x for x in g if x not in ch];ch+=R.sample(rest,min(2,len(rest)))
  own|=set(ch)
CH=dict(portrait=4,signed=10,relic=2,multi=3)
def new(R,pl,odds,pity,dust_pack,maxp=4000):
 """3 cards: 1 new local candidate, 1 any candidate, 1 leader (pl chance it is one you are missing); a Legend takes the leader's place"""
 own={'candidate:richard_marles','leader:anthony_albanese'};left=dict(CH);p=0;dry=0;first=None;half=None;dust=0;allL=None;coll=None;got=[]
 while p<maxp:
  p+=1;mc=[k for k in pools if any(x not in own for x in pools[k])];k=R.choice(mc or list(pools));g=pools[k];miss=[x for x in g if x not in own]
  c1=R.choice(miss or g);c2=R.choice([x for x in allc if x!=c1]);hit=None;u=R.random();a=0
  for t in('multi','relic','signed','portrait'):
   a+=1/odds[t]
   if u<a:hit=t;break
  if not hit and dry+1>=pity:av=[t for t in left if left[t]];hit=R.choices(av,[1/odds[t] for t in av])[0] if av else None
  if hit and not left[hit]:
   av=[t for t in left if left[t]];hit=R.choice(av) if av and dry+1>=pity else (hit if False else None) if not av else None
  dust+=40
  for x in(c1,c2):
   if x in own:dust+=D[gr[x]]
   own.add(x)
  if hit:
   left[hit]-=1;dry=0;first=first or p;got.append(p)
   if len(got)==10:half=p
   if len(got)==19:allL=p
  else:
   dry+=1;ml=[x for x in L if x not in own];x=R.choice(ml) if ml and R.random()<pl else R.choice(L)
   if x in own:dust+=D[gr[x]]
   own.add(x)
  if not coll and len(own)>=248:coll=p
  if coll and allL:break
 return first,half,allL,coll,dust/p
q=lambda v,f:sorted(v)[int(len(v)*f)]

R=random.Random(3)
for sg in(30,40,50):
 for pt in(20,):
  o=dict(portrait=pt,signed=sg,relic=80,multi=120);v=[new(R,.5,o,25,0) for _ in range(1500)]
  print(pt,sg,'any 1 in %.1f'%(1/sum(1/x for x in o.values())),[(n,[q([x[i] or 4000 for x in v],f) for f in(.1,.5,.9)]) for i,n in enumerate(('first','ten','all19','regular'))])
