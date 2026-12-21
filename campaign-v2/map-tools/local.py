"""Prepare the illustrated map of each local seat from open data. Players never contact a map server.
Usage: python3 map-tools/local.py [--extend | --regional] [Dickson ...]
After generating local files, run --extend then --regional to add two wider bands.
Needs: pip install mapbox-vector-tile shapely
Output: campaign-geography/local/<Seat>.json. Data (c) OpenStreetMap contributors, ODbL 1.0, via OpenMapTiles and OpenFreeMap.
These files are derived from that database and are offered under the same licence."""
import gzip,json,math,os,sys,tempfile,urllib.request
import mapbox_vector_tile as mvt
from shapely import STRtree
from shapely.geometry import LineString,Point,Polygon,box,shape
from shapely.ops import linemerge,unary_union
from shapely.affinity import affine_transform
here=os.path.dirname(os.path.abspath(__file__));root=os.path.join(here,'..','..','campaign-geography')
# Seat: tile zoom, padding in degrees, electorate office suburb (suburb only, from aph.gov.au)
seats={'Dickson':(12,(.2,.13),'Strathpine'),'Grayndler':(13,(.13,.09),'Marrickville'),'Rankin':(12,(.2,.14),'Logan Central'),'Sydney':(13,(.12,.09),'Redfern'),'Corio':(12,(.2,.13),'Geelong')}
head={'User-Agent':'campaign28-map-tools'}
def get(url):
    raw=urllib.request.urlopen(urllib.request.Request(url,headers=head)).read()
    return gzip.decompress(raw) if raw[:2]==b'\x1f\x8b' else raw
