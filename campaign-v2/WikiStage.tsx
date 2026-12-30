import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState,type ReactNode} from "react"
import type {House} from './house'
import type {Plan} from './wikiStory'
import type {Coverage} from './wikiCoverage'
import {keep} from './wikiArchive'
import './wikiStage.css'

const Reader=lazy(()=>import('./WikiReader'))

export type Election={/** The leader who lost the job in the party room. */took?:string,/** Who governs after talks. Left out, the article works it out. */plan?:Plan,deal?:string,booth?:string,/** What happened in the campaign. */campaign?:Coverage,/** What each partner wanted in the talks. */asks?:{code:string,seats:string[],ask:string}[],result:House,seed:number,scenario:string,side:string,member?:string,leader?:string}

export function WikiStage({children,settled,ready=true,election}:{children:ReactNode,settled:boolean,/** False while a government is still being formed. */ready?:boolean,election:Election}){
 const [reading,read]=useState(false),[opened,open]=useState(false),[wide,expand]=useState(false)

 const active=settled&&reading,final=settled&&ready
 // A finished campaign joins the archive whether or not its article is read.
 useEffect(()=>{if(final)keep(localStorage,election)},[final])
 const desk=useRef<HTMLDivElement>(null)
 // Open in the top layer above the desk's sticky score bar. Reparenting the
 // iframe would discard its scroll position and reload the PM generator.
 useLayoutEffect(()=>{
  const el=desk.current
  if(!el||!active||!el.showPopover)return
  const mobile=matchMedia('(max-width:980px)')
  function update(){
   if(!el)return
   if(wide||mobile.matches){
    el.popover='manual'
    if(!el.matches(':popover-open'))el.showPopover()
   }else el.removeAttribute('popover')
  }
  update()
  mobile.addEventListener('change',update)
  return ()=>{mobile.removeEventListener('change',update);el.removeAttribute('popover')}
 },[active,wide])
 function close(){read(false);expand(false)}
 useEffect(()=>{
  if(!active)return
  function escape(e:KeyboardEvent){if(e.key==='Escape')wide?expand(false):close()}
  window.addEventListener('keydown',escape)
  return ()=>window.removeEventListener('keydown',escape)
 },[active,wide])
 return <div className="nStage">
  <div ref={desk} className={'wikiDesk'+(active?' reading':'')+(wide?' wide':'')}>
   <nav aria-label="Election night pages">
    <button type="button" aria-pressed={!active} onClick={close}>Election Night</button>
    <button type="button" disabled={!settled||!ready} title={!settled?'Available after both counts finish':ready?'Read the election article':'Available once there is a government'} aria-pressed={active} onClick={()=>{open(true);read(true)}}><b>W</b> Wikipedia</button>
    {active&&<><small>Simulated history</small><button type="button" className="wikiExpand" onClick={()=>expand(!wide)}>{wide?'Collapse':'Expand'}</button></>}
   </nav>
   {opened&&settled&&<div className="wikiPage" hidden={!active}>
    <Suspense fallback={<p>Preparing the election article…</p>}><Reader election={election}/></Suspense>
   </div>}
  </div>
  <div className="wikiMap" inert={active}>{children}</div>
 </div>
}
