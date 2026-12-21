"""Extract the two clip.py archives as per-seat, on-demand web layers."""
import json, sys, zipfile
from pathlib import Path
from shapely.geometry import shape
base=Path('../campaign-geography')
seats={f['properties']['name'] for f in json.loads((base/'seats.geojson').read_text())['features']}
assert len(seats)==150
for layer,archive in zip(('SAL','POA'),sys.argv[1:],strict=True):
 folder=base/layer
 folder.mkdir(exist_ok=True)
 with zipfile.ZipFile(archive) as z:
  for seat in sorted(seats):
   raw=z.read(f'{layer}/{seat}.geojson')
   rows=json.loads(raw)['features']
   assert rows and any(not f['properties']['review'] for f in rows),seat
   for f in rows:
    p=f['properties']
    assert p['seat']==seat and len(p['code'])==(4 if layer=='POA' else 5)
    g=shape(f['geometry'])
    assert g.is_valid and g.area>0
   (folder/(seat+'.geojson')).write_bytes(raw)
  (folder/'README.txt').write_bytes(z.read('README.txt'))
 print(layer,len(seats))
