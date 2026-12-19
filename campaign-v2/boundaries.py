"""Run from the repository root. Optional argument is a saved ABS GeoJSON response."""
import json, sys, urllib.request, pathlib
url='https://geo.abs.gov.au/arcgis/rest/services/ASGS2025/CED/MapServer/1/query?where=1%3D1&outFields=ced_name_2025&returnGeometry=true&outSR=4326&maxAllowableOffset=0.0003&geometryPrecision=5&f=geojson'
source=json.load(open(sys.argv[1]) if len(sys.argv)>1 else urllib.request.urlopen(url))
data=json.loads(pathlib.Path('assets/js/sim-data.js').read_text().split('window.SIM=')[1].strip().rstrip(';'))
names={s['n'] for s in data['DATA']['seats']}
keep=[]
for f in source['features']:
    n=f['properties']['ced_name_2025']
    if n=='Grey': n="O'Donoghue"
    if n in names:
        f['properties']={'name':n}
        assert f['geometry']
        keep.append(f)
assert len(keep)==150 and {f['properties']['name'] for f in keep}==names
pathlib.Path('campaign-geography').mkdir(exist_ok=True)
pathlib.Path('campaign-geography/seats.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=keep),separators=(',',':')))
