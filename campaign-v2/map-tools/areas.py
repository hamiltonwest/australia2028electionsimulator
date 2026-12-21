"""Build campaign areas for the five local seats: named groups of suburbs, their shapes, sizes and which are near the electorate office.
Run from campaign-v2: python3 map-tools/areas.py  ->  areaData.ts"""
import json,subprocess
from shapely.geometry import shape,Point
from shapely.ops import unary_union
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
 'Sydney':{'The City':['Sydney','Haymarket','Barangaroo','Millers Point','The Rocks','Dawes Point'],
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
P=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {places} from './places.ts'; console.log(JSON.stringify(places))"]))
t=open('../assets/js/booths-2025.js').read();B=json.loads(t[t.index('{'):t.rindex('}')+1])
offices=json.load(open('offices.json'))
out={}
for seat,groups in AREAS.items():

 sub={n:(lat,lon) for n,lat,lon in P[seat]['places']}
 names=list(groups);member={s:k for k,a in enumerate(names) for s in groups[a]}
 missing=set(sub)-set(member);assert not missing,(seat,missing)
 # Keep the campaign designer's anchor suburbs. Assign each remaining locality
 # as a whole to the closest anchor, including small pieces split by a seat line.
 anchors=[(member[n],Point(lon,lat)) for n,(lat,lon) in sub.items()]
 def closest(pt):
  return min(anchors,key=lambda a:a[1].distance(pt))[0]
 owner=[[] for _ in names]
 codes={}
 data=json.load(open('../campaign-geography/SAL/'+seat+'.geojson'))
 for f in data['features']:
  props=f['properties']
  g=shape(f['geometry'])
  base=props['name'].split(' (')[0]
  index=member.get(base,closest(g.representative_point()))
  codes[props['code']]=index
  owner[index].append(g)
 # Close hairline gaps left by simplifying adjoining boundaries independently.
 polys=[unary_union(p).buffer(.00012).buffer(-.00012) for p in owner]
 assert all(p.area>0 for p in polys)
 def nearest(lat,lon):
  pt=Point(lon,lat)
  return min(range(len(polys)),key=lambda k:polys[k].distance(pt))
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
 o=offices[seat];home=nearest(o[2],o[3])
 near=[k==home or polys[k].buffer(.0015).intersects(polys[home]) for k in range(n)]
 def parts(g):
  return list(g.geoms) if g.geom_type=='MultiPolygon' else [g]
 def ring(g):
  return [[[round(y,5),round(x,5)] for x,y in r.coords] for p in parts(g.simplify(.00038))
          if p.area>1e-7 for r in [p.exterior,*p.interiors]]
 # Place labels in the main settlement even if distant islands share the seat.
 label=[]
 for k,p in enumerate(polys):
  point=max(parts(p),key=lambda q:(sum(q.covers(t) for j,t in anchors if j==k),q.area)).representative_point()
  label.append([round(point.y,5),round(point.x,5)])
 assert total>0 and all(votes),(seat,votes)
 out[seat]={'areas':[{'name':a,'size':size[k],'share':round(votes[k]/total,3),'near':near[k],'label':label[k],'shape':ring(polys[k])} for k,a in enumerate(names)],'home':home,'localities':codes,'of':of,'outside':outside}
 print(seat,'office in',names[home],'|',', '.join(f"{a} {size[k]} {votes[k]/total:.0%}{'' if near[k] else ' FAR'}" for k,a in enumerate(names)))
open('areaData.ts','w').write('// Generated by map-tools/areas.py from ABS 2021 SAL clipped to 2025 CED, places.ts and AEC 2025 booth votes. Do not edit by hand.\n'
 'export type AreaSize=\'large\'|\'medium\'|\'small\'\n'
 'export type AreaRow={name:string,size:AreaSize,share:number,near:boolean,label:[number,number],shape:[number,number][][]}\n'
 'export const areaData:Record<string,{areas:AreaRow[],home:number,localities:Record<string,number>,of:Record<string,number>,outside:string[]}>='+json.dumps(out,separators=(',',':'))+'\n')
