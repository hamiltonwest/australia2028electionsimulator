"""Make everything a seat needs to be playable: its stops, areas and street map. Then run check-seat.mjs, which sets par and decides whether it opens.
Run from campaign-v2: python3 map-tools/build-seat.py [--no-map] <Seat> [<Seat> ...]   ->  campaign-geography/play and campaign-geography/local
Stops: the suburbs and towns (ABS localities) with a 2025 booth, the early voting centres and the booths themselves (AEC 2025).
Areas: touching groups of localities, 5 to 7 a seat, kept compact and roughly even by 2025 booth votes, named after the biggest place."""
import json,math,os,random,re,sys
from shapely.geometry import shape,Point,box
from shapely.ops import unary_union
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
root='../campaign-geography'
def js(name):
    t=open('../assets/js/'+name).read();return json.loads(t[t.index('{'):t.rindex('}')+1])
B=js('booths-2025.js');offices=json.load(open('offices.json'))
shapes={f['properties']['name']:shape(f['geometry']).buffer(0) for f in json.load(open(root+'/seats.geojson'))['features']}
# Mobile teams take many outback votes with no recorded place. Share them between the towns they serve by population (ABS Census 2021, rounded, used only as weights).
REMOTE=json.load(open('map-tools/remote-towns.json'))
# Hand choices, only where the automatic name reads badly: seat -> {automatic name: better name}
NAMES=json.load(open('map-tools/area-names.json')) if os.path.exists('map-tools/area-names.json') else {}
parts=lambda g:[p for x in g.geoms for p in parts(x)] if hasattr(g,'geoms') else [g]
def mainland(seat):
    """The seat without distant islands and enclaves, such as Lord Howe in Sydney, Jervis Bay in Fenner and Christmas Island in Lingiari."""
    ps=[p for p in parts(shapes[seat]) if p.geom_type=='Polygon'];o=Point(offices[seat][3],offices[seat][2])
    core=min(ps,key=lambda p:p.distance(o));w,s,e,n=core.bounds;reach=max(.35,.35*max(e-w,n-s))
    return unary_union([p for p in ps if p.distance(core)<=reach])
def cluster(units,links,n,seed):
    """units: [(x,y,votes)]. Anneal a partition into n touching groups, compact and without giants or crumbs."""
    r=random.Random(seed);total=sum(u[2] for u in units);N=len(units)
    # Seeds spread by votes and distance.
    seeds=[r.choices(range(N),[u[2] for u in units])[0]]
    while len(seeds)<n:
        d=[min(math.dist(u[:2],units[k][:2]) for k in seeds)*math.sqrt(u[2]) for u in units]
        seeds.append(r.choices(range(N),d)[0])
    own=[-1]*N
    for k,i in enumerate(seeds):own[i]=k
    votes=[units[i][2] for i in seeds]
    while -1 in own:
        opts=[(votes[own[j]],math.dist(units[i][:2],units[seeds[own[j]]][:2]),i,own[j]) for i in range(N) if own[i]<0 for j in links[i] if own[j]>=0]
        if not opts:return None
        _,_,i,k=min(opts,key=lambda o:(o[0]/total*1.2+o[1]));own[i]=k;votes[k]+=units[i][2]
    def score(k,mem):
        v=sum(units[i][2] for i in mem)
        w=[units[i][2]+total*.002 for i in mem];t=sum(w)
        cx=sum(units[i][0]*a for i,a in zip(mem,w))/t;cy=sum(units[i][1]*a for i,a in zip(mem,w))/t
        spread=sum(a*math.hypot(units[i][0]-cx,units[i][1]-cy) for i,a in zip(mem,w))/total
        share=v/total*n
        return spread*2.2+.5*max(0,share-1.55)**2+1.6*max(0,.55-share)**2+(3 if v==0 else 0)
    mem=[[i for i in range(N) if own[i]==k] for k in range(n)];cost=[score(k,mem[k]) for k in range(n)]
    def joined(m):
        if not m:return False
        left=set(m);todo=[left.pop()]
        while todo:
            for j in links[todo.pop()]:
                if j in left:left.discard(j);todo.append(j)
        return not left
    steps=min(14000,2500+N*70)
    for step in range(steps):
        T=.02*(1-step/steps)+1e-5;i=r.randrange(N);a=own[i];b=[own[j] for j in links[i] if own[j]!=a]
        if not b:continue
        b=r.choice(b);ma=[x for x in mem[a] if x!=i];mb=mem[b]+[i]
        if not ma:continue
        ca,cb=score(a,ma),score(b,mb);d=ca+cb-cost[a]-cost[b]
        if d<0 or r.random()<math.exp(-d/T):
            if not joined(ma):continue
            own[i]=b;mem[a],mem[b]=ma,mb;cost[a],cost[b]=ca,cb
    return sum(cost),own
