import L from 'leaflet'
import {Studio} from './artStudio'
import type {Layers,Shot} from './artPaint'

// The illustrated map of a local seat, drawn like a printed campaign map. map-tools/local.py prepares the files.
// One picture a little larger than the window is repainted after each move, on a background thread (artStudio.ts).
// Until it arrives the last picture keeps moving and scaling with the map, so the page never waits.
export type Art={seat:string,w:number,h:number,bounds:[[number,number],[number,number]],coverage?:L.LatLngBoundsLiteral,chunks?:Partial<Record<Layers,number[][]>>,region?:{bounds:L.LatLngBoundsLiteral,paths:Partial<Record<Layers,string>>},office:[string,number,number],places:[name:string,lat:number,lon:number,rank:number,inside:0|1][],paths:Record<Layers,string>}
const loaded=new Map<string,Promise<Art>>()
export function loadArt(seat:string){
 if(!loaded.has(seat)){
  const job=fetch('../campaign-geography/local/'+seat+'.json?v=indexed1').then(r=>{if(!r.ok)throw Error('No map');return r.json() as Promise<Art>})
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
type Inner=Omit<L.Map,never>&{_latLngBoundsToNewLayerBounds:(b:L.LatLngBounds,zoom:number,center:L.LatLng)=>L.Bounds}
type View={zoom:number,center:L.LatLng}
export class ArtLayer extends L.Layer{
 private canvas=document.createElement('canvas')
 private studio:Studio
 private tint=''
 private box?:L.LatLngBounds
 private zoom=-1
 private ready?:{picture:CanvasImageSource&{width:number,height:number},box:L.LatLngBounds,zoom:number,w:number,h:number}
 private asked?:{box:L.LatLngBounds,zoom:number,tint:string}
 private ticket=0
 private faded=-1
 private last=0
 constructor(private art:Art,private shown:(on:boolean)=>void){
  super()
  this.studio=new Studio({size:[art.w,art.h],paths:art.paths,chunks:art.chunks,region:art.region?.paths})
  this.canvas.className='mapArt leaflet-zoom-animated'
  this.canvas.setAttribute('aria-hidden','true')
 }
 private detail(value:number){
  if(Math.abs(value-this.faded)<.004&&(value>0)===(this.faded>0))return
  this.faded=value
  this.canvas.style.opacity=String(value)
  this._map.getContainer().style.setProperty('--street-detail',String(value))
 }
 colour(tint:string){if(tint!==this.tint){this.tint=tint;if(this.canvas.isConnected)this.request()}return this}
 onAdd(map:L.Map){
  const pane=map.getPane('art')??map.createPane('art')
  pane.style.zIndex='350'
  pane.style.pointerEvents='none'
  pane.append(this.canvas)
  this.request()
  return this
 }
 onRemove(){this.ticket++;this.studio.close();this._map.getContainer().style.removeProperty('--street-detail');this.canvas.remove();this.shown(false);return this}
 getEvents(){return {move:()=>{
  // Repaint only when a pan approaches the edge of the cached street picture.
  const map=this._map
  if(map.getZoom()===this.zoom&&!this.box?.contains(map.getBounds().pad(.12)))this.request()
 },moveend:()=>{this.show();this.request()},resize:()=>{this.asked=undefined;this.request()},zoom:(event:L.LeafletEvent)=>{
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
 /** Start painting the view a zoom is heading to, before it gets there. */
 aim(view:View){this.request(view)}
 // Pinch, glide and animated zoom all scale from the last painted picture.
 private scaleTo(zoom:number,center:L.LatLng){
  if(!this.box||this.zoom<0)return
  this.detail(detailAt(zoom))
  const map=this._map as Inner
  L.DomUtil.setTransform(this.canvas,map._latLngBoundsToNewLayerBounds(this.box,zoom,center).min!,map.getZoomScale(zoom,this.zoom))
 }
 /** Swap in a finished picture once it covers the window. A closer picture waits until the map is close enough. */
 private show(settled=false){
  const next=this.ready,map=this._map as Inner&{_animatingZoom?:boolean}
  if(!next||!map||map._animatingZoom)return
  if(!settled&&this.box&&this.zoom>=0&&!next.box.contains(map.getBounds()))return
  this.ready=undefined
  const c=this.canvas,p=next.picture
  if(c.width!==p.width||c.height!==p.height){c.width=p.width;c.height=p.height}
  c.style.width=next.w+'px';c.style.height=next.h+'px'
  const x=c.getContext('2d')!
  x.globalCompositeOperation='copy';x.drawImage(p,0,0)
  if('close' in p)(p as ImageBitmap).close()
  this.box=next.box;this.zoom=next.zoom
  c.style.display=''
  this.scaleTo(map.getZoom(),map.getCenter())
 }
 private request(view?:View){
  const map=this._map,size=map?.getSize()
  if(!size?.x||!size.y)return
  const {art}=this,zoom=view?.zoom??map.getZoom(),middle=map.project(view?.center??map.getCenter(),zoom)
  const coverage=L.latLngBounds(art.region?.bounds??art.coverage??art.bounds)
  const at=(x:number,y:number)=>map.unproject(L.point(middle.x+x,middle.y+y),zoom)
  const window=L.latLngBounds(at(-size.x/2,-size.y/2),at(size.x/2,size.y/2))
  // Far out, the national map reads better than a smudge of streets.
  const detail=detailAt(zoom),near=detail>0&&window.intersects(coverage)
  if(!view){
   this.shown(near)
   if(!near){this.detail(0);this.canvas.style.display='none';this.zoom=-1;this.asked=this.ready=undefined;this.ticket++;return}
   this.detail(detail)
  }else if(!near)return
  // A short pan is still covered by the last picture, painted or on its way.
  const fits=(p?:{box?:L.LatLngBounds,zoom:number})=>!!p?.box&&Math.abs(p.zoom-zoom)<.004&&p.box.contains(window.pad(.09))
  if(this.asked?.tint===this.tint&&fits(this.asked))return
  const compact=size.x<=600,margin=compact?.44:.32
  const px=Math.min(2,devicePixelRatio||1),w=Math.round(size.x*(1+margin*2)),h=Math.round(size.y*(1+margin*2))
  const corner=L.point(middle.x-w/2,middle.y-h/2)
  const box=L.latLngBounds(map.unproject(corner,zoom),map.unproject(corner.add([w,h]),zoom))
  // Fractional coordinates keep regional roads aligned when the home seat is tiny.
  const bounds=L.latLngBounds(art.bounds),a=map.project(bounds.getNorthWest(),zoom),z=map.project(bounds.getSouthEast(),zoom),s=(z.x-a.x)/art.w
  const nw=map.project(coverage.getNorthWest(),zoom).subtract(a).divideBy(s),se=map.project(coverage.getSouthEast(),zoom).subtract(a).divideBy(s)
  const shot:Shot={w,h,px,x:a.x-corner.x,y:a.y-corner.y,s,compact,detail,zoom,tint:this.tint,edge:[nw.x,nw.y,se.x,se.y],
   inside:!art.coverage||L.latLngBounds(art.coverage).contains(box)}
  this.asked={box,zoom,tint:this.tint}
  const ticket=this.ticket
  // A picture that was overtaken by a newer request is still worth showing if it covers the window.
  this.studio.shoot(shot,picture=>{
   if(ticket!==this.ticket||!this._map){if('close' in picture)picture.close();return}
   this.ready={picture,box,zoom,w,h}
   const now=this._map as Inner&{_animatingZoom?:boolean}
   this.show(now.getZoom()===zoom)
  })
 }
}
export type Lines={borders:[number,number][][],highways:[number,number][][],roads:[number,number][][]}
/** The five capitals hold most of the close seats and almost none of the map. */
export const cities:[string,[[number,number],[number,number]]][]=[
 ['Sydney',[[-34.12,150.55],[-33.53,151.36]]],['Melbourne',[[-38.16,144.5],[-37.53,145.42]]],['Brisbane',[[-27.78,152.66],[-27.1,153.28]]],
 ['Perth',[[-32.4,115.62],[-31.62,116.16]]],['Adelaide',[[-35.2,138.4],[-34.62,138.82]]]]
