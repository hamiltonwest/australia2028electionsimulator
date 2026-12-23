"""The illustrated street map of one seat, from open data. Players never contact a map server.
Used by build-seat.py. Needs: pip install mapbox-vector-tile shapely
Data (c) OpenStreetMap contributors, ODbL 1.0, via OpenMapTiles and OpenFreeMap. The files are offered under the same licence.
Bands go from fine to coarse and each stops where the finer one starts:
 streets  the whole seat with a margin, or only its towns when the seat is too large
 seat     the districts around it (or the rest of a very large seat)
 region   the wider region, drawn only when the view leaves the first two"""
import shapely
import gzip,json,math,os,sys,tempfile,urllib.request
from concurrent.futures import ThreadPoolExecutor
import mapbox_vector_tile as mvt
from shapely import STRtree,make_valid
from shapely.geometry.polygon import orient
from shapely.geometry import LineString,Point,Polygon,box,shape
from shapely.ops import linemerge,unary_union
from shapely.affinity import affine_transform
from index_paths import index_paths
head={'User-Agent':'campaign28-map-tools'}
cache=os.path.join(tempfile.gettempdir(),'campaign28-tiles');os.makedirs(cache,exist_ok=True)
def get(url):
    for attempt in range(4):
        try:
            raw=urllib.request.urlopen(urllib.request.Request(url,headers=head),timeout=60).read();break
        except urllib.error.HTTPError as e:
            if e.code==404:return b''
            if attempt==3:raise
        except OSError:
            if attempt==3:raise
    return gzip.decompress(raw) if raw[:2]==b'\x1f\x8b' else raw
source=None
def tile(z,x,y):
    name=os.path.join(cache,f"{source.split('/')[-4]}_{z}_{x}_{y}.pbf")
    if not os.path.exists(name):
        raw=get(source.format(z=z,x=x,y=y));part=name+f'.{os.getpid()}';open(part,'wb').write(raw);os.replace(part,name)
    return open(name,'rb').read()
def merc(lon,lat):return (lon+180)/360,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2
def unmerc(x,y):return x*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*y))))
def parts(g):return [p for x in g.geoms for p in parts(x)] if hasattr(g,'geoms') else [g]
def project(g):
    return unary_union([Polygon([merc(*c[:2]) for c in p.exterior.coords],[[merc(*c[:2]) for c in r.coords] for r in p.interiors]).buffer(0) for p in parts(g)])
def path(items,step=1):
    out=[]
    def run(c,close):
        pts=[];[pts.append(p) for p in ((round(a/step)*step,round(b/step)*step) for a,b in c) if not pts or pts[-1]!=p]
        if close and len(pts)<4 or len(pts)<2:return
        at=pts[0];out.append(f'M{at[0]} {at[1]}l');s=[]
        for p in pts[1:-1] if close else pts[1:]:
            dx,dy=p[0]-at[0],p[1]-at[1];s.append(f"{dx}{'' if dy<0 else ' '}{dy}");at=p
        out.append(''.join(t if i==0 or t[0]=='-' else ' '+t for i,t in enumerate(s))+('z' if close else ''))
    for g in items:
        for q in parts(g):
            if q.geom_type=='Polygon':
                q=orient(q);[run(r.coords,True) for r in (q.exterior,*q.interiors)]
            elif q.geom_type=='LineString':run(q.coords,False)
    return ''.join(out)
