import L from 'leaflet'
import {Studio} from './artStudio'
import type {Layers,Shot} from './artPaint'
import type {Land,SeatShot} from './seatPaint'

// The illustrated map of a local seat, drawn like a printed campaign map. map-tools/local.py prepares the files.
// One picture a little larger than the window is repainted after each move, on a background thread (artStudio.ts).
// Until it arrives the last picture keeps moving and scaling with the map, so the page never waits.
export type Art={seat:string,w:number,h:number,cuts?:number[][],bounds:[[number,number],[number,number]],coverage?:L.LatLngBoundsLiteral,chunks?:Partial<Record<Layers,number[][]>>,region?:{bounds:L.LatLngBoundsLiteral,paths:Partial<Record<Layers,string>>},office:[string,number,number],places:[name:string,lat:number,lon:number,rank:number,inside:0|1][],paths:Record<Layers,string>}
type Box=[[number,number],[number,number]]
/** Exact borders for a seat and its neighbours inside its street map, so the party colours meet the streets on one line. */
export const loadEdges=(seat:string)=>fetch('../campaign-geography/edges/'+encodeURIComponent(seat)+'.json?v=1').then(r=>{if(!r.ok)throw Error('No edges');return r.json() as Promise<{bounds:Box,seats:Record<string,number[][][][]>}>})
/** The parts of [lat,lon] lines outside a box. The light state borders stop where the exact seat borders take over. */
export const outsideOf=(lines:[number,number][][],[[s,w],[n,e]]:Box)=>lines.flatMap(l=>{
 const out:[number,number][][]=[];let run:[number,number][]=[]
 for(const p of l){if(p[0]>s&&p[0]<n&&p[1]>w&&p[1]<e){if(run.length>1)out.push(run);run=[]}else run.push(p)}
 if(run.length>1)out.push(run)
 return out
})
const loaded=new Map<string,Promise<Art>>()
export function loadArt(seat:string){
 if(!loaded.has(seat)){
  const job=fetch('../campaign-geography/local/'+seat+'.json?v=4').then(r=>{if(!r.ok)throw Error('No map');return r.json() as Promise<Art>})
  job.catch(()=>loaded.delete(seat))
  loaded.set(seat,job)
 }
 return loaded.get(seat)!
}
// Four levels of continuous fading, independent of viewport size.
function detailAt(zoom:number){
 const t=Math.max(0,Math.min(1,(zoom-5.2)/4))
 return t*t*(3-2*t)
}
type Inner=Omit<L.Map,never>&{_latLngBoundsToNewLayerBounds:(b:L.LatLngBounds,zoom:number,center:L.LatLng)=>L.Bounds,_animatingZoom?:boolean}
type View={zoom:number,center:L.LatLng}
type Image={width:number,height:number}&CanvasImageSource
/** What a layer needs to paint one view. */
type Frame={zoom:number,w:number,h:number,px:number,corner:L.Point,box:L.LatLngBounds,window:L.LatLngBounds,compact:boolean,soft:number}
/** A canvas that takes finished pictures whole. Copying one across first costs a frame on a large screen. */
export function easel(className:string){
 const canvas=document.createElement('canvas');canvas.className=className;canvas.setAttribute('aria-hidden','true')
 const whole=canvas.getContext('bitmaprenderer')
 return {canvas,put(p:Image){
  if(whole&&'close' in p){whole.transferFromImageBitmap(p as ImageBitmap);return}
  if(whole){createImageBitmap(p as HTMLCanvasElement).then(b=>whole.transferFromImageBitmap(b));return}
  canvas.width=p.width;canvas.height=p.height;canvas.getContext('2d')!.drawImage(p,0,0)
 }}
}
/** One picture a little larger than the window. It slides and scales with the map, and is repainted in the background once
 *  the map knows where it is going. Nothing is painted on the page while the map moves. */
