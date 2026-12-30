import {flushSync} from 'react-dom'
import {runLength} from './days'
import {trial} from './beta'
import {useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {create} from 'zustand'
import {candidates,colours,historical,imageOf,results,seats} from './data'
import Atlas from './Atlas'
import {Campaign as Local} from './Campaign'
import './style.css'
import {Federal,nationalKey} from './Federal'
import {Table} from './Table'
import './scroll.css'
import {MainMenu} from './MainMenu'
import {Lab} from './Lab'
import {OfficeTest} from './OfficeTest'
import type {Ticket} from './collection/store'
import {Build,type LocalStart} from './Build'
import {type Party} from './federalAI'
import {scenarios,type Scenario} from './house'
import {Loading} from './Loading'
import {nominees} from './nominees'
import {challengers,profileOf,type Challenger,type Leadership} from './leadership'
import {profile} from './collection/profile'
import {canUse} from './collection/access'
import {homes,type SeatName} from './progress'
import type {Leader} from './calendar'
import {PartyRoom,type Handover} from './PartyRoom'
import {type BaseCity} from './states'
import {resetMap} from './mapReady'
import {animationPace} from './motion'
import './board.css'
import './edges.css'

const useGame=create<{who:number,seat:string}>(()=>({who:0,seat:'Dickson'}))
const select=(seat:string)=>useGame.setState({seat})
function Roster({play,cards,national}:{national:()=>void,play:()=>void,cards:()=>void}){
 const {who}=useGame()
 return <section className="team"><button className="commit" onClick={cards}>Local Campaign · {runLength}</button><button className="nationalStart" onClick={national}>National Campaign · {runLength}</button><button className="previous" onClick={play}>Previous Campaigns · 2.2 / 0.3</button><small>Politician Cards · 0{who+1} / 06</small><h2>Choose a Campaign</h2><div className="deck">{candidates.map(([n,home,trait,party],i)=>
 <button key={n} aria-pressed={i===who} onClick={()=>useGame.setState({who:i,seat:home==='Queensland'?'Dickson':home})}>
 <img src={imageOf(n)} alt=""/><span><b>{n}</b><em>{home} · {party}</em></span>
 </button>)}</div><p>Senators open on a featured seat in their state.</p></section>
}
function Explorer({playing,back}:{playing:boolean,back:()=>void}){
 const {seat,who}=useGame()
 const [focus,refocus]=useState(0)
 const [booth,locate]=useState(-1)
 function choose(name:string){select(name);search('');locate(-1);refocus(f=>f+1)}
 const [filter,search]=useState('')
 useEffect(()=>{search('');locate(-1);refocus(f=>f+1)},[who])
 const [name,home,trait,party]=candidates[who]
 const info=seats.find(s=>s.n===seat)!
 const count=results(seat)
 const places=count.b.filter(b=>b[2]>0&&b[4]===1&&b[5].toLowerCase().includes(filter.toLowerCase())).sort((a,b)=>b[2]-a[2])
 const target=(n:string)=>{locate(results('Dickson').b.findIndex(r=>r[5]===n))}
 return <>{playing&&<Local back={back} venue={count.b[booth]?.[5]||''} target={target}/>}<section className="desk"><div className="hero" style={{backgroundColor:colours[party]}}>
 <img src={imageOf(name)} alt=""/><div><small>{party} · {home}</small><h1>{name}</h1>{trait}</div></div>
 {!playing&&<label>Explore an Electorate<select value={seat} onChange={e=>{choose(e.target.value)}}>{[...seats].sort((a,b)=>a.n.localeCompare(b.n)).map(s=><option key={s.n} value={s.n}>{s.n} · {s.st}</option>)}</select></label>}
 <Atlas seat={seat} choose={n=>{if(!playing||n==='Dickson')choose(n)}} onPin={locate} focus={focus} booth={booth}/>
 <small>{info.st} / {info.rg}</small><h1>{seat}</h1>
 <b>{info.mem} · {info.inc}</b>
 <p>2025 final pair in {historical(seat)} — {count.f.map(([n,p])=>n+' ('+p+')').join(' vs ')}</p>
 </section><section className="booths"><small>2025 election · AEC</small><h2>Polling Places</h2>
 <input aria-label="Search Polling Places" placeholder="Find a booth…" value={filter} onChange={e=>search(e.target.value)}/>
 <div className="line"><b>Ordinary Booths</b><b>Votes</b><b>{count.f[0][0]}</b></div>
 {places.map((row,i)=>{const [,,v,p,,n]=row;return <button className="line" key={n+i} disabled={row[0]==null||row[1]==null} onClick={()=>{locate(count.b.indexOf(row));document.querySelector(".geo")?.scrollIntoView({block:"nearest"})}}><span>{n}</span><span>{v.toLocaleString('en-AU')}</span><b>{(p/10).toFixed(1)}%</b></button>})}
 {!places.length&&<p>No matching booths</p>}</section></>
}
/** Going back to the result and in again resumes that campaign. A new win starts a new one. */
const owns=(id:Challenger)=>{try{const a=profile(localStorage);return canUse(a,'leader:'+id)||canUse(a,'candidate:'+id)}catch{return false}}
const challengers_=(seat:string):Leader=>Object.values(challengers).find(c=>c.home===seat)?.side==='COA'?'angus_taylor':'anthony_albanese'
function startOver(h:Handover){
 const key=nationalKey(h.party,h.scenario,h.leader)
 try{if(JSON.parse(localStorage.getItem(key)??'null')?.opening?.room!==h.opening.room)localStorage.removeItem(key)}catch{try{localStorage.removeItem(key)}catch{}}
}
function App(){const [federal,lead]=useState(false);const [playing,set]=useState(false);const [table,show]=useState(false)
 const [loading,load]=useState(false)
 const [built,build]=useState<{local?:LocalStart,national?:{party:Party,scenario:Scenario,base?:BaseCity,leader?:Leadership['leader'],opening?:Leadership['opening']}}>()
 const [setup,setSetup]=useState(()=>location.hash==='#play')
 /** Which copy of the build screen is waiting behind the menu, or 0. */const [waiting,wait]=useState(0),/** It arrived by newspaper. */[flew,fly]=useState(false),arrived=useRef<(screen:HTMLElement)=>void>(undefined)
 const [ticket,pick]=useState<Ticket>(),[lab,setLab]=useState(()=>location.hash==='#lab'),[office,setOffice]=useState(()=>location.hash==='#office'),[bid,bidFor]=useState<{who:Challenger,scenario:Scenario}>(),[room,setRoom]=useState(()=>location.hash==='#partyroom')
 useEffect(()=>{
  if(!trial)return
  function route(){
   const next=location.hash==='#play'
   if(!next){wait(0);fly(false);load(false);build(undefined);pick(undefined);bidFor(undefined)}
   setSetup(next);setLab(location.hash==='#lab');setOffice(location.hash==='#office');setRoom(location.hash==='#partyroom')
  }
  window.addEventListener('hashchange',route)
  return ()=>window.removeEventListener('hashchange',route)
 },[])
 // Beta: one build page chooses the campaign. The standard game keeps its explorer and two steps.
 if(trial){
  if(office)return <OfficeTest leave={()=>{location.hash=''}}/>
  if(lab)return <Lab leave={()=>{location.hash=''}}/>
  const open=(b:typeof built)=>{resetMap();load(true);build(b)},shut=()=>{load(false);build(undefined)}
  if(built?.local){const l=built.local,who=nominees[l.nominee];return <><Table initial={l.seat} start={l} back={shut}/>{loading&&<Loading kind="local" title={l.seat} seat={l.seat} line={who.name+' · '+scenarios[l.scenario].title} done={()=>load(false)}/>}</>}
  if(built?.national){const n=built.national;return <><Federal start={n} back={shut}/>{loading&&<Loading kind="national" title="Australia" line={profileOf(n).name+' · '+scenarios[n.scenario].title} done={()=>load(false)}/>}</>}
  if(room||bid)return <PartyRoom start={bid} can={bid?owns:undefined} leave={()=>{bidFor(undefined);if(room)location.hash=''}} begin={h=>{startOver(h);open({national:h})}} defend={seat=>{bidFor(undefined);pick({seat:seat as SeatName,nominee:homes[seat as SeatName],leader:challengers_(seat)});location.hash='play'}}/>
  // The menu's newspaper flies into the real build screen, so it waits behind the menu, already drawn. The screen is never mounted twice.
  return <>{!setup&&<MainMenu ready={()=>new Promise(done=>{arrived.current=done;wait(n=>n+1)})} play={choice=>{flushSync(()=>{pick(choice);setSetup(true);if(choice)wait(n=>n+1);else fly(animationPace()>0)});location.hash='play'}}/>}
  {(setup||waiting>0)&&<div key={waiting} inert={!setup} aria-hidden={!setup||undefined} ref={e=>{if(e&&arrived.current){const done=arrived.current;arrived.current=undefined;done(e)}}} className={'bdScreen'+(!setup?' bdFlying':flew?' bdLanded':'')}><Build ticket={ticket} home={()=>{location.hash=''}} local={s=>open({local:s})} national={(party,scenario,base,leader)=>open({national:{party,scenario,base,leader}})} challenge={(who,scenario)=>bidFor({who,scenario})}/></div>}</>
 }
 return <><header><strong>Campaign ’28</strong><small>Federal Election · Preview</small><a href="../index.html">Simulator ↗</a></header>
{federal?<Federal back={()=>lead(false)}/>:table?<Table initial={useGame.getState().seat} back={()=>show(false)}/>:<main>{trial&&!playing&&<p className="betaNotice">Beta campaigns reset with each update. Your original campaign and collection stay intact.</p>}{!playing&&<Roster national={()=>lead(true)} cards={()=>show(true)} play={()=>{useGame.setState({who:0,seat:'Dickson'});set(true)}}/>}<Explorer key={String(playing)} playing={playing} back={()=>set(false)}/></main>}</>}
createRoot(document.getElementById('root')!).render(<App/>)
