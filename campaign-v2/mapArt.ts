import L from 'leaflet'

// The illustrated map of a local seat, drawn like a printed campaign map. map-tools/local.py prepares the files.
// One canvas a little larger than the window is redrawn after each move. A zoomed vector image this big is slow on phones.
type Layers='water'|'wood'|'grass'|'town'|'river'|'rail'|'minor'|'main'|'highway'|'border'|'seat'
export type Art={seat:string,w:number,h:number,bounds:[[number,number],[number,number]],coverage?:L.LatLngBoundsLiteral,office:[string,number,number],places:[name:string,lat:number,lon:number,rank:number,inside:0|1][],paths:Record<Layers,string>}
const loaded=new Map<string,Promise<Art>>()
export function loadArt(seat:string){
 if(!loaded.has(seat)){
  const job=fetch('../campaign-geography/local/'+seat+'.json').then(r=>{if(!r.ok)throw Error('No map');return r.json() as Promise<Art>})
  job.catch(()=>loaded.delete(seat))
  loaded.set(seat,job)
 }
 return loaded.get(seat)!
}
const ink='#1a1814',land='#f5ecd8'
const margin=.3
type Inner=Omit<L.Map,never>&{_latLngBoundsToNewLayerBounds:(b:L.LatLngBounds,zoom:number,center:L.LatLng)=>L.Bounds}
function trees(){
 const c=document.createElement('canvas')
 c.width=34;c.height=30
 const x=c.getContext('2d')!
 x.scale(2,2)
 x.fillStyle='#6f835873'
 for(const [a,b,s] of [[4,9,3.2],[12,14,2.7]]){x.beginPath();x.moveTo(a-s,b);x.lineTo(a,b-s*2);x.lineTo(a+s,b);x.fill()}
 return c
}
export class ArtLayer extends L.Layer{
 private canvas=document.createElement('canvas')
 private paths:Record<string,Path2D>={}
 private tint=''
 private box?:L.LatLngBounds
 private tile=trees()
 private zoom=-1
 constructor(private art:Art,private shown:(on:boolean)=>void){
  super()
  for(const [k,d] of Object.entries(art.paths))this.paths[k]=new Path2D(d)
  this.canvas.className='mapArt leaflet-zoom-animated'
  this.canvas.setAttribute('aria-hidden','true')
 }
 colour(tint:string){if(tint!==this.tint){this.tint=tint;this.zoom=-1;if(this.canvas.isConnected)this.draw()}return this}
 onAdd(map:L.Map){
  const pane=map.getPane('art')??map.createPane('art')
  pane.style.zIndex='350'
  pane.style.pointerEvents='none'
  pane.append(this.canvas)
  this.draw()
  return this
 }
 onRemove(){this.canvas.remove();this.shown(false);return this}
 getEvents(){return {move:()=>{
  // Repaint only when a pan approaches the edge of the cached street layer.
  const map=this._map
  if(map.getZoom()===this.zoom&&!this.box?.contains(map.getBounds().pad(.09)))this.draw()
 },moveend:()=>this.draw(),resize:()=>{this.zoom=-1;this.draw()},zoom:()=>this.scaleTo(this._map.getZoom(),this._map.getCenter()),zoomanim:(event:L.LeafletEvent)=>{
  const e=event as L.ZoomAnimEvent
  this.scaleTo(e.zoom,e.center)
 }}}
 // Pinch and animated zoom both scale from the last painted frame.
 private scaleTo(zoom:number,center:L.LatLng){
  if(!this.box||this.zoom<0)return
  const map=this._map as Inner
  L.DomUtil.setTransform(this.canvas,map._latLngBoundsToNewLayerBounds(this.box,zoom,center).min!,map.getZoomScale(zoom,this.zoom))
 }
 private draw(){
  const map=this._map,size=map?.getSize()
  if(!size?.x||!size.y)return
  const {art,canvas:c}=this,bounds=L.latLngBounds(art.bounds),zoom=map.getZoom()
  const coverage=art.coverage?L.latLngBounds(art.coverage):bounds
  // Far out, the national map reads better than a smudge of streets.
  const detail=Math.min(1,Math.max(0,zoom-Math.min(9,map.getBoundsZoom(coverage))+1.3))
  const near=detail>0&&map.getBounds().intersects(coverage)
  c.style.opacity=String(detail)
  this.shown(near)
  c.style.display=near?'':'none'
  if(!near){this.zoom=-1;return}
  // A short pan is still covered by the last drawing.
  if(zoom===this.zoom&&this.box?.contains(map.getBounds().pad(.09)))return
  this.zoom=zoom
  const px=Math.min(2,devicePixelRatio||1),w=Math.round(size.x*(1+margin*2)),h=Math.round(size.y*(1+margin*2))
  const corner=map.containerPointToLayerPoint([-size.x*margin,-size.y*margin]).round()
  if(c.width!==w*px||c.height!==h*px){c.width=w*px;c.height=h*px;c.style.width=w+'px';c.style.height=h+'px'}
  L.DomUtil.setPosition(c,corner)
  this.box=L.latLngBounds(map.layerPointToLatLng(corner),map.layerPointToLatLng(corner.add([w,h])))
  const a=map.latLngToLayerPoint(bounds.getNorthWest()),z=map.latLngToLayerPoint(bounds.getSouthEast()),s=(z.x-a.x)/art.w
  const x=c.getContext('2d')!,p=this.paths
  x.setTransform(px,0,0,px,0,0)
  x.clearRect(0,0,w,h)
  x.setTransform(s*px,0,0,s*px,(a.x-corner.x)*px,(a.y-corner.y)*px)
  x.lineJoin=x.lineCap='round'
  const fill=(k:Layers,style:string|CanvasPattern)=>{x.fillStyle=style;x.fill(p[k])}
  const line=(k:Layers,style:string,width:number,dash:number[]=[])=>{x.strokeStyle=style;x.lineWidth=width/s;x.setLineDash(dash.map(n=>n/s));x.stroke(p[k]);x.setLineDash([])}
  // Roads grow with the zoom but never below what a phone can show.
  const k=Math.max(.75,Math.min(1.9,1+(zoom-12)*.3))
  fill('seat',land)
  if(this.tint){x.globalAlpha=.62;fill('seat',this.tint);x.globalAlpha=1}
  x.globalAlpha=.35+.1*Math.min(1,Math.max(0,zoom-10.5));fill('town','#fffaf0');x.globalAlpha=1
  fill('grass','#b7c49a59')
  fill('wood','#9fae8470')
  const pattern=x.createPattern(this.tile,'repeat')
  if(pattern){pattern.setTransform(new DOMMatrix().scale(.5/s));fill('wood',pattern)}
  line('river','#8fb0b4',1.6*k)
  fill('water','#c3d3d0')
  line('water','#7d9ea3',.8)
  line('minor','#fffaf0d9',1.5*k)
  line('main','#7a6d55',3.6*k);line('main','#fff6df',2.3*k)
  line('highway','#4a3a14',5.6*k);line('highway','#f0c768',3.6*k)
  line('rail','#3a3327',1.2*k);x.lineCap='butt';line('rail','#3a3327',4.4*k,[1.3,6.500]);x.lineCap='round'
  line('border','#6b604999',1.4,[5,4])
  // Blend the edge of the street extract into the national map without obscuring it.
  // Regional paths use the seat's coordinate system and extend beyond its original bounds.
  const nw=map.latLngToLayerPoint(coverage.getNorthWest()).subtract(a).divideBy(s)
  const se=map.latLngToLayerPoint(coverage.getSouthEast()).subtract(a).divideBy(s)
  const extent=se.subtract(nw)
  const edge=Math.min(160/s,Math.min(extent.x,extent.y)*.08)
  x.save()
  x.globalCompositeOperation='destination-out'
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const left=dx<0?se.x:nw.x,top=dy<0?se.y:nw.y
   const mask=x.createLinearGradient(left,top,left+dx*edge,top+dy*edge)
   mask.addColorStop(0,'black');mask.addColorStop(1,'transparent')
   x.fillStyle=mask
   x.fillRect(nw.x-2,nw.y-2,extent.x+4,extent.y+4)
  }
  x.restore()
  line('seat','#fffaf0',7);line('seat',ink,3.2)
 }
}
export type Lines={borders:[number,number][][],highways:[number,number][][],roads:[number,number][][]}
/** The five capitals hold most of the close seats and almost none of the map. */
export const cities:[string,[[number,number],[number,number]]][]=[
 ['Sydney',[[-34.12,150.55],[-33.53,151.36]]],['Melbourne',[[-38.16,144.5],[-37.53,145.42]]],['Brisbane',[[-27.78,152.66],[-27.1,153.28]]],
 ['Perth',[[-32.4,115.62],[-31.62,116.16]]],['Adelaide',[[-35.2,138.4],[-34.62,138.82]]]]
