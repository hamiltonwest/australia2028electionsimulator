import {nationClock,type LiveRow} from './broadcast'
import {Comments,Face,LiveStream} from './LiveStream'
import type {Mood} from './chatter'
import './liveResults.css'
import {liveRowsOf} from './liveRows'
// National election night: every seat declared state by state on the real map, the call, then what the campaign won and lost.
import {useEffect,useMemo,useState,type CSSProperties,type ReactNode} from 'react'
import {seats as roll} from './data'
import type {Side} from './sides'
import {shareOf,type House as Result} from './house'
import {animationPace} from './motion'
import {nightBooths} from './night'
import {NightMap,countHouse,type House} from './NightMap'
import {Mark} from './Mark'
import {official,partyNames,seatParty} from './partyColours'
import {loadSeat,seatFile} from './seatFiles'
import {WikiStage} from './WikiStage'
import type {Coverage} from './wikiCoverage'
import {roles} from './nationalLeaders'
import {moved,nightStory,talkStory,type Change} from './nationalNight'
import {Talks} from './Talks'
import type {Talk,Talks as TalkState} from './negotiation'
import {formation} from './wikiStory.js'
import './night.css'

type Props={campaign:Coverage,party:'ALP'|'COA',leader:string,home:string,seed:number,scenario:string,result:Result,/** The forecast on day one. */start:Result,goal?:{seats:number,aim:string},deal?:string,verdict:string,onCount:(h:House|null)=>void,/** Set when a hung House leaves you a chance. */talks?:TalkState,offer:(t:Talk)=>void,rewards:ReactNode,actions:ReactNode}
const seen=(seed:number,party:string)=>'campaign_v2_national_night_'+party+'_'+seed
const colour=(code:string)=>official[code]??official.OTH
/** The map needs the leader’s own seat before it can start. If that file never comes, the count goes on from the seat’s total. */
export function NationalNight(props:Props){
 const [ready,go]=useState(()=>!!seatFile(props.home));
 useEffect(()=>{if(!ready)loadSeat(props.home).catch(()=>{}).finally(()=>go(true))},[])
 return ready?<Night {...props}/>:<section className="deskOutcome night" aria-busy="true"/>
}
function Night({campaign,party,leader,home,seed,scenario,result,start,goal,deal,verdict,onCount,talks,offer,rewards,actions}:Props){
 const nation=useMemo(()=>result.rows.map(r=>({name:r.name,state:r.state,winner:r.winner==='COA'?seatParty('COA',{name:r.name,state:r.state},roll):r.winner})),[result])
 const names:Record<string,string>=useMemo(()=>({...result.names,LIB:partyNames.LIB,NAT:partyNames.NAT,LNP:partyNames.LNP,CLP:partyNames.CLP??'CLP',KAP:partyNames.KAP,IND:partyNames.IND}),[result])
 const own=result.local,share=own.winner===party?50+own.margin:own.runner===party?50-own.margin:shareOf(own,party as Side)
 const booths=useMemo(()=>nightBooths(home,seed,share),[home,seed,share])
 const pace=useMemo(()=>animationPace(),[]),[before]=useState(()=>{try{return localStorage.getItem(seen(seed,party))==='1'}catch{return false}})
 const [ready,setReady]=useState(false),[settled,setSettled]=useState(before||pace===0),[house,setHouse]=useState<House|null>(null),[speed,setSpeed]=useState(1),[banner,setBanner]=useState(false),[calls,setCalls]=useState<string[]>([])
 const all=useMemo(()=>countHouse(nation),[nation]),shown=settled?all:house??{a:0,c:0,o:0,n:0,cross:[]}
 const mine=party==='ALP'?all.a:all.c,theirs=party==='ALP'?all.c:all.a,won=mine>=76
 const story=useMemo(()=>moved(start,result,party),[start,result,party]),hung=mine<76&&theirs<76,plan=useMemo(()=>talks?talks.plan:hung?formation(result.rows,result.tpp,seed):undefined,[talks,hung]),tale=plan?talkStory(mine,theirs,plan,result.names):nightStory(mine,theirs,party)
 // The count is never held up for long by the map.
 useEffect(()=>{const id=setTimeout(()=>setReady(true),6000);return ()=>clearTimeout(id)},[])
 useEffect(()=>{onCount(settled?null:shown)},[settled,shown.n]);useEffect(()=>()=>onCount(null),[])
 useEffect(()=>{if(settled)try{localStorage.setItem(seen(seed,party),'1')}catch{}},[settled])
 const won_=!settled&&(shown.a>=76||shown.c>=76)
 useEffect(()=>{if(!won_)return;setBanner(true);const id=setTimeout(()=>setBanner(false),2800*pace/speed);return ()=>clearTimeout(id)},[won_])
 const code=(c:string,name:string,state:string)=>c==='COA'?seatParty('COA',{name,state},roll):c
 const line=(c:Change)=><li key={c.name} style={{'--p':colour(c.to)} as CSSProperties}><em><Mark code={code(c.to,c.name,c.state)}/></em><b>{c.name}</b><span>{c.state}, from {names[c.from]??c.from}</span></li>
 const time=settled?'11:30 pm':nationClock(shown.n),told=useMemo(()=>new Set(calls),[calls]),liveRows=useMemo(()=>liveRowsOf(result.rows),[result]),called:LiveRow[]=settled?liveRows:liveRows.filter(r=>told.has(r.name)).sort((a,b)=>calls.indexOf(a.name)-calls.indexOf(b.name))
 const mood:Mood=settled?mine>=76?'won':theirs>=76?'lost':!plan?'hung':(plan.g===0)===(party==='ALP')?'won':'lost':Math.abs(shown.a-shown.c)<4?'close':(shown.a>shown.c)===(party==='ALP')?'ahead':'behind'
 return <section className="deskOutcome night natNight"><WikiStage clock={time.replace(' pm','')} settled={settled} ready={!hung||!!plan} election={{campaign,asks:talks&&plan?talks.groups.filter(g=>plan.partners.some(p=>p.seats[0]===g.seats[0])).map(({code,seats,ask})=>({code,seats,ask})):undefined,plan,result,seed,scenario,side:party,leader,deal,...(leader===roles[party].name?{}:{took:roles[party].name})}}>
  <LiveStream place="Australia" time={time} zone="AEST" phase={settled?'done':'nation'} viewer={leader} mood={mood} speed={speed} setSpeed={setSpeed} skip={()=>{setBanner(false);setSettled(true)}}
   banner={banner?{small:'Called · '+time+' AEST',text:(shown.a>=76?'Labor':'The Coalition')+' wins the election'}:undefined}
   shown={{rows:liveRows,called,house:shown,final:settled,votes:result.votes}}
   map={<NightMap country me={party} seat={home} booths={booths} k={booths.length} rival={party==='ALP'?'COA':'ALP'} names={names} won={own.winner===party} nation={nation} pace={pace/speed} phase={settled?'settled':ready?'nation':'wait'} onReady={()=>setReady(true)} onHouse={setHouse} onCalls={setCalls} onNation={()=>setSettled(true)}/>}
   results={<div className="lvAfter"><header className="rsHero" data-won={mood==='won'} data-hung={mood==='hung'||undefined}><Face name={leader}/><div><h2 className="natTitle" role="status">{tale.title}</h2><p>{mine} seats for {party==='ALP'?'Labor':'the Coalition'}, {theirs} for your rival</p></div><b>{mood==='won'?'Won':mood==='hung'?'Undecided':'Lost'}</b></header>
   <p className="natLine">{tale.line} {goal&&(mine>=goal.seats?'You reached your goal of '+goal.seats+'.':'You fell '+(goal.seats-mine)+' short of your goal of '+goal.seats+'.')} {verdict}</p>
   {talks&&<Talks state={talks} party={party} offer={offer}/>}
   {rewards}
   <div className="aSec"><span className="aTag">Seats You Won and Lost</span><small className="aTagNote">Against the forecast on day one</small><div className="cCard natMoves"><div><h3>Gained {story.gained.length}</h3><ul>{story.gained.slice(0,8).map(line)}</ul>{story.gained.length>8&&<p>and {story.gained.length-8} more</p>}{!story.gained.length&&<p>None</p>}</div>
    <div><h3>Lost {story.lost.length}</h3><ul>{story.lost.slice(0,8).map(line)}</ul>{story.lost.length>8&&<p>and {story.lost.length-8} more</p>}{!story.lost.length&&<p>None</p>}</div></div></div>
   <div className="aSec"><span className="aTag">State by State</span><div className="cCard"><table className="natTable"><thead><tr><th>State</th><th>Your seats</th><th>Change</th></tr></thead><tbody>{story.states.map(s=><tr key={s.state}><th>{s.state}</th><td>{s.now} of {s.of}</td><td data-up={Math.sign(s.now-s.was)}>{s.now===s.was?'No change':(s.now>s.was?'+':'−')+Math.abs(s.now-s.was)}</td></tr>)}</tbody></table></div></div>
   <div className="aSec"><span className="aTag">The Closest Seats</span><div className="cCard"><ul className="natClose">{story.close.map(c=><li key={c.name} style={{'--p':colour(c.winner)} as CSSProperties}><em><Mark code={code(c.winner,c.name,c.state)}/></em><b>{c.name}</b><span>{names[c.winner]??c.winner} by {c.margin.toFixed(2)} points</span></li>)}</ul><p>{result.local.name}, the leader’s own seat, was won by {names[own.winner]??own.winner}.</p></div></div>
   <Comments name={leader} place="Australia" mood={mood} seed={seed}/>
   {/* A hung result is played out before the campaign can be cleared. */(!hung||!!plan)&&<div className="outcomeActions nActs">{actions}</div>}</div>}/></WikiStage></section>
}
