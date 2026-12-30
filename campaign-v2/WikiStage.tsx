import {lazy,Suspense,useEffect,useRef,useState,type ReactNode} from "react"
import type {House} from './house'
import type {Plan} from './wikiStory'
import type {Coverage} from './wikiCoverage'
import {keep} from './wikiArchive'
import {animationPace} from './motion'
import {wikiViews,type WikiView} from './wikiViews'
import {Deck} from './LaptopDeck'
import {Telly} from './LiveStream'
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

/** Election night on a laptop, or a phone on a phone. `children` is the results page. */
export function WikiStage({children,clock,settled,ready=true,election}:{children:ReactNode,/** The time on the phone. */clock:string,settled:boolean,/** False while a government is still being formed. */ready?:boolean,election:Election}){
 const [reading,read]=useState(false),[opened,open]=useState(false),[view,look]=useState<WikiView>('article')

 const [phone,setPhone]=useState(()=>innerWidth<=980),[count,setCount]=useState(false)
 useEffect(()=>{
  const media=matchMedia('(max-width:980px)')
  const resize=()=>{setPhone(media.matches);if(!media.matches)setCount(false)}
  media.addEventListener('change',resize)
  return ()=>media.removeEventListener('change',resize)
 },[])
 const active=settled&&reading,final=settled&&ready
 // A finished campaign joins the archive whether or not its article is read.
 useEffect(()=>{if(final)keep(localStorage,election)},[final])
 const [closed,shut]=useState(false),[visited,visit]=useState(false),search=useSearch(final&&!visited&&!closed),wiki=(v:WikiView=view)=>{look(v);open(true);read(true);visit(true)}
 const place=election.member?election.result.local.name.toLowerCase().replace(/[^a-z]+/g,'-'):'australia'
 function close(){read(false)}
 useEffect(()=>{
  if(!active)return
  function escape(e:KeyboardEvent){if(e.key==='Escape')close()}
  window.addEventListener('keydown',escape)
  return ()=>window.removeEventListener('keydown',escape)
 },[active])
 const strip=useRef<HTMLElement>(null)
 useEffect(()=>{const n=strip.current,b=n?.querySelector<HTMLElement>('[aria-pressed=true]');if(n&&b)n.scrollTo({left:b.offsetLeft-(n.clientWidth-b.offsetWidth)/2,behavior:animationPace()?'smooth':'auto'})},[active,view,count,phone])
 return <div className="nRoom"><div className={'nLap'+(active?' reading':'')}>
  <i className="nCam" aria-hidden="true"/>
  <div className="wikiDesk">
   <div className="phBar" aria-hidden="true"><time>{clock}</time><i/><span><svg viewBox="0 0 18 12"><path d="M1 8h3v4H1zM5.500 5.500h3V12h-3zM10 3h3v9h-3zM14.500 0h3v12h-3z"/></svg><svg viewBox="0 0 26 12"><path d="M3 .5h17A2.500 2.500 0 0 1 22.500 3v6a2.500 2.500 0 0 1-2.500 2.500H3A2.500 2.500 0 0 1 .5 9V3A2.500 2.500 0 0 1 3 .5z" className="phCell"/><path d="M2.500 2.500h13v7h-13zM24 4v4a2 2 0 0 0 0-4z"/></svg></span></div>
   <nav aria-label="Browser tabs" ref={strip}>
    <button type="button" aria-pressed={!active&&!count} onClick={()=>{setCount(false);close()}}><i className="wtTelly" data-live={!settled||undefined} aria-hidden="true"><Telly/></i><span>Election Night <u>{settled?'Results':'Live'}</u></span></button>
    {phone&&<button type="button" aria-pressed={!active&&count} onClick={()=>{setCount(true);close()}}><Arrow d="M4 20V11h3v9zm6 0V4h3v16zm6 0V8h3v12z"/><span>Live Count</span></button>}
    {wikiViews.map(({id,tab},i)=><button key={id} type="button" className="wkTab" disabled={!final} aria-label={i?tab:'Wikipedia, '+tab} title={!settled?'Available after both counts finish':ready?tab+' – Wikipedia':'Available once there is a government'} aria-pressed={active&&view===id} onClick={()=>wiki(id)}><i className="wtW" aria-hidden="true">W</i><span>{tab} <u>– Wikipedia</u></span>{!i&&final&&!visited&&<em>New</em>}{!i&&!final&&<i className="wtWait" aria-hidden="true"/>}</button>)}
    <span className="wtCtl" aria-hidden="true"><i/><i/><i/></span>
   </nav>
   <div className="wikiUrl">
    <button type="button" aria-label="Back" disabled={!active} onClick={close}><Arrow d="M14 5l-7 7 7 7M7.500 12H20"/></button><button type="button" aria-label="Forward" disabled={!final||active} onClick={()=>wiki()}><Arrow d="M10 5l7 7-7 7M16.500 12H4"/></button>
    <p><Arrow d={search.typed?'M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.500 15.500L20 20':'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3'}/><span>{active?'en.wikipedia.org/wiki/'+wikiViews.find(v=>v.id===view)!.at:count?'telly.au/count/'+place:search.typed?<b data-typing={!search.found||undefined}>{search.typed}</b>:'telly.au/live/election-night/'+place}</span></p>
    {active&&<small>Simulated history</small>}
    <i key={active?view:'n'} className="wikiLoad" aria-hidden="true"/>
    {search.found&&!active&&!count&&<div className="wikiFound"><button type="button" aria-label="Read the article" onClick={()=>wiki('article')}><i className="wtW" aria-hidden="true">W</i><span><b>2028 Australian federal election</b><small>en.wikipedia.org</small>The results are in, and the article is already up. See how the campaign, your seat and the next ten years were written.</span></button><button type="button" className="wfX" aria-label="Close suggestion" onClick={()=>shut(true)}><Arrow d="M6 6l12 12M18 6L6 18"/></button></div>}
   </div>
  </div>
  <div className="nScreen" data-count={count||undefined} inert={active}>{children}</div>
  {opened&&settled&&<div className="wikiPage" hidden={!active}>
   <Suspense fallback={<p>Preparing the election article…</p>}><Reader election={election} view={view} go={look}/></Suspense>
  </div>}
  <div className="nTask" aria-hidden="true"><i/><time>{clock} pm<br/>Saturday</time></div>
 </div><div className="nDeck" aria-hidden="true"><i/><i/><div><Deck tall={787}/></div></div></div>
}
