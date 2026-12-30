import {nationClock,tpp2025} from './broadcast'
// National election night: every seat declared state by state on the real map, the call, then what the campaign won and lost.
import {useEffect,useMemo,useState,type CSSProperties,type ReactNode} from 'react'
import {seats as roll} from './data'
import type {Side} from './sides'
import {shareOf,type House as Result} from './house'
import {animationPace} from './motion'
import {nightBooths} from './night'
import {HousePanel} from './Night'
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
 const [ready,setReady]=useState(false),[settled,setSettled]=useState(before||pace===0),[house,setHouse]=useState<House|null>(null),[speed,setSpeed]=useState(1),[banner,setBanner]=useState(false)
 const all=useMemo(()=>countHouse(nation),[nation]),shown=settled?all:house??{a:0,c:0,o:0,n:0,cross:[]}
 const mine=party==='ALP'?all.a:all.c,theirs=party==='ALP'?all.c:all.a,won=mine>=76
 const story=useMemo(()=>moved(start,result,party),[start,result,party]),hung=mine<76&&theirs<76,plan=useMemo(()=>talks?talks.plan:hung?formation(result.rows,result.tpp,seed):undefined,[talks,hung]),tale=plan?talkStory(mine,theirs,plan,result.names):nightStory(mine,theirs,party)
 // The count is never held up for long by the map.
 useEffect(()=>{const id=setTimeout(()=>setReady(true),6000);return ()=>clearTimeout(id)},[])
 useEffect(()=>{onCount(settled?null:shown)},[settled,shown.n]);useEffect(()=>()=>onCount(null),[])
 useEffect(()=>{if(settled)try{localStorage.setItem(seen(seed,party),'1')}catch{}},[settled])
 const called=!settled&&(shown.a>=76||shown.c>=76)
 useEffect(()=>{if(!called)return;setBanner(true);const id=setTimeout(()=>setBanner(false),2800*pace/speed);return ()=>clearTimeout(id)},[called])
 const code=(c:string,name:string,state:string)=>c==='COA'?seatParty('COA',{name,state},roll):c
 const line=(c:Change)=><li key={c.name} style={{'--p':colour(c.to)} as CSSProperties}><em><Mark code={code(c.to,c.name,c.state)}/></em><b>{c.name}</b><span>{c.state}, from {names[c.from]??c.from}</span></li>
 const top=Math.max(shown.a,shown.c,76)*1.06,time=settled?'11:30 pm':nationClock(shown.n),swing=result.tpp-tpp2025
 return <section className="deskOutcome night natNight"><WikiStage clock={time.replace(' pm','')} settled={settled} ready={!hung||!!plan} election={{campaign,asks:talks&&plan?talks.groups.filter(g=>plan.partners.some(p=>p.seats[0]===g.seats[0])).map(({code,seats,ask})=>({code,seats,ask})):undefined,plan,result,seed,scenario,side:party,leader,deal,...(leader===roles[party].name?{}:{took:roles[party].name})}}><div className={'nightRoll'+(settled?' nDone':'')}><div className="nTv">
  <div className="nHead"><div className="aTop"><span className={'aLive'+(settled?' off':'')}>{settled?'Final':'Live'}</span><span className="aSeat">Australia<small>{shown.n} of 150 called</small></span><span className="aClock">{time}<small>AEST · Sat 29 April</small></span></div>
   <div className="aScore">{([[party,party==='ALP'?shown.a:shown.c,leader],[party==='ALP'?'COA':'ALP',party==='ALP'?shown.c:shown.a,'']] as const).map(([code,v,who])=><div key={code} className={'aRow'+(v===Math.max(shown.a,shown.c)&&shown.a!==shown.c?' lead':'')} style={{'--p':colour(code)} as CSSProperties}><i/><b>{names[code]??code}<small>{who||roles[code].name}</small></b><span/><span className="aPct">{v}</span></div>)}
    <div className="natBars" aria-hidden="true">{(['ALP','COA'] as const).map(c=><i key={c} style={{width:100*(c==='ALP'?shown.a:shown.c)/top+'%',background:colour(c)}}/>)}<u style={{left:100*76/top+'%'}}><b>76</b></u></div></div>
   {!settled&&<div className="nControls" role="group" aria-label="Count Speed">{[1,2,4].map(x=><button key={x} type="button" aria-pressed={speed===x} onClick={()=>setSpeed(x)}>{x}×</button>)}<button type="button" className="nSkipBtn" onClick={()=>{setBanner(false);setSettled(true)}}>Skip ›</button></div>}</div>
  <div className="nStage">
   <NightMap country me={party} seat={home} booths={booths} k={booths.length} rival={party==='ALP'?'COA':'ALP'} names={names} won={own.winner===party} nation={nation} pace={pace/speed} phase={settled?'settled':ready?'nation':'wait'} onReady={()=>setReady(true)} onHouse={setHouse} onNation={()=>setSettled(true)}/>
   <div className={'nCall'+(banner?' in':'')} aria-hidden={!banner}><small>Called · {time} AEST</small><b>{(shown.a>=76?'Labor':'The Coalition')+' wins the election'}</b></div>
  </div>
  <div className="nBody"><HousePanel house={shown} total={150} names={names} gov={all.a>=all.c?'ALP':'COA'}/>
   {settled&&<div className="aSec"><span className="aTag">National Vote</span><div className="aVote">
    <div className="aTpp"><span style={{flex:result.tpp,background:colour('ALP')}}>ALP <b>{result.tpp.toFixed(1)}</b></span><span style={{flex:100-result.tpp,background:colour('COA')}}><b>{(100-result.tpp).toFixed(1)}</b> L/NP</span></div>
    <p>Two-party-preferred · {Math.abs(swing).toFixed(1)}% swing to {swing>0?'ALP':'L/NP'} since 2025</p>
    <div className="aFirst">{(['ALP','COA','ON','GRN','IND'] as const).map(c=><div key={c} style={{'--p':colour(c)} as CSSProperties}><b>{(result.votes[c]??0).toFixed(1)}</b>{c==='COA'?'L/NP':c}</div>)}</div><p>First preferences, %</p></div></div>}</div></div>
  {settled&&<div className="nAfter"><h2 className="natTitle" role="status">{tale.title}</h2><p className="natLine">{tale.line} {goal&&(mine>=goal.seats?'You reached your goal of '+goal.seats+'.':'You fell '+(goal.seats-mine)+' short of your goal of '+goal.seats+'.')} {verdict}</p>
   {talks&&<Talks state={talks} party={party} offer={offer}/>}
   {rewards}
   <div className="aSec"><span className="aTag">Seats You Won and Lost</span><small className="aTagNote">Against the forecast on day one</small><div className="cCard natMoves"><div><h3>Gained {story.gained.length}</h3><ul>{story.gained.slice(0,8).map(line)}</ul>{story.gained.length>8&&<p>and {story.gained.length-8} more</p>}{!story.gained.length&&<p>None</p>}</div>
    <div><h3>Lost {story.lost.length}</h3><ul>{story.lost.slice(0,8).map(line)}</ul>{story.lost.length>8&&<p>and {story.lost.length-8} more</p>}{!story.lost.length&&<p>None</p>}</div></div></div>
   <div className="aSec"><span className="aTag">State by State</span><div className="cCard"><table className="natTable"><thead><tr><th>State</th><th>Your seats</th><th>Change</th></tr></thead><tbody>{story.states.map(s=><tr key={s.state}><th>{s.state}</th><td>{s.now} of {s.of}</td><td data-up={Math.sign(s.now-s.was)}>{s.now===s.was?'No change':(s.now>s.was?'+':'−')+Math.abs(s.now-s.was)}</td></tr>)}</tbody></table></div></div>
   <div className="aSec"><span className="aTag">The Closest Seats</span><div className="cCard"><ul className="natClose">{story.close.map(c=><li key={c.name} style={{'--p':colour(c.winner)} as CSSProperties}><em><Mark code={code(c.winner,c.name,c.state)}/></em><b>{c.name}</b><span>{names[c.winner]??c.winner} by {c.margin.toFixed(2)} points</span></li>)}</ul><p>{result.local.name}, the leader’s own seat, was won by {names[own.winner]??own.winner}.</p></div></div>
   <div className="outcomeActions nActs">{actions}</div></div>}
 </div></WikiStage></section>
}
