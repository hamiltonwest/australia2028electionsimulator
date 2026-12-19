"""Reduce the adapted ABS divisions to a national overview. Run from campaign-v2."""
import json
from pathlib import Path

def outline(ring):
    # Roughly one unit per 10 km. Skip outlying territories outside this inset.
    return [(round((x-112)*9),round((-y-9)*10)) for x,y in ring if 112<=x<=155 and -45<=y<=-9]

def area(points):
    return abs(sum(x*y2-y*x2 for (x,y),(x2,y2) in zip(points,points[1:]+points[:1])))

def path(points):
    reduced=[]
    for x,y in points:
        if not reduced or (x,y)!=reduced[-1]:
            reduced.append((x,y))
    return 'M'+' '.join(f'{x},{y}' for x,y in reduced)+'Z'

overview={}
for feature in json.loads(Path('../campaign-geography/seats.geojson').read_text())['features']:
    geo=feature['geometry']
    polygons=[geo['coordinates']] if geo['type']=='Polygon' else geo['coordinates']
    rings=[outline(poly[0]) for poly in polygons]
    main=max(rings,key=area)
    # Use the closest boundary point to the centre so a marker stays on the division.
    mid=lambda a:(min(a)+max(a))/2
    cx,cy=map(mid,zip(*main))
    x,y=min(main,key=lambda p:(p[0]-cx)**2+(p[1]-cy)**2)
    overview[feature['properties']['name']]={'x':x,'y':y,'d':''.join(path(r) for r in rings if r is main or area(r)>6)}
assert len(overview)==150
Path('swing-map.json').write_text(json.dumps(overview,indent=1)+'\n')
