// Sends painting to the worker. Older browsers without worker canvases paint on the page, as before.
import {Painter,paintNight,type Shapes,type Shot} from './artPaint'
type Picture=ImageBitmap|HTMLCanvasElement
let worker:Worker|null|undefined,next=1
const waiting=new Map<number,(p:Picture|null)=>void>()
function studio(){
 if(worker!==undefined)return worker
 worker=null
 try{
  if(typeof OffscreenCanvas!=='undefined'&&new OffscreenCanvas(1,1).getContext('2d')){
   const w=worker=new Worker(new URL('./artWorker.ts',import.meta.url),{type:'module'})
   w.onmessage=e=>{waiting.get(e.data.id)?.(e.data.image);waiting.delete(e.data.id)}
   w.onerror=()=>{worker=null;for(const done of waiting.values())done(null);waiting.clear()}
  }
 }catch{worker=null}
 return worker
}
const ask=(job:(id:number)=>unknown)=>new Promise<Picture|null>(done=>{const id=next++;waiting.set(id,done);studio()!.postMessage(job(id))})
/** Paints one seat. While a picture is on its way only the latest request is kept. */
export class Studio{
 private id=next++
 private painter?:Painter
 private busy=false
 private queued?:{shot:Shot,done:(p:Picture)=>void}
 constructor(private shapes:Shapes){studio()?.postMessage({kind:'art',art:this.id,shapes})}
 close(){this.queued=undefined;worker?.postMessage({kind:'drop',art:this.id})}
 shoot(shot:Shot,done:(p:Picture)=>void){
  if(this.busy){this.queued={shot,done};return}
  if(!studio()){done(this.local(shot));return}
  this.busy=true
  ask(id=>({kind:'shot',id,art:this.id,shot})).then(p=>{
   this.busy=false
   done(p??this.local(shot))
   const q=this.queued;this.queued=undefined
   if(q)this.shoot(q.shot,q.done)
  })
 }
 private local(shot:Shot){
  const c=document.createElement('canvas');c.width=shot.w*shot.px;c.height=shot.h*shot.px
  ;(this.painter??=new Painter(this.shapes)).paint(c.getContext('2d')!,shot)
  return c
 }
}
export async function nightPicture(paths:Record<string,string>,box:[number,number,number,number,number,number]):Promise<Picture>{
 return (studio()?await ask(id=>({kind:'night',id,paths,box})):null)??paintNight(paths,...box) as HTMLCanvasElement
}
