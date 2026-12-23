// Paints a seat's illustrated streets. No Leaflet and no page in here, so it runs the same in a background worker or on the page.
export type Layers='water'|'wood'|'grass'|'town'|'river'|'rail'|'minor'|'main'|'highway'|'border'|'seat'
export type Shapes={size?:[number,number],cuts?:number[][],paths:Record<Layers,string>,chunks?:Partial<Record<Layers,number[][]>>,region?:Partial<Record<Layers,string>>}
/** One picture: its size, where the seat's own origin falls on it, the scale, and the street data's edges in seat units. */
export type Shot={w:number,h:number,px:number,x:number,y:number,s:number,compact:boolean,detail:number,zoom:number,tint:string,inside:boolean,edge:[number,number,number,number],soft?:number}
type Ctx=CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
const ink='#1a1814',land='#f5ecd8'
export function surface(w:number,h:number):HTMLCanvasElement|OffscreenCanvas{
 if(typeof document==='undefined')return new OffscreenCanvas(w,h)
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
/** Drawing kept on the thread that asked for it. Large graphics-card drawing in a worker holds up the page's own frames. */
export const brush=(c:HTMLCanvasElement|OffscreenCanvas)=>c.getContext('2d',{willReadFrequently:true}) as Ctx
/** Fades the outer strip of a picture, so its edge never shows as a line while the map is scaled down. */
export function feather(x:Ctx,w:number,h:number,ex:number,ey:number){
 x.save();x.globalCompositeOperation='destination-out'
 for(const [x0,y0,x1,y1] of [[0,0,ex,0],[w,0,w-ex,0],[0,0,0,ey],[0,h,0,h-ey]]){
  const m=x.createLinearGradient(x0,y0,x1,y1);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');x.fillStyle=m
  x.fillRect(x0===x1?0:Math.min(x0,x1),y0===y1?0:Math.min(y0,y1),x0===x1?w:ex,y0===y1?h:ey)
 }
 x.restore()
}
function trees(){
 const c=surface(34,30),x=brush(c)
 x.scale(2,2)
 x.fillStyle='#6f835873'
 for(const [a,b,s] of [[4,9,3.2],[12,14,2.7]]){x.beginPath();x.moveTo(a-s,b);x.lineTo(a,b-s*2);x.lineTo(a+s,b);x.fill()}
 return c
}
export class Painter{
 private paths:Record<string,Path2D>={}
 private wider?:Record<string,Path2D>
 private nearby?:{area:number[],paths:Record<string,Path2D>}
 private tile=trees()
 private frames:number[][]=[]
 constructor(private art:Shapes){for(const [k,d] of Object.entries(art.paths))this.paths[k]=new Path2D(d)
  const spans=art.chunks?.water
  if(art.size)this.frames.push([0,0,...art.size])
  // A very large seat has street detail only around its towns, in blocks of their own.
  if(art.cuts)this.frames.push(...art.cuts)
  if(spans?.length)this.frames.push(spans.reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])],[1e9,1e9,-1e9,-1e9]))
 }
 private pathsFor(q:Shot){
  const {chunks,region,paths}=this.art
  if(chunks&&q.inside){
   // Each span contains complete subpaths. Keep a larger selection than the
   // canvas so adjacent frames can use the same compiled geometry.
   const x0=-q.x/q.s,y0=-q.y/q.s,w=q.w/q.s,h=q.h/q.s,n=this.nearby?.area
   if(n&&n[0]<=x0&&n[1]<=y0&&n[2]>=x0+w&&n[3]>=y0+h)return this.nearby!.paths
   const area=[x0-w*.4,y0-h*.4,x0+w*1.4,y0+h*1.4]
   const selected={...this.paths}
   for(const key of Object.keys(chunks) as Layers[]){
    let start=0,d=''
    for(const [x,y,right,bottom,end] of chunks[key]!){
     if(x<=area[2]&&y<=area[3]&&right>=area[0]&&bottom>=area[1])d+=paths[key].slice(start,end)
     start=end
    }
    selected[key]=new Path2D(d)
   }
   this.nearby={area,paths:selected}
   return selected
  }
  if(!region||q.inside)return this.paths
  if(!this.wider){
   this.wider={...this.paths}
   for(const [key,d] of Object.entries(region)){
    const path=new Path2D(d)
    path.addPath(this.paths[key])
    this.wider[key]=path
   }
  }
  return this.wider
 }
 paint(x:Ctx,q:Shot){
  const {w,h,px,s,compact,detail,zoom,tint}=q,p=this.pathsFor(q)
  x.setTransform(px,0,0,px,0,0)
  x.clearRect(0,0,w,h)
  x.setTransform(s*px,0,0,s*px,q.x*px,q.y*px)
  x.lineJoin=x.lineCap='round'
  const fill=(k:Layers,style:string|CanvasPattern)=>{x.fillStyle=style;x.fill(p[k])}
  const line=(k:Layers,style:string,width:number,dash:number[]=[])=>{x.strokeStyle=style;x.lineWidth=width/s;x.setLineDash(dash.map(n=>n/s));x.stroke(p[k]);x.setLineDash([])}
  // Roads grow with the zoom but never below what a phone can show.
  const k=Math.max(.57,Math.min(compact?1.03:1.35,.88+(zoom-12)*.14))*(compact?.86:1)*(.55+.45*detail)
  fill('seat',land)
  if(tint){x.globalAlpha=.62;fill('seat',tint);x.globalAlpha=1}
  x.globalAlpha=.35+.1*Math.min(1,Math.max(0,zoom-10.5));fill('town','#fffaf0');x.globalAlpha=1
  fill('grass','#b7c49a59')
  fill('wood','#9fae8470')
  const pattern=x.createPattern(this.tile,'repeat')
  if(pattern){pattern.setTransform(new DOMMatrix().scale(.5/s));fill('wood',pattern)}
  line('river','#8fb0b4',1.6*k)
  fill('water','#c3d3d0')
  // Each block of street data ends in a straight cut across the sea. Leave those cuts out of the shoreline.
  x.save()
  for(const [l,t,r,b] of this.frames){
   const g=1.8/s,open=new Path2D(),far=1e7
   open.rect(-far,-far,far*2,far*2);open.rect(l-g,t-g,r-l+2*g,b-t+2*g);open.rect(l+g,t+g,r-l-2*g,b-t-2*g)
   x.clip(open,'evenodd')
  }
  line('water','#7d9ea3',.8*k)
  x.restore()
  line('minor','#fffaf0d9',1.5*k)
  line('main','#7a6d55',3.6*k);line('main','#fff6df',2.3*k)
  line('highway','#4a3a14',5.6*k);line('highway','#f0c768',3.6*k)
  line('rail','#3a3327',1.2*k);x.lineCap='butt';line('rail','#3a3327',3.4*k,[1.1,6.5]);x.lineCap='round'
  line('border','#6b604999',compact?.85:1.1,[5,4])
  // Blend the edge of the street extract into the national map without obscuring it.
  // Regional paths use the seat's coordinate system and extend beyond its original bounds.
  const [nx,ny,sx,sy]=q.edge,ex=sx-nx,ey=sy-ny
  const edge=Math.min(320/s,Math.min(ex,ey)*.21)
  // Only composite the thin edge strips. Most street views are wholly
  // inside coverage and need no full-canvas alpha passes.
  const pad=8/s
  x.save()
  x.globalCompositeOperation='destination-out'
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const left=dx<0?sx:nx,top=dy<0?sy:ny
   const mask=x.createLinearGradient(left,top,left+dx*edge,top+dy*edge)
   mask.addColorStop(0,'black');mask.addColorStop(1,'transparent')
   x.fillStyle=mask
   if(dx)x.fillRect(left-dx*pad,ny-pad,dx*(edge+pad),ey+2*pad)
   else x.fillRect(nx-pad,top-dy*pad,ex+2*pad,dy*(edge+pad))
  }
  x.restore()
  const outline=(compact?1.65:2.25)*(.65+.35*detail)
  line('seat','#fffaf0',outline*2.15);line('seat',ink,outline)
  if(q.soft){x.setTransform(px,0,0,px,0,0);feather(x,w,h,q.soft,q.soft*h/w)}
 }
}
/** The election night streets: flat broadcast colours. `cut` trims them to the seat's own border. */
export type StreetShot={w:number,h:number,px:number,s:number,x:number,y:number,grow:number,cut:boolean,soft:number,line:number}
export class NightStreets{
 private whole:Record<string,Path2D>={}
 constructor(private art:Shapes){}
 private path(k:Layers,area:number[]){
  const {paths,chunks}=this.art,spans=chunks?.[k]
  if(!paths[k])return
  if(!spans)return this.whole[k]??=new Path2D(paths[k])
  let start=0,d='',all=true
  for(const [x,y,right,bottom,end] of spans){if(x<=area[2]&&y<=area[3]&&right>=area[0]&&bottom>=area[1])d+=paths[k].slice(start,end);else all=false;start=end}
  return all?this.whole[k]??=new Path2D(paths[k]):new Path2D(d)
 }
 paint(x:Ctx,q:StreetShot){
  const {w,h,s}=q,area=[q.x,q.y,q.x+w/s,q.y+h/s]
  x.fillStyle='#eef1f3';x.fillRect(0,0,w,h);x.setTransform(s,0,0,s,-q.x*s,-q.y*s)
  for(const [k,colour] of [['grass','#e6ece6'],['wood','#dbe5dc'],['town','#e1e4ea'],['water','#6aa5d4']] as [Layers,string][]){const p=this.path(k,area);if(p){x.fillStyle=colour;x.fill(p)}}
  x.lineJoin=x.lineCap='round'
  const lines:[Layers,string,number,number[]?][]=[['river','#6aa5d4',1.8],['rail','#c4c9d2',1.2,[5,4]],['minor','#ffffff',1.6],['main','#ffffff',2.8],['highway','#ffffff',4.4]]
  for(const [k,colour,width,dash] of lines){const p=this.path(k,area);if(p){x.strokeStyle=colour;x.lineWidth=width*q.grow/s;x.setLineDash((dash??[]).map(v=>v*q.grow/s));x.stroke(p)}}
  x.setLineDash([])
  if(q.cut){x.globalCompositeOperation='destination-in';x.fill(this.whole.seat??=new Path2D(this.art.paths.seat));x.globalCompositeOperation='source-over'}
  const seat=this.whole.seat??=new Path2D(this.art.paths.seat)
  x.strokeStyle='#ffffffb3';x.lineWidth=8*q.line/s;x.stroke(seat);x.strokeStyle='#101820';x.lineWidth=3.4*q.line/s;x.stroke(seat)
  x.setTransform(1,0,0,1,0,0)
  if(q.soft)feather(x,w,h,w*q.soft,h*q.soft)
 }
}