tiles=json.loads(get('https://tiles.openfreemap.org/planet'))['tiles'][0]
cache=os.path.join(tempfile.gettempdir(),'campaign28-tiles');os.makedirs(cache,exist_ok=True)
shapes={f['properties']['name']:shape(f['geometry']) for f in json.load(open(os.path.join(root,'seats.geojson')))['features']}
def merc(lon,lat):return (lon+180)/360,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2
def unmerc(x,y):return x*360-180,math.degrees(math.atan(math.sinh(math.pi*(1-2*y))))
def parts(g):return [p for x in g.geoms for p in parts(x)] if hasattr(g,'geoms') else [g]
regional='--regional' in sys.argv
extend=regional or '--extend' in sys.argv
for seat in [k for k in sys.argv[1:] if k not in ('--extend','--regional')] or seats:
    z,(px,py),office=seats[seat];n=2**z
    home=unary_union([p.buffer(0) for p in parts(shapes[seat]) if p.bounds[0]<155]) # Sydney without Lord Howe Island
    w,s,e,north=home.bounds;w-=px;e+=px;s-=py;north+=py
    x0,y0=merc(w,north);x1,y1=merc(e,s)
    unit=(x1-x0)/4096;W=4096;H=round((y1-y0)/unit)
    frame=box(0,0,W,H);metres=40075016*math.cos(math.radians((s+north)/2))*unit
    place=lambda g:affine_transform(g,[1/unit,0,0,1/unit,-x0/unit,-y0/unit])
    def project(g):
        return unary_union([Polygon([merc(*c[:2]) for c in p.exterior.coords],[[merc(*c[:2]) for c in r.coords] for r in p.interiors]).buffer(0) for p in parts(g)])
    out=os.path.join(root,'local',seat+'.json')
    if extend:
        # Keep the original coordinate scale and the full-resolution inner extract.
        data=json.load(open(out))
        if regional!=('coverage' in data) or 'region' in data:
            raise ValueError('Run the local build, --extend and --regional once each, in that order')
        z=8 if regional else 10
        n=2**z
        cx,cy=(x0+x1)/2,(y0+y1)/2
        radius=4 if regional else 5
        x0,x1=cx-radius/n,cx+radius/n
        y0,y1=cy-3/n,cy+3/n
        w,north=unmerc(x0,y0);e,s=unmerc(x1,y1)
        inner=frame
        frame=box(-round((x1-x0)/unit-W)//2,-round((y1-y0)/unit-H)//2,round(((x1-x0)/unit+W)/2),round(((y1-y0)/unit+H)/2))
        place=lambda g:affine_transform(g,[1/unit,0,0,1/unit,W/2-cx/unit,H/2-cy/unit])
        if regional:
            (south,west),(northEdge,east)=data['coverage']
            inner=place(box(*merc(west,northEdge),*merc(east,south)))
    layers={}
    for x in range(int(x0*n),int(x1*n)+1):
        for y in range(int(y0*n),int(y1*n)+1):
            name=os.path.join(cache,f"{tiles.split('/')[-4]}_{z}_{x}_{y}.pbf")
            if not os.path.exists(name) or not os.path.getsize(name):
                raw=get(tiles.format(z=z,x=x,y=y))
                open(name,'wb').write(raw)
            tile=mvt.decode(open(name,'rb').read(),default_options={'y_coord_down':True})
            for key in ('transportation','water','waterway','landcover','park','landuse','place','aeroway'):
                layer=tile.get(key)
                for f in layer['features'] if layer else []:
                    g=shape(f['geometry']);g=g if g.is_valid else g.buffer(0);k=1/layer['extent']/n
                    g=affine_transform(g,[k,0,0,k,x/n,y/n]).intersection(box(x/n,y/n,(x+1)/n,(y+1)/n))
                    if not g.is_empty:layers.setdefault(key,[]).append((f['properties'],place(g)))
    seatShape=place(project(home)).intersection(frame)
    near=seatShape.buffer(900/metres)
    m=lambda v:v/metres
    def area(key,test,small,tol):
        u=unary_union([g.buffer(.4) for p,g in layers.get(key,[]) if test(p)]).intersection(frame)
        return [q for p in parts(u) if p.geom_type=='Polygon' and p.area>small/metres**2 for q in parts(p.simplify(m(tol)))]
    def line(classes,short,tol,key='transportation',inside=None,snap=1):
        raw=[]
        for p,g in layers.get(key,[]):
            if p.get('class') in classes and not p.get('service') and not (p.get('ramp') and p['class']!='motorway'):
                raw+=[LineString([(round(a/snap)*snap,round(b/snap)*snap) for a,b in q.coords]) for q in parts(g) if q.geom_type=='LineString' and q.length>1]
        merged=linemerge(unary_union([q for q in raw if q.length])) if raw else LineString()
        cut=merged.intersection(inside or frame)
        pieces=[q for q in parts(cut) if q.geom_type=='LineString' and q.length]
        # Judge a road by the whole network it joins, so a short link between two long ones is never lost.
        blobs=parts(unary_union([q.buffer(2.5) for q in pieces]));tree=STRtree(blobs);total=[0]*len(blobs);at=[]
        for q in pieces:
            i=int(tree.query(Point(q.coords[0]),predicate='intersects')[0]);at.append(i);total[i]+=q.length
        return [q.simplify(m(tol)) for q,i in zip(pieces,at) if total[i]>m(short)]
    def path(items):
        out=[]
        def run(c,close):
            pts=[];[pts.append(p) for p in ((round(a),round(b)) for a,b in c) if not pts or pts[-1]!=p]
            if close and len(pts)<4 or len(pts)<2:return
            at=pts[0];out.append(f'M{at[0]} {at[1]}l')
            step=[]
            for p in pts[1:-1] if close else pts[1:]:
                dx,dy=p[0]-at[0],p[1]-at[1];step.append(f"{dx}{'' if dy<0 else ' '}{dy}");at=p
            out.append(''.join(t if i==0 or t[0]=='-' else ' '+t for i,t in enumerate(step))+('z' if close else ''))
        for g in items:
            for q in parts(g):
                if q.geom_type=='Polygon':[run(r.coords,True) for r in (q.exterior,*q.interiors)]
                elif q.geom_type=='LineString':run(q.coords,False)
        return ''.join(out)
    fine=150 if regional else 40 if extend else 12 if z==13 else 18
    neighbours=[] if extend else [place(project(g)).boundary.intersection(frame).difference(seatShape.buffer(6)) for k,g in shapes.items() if k!=seat and g.intersects(box(w,s,e,north))]
    paths={
     'water':area('water',lambda p:True,9000,fine),
     'wood':area('landcover',lambda p:p['class']=='wood',60000,fine*1.6),
     'grass':area('landcover',lambda p:p['class'] in('grass','wetland'),40000 if z==13 else 160000,fine*1.4),
     'town':area('landuse',lambda p:p.get('class') in('residential','suburb','neighbourhood'),60000,fine*1.6),
     'river':line({'river','canal'},500,fine,'waterway'),
     'rail':line({'rail'},2500,fine,snap=4),
     'minor':line({'tertiary'}|({'minor'} if z==13 else set()),900,fine,inside=near),
     'main':line({'primary','secondary'},1200,fine),
     'highway':line({'motorway','trunk'},1200,fine),
     'border':[q.simplify(m(25)) for g in neighbours for q in parts(g) if q.geom_type=='LineString'],
     'seat':[seatShape.simplify(m(10))]}
    if extend:
        target={} if regional else data['paths']
        for key,items in paths.items():
            if key in ('seat','border'):continue
            target[key]=target.get(key,'')+path(q.difference(inner) for q in items)
        if regional:data['region']={'bounds':[[s,w],[north,e]],'paths':target}
        else:data['coverage']=[[s,w],[north,e]]
        known={p[0] for p in data['places']}
        for p,g in sorted(layers['place'],key=lambda t:t[0].get('rank',15)):
            name=p.get('name')
            if not name or name in known or p.get('class') not in ('city','town','village','suburb') or not frame.contains(g) or inner.contains(g):continue
            lon,lat=unmerc((g.x-W/2)*unit+cx,(g.y-H/2)*unit+cy)
            data['places'].append([name,round(lat,5),round(lon,5),p.get('rank',15),0])
            known.add(name)
        json.dump(data,open(out,'w'),separators=(',',':'),ensure_ascii=False)
        print(seat,len(known),os.path.getsize(out))
        continue
    def latlon(p):
        lon,lat=unmerc(p.x*unit+x0,p.y*unit+y0);return round(lat,5),round(lon,5)
    seen={};[seen.setdefault(p['name'],[p['name'],*latlon(g),p.get('rank',15),int(seatShape.contains(g))]) for p,g in sorted(((p,g) for p,g in layers['place'] if p.get('class') in('suburb','town','village','city') and p.get('name')),key=lambda q:(not seatShape.contains(q[1]),q[0].get('rank',15))) if frame.contains(g)]
    data={'seat':seat,'w':W,'h':H,'bounds':[[s,w],[north,e]],'office':[office,*seen[office][1:3]],'places':list(seen.values()),'paths':{k:path(v) for k,v in paths.items()}}
    out=os.path.join(root,'local',seat+'.json');json.dump(data,open(out,'w'),separators=(',',':'),ensure_ascii=False)
    raw=open(out,'rb').read();print(seat,'%.1f m per unit'%metres,f'{W}x{H}',len(raw)//1024,'KB,',len(gzip.compress(raw))//1024,'KB compressed',data['office'],len(seen),'places',{k:len(v)//1024 for k,v in data['paths'].items()})
