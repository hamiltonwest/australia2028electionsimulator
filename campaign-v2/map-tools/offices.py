"""Place each electorate office from map-tools/offices.txt on the map. Writes offices.json as [address, suburb, lat, lon, how].
how: "door" is the street number, "street" the right street in the right suburb, "suburb" the suburb centre.
Needs: pip install mapbox-vector-tile shapely, and booths.json exported as {seat: [[booth, lat, lon]]} for rough suburb positions.
Positions (c) OpenStreetMap contributors, ODbL, via OpenMapTiles and OpenFreeMap."""
import gzip,json,math,os,re,sys,tempfile,time,urllib.request
from collections import Counter
import mapbox_vector_tile as mvt
from shapely.geometry import Point,shape
from shapely.ops import unary_union,nearest_points
here=os.path.dirname(os.path.abspath(__file__));booths=json.load(open(sys.argv[1]))
head={'User-Agent':'campaign28-map-tools'}
def get(u):
    d=urllib.request.urlopen(urllib.request.Request(u,headers=head),timeout=40).read();return gzip.decompress(d) if d[:2]==b'\x1f\x8b' else d
T=json.loads(get('https://tiles.openfreemap.org/planet'))['tiles'][0];Z=14;N=2**Z
cache=os.path.join(tempfile.gettempdir(),'campaign28-tiles');os.makedirs(cache,exist_ok=True)
def xy(lat,lon):return (lon+180)/360*N,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*N
def ll(x,y):return math.degrees(math.atan(math.sinh(math.pi*(1-2*y/N)))),x/N*360-180
memo={}
def tile(x,y):
    if (x,y) in memo:return memo[x,y]
    f=os.path.join(cache,f'z14_{x}_{y}.pbf')
    if not os.path.exists(f):
        try:d=get(T.format(z=Z,x=x,y=y))
        except Exception:d=b''
        open(f,'wb').write(d);time.sleep(.02)
    d=open(f,'rb').read();t=mvt.decode(d,default_options={'y_coord_down':True}) if d else {}
    out={}
    for k in('transportation_name','housenumber','poi','place'):
        l=t.get(k);out[k]=[]
        for q in l['features'] if l else []:
            c=q['geometry'];s=1/l['extent']
            def m(v):return [x+v[0]*s,y+v[1]*s] if isinstance(v[0],(int,float)) else [m(w) for w in v]
            g=shape({'type':c['type'],'coordinates':m(c['coordinates'])})
            # One record can hold several buildings that share a number. Keep them apart.
            out[k]+=[(q['properties'],one) for one in (g.geoms if k in('housenumber','poi') and hasattr(g,'geoms') else [g])]
    memo[x,y]=out;return out
short={'st':'saint','mt':'mount'}
norm=lambda s:re.sub(r'[^a-z0-9 ]','',s.lower().replace("'",'')).strip()
def centre(seat,suburb):
    s=norm(suburb);best=[];mine=booths.get(seat) or booths['Grey']
    # Suburb names repeat between states, so only count a match close to this seat's own booths.
    close=lambda a,o:min((a-b[1])**2+((o-b[2])*.83)**2 for b in mine)<.3**2
    for k,bs in booths.items():
        for n,a,o in bs:
            b=norm(n.split('(')[0])
            if b==s or b.startswith(s+' ') or b==s.replace('mount ','mt ') or b.startswith(s.replace('mount ','mt ')+' '):close(a,o) and best.append((k!=seat,len(b),a,o))
    if best:return min(best)[2:]
    return sorted(b[1] for b in mine)[len(mine)//2],sorted(b[2] for b in mine)[len(mine)//2]
# Where no booth carries the suburb's name, or the wrong end of a long road is nearer.
hint={'Franklin':(-42.8720,147.3630),'Bennelong':(-33.7725,151.0820)}
out={};how=Counter();weak=[]
for line in open(os.path.join(here,'offices.txt')):
    if line[0]=='#' or not line.strip():continue
    seat,address,suburb,post=line.strip().split('|');lat,lon=hint.get(seat) or centre(seat,suburb);cx,cy=xy(lat,lon)
    last=address.split(', ')[-1];number=re.match(r'(?:\w+/)?(\d+)[A-Z]?(?:-(\d+))?\s+(.+)',last)
    corner=re.match(r'corner (.+) and (.+)',last);found=None;home=Point(cx,cy) if seat in hint else None
    for r in(1,2,4):
        ts=[tile(x,y) for x in range(int(cx)-r,int(cx)+r+1) for y in range(int(cy)-r,int(cy)+r+1)]
        for t in ts:
            for p,g in t['place']:
                if norm(p.get('name',''))==norm(suburb) and (home is None or g.distance(Point(cx,cy))<home.distance(Point(cx,cy))):home=g
        mid=home or Point(cx,cy)
        def street(name):
            g=[g for t in ts for p,g in t['transportation_name'] if norm(p.get('name',''))==norm(name)]
            return unary_union(g) if g else None
        if corner:
            a,b=street(corner[1]),street(corner[2])
            if a is not None and b is not None:
                p,q=nearest_points(a,b)
                if p.distance(q)<.1:found=(p,'door');break
        elif number:
            road=street(number[3])
            if road is not None:
                lo=int(number[1]);hi=int(number[2] or lo);near=[]
                for t in ts:
                    for p,g in t['housenumber']:
                        m=re.match(r'(\d+)',str(p.get('housenumber','')))
                        if m and lo<=int(m[1])<=hi and g.distance(road)<.035:near.append((g.distance(mid),g))
                if near and min(n for n,_ in near)<1.6:found=(min(near,key=lambda v:v[0])[1],'door');break
                if road.distance(mid)<.9 or r==4:found=(nearest_points(road,mid)[0],'street')
                if r>=2 and found:break
        if not found or found[1]!='door':
            for part in address.split(', '):
                hit=[g for t in ts for p,g in t['poi'] if len(part)>8 and not re.match(r'(Shop|Level|Suite|Unit|Ground|Tenan)',part) and norm(part) in norm(p.get('name') or '')]
                if hit:found=(min(hit,key=mid.distance).centroid,'door')
            if found and found[1]=='door':break
    if not found:found=(home or Point(cx,cy),'suburb')
    a,o=ll(found[0].centroid.x,found[0].centroid.y);out[seat]=[address,suburb,round(a,5),round(o,5),found[1]];how[found[1]]+=1
    if found[1]!='door':weak.append(f'{seat}: {address}, {suburb} ({found[1]})')
json.dump(out,open(os.path.join(here,'..','offices.json'),'w'),ensure_ascii=False,indent=0);print(len(out),how);print('\n'.join(weak))
