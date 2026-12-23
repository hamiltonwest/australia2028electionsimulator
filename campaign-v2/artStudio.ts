// Sends painting to the worker. Older browsers without worker canvases paint on the page, as before.
import {brush} from './artPaint'
import {painter,type Any,type Brush,type Source} from './painters'
export type Picture=ImageBitmap|HTMLCanvasElement
// Streets are slow to paint and seat colours are quick, so each has a painter of its own and neither waits for the other.
const workers=new Map<string,Worker|null>()
let next=1
const waiting=new Map<number,{lane:string,done:(p:Picture|null)=>void}>()
function studio(lane:string){
 const have=workers.get(lane)
 if(have!==undefined)return have
 workers.set(lane,null)
 try{
  if(typeof OffscreenCanvas!=='undefined'&&new OffscreenCanvas(1,1).getContext('2d')){
   const w=new Worker(new URL('./artWorker.ts',import.meta.url),{type:'module'})
   workers.set(lane,w)
   w.onmessage=e=>{waiting.get(e.data.id)?.done(e.data.image);waiting.delete(e.data.id)}
   w.onerror=()=>{workers.set(lane,null);for(const [id,j] of waiting)if(j.lane===lane){waiting.delete(id);j.done(null)}}
  }
 }catch{workers.set(lane,null)}
 return workers.get(lane)!
}
const ask=(lane:string,job:(id:number)=>unknown)=>new Promise<Picture|null>(done=>{const id=next++;waiting.set(id,{lane,done});studio(lane)!.postMessage(job(id))})
/** Paints one seat's streets, or the country's seats. While a picture is on its way only the latest request is kept. */
export class Studio{
 private id=next++
 private painter?:Brush
 private busy=false
 private queued?:{shot:Any,done:(p:Picture)=>void}
 private lane:string
 constructor(private from:Source){this.lane='shapes' in from||'nightStreets' in from?'streets':'land';studio(this.lane)?.postMessage({kind:'load',art:this.id,from})}
 close(){this.queued=undefined;workers.get(this.lane)?.postMessage({kind:'drop',art:this.id})}
 shoot(shot:Any,done:(p:Picture)=>void){
  if(this.busy){this.queued={shot,done};return}
  if(!studio(this.lane)){done(this.local(shot));return}
  this.busy=true
  ask(this.lane,id=>({kind:'shot',id,art:this.id,shot})).then(p=>{
   this.busy=false
   done(p??this.local(shot))
   const q=this.queued;this.queued=undefined
   if(q)this.shoot(q.shot,q.done)
  })
 }
 /** One picture, whatever else has been asked for. */
 async take(shot:Any):Promise<Picture>{return (studio(this.lane)?await ask(this.lane,id=>({kind:'shot',id,art:this.id,shot})):null)??this.local(shot)}
 private local(shot:Any){
  const c=document.createElement('canvas');c.width=shot.w*shot.px;c.height=shot.h*shot.px
  ;(this.painter??=painter(this.from)).paint(brush(c),shot as never)
  return c
 }
}
