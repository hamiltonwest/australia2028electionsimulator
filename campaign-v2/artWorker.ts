// Map painting off the page's own thread, so a zoom never waits for it.
import {brush} from './artPaint'
import {painter,type Any,type Source,type Brush} from './painters'
const painters=new Map<number,Brush>()
type Job={kind:'load',art:number,from:Source}|{kind:'drop',art:number}|{kind:'shot',id:number,art:number,shot:Any}
const page=self as unknown as {onmessage:(e:MessageEvent<Job>)=>void,postMessage:(m:unknown,t?:Transferable[])=>void}
page.onmessage=({data:j})=>{
 if(j.kind==='load')painters.set(j.art,painter(j.from))
 else if(j.kind==='drop')painters.delete(j.art)
 else{
  const c=new OffscreenCanvas(Math.max(1,j.shot.w*j.shot.px),Math.max(1,j.shot.h*j.shot.px))
  painters.get(j.art)?.paint(brush(c),j.shot as never)
  const image=c.transferToImageBitmap()
  page.postMessage({id:j.id,image},[image])
 }
}
