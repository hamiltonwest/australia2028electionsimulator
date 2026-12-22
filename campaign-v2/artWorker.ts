// Street painting off the page's own thread, so a zoom never waits for it.
import {Painter,paintNight,type Shapes,type Shot} from './artPaint'
const painters=new Map<number,Painter>()
type Job={kind:'art',art:number,shapes:Shapes}|{kind:'drop',art:number}|{kind:'shot',id:number,art:number,shot:Shot}|{kind:'night',id:number,paths:Record<string,string>,box:[number,number,number,number,number,number]}
const page=self as unknown as {onmessage:(e:MessageEvent<Job>)=>void,postMessage:(m:unknown,t?:Transferable[])=>void}
page.onmessage=({data:j})=>{
 if(j.kind==='art')painters.set(j.art,new Painter(j.shapes))
 else if(j.kind==='drop')painters.delete(j.art)
 else{
  let c:OffscreenCanvas
  if(j.kind==='shot'){
   c=new OffscreenCanvas(j.shot.w*j.shot.px,j.shot.h*j.shot.px)
   painters.get(j.art)?.paint(c.getContext('2d')!,j.shot)
  }else c=paintNight(j.paths,...j.box) as OffscreenCanvas
  const image=c.transferToImageBitmap()
  page.postMessage({id:j.id,image},[image])
 }
}
