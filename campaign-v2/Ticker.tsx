import {useLayoutEffect,useRef} from 'react'
import {animationPace} from './motion'

// Count from the last value shown. Text is written straight to the node, so a
// moving number never re-renders the board.
export function Ticker({value,digits=0,suffix=''}:{value:number,digits?:number,suffix?:string}){
 const ref=useRef<HTMLSpanElement>(null),shown=useRef(value)
 const text=(n:number)=>n.toFixed(digits)
 useLayoutEffect(()=>{
  const node=ref.current?.firstChild,from=shown.current,pace=animationPace()
  if(!node||from===value)return
  if(!pace){shown.current=value;return}
  const start=performance.now(),length=460*pace
  let frame=0
  function step(now:number){
   const t=Math.min(1,Math.max(0,(now-start)/length)),eased=1-(1-t)**3
   shown.current=t===1?value:from+(value-from)*eased
   node!.nodeValue=text(shown.current)
   if(t<1)frame=requestAnimationFrame(step)
  }
  node.nodeValue=text(from)
  frame=requestAnimationFrame(step)
  return ()=>{cancelAnimationFrame(frame);node.nodeValue=text(value)}
 },[value])
 return <span ref={ref} className="tick">{text(value)}{suffix&&<span className="pct">{suffix}</span>}</span>
}