abstract class Picture extends L.Layer{
 protected canvas:HTMLCanvasElement
 private put:(p:Image)=>void
 protected box?:L.LatLngBounds
 protected zoom=-1
 private ready?:{picture:Image,box:L.LatLngBounds,zoom:number,w:number,h:number}
 private asked?:{box:L.LatLngBounds,zoom:number,look:string}
 private ticket=0
 private last=0
 /** Called once, when the first picture is on screen or there is nothing to paint here. */
 first?:()=>void
 private begun(){this.first?.();this.first=undefined}
 protected look=''
 protected constructor(className:string,private pane:string,private order:string){
  super()
  const e=easel(className+' leaflet-zoom-animated');this.canvas=e.canvas;this.put=e.put
 }
 protected abstract studio:Studio
 protected abstract wanted(zoom:number,window:L.LatLngBounds):boolean
 protected abstract shot(f:Frame):Shot|SeatShot
 protected moved(_zoom:number,_settled:boolean,_near?:boolean){}
 protected repaint(look:string){if(look!==this.look){this.look=look;if(this.canvas.isConnected)this.request()}}
 onAdd(map:L.Map){
  const pane=map.getPane(this.pane)??map.createPane(this.pane)
  pane.style.zIndex=this.order
  pane.style.pointerEvents='none'
  pane.append(this.canvas)
  const s=map.getSize()
  if(!s.x||!s.y)requestAnimationFrame(()=>{if(this._map){this._map.invalidateSize({animate:false});this.request()}})
  else this.request()
  return this
 }
 onRemove(){this.ticket++;this.studio.close();this.canvas.remove();return this}
 getEvents(){return {move:()=>{
  // Repaint only when a pan approaches the edge of the picture.
  const map=this._map
  if(map.getZoom()===this.zoom&&!this.box?.contains(map.getBounds().pad(.08)))this.request()
 },moveend:()=>{this.show();this.request()},zoomend:()=>{this.show(true);this.request()},resize:()=>{this.asked=undefined;this.request()},zoom:(event:L.LeafletEvent)=>{
  const m=this._map,z=m.getZoom()
  // A pinch repaints as it goes, a little wider than needed when pulling out. A glide has already asked for the view it is heading to.
  if('pinch' in event&&(Math.abs(z-this.zoom)>.34||!this.box?.contains(m.getBounds().pad(.05))))this.request({zoom:z<this.last?z-.28:z,center:m.getCenter()})
  this.last=z
  this.show()
  this.scaleTo(z,m.getCenter())
 },zoomanim:(event:L.LeafletEvent)=>{
  const e=event as L.ZoomAnimEvent
  this.scaleTo(e.zoom,e.center)
 }}}
 /** Start painting the view a zoom is heading to. While one picture is being painted only the latest request is kept. */
 aim(view:View){if(this._map)this.request(view)}
 // Pinch, glide and animated zoom all scale from the last painted picture.
 protected scaleTo(zoom:number,center:L.LatLng){
  if(!this.box||this.zoom<0)return
  this.moved(zoom,false)
  const map=this._map as Inner
  L.DomUtil.setTransform(this.canvas,map._latLngBoundsToNewLayerBounds(this.box,zoom,center).min!,map.getZoomScale(zoom,this.zoom))
 }
 /** Swap in a finished picture once it covers the window. A closer picture waits until the map is close enough. */
 private show(settled=false){
  const next=this.ready,map=this._map as Inner
  if(!next||!map)return
  if(map._animatingZoom){map.once('zoomend',()=>this.show(settled));return}
  if(!settled&&this.box&&this.zoom>=0&&!next.box.contains(map.getBounds()))return
  this.ready=undefined
  const c=this.canvas
  c.style.width=next.w+'px';c.style.height=next.h+'px'
  this.put(next.picture)
  this.box=next.box;this.zoom=next.zoom
  c.style.display=''
  this.scaleTo(map.getZoom(),map.getCenter())
  this.begun()
 }
 protected frameAt(zoom:number,middle:L.Point,window:L.LatLngBounds,most=9e6):Frame{
  const map=this._map,size=map.getSize(),compact=size.x<=600,margin=compact?.44:.24
  const w=Math.round(size.x*(1+margin*2)),h=Math.round(size.y*(1+margin*2))
  // As sharp as the screen, up to a size any graphics chip moves easily.
  const px=Math.min(2,devicePixelRatio||1,Math.sqrt(most/(w*h)))
  const corner=L.point(middle.x-w/2,middle.y-h/2)
  return {zoom,w,h,px,corner,box:L.latLngBounds(map.unproject(corner,zoom),map.unproject(corner.add([w,h]),zoom)),window,compact,soft:size.x*.05}
 }
 protected request(view?:View){
  const map=this._map,size=map?.getSize()
  if(!size?.x||!size.y)return
  const zoom=view?.zoom??map.getZoom(),middle=map.project(view?.center??map.getCenter(),zoom)
  const at=(x:number,y:number)=>map.unproject(L.point(middle.x+x,middle.y+y),zoom)
  const window=L.latLngBounds(at(-size.x/2,-size.y/2),at(size.x/2,size.y/2)),near=this.wanted(zoom,window)
  if(!view){
   this.moved(zoom,true,near)
   if(!near){this.canvas.style.display='none';this.zoom=-1;this.asked=this.ready=undefined;this.ticket++;this.begun();return}
  }else if(!near)return
  // A short pan is still covered by the last picture, painted or on its way.
  const fits=(p?:{box?:L.LatLngBounds,zoom:number})=>!!p?.box&&Math.abs(p.zoom-zoom)<.004&&p.box.contains(window.pad(.07))
  if(this.asked?.look===this.look&&fits(this.asked))return
  const f=this.frameAt(zoom,middle,window),{w,h,box}=f
  this.asked={box,zoom,look:this.look}
  const ticket=this.ticket
  // A picture that was overtaken by a newer request is still worth showing if it covers the window.
  this.studio.shoot(this.shot(f),picture=>{
   if(ticket!==this.ticket||!this._map){if('close' in picture)picture.close();return}
   this.ready={picture,box,zoom,w,h}
   this.show(this._map.getZoom()===zoom)
  })
 }
}
/** Heights at which the seat's streets are kept ready, so a fast zoom always has a picture close to the right size. */
const ladder=[7.2,8.4,9.6,10.8,12]
export class ArtLayer extends Picture{
 private rungs:{canvas:HTMLCanvasElement,box:L.LatLngBounds,zoom:number}[]=[]
 private spare:Studio
 private idle=0
 private run=0
 protected studio:Studio
 private faded=-1
 private told=-1
 constructor(private art:Art,private shown:(on:boolean)=>void){
  super('mapArt','art','350')
  this.studio=new Studio({shapes:{size:[art.w,art.h],cuts:art.cuts,paths:art.paths,chunks:art.chunks,region:art.region?.paths}})
  this.spare=this.studio
 }
 private get coverage(){const {art}=this;return L.latLngBounds(art.region?.bounds??art.coverage??art.bounds)}
 colour(tint:string){if(tint!==this.look){this.repaint(tint);if(this._map)this.stock()}return this}
 onAdd(map:L.Map){super.onAdd(map);this.stock();map.on('resize',this.stock,this);return this}
 /** Paint the ladder in quiet moments, one picture at a time. */
 private stock(){
  clearTimeout(this.idle);const run=++this.run
  const next=async(k:number)=>{
   const map=this._map as Inner|undefined
   if(!map||run!==this.run||k<0)return
   if(map._animatingZoom||map.getContainer().classList.contains('gliding')){this.idle=window.setTimeout(()=>next(k),300);return}
   const size=map.getSize();if(!size.x||!size.y)return
   const zoom=ladder[k],middle=map.project(L.latLng(this.art.office[1],this.art.office[2]),zoom),at=(x:number,y:number)=>map.unproject(middle.add([x,y]),zoom)
   const f=this.frameAt(zoom,middle,L.latLngBounds(at(-size.x/2,-size.y/2),at(size.x/2,size.y/2)),3.6e6),picture=await this.spare.take(this.shot(f))
   if(run!==this.run||!this._map){if('close' in picture)picture.close();return}
   const e=easel('mapRung leaflet-zoom-animated');e.canvas.style.width=f.w+'px';e.canvas.style.height=f.h+'px';e.canvas.style.visibility='hidden';e.put(picture)
   const old=this.rungs.find(r=>r.zoom===zoom);old?.canvas.remove()
   this.rungs=[...this.rungs.filter(r=>r!==old),{canvas:e.canvas,box:f.box,zoom}];this.canvas.before(e.canvas)
   this.idle=window.setTimeout(()=>next(k-1),120)
  }
  this.idle=window.setTimeout(()=>next(ladder.length-1),900)
 }
 protected scaleTo(zoom:number,center:L.LatLng){
  super.scaleTo(zoom,center)
  // Streets are see-through, so only one picture shows: the own one, unless a ready one is much nearer the right size.
  const map=this._map as Inner,off=this.zoom<0?99:Math.abs(zoom-this.zoom),half=map.getSize().divideBy(2),mid=map.project(center,zoom)
  const seen=L.latLngBounds(map.unproject(mid.subtract(half),zoom),map.unproject(mid.add(half),zoom))
  let best:typeof this.rungs[number]|undefined
  if(off>.55&&!map._animatingZoom)for(const r of this.rungs)if(Math.abs(zoom-r.zoom)<Math.min(off-.2,best?Math.abs(zoom-best.zoom):99)&&r.box.contains(seen))best=r
  for(const r of this.rungs)if(r!==best&&r.canvas.style.visibility!=='hidden')r.canvas.style.visibility='hidden'
  // Badly stretched streets are worse than none: the sharp seat colours carry the last moment of a very fast zoom.
  this.canvas.style.visibility=best||zoom-this.zoom>2.8?'hidden':''
  if(!best)return
  best.canvas.style.visibility='visible';best.canvas.style.opacity=this.canvas.style.opacity
  L.DomUtil.setTransform(best.canvas,map._latLngBoundsToNewLayerBounds(best.box,zoom,center).min!,map.getZoomScale(zoom,best.zoom))
 }
 onRemove(){const box=this._map.getContainer();this.run++;clearTimeout(this.idle);this._map.off('resize',this.stock,this);for(const r of this.rungs)r.canvas.remove();this.rungs=[];super.onRemove();box.style.removeProperty('--street-detail');this.shown(false);return this}
 // Far out, the national map reads better than a smudge of streets.
 protected wanted(zoom:number,window:L.LatLngBounds){return detailAt(zoom)>0&&window.intersects(this.coverage)}
 protected moved(zoom:number,settled:boolean,near=true){
  if(settled)this.shown(near)
  const value=near?detailAt(zoom):0
  if(Math.abs(value-this.faded)>=.004||(value>0)!==(this.faded>0)){this.faded=value;this.canvas.style.opacity=String(value)}
  // Every label reads this one, so it changes in steps while the map moves.
  if(settled?value!==this.told:Math.abs(value-this.told)>.12){this.told=value;this._map.getContainer().style.setProperty('--street-detail',String(value))}
 }
 protected shot({zoom,w,h,px,corner,box,compact,soft}:Frame):Shot{
  const {art,coverage}=this,map=this._map
  // Fractional coordinates keep regional roads aligned when the home seat is tiny.
  const bounds=L.latLngBounds(art.bounds),a=map.project(bounds.getNorthWest(),zoom),z=map.project(bounds.getSouthEast(),zoom),s=(z.x-a.x)/art.w
  const nw=map.project(coverage.getNorthWest(),zoom).subtract(a).divideBy(s),se=map.project(coverage.getSouthEast(),zoom).subtract(a).divideBy(s)
  return {w,h,px,x:a.x-corner.x,y:a.y-corner.y,s,compact,detail:detailAt(zoom),zoom,tint:this.look,edge:[nw.x,nw.y,se.x,se.y],soft,
   inside:!art.coverage||L.latLngBounds(art.coverage).contains(box)}
 }
}
/** How the seats look now: a colour each, which one is yours, and any within 2 points to outline. */
export type Look={fills:string[],chosen:number,close?:number[]}
const world=L.CRS.EPSG3857,backZoom=5.6
export const flat=(points:L.LatLng[])=>{const o=new Float64Array(points.length*2);points.forEach((p,i)=>{const q=world.latLngToPoint(p,0);o[i*2]=q.x;o[i*2+1]=q.y});return o}
/** The seats and national roads, with a small picture of the whole country underneath to fill in as the map zooms out. */
export class SeatLayer extends Picture{
 protected studio:Studio
 private under=easel('seatBack leaflet-zoom-animated')
 private backs:Studio
 private frame:L.LatLngBounds
 private paint:Look={fills:[],chosen:-1}
 private later=0
 constructor(land:Land,bounds:L.LatLngBounds){
  super('seatArt','geography','320')
  this.studio=new Studio({land});this.backs=new Studio({land});this.frame=bounds
 }
 dress(look:Look){this.paint=look;const key=look.chosen+'|'+(look.close?.join('.')??'')+'|'+look.fills.join();if(key!==this.look){this.repaint(key);if(this._map)this.back()}return this}
 onAdd(map:L.Map){super.onAdd(map);this.canvas.before(this.under.canvas);this.back();return this}
 onRemove(){super.onRemove();clearTimeout(this.later);this.backs.close();this.under.canvas.remove();return this}
 protected wanted(){return true}
 private back(){
  clearTimeout(this.later)
  this.later=window.setTimeout(()=>{
   if(!this._map)return
   const a=this._map.project(this.frame.getNorthWest(),backZoom),z=this._map.project(this.frame.getSouthEast(),backZoom),w=Math.round(z.x-a.x),h=Math.round(z.y-a.y)
   this.backs.shoot({w,h,px:1,x:a.x,y:a.y,scale:2**backZoom,...this.paint,far:true,roads:.75,soft:0},p=>{
    if(!this._map)return
    this.under.canvas.style.width=w+'px';this.under.canvas.style.height=h+'px'
    this.under.put(p);this.scaleTo(this._map.getZoom(),this._map.getCenter())
   })
  },250)
 }
 protected scaleTo(zoom:number,center:L.LatLng){
  super.scaleTo(zoom,center)
  const map=this._map as Inner
  L.DomUtil.setTransform(this.under.canvas,map._latLngBoundsToNewLayerBounds(this.frame,zoom,center).min!,map.getZoomScale(zoom,backZoom))
 }
 protected shot({zoom,w,h,px,corner,soft}:Frame):SeatShot{
  return {w,h,px,x:corner.x,y:corner.y,scale:2**zoom,...this.paint,far:zoom<6.5,roads:1-.58*detailAt(zoom),soft}
 }
}
/** Knows where each seat is for clicks and hovering, and tells the seat picture when a colour changes. Draws nothing itself. */
export const Touch=L.Canvas.extend({
 _update(this:Hit){
  const m=this._map as unknown as {_animatingZoom?:boolean}
  if(m._animatingZoom&&this._bounds)return
  ;(L.Renderer.prototype as unknown as Hit)._update.call(this)
  const b=this._bounds,size=b.getSize(),c=this._container
  L.DomUtil.setPosition(c,b.min!);c.width=c.height=1;c.style.width=size.x+'px';c.style.height=size.y+'px'
  this.stale=true
  // The shapes are only needed once the pointer is used, so they wait for a quiet moment.
  clearTimeout(this.wait);this.wait=window.setTimeout(()=>this.refresh(),260)
 },
 refresh(this:Hit){
  clearTimeout(this.wait)
  if(!this.stale||!this._map)return
  this.stale=false
  for(const id in this._layers){this._layers[id]._project();this._layers[id]._update()}
 },
 _reset(this:Hit){this._update();this._updateTransform(this._map.getCenter(),this._map.getZoom())},
 _onZoomEnd(){},_updatePaths(){},_draw(){},_redraw(){},_updatePoly(){},_clear(){},
 _requestRedraw(this:Hit){this.fire('dress')},
 _onClick(this:Hit,e:MouseEvent){this.refresh();(L.Canvas.prototype as unknown as Hit)._onClick.call(this,e)},
 onRemove(this:Hit){clearTimeout(this.wait);(L.Canvas.prototype as unknown as Hit).onRemove.call(this)}
}) as unknown as new(o:L.RendererOptions)=>L.Renderer
type Hit=L.Evented&{_map:L.Map,_bounds:L.Bounds,_container:HTMLCanvasElement,_layers:Record<string,{_project:()=>void,_update:()=>void}>,stale:boolean,wait:number,_update:()=>void,refresh:()=>void,_updateTransform:(c:L.LatLng,z:number)=>void,_onClick:(e:MouseEvent)=>void,onRemove:()=>void}
export type Lines={borders:[number,number][][],highways:[number,number][][],roads:[number,number][][]}
/** The five capitals hold most of the close seats and almost none of the map. */
export const cities:[string,[[number,number],[number,number]]][]=[
 ['Sydney',[[-34.12,150.55],[-33.53,151.36]]],['Melbourne',[[-38.16,144.5],[-37.53,145.42]]],['Brisbane',[[-27.78,152.66],[-27.1,153.28]]],
 ['Perth',[[-32.4,115.62],[-31.62,116.16]]],['Adelaide',[[-35.2,138.4],[-34.62,138.82]]]]
