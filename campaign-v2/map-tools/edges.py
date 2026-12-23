"""Exact seat borders inside one seat's street map, so the party colours and the streets share one line. Outside it the light national shapes carry on.
Run from campaign-v2: python3 map-tools/edges.py [Seat ...] (no names: every playable seat)  ->  campaign-geography/edges/<Seat>.json"""
import glob,json,os,sys
import shapely
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from seatmap import merc,path,project
from shapely.affinity import affine_transform
from shapely.geometry import shape,box
from shapely.ops import unary_union
root='../campaign-geography'
load=lambda f:{x['properties']['name']:shape(x['geometry']).buffer(0) for x in json.load(open(root+'/'+f))['features']}
exact=light=None
parts=lambda g:[p for x in g.geoms for p in parts(x)] if hasattr(g,'geoms') else [g] if g.geom_type=='Polygon' else []
def edges(seat):
    global exact,light
    if exact is None:exact,light=load('seats.geojson'),load('seats-light.geojson')
    art=json.load(open(root+'/local/'+seat+'.json'));b=art['bounds'];(s,w),(n,e)=b
    frame=box(w,s,e,n);out={}
    seen={k:g for k,g in exact.items() if g.intersects(frame)}
    # Neighbours are simplified together, so a shared border stays shared.
    if max(e-w,n-s)>1.6:seen=dict(zip(seen,shapely.coverage_simplify(list(seen.values()),max(e-w,n-s)/5000)))
    for name,g in seen.items():
        # Join a hair past the cut, so the two halves close up.
        whole=unary_union([light[name].difference(frame),g.intersection(frame.buffer(.0002))])
        out[name]=[[[[round(x,5),round(y,5)] for x,y in r.coords] for r in (p.exterior,*p.interiors)] for p in parts(whole) if p.area>1e-7]
    # The street map's own outline of the seat comes from the same shape.
    (x0,y0),(x1,_)=merc(w,n),merc(e,s);k=art['w']/(x1-x0)
    own=unary_union([p for p in parts(seen[seat]) if p.intersects(frame)])
    art['paths']['seat']=path([affine_transform(project(own),[k,0,0,k,-x0*k,-y0*k])])
    json.dump(art,open(root+'/local/'+seat+'.json','w'),separators=(',',':'),ensure_ascii=False)
    # Dashed area lines only run inside the seat. Along its border they would drift beside the exact outline.
    name=root+'/play/'+seat+'.json';play=json.load(open(name));A=play['areas']['areas']
    from shapely.geometry import LineString,Polygon
    from shapely.ops import linemerge
    drift=max(.0016,max(e-w,n-s)/700);rim=own.boundary.buffer(drift);drawn=None
    for a in A:
        rings=unary_union([LineString(r) for r in a['shape'] if len(r)>2]);swapped=affine_transform(rings,[0,1,1,0,0,0]).intersection(own).difference(rim)
        if drawn is not None:swapped=swapped.difference(drawn)
        drawn=swapped.buffer(drift*.6) if drawn is None else unary_union([drawn,swapped.buffer(drift*.6)])
        merged=linemerge(swapped) if swapped.geom_type=='MultiLineString' else swapped
        a['edge']=[[[round(y,5),round(x,5)] for x,y in l.coords] for l in (merged.geoms if hasattr(merged,'geoms') else [merged]) if l.geom_type=='LineString' and l.length>drift*1.5]
    json.dump(play,open(name,'w'),separators=(',',':'),ensure_ascii=False)
    os.makedirs(root+'/edges',exist_ok=True);file=root+'/edges/'+seat+'.json'
    json.dump({'bounds':b,'seats':out},open(file,'w'),separators=(',',':'),ensure_ascii=False);print(seat,len(out),'seats',os.path.getsize(file)//1024,'KB')
if __name__=='__main__':
    for seat in sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(root+'/play/*.json')):edges(seat)
