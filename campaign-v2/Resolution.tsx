import {nominees,type Nominee} from './nominees'
import {leaders,type Leader} from './calendar'
import {useState,type CSSProperties} from 'react'
import {useEffect,useMemo,useRef} from 'react'
import type {TurnResult} from './cardRun'
import {house,type House,type Scenario} from './house'
import {nationalTrail} from './national'
import {d} from './Local'
import {pts} from './trail'
import './resolution.css'

const speeds={Normal:1,Fast:.4,Instant:0}
type Speed=keyof typeof speeds
const speedKey='campaign_v2_dispatch_speed'
function speedPref():Speed{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return 'Instant'
 try{
  const value=localStorage.getItem(speedKey)
  if(value&&Object.hasOwn(speeds,value))return value as Speed
 }catch{}
 return 'Normal'
}
function Meter({from,to,factor}:{from:number,to:number,factor:number}){
 const [value,set]=useState(from)
 useEffect(()=>{
  if(!factor)return
  let frame=0
  const start=performance.now()
  function tick(now:number){
   const t=Math.min(1,Math.max(0,((now-start)/factor-2100)/600))
   set(from+(to-from)*t)
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[factor,from,to])
 return <b>{(factor?value:to).toFixed(2)}%</b>
}

type Props={nominee?:Nominee,leader?:Leader,turn:number,scenario:Scenario,seed:number,result:House,entry:TurnResult,next:string,close:()=>void}
const signed=(n:number)=>n>0?'+'+n:String(n)
export function Resolution({leader,nominee,turn,scenario,seed,result,entry,next,close}:Props){
 const [speed,change]=useState(speedPref)
 const [skipped,skip]=useState(false)
 const factor=skipped?0:speeds[speed]
 useEffect(()=>{
  if(!factor)return
  const id=setTimeout(()=>skip(true),2900*factor)
  return ()=>clearTimeout(id)
 },[factor])
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal();ref.current?.querySelector<HTMLButtonElement>('.advance')?.focus({preventScroll:true})},[])
 const seat=result.local.name
 const before=useMemo(()=>house(d,window.ENGINE.count,seat,entry.start/100,nationalTrail(seed,turn-1).swing,scenario),[seat,entry.start,turn,seed,scenario])
 const {cards,assessment:a,delta,success}=entry
 const old=before.local.trace.at(-1)!.t[0],now=result.local.trace.at(-1)!.t[0]
 const shift=Math.round(now*100)-Math.round(old*100)
 const outcome=delta>=12?'Breakthrough':delta>0?'Ground gained':delta===0?'Holding steady':delta<=-20?'Heavy setback':'Ground lost'
 const headline=cards[1].name+(!success?' backfires':delta>0?' pays off':delta<0?' falls short':' holds the line')+' in '+cards[0].name
 return <dialog ref={ref} className={'resolution'+(factor?' scoring':'')} style={{'--pace':factor} as CSSProperties}
 onClick={e=>{if(!(e.target as HTMLElement).closest('button,select,label'))skip(true)}}
 onKeyDown={e=>{if(e.code==='Space'&&factor&&!(e.target instanceof HTMLSelectElement)){e.preventDefault();skip(true)}}}
 aria-labelledby="reportTitle" onCancel={e=>{e.preventDefault();close()}}>
 <div className="mast"><small>Campaign dispatch · {entry.date} 2028</small><small>Turn {turn} / 20</small></div>
 <div className="paper">
 <small className={delta<0?'loss':'gain'}>{seat} · {outcome}</small>
 <h2 id="reportTitle">{headline}</h2>
 <div className="played">{cards.map((c,k)=><div key={c.id}><small>{['Venue','Diary','Crew'][k]}</small><b>{c.name}</b><strong>+{c.reach}</strong></div>)}</div>
 <div className="breakdown">
 {a.pair.name&&<div>{a.pair.name}<b>+{a.pair.boost} reach</b></div>}
 {a.matched&&<div>Issue match<b>+9 reach</b></div>}
 {a.repeat&&<div>Repeated diary<b>−9 reach</b></div>}
  {a.local.note&&nominee&&<div className="activation"><img src={'../'+nominees[nominee].art.src} alt=""/>{a.local.note}</div>}
  {a.trait.note&&leader&&<div className="activation"><img src={'../'+leaders[leader].art.src} alt=""/>Leader · {a.trait.note}</div>}
 {a.reaction&&<div>{a.reaction}</div>}
 <div>{a.covered?'Rival contested':'Rival unopposed'}<b>−{a.pressure} reach</b></div>
 {a.odds<100&&<div>Risk check · {a.odds}% chance<b>{success?'Success':'Backfire −'+a.riskCost+' reach'}</b></div>}
 <div className="net">Net reach {signed(a.power-a.pressure-(success?0:a.riskCost))}{a.early?' · Early voting':''}<b>{pts(delta)} primary pts</b></div>
 {entry.commitment&&<div>{entry.finish-entry.start-delta>0?'Commitment kept':'Broken commitment'}<b>{pts(entry.finish-entry.start-delta)} pts</b></div>}
 </div>
 <div className="poll"><small>Labor after preferences · {seat}</small>
 <div>{old.toFixed(2)}% → <Meter from={old} to={now} factor={factor}/> <em>{pts(shift)} pts</em></div>
 {before.local.winner!==result.local.winner&&<b>{result.names[result.local.winner]} takes the lead in {seat}</b>}
 </div>
 <div className="costline">Stamina spent {a.cost}/{entry.stamina}{turn<20?' · Next turn '+a.next:''} · Includes national movement in the poll</div>
 </div>
 <footer>
 <label>Speed<select value={speed} onChange={e=>{
  const value=e.target.value as Speed
  change(value)
  skip(true)
  try{localStorage.setItem(speedKey,value)}catch{}
 }}>{Object.keys(speeds).map(k=><option key={k}>{k}</option>)}</select></label>
 <button className="advance" autoFocus onClick={close}>{next} →</button></footer>
 </dialog>
}

export function PressResult({entry,close}:{entry:TurnResult,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal()},[])
 const {card,option,effect,power,success}=entry.response!
 const verdict=option===0?'Hearing promised':power?'Briefing delivered':success?'Strong coverage':'Press backlash'
 return <dialog className="resolution dispatch pressResult" ref={ref} onCancel={e=>{e.preventDefault();close()}} aria-labelledby="pressTitle">
 <div className="mast"><small>Press follow-up</small><small>{entry.date} 2028</small></div>
 <div className="banner"><figure><img src={'../'+card.photo.src} alt={card.photo.alt} style={{objectPosition:card.photo.pos}}/><figcaption>{card.photo.credit}</figcaption></figure></div>
 <div className="paper">
 <small>{card.title}</small><h2 id="pressTitle">{verdict}</h2>
 <p><b>Your decision</b> · {card.options[option].label}</p>
 <div className="breakdown">
 {success!==null&&<div>Press check · {card.odds}% chance<b>{success?'Success':'Failed'}</b></div>}
 <div>Local Labor primary<b className={effect<0?'loss':'gain'}>{pts(effect)} pts</b></div>
 {power>0&&<div>Political power<b className="gain">+{power}</b></div>}
 </div>
 {option===0?<div className="poll"><small>Due next turn</small><p>Choose a community forum or listening session for +0.09 points. Breaking the promise costs 0.28 points.</p></div>:
 <p>{power?'You gained resources for redraws, but the low profile cost you support.':success?'The interview won over local voters.':'The interview cost you support in the electorate.'}</p>}
 </div>
 <footer><button className="advance" onClick={close}>Next turn →</button></footer>
 </dialog>
}
