// Paints the seats and the national roads. No Leaflet or page in here, so it runs the same in a background worker or on the page.
import {feather} from './artPaint'
export type Land={seats:Float64Array[][],lines:{roads:Float64Array[],highways:Float64Array[],borders:Float64Array[]}}
/** One picture: its size, its corner in world pixels at its own zoom, and how each seat looks. */
export type SeatShot={w:number,h:number,px:number,x:number,y:number,scale:number,fills:string[],chosen:number,close?:number[],far:boolean,roads:number,soft:number}
type Ctx=CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D
type Ring={p:Float64Array,box:[number,number,number,number]}
const ring=(p:Float64Array):Ring=>{
 const box:[number,number,number,number]=[1e9,1e9,-1e9,-1e9]
 for(let i=0;i<p.length;i+=2){box[0]=Math.min(box[0],p[i]);box[1]=Math.min(box[1],p[i+1]);box[2]=Math.max(box[2],p[i]);box[3]=Math.max(box[3],p[i+1])}
 return {p,box}
}
export class SeatPainter{
 private seats:Ring[][]
 private lines:Record<keyof Land['lines'],Ring[]>
 constructor(land:Land){
  this.seats=land.seats.map(s=>s.map(ring))
  this.lines={roads:land.lines.roads.map(ring),highways:land.lines.highways.map(ring),borders:land.lines.borders.map(ring)}
 }
 paint(x:Ctx,q:SeatShot){
  const {w,h,px,scale}=q
  x.setTransform(px,0,0,px,0,0);x.lineJoin='round'
  x.fillStyle='#c3d3d0';x.fillRect(0,0,w,h)
  const seen=(b:Ring['box'])=>b[0]*scale-q.x<w+8&&b[2]*scale-q.x>-8&&b[1]*scale-q.y<h+8&&b[3]*scale-q.y>-8
  const area=(rings:Ring[])=>{
   let some=false
   x.beginPath()
   for(const {p,box} of rings)if(seen(box)){
    some=true
    let a=p[0]*scale-q.x,b=p[1]*scale-q.y;x.moveTo(a,b)
    for(let i=2;i<p.length;i+=2){const c=p[i]*scale-q.x,d=p[i+1]*scale-q.y;if(Math.abs(c-a)+Math.abs(d-b)>.6){x.lineTo(c,d);a=c;b=d}}
    x.closePath()
   }
   return some
  }
  x.strokeStyle='#1a1814b0';x.lineWidth=q.far?.35:.5
  this.seats.forEach((s,i)=>{if(i!==q.chosen&&area(s)){x.fillStyle=q.fills[i];x.fill('evenodd');x.stroke()}})
  if(q.close?.length){
   x.strokeStyle='#1a1814';x.lineWidth=q.far?1.15:1.75
   for(const i of q.close)if(i!==q.chosen&&this.seats[i]&&area(this.seats[i]))x.stroke()
  }
  const top=this.seats[q.chosen]
  if(top&&area(top)){x.fillStyle=q.fills[q.chosen];x.fill('evenodd');x.strokeStyle='#1a1814';x.lineWidth=3;x.stroke()}
  x.lineCap='round'
  for(const [k,near,away,colour,alpha,dash] of [['roads',1.1,.7,'#fffaf0',.8,[]],['highways',1.8,1.1,'#f7e3ae',.95,[]],['borders',1.2,1,'#1a1814',.65,[5,4]]] as const){
   x.beginPath()
   for(const {p,box} of this.lines[k])if(seen(box)){
    // Only the stretches near the picture. A dashed line running far off it is slow to draw.
    let pen=false,a=p[0]*scale-q.x,b=p[1]*scale-q.y
    for(let i=2;i<p.length;i+=2){
     const c=p[i]*scale-q.x,d=p[i+1]*scale-q.y
     if(Math.abs(c-a)+Math.abs(d-b)<.6&&i<p.length-2)continue
     if(Math.max(a,c)>-20&&Math.min(a,c)<w+20&&Math.max(b,d)>-20&&Math.min(b,d)<h+20){if(!pen)x.moveTo(a,b);x.lineTo(c,d);pen=true}else pen=false
     a=c;b=d
    }
   }
   x.globalAlpha=alpha*q.roads;x.strokeStyle=colour;x.lineWidth=q.far?away:near;x.setLineDash(dash as unknown as number[]);x.stroke()
  }
  x.setLineDash([]);x.globalAlpha=1
  if(q.soft)feather(x,w,h,q.soft,q.soft*h/w)
 }
}
/** The election night country: flat colours and white borders, in whatever units the shapes came in. */
export type NightShot={w:number,h:number,px:number,x:number,y:number,scale:number,fills:string[],line:number,soft:number,home:number,near:boolean}
export class NightLand{
 private seats:Ring[][]
 constructor(land:Float64Array[][]){this.seats=land.map(s=>s.map(ring))}
 paint(x:Ctx,q:NightShot){
  const {w,h,scale}=q
  x.fillStyle='#6aa5d4';x.fillRect(0,0,w,h);x.lineJoin='round'
  const seen=(b:Ring['box'])=>b[0]*scale-q.x<w+8&&b[2]*scale-q.x>-8&&b[1]*scale-q.y<h+8&&b[3]*scale-q.y>-8
  const drawn=this.seats.map(rings=>{
   let path:Path2D|undefined
   for(const {p,box} of rings)if(seen(box)){
    path??=new Path2D()
    let a=p[0]*scale-q.x,b=p[1]*scale-q.y;path.moveTo(a,b)
    for(let i=2;i<p.length;i+=2){const c=p[i]*scale-q.x,d=p[i+1]*scale-q.y;if(Math.abs(c-a)+Math.abs(d-b)>.7){path.lineTo(c,d);a=c;b=d}}
    path.closePath()
   }
   return path
  })
  drawn.forEach((p,i)=>{if(p){x.fillStyle=q.fills[i];x.fill(p)}})
  x.strokeStyle='#fff';x.lineWidth=q.line
  for(const p of drawn)if(p)x.stroke(p)
  const own=drawn[q.home]
  if(own&&q.near){
   // The streets on top have a finer border than these shapes. Let the neighbours reach in under it, so no gap shows between them.
   x.save();x.clip(own);x.lineWidth=q.line*60
   drawn.forEach((p,i)=>{if(p&&i!==q.home){x.strokeStyle=q.fills[i];x.stroke(p)}})
   x.restore()
  }else if(own){x.strokeStyle='#101820';x.lineWidth=q.line*5;x.stroke(own);x.strokeStyle='#f3d58a';x.lineWidth=q.line*2.6;x.stroke(own)}
  if(q.soft)feather(x,w,h,w*q.soft,h*q.soft)
 }
}
