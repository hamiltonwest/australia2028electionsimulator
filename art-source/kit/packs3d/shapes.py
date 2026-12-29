import json
from shapely.geometry import shape,Polygon,MultiPolygon
from shapely.ops import unary_union
from shapely import affinity
R='/home/claude/australia2028electionsimulator/'
C=json.load(open(R+'campaign-v2/collection/catalogue.json'))['cards'];st={c['seat']:c['pool'] for c in C if c.get('seat')}
G={}
norm=lambda s:s.replace("’","'").lower()
st={norm(k):v for k,v in st.items()};miss=[]
for f in json.load(open(R+'campaign-geography/seats-light.geojson'))['features']:
 k=st.get(norm(f['properties']['name']))
 if not k:miss.append(f['properties']['name']);continue
 G.setdefault(k,[]).append(shape(f['geometry']).buffer(.012))
print('miss',miss);out={}
import math
for k,g in G.items():
 u=unary_union(g).buffer(-.006);P=list(u.geoms) if u.geom_type=='MultiPolygon' else [u]
 big=max(p.area for p in P);P=[Polygon(p.exterior) for p in P if p.area>big*(.9 if k=='ACT' else .002) and (k!='TAS' or p.centroid.y>-45) ]
 lat=sum(p.centroid.y*p.area for p in P)/sum(p.area for p in P)
 u=affinity.scale(MultiPolygon(P),math.cos(math.radians(lat)),-1,origin=(0,0)).simplify(.02 if k!='ACT' else .003)
 a,b,c,d=u.bounds;s=1000/max(c-a,d-b);u=affinity.scale(affinity.translate(u,-a,-b),s,s,origin=(0,0))
 gs=u.geoms if u.geom_type=='MultiPolygon' else [u]
 out[k]=dict(w=round((c-a)*s),h=round((d-b)*s),d=''.join('M'+' '.join(f'{x:.1f} {y:.1f}' for x,y in p.exterior.coords)+'Z' for p in gs));print(k,out[k]['w'],out[k]['h'],len(out[k]['d']))
json.dump(out,open('states.json','w'))