LARGE=1.6 # degrees: beyond this only the towns get street detail
def build(seat,home,others,office,towns,out):
    """home: the seat's polygon without distant islands. towns: [(lat,lon)], most voters first. Writes the map file and returns the named places."""
    global source
    if source is None:source=json.loads(get('https://tiles.openfreemap.org/planet'))['tiles'][0]
    w,s,e,north=home.bounds;span=max(e-w,north-s);large=span>LARGE
    small=span<.3
    px,py=(.13,.09) if small else (.2,.13) if not large else (.15*span,.12*span)
    w-=px;e+=px;s-=py;north+=py
    x0,y0=merc(w,north);x1,y1=merc(e,s)
    # Coordinates are whole units of about 5 to 14 metres whatever the seat's size.
    unit=min((x1-x0)/4096,1/2**21) if not large else 1/2**22;W=round((x1-x0)/unit);H=round((y1-y0)/unit)
    metres=40075016*math.cos(math.radians((s+north)/2))*unit
    place=lambda g:affine_transform(g,[1/unit,0,0,1/unit,-x0/unit,-y0/unit])
    rect=lambda a,b,c,d:place(box(*merc(a,d),*merc(c,b)))
    cx,cy=(x0+x1)/2,(y0+y1)/2
    def around(z,rx,ry):
        n=2**z;return max(0,cx-rx/n),max(0,cy-ry/n),min(1,cx+rx/n),min(1,cy+ry/n)
    seatShape=place(project(home));near=seatShape.buffer(900/metres)
    # (zoom, area in units, tolerance in metres, coordinate step)
    if not large:
        z=13 if small else 12
        bands=[(z,box(0,0,W,H),12 if z==13 else 18),(10,place(box(*around(10,5,3))),40),(8,place(box(*around(8,4,3))),300)]
        # A wide seat can reach past the second band.
        bands[1]=(10,unary_union([bands[1][1],box(0,0,W,H)]).envelope.buffer(0),40)
    else:
        r=.075;spots=[(office[0],office[1])]+[t for t in towns]
        streets=unary_union([rect(lo-r*1.25,la-r,lo+r*1.25,la+r) for la,lo in spots])
        z=min(10,int(math.log2(11/max(x1-x0,y1-y0))))
        bands=[(12,streets,18),(z,box(0,0,W,H),40*2**(10-z)),(max(3,z-2),place(box(*around(max(3,z-2),4,3))),300*2**(10-z))]
    paths={};region={};names={};cuts=[];done=None;coverage=None
    for level,(z,frame,fine) in enumerate(bands):
        n=2**z;wanted=set()
        for g in parts(frame):
            a,b,c,d=g.bounds
            for x in range(int((a*unit+x0)*n),int((c*unit+x0)*n)+1):
                for y in range(max(0,int((b*unit+y0)*n)),min(n-1,int((d*unit+y0)*n))+1):wanted.add((x,y))
        with ThreadPoolExecutor(8) as pool:list(pool.map(lambda t:tile(z,*t) and 0,wanted))
        layers={}
        for x,y in sorted(wanted):
            raw=tile(z,x,y)
            if not raw:continue
            for key,layer in mvt.decode(raw,default_options={'y_coord_down':True}).items():
                if key not in ('transportation','water','waterway','landcover','landuse','place'):continue
                k=1/layer['extent']/n;cell=box(x/n,y/n,(x+1)/n,(y+1)/n)
                for f in layer['features']:
                    g=shape(f['geometry']);g=g if g.is_valid else make_valid(g)
                    g=affine_transform(g,[k,0,0,k,x/n,y/n]).intersection(cell)
                    if not g.is_empty:layers.setdefault(key,[]).append((f['properties'],place(g)))
        m=lambda v:v/metres
        grow=max(1,fine/18) # smaller things vanish as the band gets coarser
        joint=.4*max(1,fine/metres/8)
        def area(key,test,least,tol):
            u=unary_union([q.buffer(joint) for p,g in layers.get(key,[]) if test(p) for q in parts(g) if q.geom_type=='Polygon']).intersection(frame)
            least=max(least,(fine*(4 if level==0 else 7))**2 if level else least)
            return [q for p in parts(u) if p.geom_type=='Polygon' and p.area>least/metres**2 for q in parts(p.simplify(m(tol)))]
        def line(classes,short,tol,key='transportation',inside=None,snap=1):
            raw=[]
            for p,g in layers.get(key,[]):
                if p.get('class') in classes and not p.get('service') and not(p.get('ramp') and p['class']!='motorway'):
                    raw+=[LineString([(round(a/snap)*snap,round(b/snap)*snap) for a,b in q.coords]) for q in parts(g) if q.geom_type=='LineString' and q.length>1]
            merged=linemerge(unary_union([q for q in raw if q.length])) if raw else LineString()
            pieces=[q for q in parts(merged.intersection(inside or frame)) if q.geom_type=='LineString' and q.length]
            if not pieces:return []
            # Judge a road by the whole network it joins, so a short link between two long ones is never lost.
            # Now and then two outlines nearly touch in a way the geometry library rejects. A hair wider gets past it.
            for r in (2.5,2.51,2.53,2.57,2.6):
                try:joined=unary_union([q.buffer(r) for q in pieces]);break
                except shapely.errors.GEOSException:
                    if r==2.6:raise
            blobs=parts(joined);tree=STRtree(blobs);total=[0]*len(blobs);at=[]
            for q in pieces:
                i=int(tree.query(Point(q.coords[0]),predicate='intersects')[0]);at.append(i);total[i]+=q.length
            return [q.simplify(m(tol)) for q,i in zip(pieces,at) if total[i]>m(short)]
        far=level==2
        got={'water':area('water',lambda p:True,9000,fine),
         'wood':area('landcover',lambda p:p.get('class')=='wood',60000 if level<2 else 3e7,fine*1.6),
         'grass':area('landcover',lambda p:p.get('class') in('grass','wetland'),(40000 if z==13 else 160000) if level<2 else 3e7,fine*1.4),
         'town':area('landuse',lambda p:p.get('class') in('residential','suburb','neighbourhood'),60000,fine*1.6),
         'river':line({'river','canal'},500*grow if not far else 30000,fine,'waterway'),
         'rail':line({'rail'},2500*grow,fine,snap=4 if level==0 else 1),
         'minor':line({'tertiary'}|({'minor'} if z==13 or large else set()),900,fine,inside=near.intersection(frame)) if level==0 else [],
         'main':line({'primary','secondary'},1200*grow,fine),
         'highway':line({'motorway','trunk'},1200*grow,fine)}
        target=region if far else paths
        under=done.buffer(-(60 if level==1 else 240),join_style='mitre') if done is not None else None
        for key,items in got.items():
            # Overlap the finer band a little, so no seam shows between them.
            target[key]=target.get(key,'')+path((q.difference(under) if under is not None else q for q in items),1 if level==0 else 2 if level==1 else 10)
        for p,g in sorted(((p,g) for p,g in layers.get('place',[]) if p.get('class') in('suburb','town','village','city') and p.get('name') and g.geom_type=='Point'),key=lambda q:(not seatShape.contains(q[1]),q[0].get('rank',15))):
            if p['name'] in names or not frame.contains(g) or(done is not None and not large and done.contains(g)):continue
            lon,lat=unmerc(g.x*unit+x0,g.y*unit+y0)
            names[p['name']]=[p['name'],round(lat,5),round(lon,5),p.get('rank',15),int(seatShape.contains(g)),p['class']]
        a,b,c,d=frame.bounds
        ww,nn=unmerc(a*unit+x0,b*unit+y0);ee,ss=unmerc(c*unit+x0,d*unit+y0);edges=[[round(ss,5),round(ww,5)],[round(nn,5),round(ee,5)]]
        if level==0 and large:cuts=[[round(v) for v in p.bounds] for p in parts(frame)]
        if level==1:coverage=edges
        done=frame if done is None else unary_union([done,frame])
    neighbours=[place(project(g)).boundary.intersection(box(0,0,W,H)).difference(seatShape.buffer(6)) for g in others if g.intersects(box(w,s,e,north))]
    paths['border']=path(q.simplify(m(25 if not large else 150)) for g in neighbours for q in parts(g) if q.geom_type=='LineString')
    paths['seat']=path([seatShape.simplify(m(10 if not large else 60))])
    data={'seat':seat,'w':W,'h':H,'bounds':[[s,w],[north,e]],'office':[office[2],office[0],office[1]],'places':[v[:5] for v in names.values()],'paths':paths,'coverage':coverage,'region':{'bounds':edges,'paths':region}}
    # Every straight edge between bands, so the painter leaves them out of the shoreline.
    a,b=merc(coverage[0][1],coverage[1][0]),merc(coverage[1][1],coverage[0][0]);wide=[(a[0]-x0)/unit,(a[1]-y0)/unit,(b[0]-x0)/unit,(b[1]-y0)/unit]
    data['cuts']=cuts+[[l+d,t+d,r-d,b-d] for l,t,r,b in [*cuts,[0,0,W,H]] for d in (60,)]+[[round(v) for v in wide],[round(wide[0]+240),round(wide[1]+240),round(wide[2]-240),round(wide[3]-240)]]
    index_paths(data)
    json.dump(data,open(out,'w'),separators=(',',':'),ensure_ascii=False)
    raw=open(out,'rb').read()
    print(f"  map {metres:.1f} m a unit, {len(raw)//1024} KB, {len(gzip.compress(raw))//1024} KB compressed, {len(names)} names",{k:len(v)//1024 for k,v in paths.items()},'region',sum(map(len,region.values()))//1024)
    return names
