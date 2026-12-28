// How a challenge begins: a nomination form on the desk. One name, a few particulars, and a signature.
import {useLayoutEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {portraitOf} from './data'
import {betaScenarios,scenarios,type Scenario} from './house'
import {challengers,roles,type Challenger} from './nationalLeaders'
import {castOf,roomOf} from './partyRoster'
import {levels,mood,run,timings,type Level,type RoomSave,type Rules,type Timing} from './partyRoom'
import {canLead} from './partyRoomRecord'
import {dayOf} from './partyRoomParts'
import {calm,wait} from './spill/camera'
import {noise} from './spill/noise'
import './nomination.css'
type Field='when'|'scenario'|'level'|'rules'
type Item=[value:string,name:string,about:string]
type Props={from?:{who:Challenger,scenario:Scenario},can?:(id:Challenger)=>boolean,saved:(id:Challenger)=>RoomSave|undefined,start:(s:RoomSave)=>void,leave:()=>void}
const Photo=({id}:{id:Challenger})=><img src={'../'+portraitOf(challengers[id].name).src} alt=""/>
const One=()=><svg className="nomOne" viewBox="0 0 30 30" aria-hidden="true"><path pathLength={1} d="M12 9c3-1 5-3 6-5 0 8-1 14-3 23"/></svg>

export function Nomination({from,can,saved,start,leave}:Props){
 const [side,turn]=useState<'ALP'|'COA'>(from?challengers[from.who].side as 'ALP'|'COA':'ALP'),[who,pick]=useState<Challenger|undefined>(from?.who),[practice,rehearse]=useState(false)
 const [scenario,setScenario]=useState<Scenario>(from?.scenario??'blues'),[timing,setTiming]=useState<Timing>('now'),[level,setLevel]=useState<Level>('minister'),[rules,setRules]=useState<Rules>('campaign'),[menu,open]=useState<Field>(),[signing,sign]=useState(false),paper=useRef<HTMLDivElement>(null)
 const all=(Object.keys(challengers) as Challenger[]).filter(id=>challengers[id].side===side),room=practice?'test' as const:roomOf(who??all[0]),cast=useMemo(()=>castOf(room,who??all[0],scenario),[room,who,side,scenario]),me=who&&challengers[who],leader=roles[side]
 /** A challenge you've already begun and haven't finished. */
 const going=useMemo(()=>{const out=new Map<Challenger,{save:RoomSave,day:string}>();for(const id of Object.keys(challengers) as Challenger[]){const s=saved(id);if(!s||s.room==='test')continue;const r=run(s);if(!r.over){const d=dayOf(r);out.set(id,{save:s,day:'Day '+d.n+' of '+d.total})}}return out},[]),old=!practice&&who?going.get(who):undefined,[fresh,again]=useState(false),resume=old&&!fresh?old:undefined
 const needs=!practice&&rules==='authentic'&&cast.id==='ALP'?Math.ceil(cast.voters*.75):cast.majority,hard=mood({scenario,cast,timing}),ready=practice||!!who&&(!can||can(who))
 const shown=resume?.save??{timing,scenario,level,rules}
 const fields:Record<Field,{label:string,value:string,items:Item[],set:(v:string)=>void}>={
  when:{label:'When',value:shown.timing??'now',set:v=>setTiming(v as Timing),items:(Object.keys(timings) as Timing[]).map(k=>[k,timings[k].name,timings[k].about])},
  scenario:{label:'Starting conditions',value:shown.scenario,set:v=>setScenario(v as Scenario),items:betaScenarios.map(k=>[k,scenarios[k].title,mood({scenario:k,cast,timing})>=.75?'Your party is in trouble. Colleagues are worried.':'Your party is doing well. Change is hard to argue for.'])},
  level:{label:'Difficulty',value:shown.level??'minister',set:v=>setLevel(v as Level),items:(Object.keys(levels) as Level[]).filter(k=>k!=='backbencher'||shown.level===k).map(k=>[k,levels[k].name,levels[k].about])},
  rules:{label:'Rules',value:practice?'campaign':shown.rules??'campaign',set:v=>setRules(v as Rules),items:[['campaign','Campaign Rules','Most votes wins. A tie keeps the leader.'],['authentic','The Party’s Real Rules',side==='ALP'?'A sitting Labor prime minister can only be challenged if three quarters of the caucus sign a petition. Party members then get half the vote.':'A Liberal opposition leader who hasn’t won an election can be removed by a simple majority: a spill motion, then a ballot.']]}}
 // The other party's form is the next sheet in the folder.
 const swap=(s:'ALP'|'COA')=>{if(s===side)return;noise.paper();turn(s);pick(undefined);rehearse(false);open(undefined);again(false);if(!calm())paper.current?.animate([{transform:`translate(${s==='COA'?60:-60}px,14px) rotate(${s==='COA'?1.4:-1.4}deg)`,opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}
 const choose=(id:Challenger)=>{noise.pen();pick(id);rehearse(false);open(undefined);again(false)}
 const submit=async()=>{if(!ready||signing)return;open(undefined);sign(true);noise.pen();await wait(820);if(resume)start(resume.save);else start({era:4,seed:crypto.getRandomValues(new Uint32Array(1))[0],scenario,room,who:practice?'jim_chalmers':who,timing,level,rules:practice?'campaign':rules,pitch:{message:'marginals',policies:['health','housing'],style:'pragmatist'},draft:true,acts:[]});scrollTo(0,0)}
 const name=practice?'Jim Chalmers':me?.name??''
 return <div role="main" className="nom prSetup"><nav className="nomTop"><button type="button" onClick={leave}>‹ Back</button></nav>
  <form onSubmit={e=>{e.preventDefault();void submit()}}><div className="nomFolder"><div className="nomTabs" role="group" aria-label="Party">{(['ALP','COA'] as const).map(s=><button type="button" key={s} aria-pressed={side===s} onClick={()=>swap(s)}>{s==='ALP'?'Labor':'Liberal'}</button>)}</div>
   <div className="nomPaper" ref={paper}><header><h1>Nomination for Leader</h1><p>of the {side==='ALP'?'Labor':'Liberal'} Party, in place of {leader.name}</p></header>
    <section className="prWho" aria-labelledby="nom-who"><h2 id="nom-who">Write 1 beside one name only.</h2>{all.map(id=>{const c=challengers[id],may=!can||can(id),on=!practice&&who===id,[first,...rest]=c.name.split(' ');return <button type="button" key={id} aria-pressed={on} aria-label={c.name+', '+(may?c.home:'card needed')} disabled={!may} onClick={()=>choose(id)}><i>{on&&<One/>}</i><Photo id={id}/><b>{rest.join(' ')}, <span>{first}</span></b><small>{!may?'Card needed':going.has(id)?going.get(id)!.day:canLead(id)?c.home+' ★':c.home}</small></button>})}</section>
    <section className="nomRight"><div className="nomMe prMe" aria-live="polite"><div className={'nomClip'+(who&&!practice?' nomOn':'')} key={who}>{who&&!practice?<Photo id={who}/>:<span>Attach photo</span>}</div>
      <dl><div><dt>Nominee</dt><dd className="nomHand" key={name}>{name||'\u00a0'}</dd></div><div><dt>Votes needed</dt><dd className="nomHand">{name?needs+' of '+cast.voters:'\u00a0'}</dd></div></dl>
      <p className="nomSay">{practice?<>A small room of 34 invented colleagues. Good for a first try.</>:me?<><b>For:</b> {me.room.good}<br/><b>Against:</b> {me.room.bad}</>:<><b>For:</b><br/><b>Against:</b></>}</p>{ready&&<span className="nomVoice">{name} needs {needs} of {cast.voters} votes in the {cast.room}.</span>}</div>
     <div className="nomFields">{(Object.keys(fields) as Field[]).map((k,n)=>{const f=fields[k],it=f.items.find(i=>i[0]===f.value)!,fixed=!!resume||practice&&k==='rules';return <div key={k} className={n%2?'nomEven':''}><button type="button" aria-haspopup="listbox" aria-expanded={menu===k} disabled={fixed} onClick={()=>{noise.tap();open(menu===k?undefined:k)}}><span className="nomHand" key={it[1]}>{it[1]}</span>{!fixed&&<i aria-hidden="true"/>}<small>{f.label}</small></button>{menu===k&&<Menu label={f.label} close={()=>open(undefined)}>{f.items.map(([v,n,about])=><button type="button" role="option" key={v} aria-selected={v===f.value} onClick={()=>{noise.pen();f.set(v);open(undefined)}}>{n}<small>{about}</small></button>)}</Menu>}</div>})}</div>
     <label className="nomTick"><input type="checkbox" checked={practice} onChange={e=>{noise.pen();rehearse(e.target.checked);if(e.target.checked){pick(undefined);if(side!=='ALP')turn('ALP')}}}/><i aria-hidden="true"/><span>Use the practice room instead</span></label>
     <div className="nomSign"><div><span className={'nomHand'+(signing?' nomInk':'')}>{signing?name.split(' ')[0]:''}</span><small>Signed</small></div><div><span className="nomHand">{resume?resume.day:(shown.timing==='early'?'May 2027':'April 2028')}</span><small>Date</small></div></div>
     <p className="nomFine">{resume?'You’ve already started this one. It’s where you left it.':(hard<.75?'This will be hard. Good polls protect a leader. ':'Allow 10 to 20 minutes. ')+'Your message and policies go in your speech, which is waiting in your office.'}</p></section>
    <footer>Who sits, for which seat, and what job they hold are real as of December 2026. Everything they think, say, promise and vote here is invented.</footer></div></div>
   <div className="nomGo">{resume&&<button type="button" className="nomAgain" onClick={()=>again(true)}>Start Again</button>}<button type="submit" className="prMain" disabled={!ready}>{resume?'Continue the Challenge':ready?'Start the Challenge':'Choose a Nominee'}</button></div></form></div>
}
/** The choices for one line of the form. It opens under the line, or above it when there isn't room. */
function Menu({label,close,children}:{label:string,close:()=>void,children:ReactNode}){
 const box=useRef<HTMLDivElement>(null),[above,flip]=useState(false)
 useLayoutEffect(()=>{const e=box.current!,b=e.getBoundingClientRect(),floor=innerHeight-86;if(b.bottom>floor&&b.top-b.height-60>0)flip(true);(e.querySelector<HTMLElement>('[aria-selected=true]')??e.querySelector('button'))?.focus({preventScroll:true})
  const out=(ev:Event)=>{if(!e.parentElement!.contains(ev.target as Node))close()},key=(ev:KeyboardEvent)=>{const l=[...e.querySelectorAll('button')],i=l.indexOf(document.activeElement as HTMLButtonElement);if(ev.key==='Escape'){close();e.parentElement!.querySelector('button')?.focus()}else if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();l[(i+(ev.key==='ArrowDown'?1:l.length-1))%l.length].focus()}};addEventListener('pointerdown',out);addEventListener('keydown',key);return ()=>{removeEventListener('pointerdown',out);removeEventListener('keydown',key)}},[])
 return <div className={'nomMenu'+(above?' nomAbove':'')} role="listbox" aria-label={label} ref={box}>{children}</div>
}