def build(seat,withMap=True):
    home=mainland(seat);o=offices[seat];rows=B['Grey' if seat=="O'Donoghue" else seat]['b'];cos=math.cos(math.radians(o[2]))
    from shapely import prepare
    rim=home.buffer(.002);band=home.buffer(.02);prepare(rim);prepare(band) # once: Durack's coast is long
    inside=lambda b:rim.covers(Point(b[1],b[0]))
    real=[b for b in rows if b[0] is not None and not b[5].startswith('EAV')]
    booths=[b for b in real if b[4]==1 and inside(b)]
    # Localities, whole, with their booths.
    loc=[]
    for f in json.load(open(root+'/SAL/'+seat+'.geojson'))['features']:
        p=f['properties'];g=shape(f['geometry']).buffer(0)
        if g.is_empty:continue
        loc.append({'code':p['code'],'name':p['name'].split(' (')[0],'g':g,'v':0,'at':[],'far':not band.intersects(g)})
    known=[l for l in loc if not l['far']]
    for b in booths:
        l=min(known,key=lambda l:l['g'].distance(Point(b[1],b[0])));l['v']+=b[2];l['at'].append(b)
    remote=REMOTE.get(seat,{})
    if remote:
        pool=sum(b[2] for b in rows if b[0] is None and b[4]==3);heads=sum(remote.values());found=set()
        for l in known:
            if l['name'] in remote and l['name'] not in found:
                found.add(l['name']);c=l['g'].representative_point();v=round(pool*remote[l['name']]/heads);l['v']+=v;l['at'].append([c.y,c.x,v])
        assert found==set(remote),set(remote)-found
    names={}
    towns=[]
    for l in sorted(known,key=lambda l:-l['v']):
        if l['v']:towns.append((max(l['at'],key=lambda b:b[2])[:2],l))
    # Street detail in a very large seat goes to its busiest towns, apart from each other.
    spots=[]
    for (la,lo),l in towns:
        if all(math.dist((la,lo*cos),(a,b*cos))>.12 for a,b in spots) and len(spots)<26:spots.append((la,lo))
    file=root+'/local/'+seat+'.json'
    print(seat)
    if withMap:
        import seatmap
        others=[g for k,g in shapes.items() if k!=seat]
        names=seatmap.build(seat,home,others,(o[2],o[3],o[1]),spots,file)
    else:names={p[0]:p for p in json.load(open(file))['places']}
    # The map's own point for a suburb sits in its centre. Otherwise use its busiest booth.
    stops=[];seen=set()
    for (la,lo),l in towns:
        n=l['name']
        if n in seen or n=='Sydney' or len(stops)>=60:continue
        p=names.get(n)
        if p and home.covers(Point(p[2],p[1])) and l['g'].buffer(.003).covers(Point(p[2],p[1])):la,lo=p[1],p[2]
        seen.add(n);stops.append([n,round(la,4),round(lo,4)])
    # New suburbs can be so big that a seat has only a handful. Its polling areas then stand in, those named after a suburb first.
    if len(stops)<12:
        extra=[b for b in booths if '(' not in b[5] and b[5] not in seen]
        for b in sorted(extra,key=lambda b:(not any(b[5].startswith(n+' ') for n in seen),-b[2])):
            if len(stops)>=14:break
            seen.add(b[5]);stops.append([b[5],round(b[0],4),round(b[1],4)])
    def unique(rows):
        out={}
        for r in rows:
            if r[0] not in out:out[r[0]]=r
        return sorted(out.values(),key=lambda r:r[0])
    clean=lambda n:re.sub(r'\s*\(.*\)$','',n).strip()
    centres=[]
    for b in sorted((b for b in real if b[4]==5),key=lambda b:-b[2]):
        pt=Point(b[1],b[0]);own=next((k for k,g in shapes.items() if g.covers(pt)),None) or min(shapes,key=lambda k:shapes[k].distance(pt))
        if own==seat and not inside(b) or own!=seat and b[2]<500:continue
        n=clean(re.sub(' ('+re.escape(seat)+' )?PPVC$','',b[5],flags=re.I))
        centres.append([n+' Pre-Poll',round(b[0],4),round(b[1],4),b[2],*([] if own==seat else [own])])
    P={'places':sorted(stops),'centres':unique(centres),
       'booths':unique([[clean(b[5])+' Booth',round(b[0],4),round(b[1],4)] for b in sorted(booths,key=lambda b:-b[2])])}
    # Areas.
    use=[l for l in known];x=lambda l:l['g'].centroid
    fat=[l['g'].buffer(.0012) for l in use];links=[[] for _ in use]
    for i in range(len(use)):
        for j in range(i):
            if fat[i].intersects(fat[j]):links[i].append(j);links[j].append(i)
    # Islands and pieces cut off by the seat's border join their nearest neighbour.
    while True:
        comp=[-1]*len(use);c=0
        for i in range(len(use)):
            if comp[i]<0:
                todo=[i];comp[i]=c
                while todo:
                    for j in links[todo.pop()]:
                        if comp[j]<0:comp[j]=c;todo.append(j)
                c+=1
        if c==1:break
        A=[i for i in range(len(use)) if comp[i]==comp[0]];Z=[i for i in range(len(use)) if comp[i]!=comp[0]]
        i,j=min(((i,j) for i in A for j in Z),key=lambda q:use[q[0]]['g'].distance(use[q[1]]['g']));links[i].append(j);links[j].append(i)
    pts=[]
    for l in use:
        c=l['g'].centroid
        if l['at']:
            t=sum(b[2] for b in l['at']) or 1;la=sum(b[0]*b[2] for b in l['at'])/t or c.y;lo=sum(b[1]*b[2] for b in l['at'])/t or c.x
        else:la,lo=c.y,c.x
        pts.append((lo*cos,la,l['v']))
    # Measure distance by rank of closeness to the voters, so an outback half does not swallow every area.
    W=sum(p[2] for p in pts);mx=sum(p[0]*p[2] for p in pts)/W;my=sum(p[1]*p[2] for p in pts)/W
    scale=sum(p[2]*math.hypot(p[0]-mx,p[1]-my) for p in pts)/W
    squash=lambda d:math.log1p(d/scale*1.5)
    units=[]
    for a,b,v in pts:
        d=math.hypot(a-mx,b-my);k=squash(d)/d if d else 0;units.append(((a-mx)*k,(b-my)*k,v))
    voting=sum(1 for l in use if l['v']>=60);n=7 if voting>=34 else 6 if voting>=16 else 5
    runs=[c for c in (cluster(units,links,n,s) for s in range(8)) if c];cost,own=min(runs,key=lambda r:r[0])
    groups=[[l for l,k in zip(use,own) if k==g] for g in range(n)]
    def title(g):
        def weight(l):
            p=names.get(l['name']);kind=p[5] if p and len(p)>5 else ''
            return l['v']*(1.8 if kind=='city' else 1.3 if kind=='town' or l['name']==o[1] else 1)
        t=max(g,key=weight)['name'];return NAMES.get(seat,{}).get(t,t)
    order=sorted(range(n),key=lambda k:-sum(l['v'] for l in groups[k]));groups=[groups[k] for k in order];label=[title(g) for g in groups]
    assert len(set(label))==n,label
    polys=[unary_union([l['g'] for l in g]).buffer(.0004).buffer(-.0004) for g in groups]
    def nearest(la,lo):
        pt=Point(lo,la);return min(range(n),key=lambda k:polys[k].distance(pt))
    codes={l['code']:k for k,g in enumerate(groups) for l in g}
    for l in loc:
        if l['far']:codes[l['code']]=nearest(l['g'].centroid.y,l['g'].centroid.x)
    of={r[0]:nearest(r[1],r[2]) for kind in P for r in P[kind]}
    votes=[sum(l['v'] for l in g) for g in groups];T=sum(votes)
    size=['large' if v/T>=1.3/n else 'small' if v/T<=.6/n else 'medium' for v in votes]
    at=nearest(o[2],o[3]);near=[k==at or polys[k].buffer(.0015).intersects(polys[at]) for k in range(n)]
    # Early voting needs a free stop too: if no centre is near, the area with the closest one is.
    own=[c for c in P['centres'] if len(c)==4]
    if own and not any(near[of[c[0]]] for c in own):near[of[min(own,key=lambda c:math.dist((c[1],c[2]*cos),(o[2],o[3]*cos)))[0]]]=True
    # Every seat needs somewhere that costs travel. If all of it touches the office's area, the furthest one does.
    if all(near):
        far=max(range(n),key=lambda k:-1 if k==at else sum(b[2]*math.dist((b[0],b[1]*cos),(o[2],o[3]*cos)) for l in groups[k] for b in l['at'])/max(1,votes[k]));near[far]=False
    w,s,e,nn=home.bounds;wide=max(.00038,max(e-w,nn-s)/900)
    def ring(g):
        # A town's own area keeps its detail inside a seat the size of a country.
        a,b,c,d=g.bounds;tol=min(wide,max(.00038,max(c-a,d-b)/120));return [[[round(y,5),round(x_,5)] for x_,y in r.coords] for p in parts(g.simplify(tol)) if p.geom_type=='Polygon' and p.area>(tol*4)**2 for r in [p.exterior,*[i for i in p.interiors if box(*i.bounds).area>(tol*6)**2]]]
    areas=[]
    for k,g in enumerate(groups):
        main=max((p for p in parts(polys[k])),key=lambda p:(sum(l['v'] for l in g if p.intersects(l['g'].centroid)),p.area)).representative_point()
        if max(e-w,nn-s)>6:
            # In a seat the size of a country, name an area over its own towns, not the empty middle.
            at_=[(b[0],b[1],b[2]) for l in g for b in l['at']];t=sum(b[2] for b in at_);main=Point(sum(b[1]*b[2] for b in at_)/t,sum(b[0]*b[2] for b in at_)/t)
        areas.append({'name':label[k],'size':size[k],'share':round(votes[k]/T,3),'near':near[k],'label':[round(main.y,5),round(main.x,5)],'shape':ring(polys[k])})
    out={'places':P,'areas':{'areas':areas,'home':at,'localities':codes,'of':of,'outside':sorted(c[0] for c in P['centres'] if len(c)>4)},'par':{}}
    name=root+'/play/'+seat+'.json'
    if os.path.exists(name):out['par']=json.load(open(name)).get('par',{})
    json.dump(out,open(name,'w'),separators=(',',':'),ensure_ascii=False)
    from edges import edges
    edges(seat)
    print(' ',len(P['places']),'places',len(P['centres']),'centres',len(P['booths']),'booths,',os.path.getsize(name)//1024,'KB, office in',label[at])
    for k,g in enumerate(groups):print('   ',f"{label[k]:20} {size[k]:6} {votes[k]/T:4.0%}{'     ' if near[k] else ' far '}",', '.join(l['name'] for l in sorted(g,key=lambda l:-l['v'])[:7] if l['v']))
if __name__=='__main__':
    args=[a for a in sys.argv[1:] if not a.startswith('--')]
    first=[a for a in args if a in('Dickson','Grayndler','Rankin','Sydney','Corio')]
    # The first five keep areas chosen by hand. A rebuild would replace them.
    if first and '--replace' not in sys.argv:sys.exit(', '.join(first)+' has hand-made areas. Add --replace to overwrite them.')
    for seat in args:build(seat,'--no-map' not in sys.argv)
