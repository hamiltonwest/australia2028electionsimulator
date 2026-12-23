import {useEffect,useRef,useState,type ReactNode} from 'react'
import type {House} from './house'
import './wikiStage.css'

export type Election={result:House,seed:number,scenario:string,side:string,member?:string,leader?:string}

export function WikiStage({children,settled,election}:{children:ReactNode,settled:boolean,election:Election}){
 const [reading,read]=useState(false),[opened,open]=useState(false),[wide,expand]=useState(false)
 const stage=useRef<HTMLDivElement>(null)
 const active=settled&&reading
 function close(){read(false);expand(false)}
 useEffect(()=>{
  if(!active)return
  function escape(e:KeyboardEvent){if(e.key==='Escape')wide?expand(false):close()}
  window.addEventListener('keydown',escape)
  return ()=>window.removeEventListener('keydown',escape)
 },[active,wide])
 return <div className="nStage" ref={stage}>
  <div className={'wikiDesk'+(active?' reading':'')+(wide?' wide':'')}>
   <nav aria-label="Election night pages">
    <button type="button" aria-pressed={!active} onClick={close}>Election Night</button>
    <button type="button" disabled={!settled} title={settled?'Read the election article':'Available after both counts finish'} aria-pressed={active} onClick={()=>{open(true);read(true)}}><b>W</b> Wikipedia</button>
    {active&&<><small>Simulated history</small><button type="button" className="wikiExpand" onClick={()=>expand(!wide)}>{wide?'Collapse':'Expand'}</button></>}
   </nav>
   {opened&&settled&&<div className="wikiPage" hidden={!active}>
    <h1>2028 Australian federal election</h1><p>{election.result.local.name}</p>
   </div>}
  </div>
  <div className="wikiMap" inert={active}>{children}</div>
 </div>
}
