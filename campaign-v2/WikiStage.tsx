import {lazy,Suspense,useEffect,useLayoutEffect,useRef,useState,type ReactNode} from "react"
import type {House} from './house'
import type {Plan} from './wikiStory'
import type {Coverage} from './wikiCoverage'
import {keep} from './wikiArchive'
import {animationPace} from './motion'
import './wikiStage.css'

const Reader=lazy(()=>import('./WikiReader'))

export type Election={/** The leader who lost the job in the party room. */took?:string,/** Who governs after talks. Left out, the article works it out. */plan?:Plan,deal?:string,booth?:string,/** What happened in the campaign. */campaign?:Coverage,/** What each partner wanted in the talks. */asks?:{code:string,seats:string[],ask:string}[],result:House,seed:number,scenario:string,side:string,member?:string,leader?:string}

const query='who won the 2028 election'
/** The address bar. Once the count is over someone looks up who won, and the article is the first thing it finds. */
function useSearch(on:boolean){
 const [n,type]=useState(0),pace=animationPace()
 useEffect(()=>{
  if(!on)return type(0)
  if(!pace)return type(query.length)
  let k=0,id=setTimeout(function next(){type(++k);if(k<query.length)id=setTimeout(next,(34+k*13%46)*pace)},1500*pace)
  return ()=>clearTimeout(id)
 },[on])
 return {typed:query.slice(0,n),found:n===query.length}
}
const Arrow=({d}:{d:string})=><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>

export function WikiStage({children,settled,ready=true,election}:{children:ReactNode,settled:boolean,/** False while a government is still being formed. */ready?:boolean,election:Election}){
 const [reading,read]=useState(false),[opened,open]=useState(false),[wide,expand]=useState(false)

 const active=settled&&reading,final=settled&&ready
 // A finished campaign joins the archive whether or not its article is read.
 useEffect(()=>{if(final)keep(localStorage,election)},[final])
 const [closed,shut]=useState(false),[visited,visit]=useState(false),search=useSearch(final&&!visited&&!closed),wiki=()=>{open(true);read(true);visit(true)}
 const place=election.member?election.result.local.name.toLowerCase().replace(/[^a-z]+/g,'-'):'australia'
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
   <nav aria-label="Browser tabs">
    <button type="button" aria-pressed={!active} onClick={close}><i className="wtLive" data-off={settled||undefined} aria-hidden="true"/><span>Election Night <u>{settled?'Results':'Live'}</u></span></button>
    <button type="button" disabled={!final} title={!settled?'Available after both counts finish':ready?'Read the election article':'Available once there is a government'} aria-pressed={active} onClick={wiki}><i className="wtW" aria-hidden="true">W</i><span>Wikipedia</span>{final&&!visited&&<em>New</em>}{!final&&<i className="wtWait" aria-hidden="true"/>}</button>
    <button type="button" className="wikiExpand" hidden={!active} aria-label={wide?'Collapse':'Expand'} title={wide?'Collapse':'Expand'} onClick={()=>expand(!wide)}><Arrow d={wide?'M5 12h14':'M5.500 5.500h13v13h-13z'}/></button>
   </nav>
   <div className="wikiUrl">
    <button type="button" aria-label="Back" disabled={!active} onClick={close}><Arrow d="M14 5l-7 7 7 7M7.500 12H20"/></button><button type="button" aria-label="Forward" disabled={!final||active} onClick={wiki}><Arrow d="M10 5l7 7-7 7M16.500 12H4"/></button>
    <p><Arrow d={search.typed?'M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.500 15.500L20 20':'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3'}/><span>{active?'en.wikipedia.org/wiki/2028_Australian_federal_election':search.typed?<b data-typing={!search.found||undefined}>{search.typed}</b>:'electionnight/live/2028/'+place}</span></p>
    {active&&<small>Simulated history</small>}
    <i key={active?'w':'n'} className="wikiLoad" aria-hidden="true"/>
    {search.found&&!active&&<div className="wikiFound"><button type="button" aria-label="Read the article" onClick={wiki}><i className="wtW" aria-hidden="true">W</i><span><b>2028 Australian federal election</b><small>en.wikipedia.org</small>The results are in, and the article is already up. See how the campaign, your seat and the next ten years were written.</span></button><button type="button" className="wfX" aria-label="Close suggestion" onClick={()=>shut(true)}><Arrow d="M6 6l12 12M18 6L6 18"/></button></div>}
   </div>
   {opened&&settled&&<div className="wikiPage" hidden={!active}>
    <Suspense fallback={<p>Preparing the election article…</p>}><Reader election={election}/></Suspense>
   </div>}
  </div>
  <div className="wikiMap" inert={active}>{children}</div>
 </div>
}
