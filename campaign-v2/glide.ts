// One continuous zoom for the beta map. Every wheel notch, trackpad pinch and zoom button moves a single target and the
// camera eases after it, keeping the point under the cursor still. Leaflet's own wheel zoom hops a step at a time.
import L from 'leaflet'
type Inner=L.Map&{_move:(c:L.LatLng,z:number,data?:unknown)=>void,_moveStart:(zoom:boolean,quiet?:boolean)=>void,_moveEnd:(zoom:boolean)=>void,_stop:()=>void}
export type Glide={by:(steps:number,at?:L.Point)=>void,stop:()=>void,off:()=>void}
const gliders=new WeakMap<L.Map,Glide>()
export const stopGlide=(m:L.Map)=>gliders.get(m)?.stop()
type View={zoom:number,center:L.LatLng}
export function glide(map:L.Map,{settle,aim,still,whole}:{settle:()=>void,aim:(view:View)=>void,still:()=>boolean,whole:()=>View}):Glide{
 const m=map as Inner,box=m.getContainer()
 let frame=0,last=0,moving=false,began=0
 // The move runs from one view to another about a fixed point, so the map never swings sideways as it zooms.
 let from={zoom:0,at:L.point(0,0)},to={zoom:0,at:L.point(0,0)}
 const world=(p:L.LatLng)=>m.project(p,0),wide=(z:number)=>2**-z
 const centreAt=(z:number)=>{
  const a=wide(from.zoom),b=wide(to.zoom),t=Math.abs(b-a)<1e-9?1:(wide(z)-a)/(b-a)
  return m.unproject(from.at.add(to.at.subtract(from.at).multiplyBy(t)),0)
 }
 const end=()=>{cancelAnimationFrame(frame);if(!moving)return;moving=false;box.classList.remove('gliding','far');m._moveEnd(true)}
 const tick=(now:number)=>{
  const dt=Math.min(50,now-last);last=now
  const z=m.getZoom(),left=to.zoom-z,close=Math.abs(left)<.004
  // A hard fling eases out over a moment instead of jumping, so the pictures keep up.
  const most=dt*.0105,next=close?to.zoom:z+Math.max(-most,Math.min(most,left*(1-Math.exp(-dt/85))))
  m._move(centreAt(next),next,{glide:true})
  // Place names would pile up on a long zoom. They step aside and return when it stops.
  if(Math.abs(next-began)>.6)box.classList.add('far')
  if(close)end();else frame=requestAnimationFrame(tick)
 }
 const by=(steps:number,at?:L.Point)=>{
  const size=m.getSize()
  if(!size.x||!size.y)return
  const now=m.getZoom(),all=whole(),least=Math.min(now,Math.max(m.getMinZoom(),all.zoom))
  const zoom=Math.max(least,Math.min(m.getMaxZoom(),(moving?to.zoom:now)+steps))
  if(Math.abs(zoom-now)<.002)return
  if(!moving){settle();m._stop();began=now}
  const point=at??size.divideBy(2),held=m.containerPointToLatLng(point)
  let centre=m.project(held,zoom).subtract(point.subtract(size.divideBy(2))).divideBy(2**zoom)
  // Zooming out settles on the whole country, framed, wherever the cursor is.
  if(zoom<now){const t=Math.max(0,Math.min(1,(all.zoom+1.8-zoom)/1.8));centre=centre.add(world(all.center).subtract(centre).multiplyBy(t*t*(3-2*t)))}
  from={zoom:now,at:world(m.getCenter())};to={zoom,at:centre}
  const view={zoom,center:m.unproject(centre,0)}
  aim(view)
  if(still()){m.setView(view.center,zoom,{animate:false});return}
  if(moving)return
  moving=true;box.classList.add('gliding');m._moveStart(true);last=performance.now()
  frame=requestAnimationFrame(tick)
 }
 const wheel=(e:WheelEvent)=>{
  e.preventDefault()
  const px=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?box.clientHeight:1)
  // A trackpad pinch arrives as small wheel steps with Ctrl held.
  by(-Math.max(-1.2,Math.min(1.2,px*(e.ctrlKey?.012:.0055))),m.mouseEventToContainerPoint(e))
 }
 box.addEventListener('wheel',wheel,{passive:false})
 box.addEventListener('pointerdown',end)
 const g={by,stop:end,off(){cancelAnimationFrame(frame);moving=false;box.removeEventListener('wheel',wheel);box.removeEventListener('pointerdown',end);gliders.delete(map)}}
 gliders.set(map,g)
 return g
}
