"""Run from campaign-v2 with Python 3, shapely 2.2 and pyshp 3.2. Pass SAL/POA, source ZIP, output ZIP."""
import json,sys,shapefile,shapely as s,zipfile,io,csv,math
from shapely.geometry import shape,box,mapping
from pathlib import Path
from collections import defaultdict
kind,source,out=sys.argv[1:]
assert kind in ['SAL','POA']
features=json.load(open('../campaign-geography/seats.geojson'))['features']
seats={f['properties']['name']:shape(f['geometry']).buffer(0) for f in features}
state={x['n']:x['st'] for x in json.loads(Path('../assets/js/sim-data.js').read_text().split('window.SIM=')[1].strip().rstrip(';'))['DATA']['seats']}
assert len(seats)==150 and set(seats)==set(state)
tree=s.STRtree(list(seats.values()))
names=list(seats)
s.prepare(list(seats.values()))
def polys(g):
 if g.geom_type=='Polygon':
  if g.area:yield g
 elif hasattr(g,'geoms'):
  for c in g.geoms:yield from polys(c)
groups=defaultdict(list)
r=shapefile.Reader(source)
for item in r.iterShapeRecords():
 if not item.shape.shapeType:continue
 code,name=item.record[:2]
 g=shape(item.shape.__geo_interface__)
 if not g.is_valid:g=s.make_valid(g)
 for i in tree.query(g):
  seat=names[i]
  border=seats[seat]
  if not border.intersects(g):continue
  clip=g if border.contains(g) else border.intersection(g)
  if not clip.area:continue
  # Approximate share of the original ABS feature, never an estimate of voters.
  fraction=clip.area/g.area
  small=clip.area*12364*math.cos(math.radians(clip.centroid.y))<0.01
  reduced=s.set_precision(clip.simplify(.00018),.00001)
  pieces=list(polys(reduced))
  if not pieces:continue
  region=pieces[0] if len(pieces)==1 else s.unary_union(pieces)
  if not region.is_valid:region=region.buffer(0)
  if not region.area:continue
  props=dict(seat=seat,state=state[seat],code=code,name=name,part=round(fraction,6),review=small or fraction<.001)
  groups[seat].append(dict(type='Feature',properties=props,geometry=mapping(s.orient_polygons(region))))
assert set(groups)==set(seats)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 f=io.StringIO()
 w=csv.DictWriter(f,fieldnames=list(props))
 w.writeheader()
 for seat,rows in sorted(groups.items()):
  z.writestr(kind+'/'+seat+'.geojson',json.dumps(dict(type='FeatureCollection',features=rows),separators=(',',':'),ensure_ascii=False))
  w.writerows([feature['properties'] for feature in rows])
 z.writestr('index.csv',f.getvalue())
 z.write(__file__,'clip.py')
 z.writestr('README.txt',f'''Australia 2028 campaign map study | {kind} | 150 House electorates
One GeoJSON file per simulator seat. Load just the selected seat. Coordinates use longitude then latitude. Preserve codes as strings, including leading zeroes. The CSV links ABS codes and seat names. An ABS area may span multiple seats.
SAL = Suburbs and Localities. POA = Postal Areas, statistical approximations of postcodes. These are not current postal delivery boundaries or official electoral maps.
The source is ABS ASGS Edition 3 {kind} 2021 GDA2020, clipped to the simulator's simplified 2025 Commonwealth Electoral Divisions. Grey is named O'Donoghue in this dataset. GDA2020 coordinates treated as equivalent to WGS84 at game scale. Simplification at 0.00018 degrees and rounding to five decimals may cause small gaps or overlaps. Tiny boundary fragments can be artefacts. Review=true flags intersections under about 1 hectare or 0.1% of the ABS feature. Part is approximate share of the source shape by degree area. Neither field estimates population or votes.
Use AEC booth counts for gameplay weights. Group neighbouring localities before presenting them as campaign regions. No live game behaviour is changed.
Adapted from Australian Bureau of Statistics data, © Commonwealth of Australia, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files/{kind}_2021_AUST_GDA2020_SHP.zip
https://github.com/hamiltonwest/australia2028electionsimulator/blob/f0070bb/campaign-geography/seats.geojson
To reproduce, from campaign-v2 run python3 clip.py {kind} input.zip output.zip
''')
print(kind,len(groups),sum(map(len,groups.values())))
