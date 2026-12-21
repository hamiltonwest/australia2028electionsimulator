"""Build campaign areas for the five local seats: named groups of suburbs, their shapes, sizes and which are near the electorate office.
Run from campaign-v2: python3 map-tools/areas.py  ->  areaData.ts"""
import json,re,subprocess
from shapely.geometry import shape,Point,MultiPoint,mapping
from shapely.ops import voronoi_diagram,unary_union
AREAS={
 'Dickson':{'Strathpine':['Strathpine','Brendale','Bray Park','Lawnton','Warner'],
  'Petrie':['Petrie','Kallangur','Murrumba Downs','Joyner','Whiteside','Kurwongbah'],
  'Albany Creek':['Albany Creek','Eatons Hill','Bridgeman Downs','Cashmere'],
  'The Hills':['Arana Hills','Everton Hills','Ferny Hills','Bunya'],
  'Samford Valley':['Samford Valley','Samford Village','Highvale','Mount Nebo','Clear Mountain'],
  'Dayboro':['Dayboro']},
 'Grayndler':{'Marrickville':['Marrickville','Sydenham','Tempe','St Peters','Dulwich Hill'],
  'Stanmore':['Enmore','Stanmore','Petersham','Lewisham'],
  'Leichhardt':['Leichhardt','Annandale','Haberfield'],
  'Ashfield':['Ashfield','Summer Hill','Ashbury'],
  'Canterbury':['Canterbury','Hurlstone Park'],
  'Croydon Park':['Croydon Park','Enfield','Burwood Heights']},
 'Rankin':{'Logan Central':['Logan Central','Woodridge','Kingston','Slacks Creek'],
  'Springwood':['Springwood','Rochedale South','Daisy Hill','Underwood','Meadowbrook'],
  'Browns Plains':['Browns Plains','Hillcrest','Regents Park','Heritage Park'],
  'Calamvale':['Calamvale','Algester','Parkinson','Stretton','Drewvale'],
  'Crestmead':['Crestmead','Marsden','Berrinba','Karawatha']},
 'Sydney':{'The City':['Haymarket','Barangaroo','Millers Point','The Rocks','Dawes Point'],
  'Balmain':['Balmain','Balmain East','Birchgrove','Rozelle','Lilyfield'],
  'Glebe':['Glebe','Forest Lodge','Pyrmont','Ultimo','Camperdown'],
  'Newtown':['Newtown','Erskineville','Darlington','Chippendale','Eveleigh'],
  'Redfern':['Redfern','Surry Hills','Waterloo'],
  'Green Square':['Alexandria','Zetland','Rosebery','Beaconsfield']},
 'Corio':{'Geelong':['Geelong','Geelong West','Newtown','Manifold Heights','South Geelong','East Geelong','Drumcondra'],
  'Norlane':['Norlane','Corio','North Shore','North Geelong','Bell Park','Rippleside'],
  'Belmont':['Belmont','Highton','Wandana Heights'],
  'Whittington':['Whittington','Newcomb','Thomson','St Albans Park','Breakwater'],
  'Hamlyn Heights':['Hamlyn Heights','Herne Hill','Bell Post Hill','Fyansford','Batesford'],
  'Lara':['Lara','Little River'],
  'Bannockburn':['Bannockburn','Anakie','Moorabool']}}
src=open('places.ts').read()
P=json.loads(subprocess.run(['node','-e',"const t=require('fs').readFileSync('places.ts','utf8');const j=t.slice(t.indexOf('{',t.indexOf('places:Record')),t.indexOf('\\n}\\n')+2);console.log(JSON.stringify(eval('('+j+')')))"],capture_output=True,text=True).stdout)
t=open('../assets/js/booths-2025.js').read();B=json.loads(t[t.index('{'):t.rindex('}')+1])
seats={f['properties']['name']:shape(f['geometry']) for f in json.load(open('../campaign-geography/seats.geojson'))['features']}
offices=json.load(open('offices.json'))
out={}
for seat,groups in AREAS.items():
 border=seats[seat].buffer(0)
 sub={n:(lat,lon) for n,lat,lon in P[seat]['places']}
 names=list(groups);member={s:k for k,a in enumerate(names) for s in groups[a]}
 missing=set(sub)-set(member);assert not missing,(seat,missing)
 pts=MultiPoint([Point(lon,lat) for n,(lat,lon) in sub.items()])
 cells=voronoi_diagram(pts,envelope=border.buffer(.3))
 owner=[[] for _ in names]
 for cell in cells.geoms:
  n=next(n for n,(lat,lon) in sub.items() if cell.contains(Point(lon,lat)))
  owner[member[n]].append(cell)
 polys=[unary_union(c).intersection(border) for c in owner]
 def nearest(lat,lon):
  n=min(sub,key=lambda s:(sub[s][0]-lat)**2+(sub[s][1]-lon)**2);return member[n]
 of={}
 for kind in ('places','centres','booths'):
  for row in P[seat][kind]:
   of[row[0]]=nearest(row[1],row[2])
 outside=sorted(row[0] for row in P[seat]['centres'] if len(row)>4 and row[4])
 votes=[0]*len(names)
 for b in B[seat]['b']:
  if b[4]==1 and b[0] is not None:votes[nearest(b[0],b[1])]+=b[2]
 total=sum(votes);n=len(names)
 size=['large' if v/total>=1.3/n else 'small' if v/total<=.6/n else 'medium' for v in votes]
 o=offices[seat];home=next(k for k,p in enumerate(polys) if p.buffer(.002).contains(Point(o[3],o[2])))
 near=[k==home or polys[k].buffer(.0015).intersects(polys[home]) for k in range(n)]
 def ring(g):
  g=g.simplify(.0012)
  gs=list(g.geoms) if g.geom_type=='MultiPolygon' else [g]
  return [[[round(y,4),round(x,4)] for x,y in p.exterior.coords] for p in gs if p.area>1e-6]
 label=[[round(p.representative_point().y,4),round(p.representative_point().x,4)] for p in polys]
 out[seat]={'areas':[{'name':a,'size':size[k],'share':round(votes[k]/total,3),'near':near[k],'label':label[k],'shape':ring(polys[k])} for k,a in enumerate(names)],'home':home,'of':of,'outside':outside}
 print(seat,'office in',names[home],'|',', '.join(f"{a} {size[k]} {votes[k]/total:.0%}{'' if near[k] else ' FAR'}" for k,a in enumerate(names)))
open('areaData.ts','w').write('// Generated by map-tools/areas.py from places.ts, AEC 2025 booth votes and seat boundaries. Do not edit by hand.\n'
 'export type AreaSize=\'large\'|\'medium\'|\'small\'\n'
 'export type AreaRow={name:string,size:AreaSize,share:number,near:boolean,label:[number,number],shape:[number,number][][]}\n'
 'export const areaData:Record<string,{areas:AreaRow[],home:number,of:Record<string,number>,outside:string[]}>='+json.dumps(out,separators=(',',':'))+'\n')
