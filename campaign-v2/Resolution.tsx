import {type Nominee} from './nominees'
import {type Leader} from './calendar'
import {useState,type CSSProperties} from 'react'
import {useEffect,useMemo,useRef} from 'react'
import type {TurnResult} from './cardRun'
import {house,type House,type Scenario} from './house'
import {nationalTrail} from './national'
import {d} from './Local'
import {pts} from './trail'
import {classifyTurn,dispatchLines,fullDate,netReach,seatStatus,turnTotal} from './verdict'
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

type Props={
 nominee?:Nominee,leader?:Leader,turn:number,scenario:Scenario,seed:number,
 result:House,entry:TurnResult,next:string,archived?:boolean,close:()=>void
}
const signed=(n:number)=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0'

export function Resolution({leader,nominee,turn,scenario,seed,result,entry,next,archived=false,close}:Props){
 const [speed,change]=useState(speedPref)
 const [skipped,skip]=useState(archived)
 const factor=archived||skipped?0:speeds[speed]
 useEffect(()=>{
  if(!factor)return
  const id=setTimeout(()=>skip(true),3200*factor)
  return ()=>clearTimeout(id)
 },[factor])
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal();ref.current?.querySelector<HTMLButtonElement>('.advance')?.focus({preventScroll:true})},[])
 const seat=result.local.name
 const before=useMemo(()=>house(d,window.ENGINE.count,seat,entry.start/100,nationalTrail(seed,turn-1).swing,scenario),[seat,entry.start,turn,seed,scenario])
 const {cards,assessment:a,success}=entry
 const base=cards[0].reach+cards[1].reach+cards[2].reach
 const reach=netReach(entry)
 const total=turnTotal(entry)
 const verdict=classifyTurn(entry)
 const lines=useMemo(()=>dispatchLines(entry,nominee,leader),[entry,nominee,leader])
 const old=before.local.trace.at(-1)!.t[0],now=result.local.trace.at(-1)!.t[0]
 const shift=Math.round(now*100)-Math.round(old*100)
 const column=seatStatus(before,result)
 const headline=cards[1].name+(!success?' backfires':total>=17?' delivers a breakthrough':total>0?' gains ground':total<=-16?' falters badly':total<0?' loses ground':' holds the line')+' in '+cards[0].name
 const arrow=shift>0?'▲':shift<0?'▼':'—'
 return <dialog ref={ref} className={`resolution tier-${verdict.tier}`+(factor?' scoring':'')} style={{'--pace':factor} as CSSProperties}
 onClick={e=>{if(!(e.target as HTMLElement).closest('button,select,label'))skip(true)}}
 onKeyDown={e=>{if(e.code==='Space'&&factor&&!(e.target instanceof HTMLSelectElement)){e.preventDefault();skip(true)}}}
 aria-labelledby="reportTitle" onCancel={e=>{e.preventDefault();close()}}>
 <div className="mast">
  <div><small className="kicker">Campaign dispatch{archived?' · Archive':''}</small><strong>Turn {String(turn).padStart(2,'0')} / 20 · {fullDate(entry.date)}</strong></div>
  <span className={`verdictPill pill-${verdict.tier}`}>{verdict.label}</span>
 </div>
 <div className="paper">
 <small className="eyebrow">{seat} electorate · {cards[0].name}</small>
 <h2 id="reportTitle">{headline}</h2>
 {verdict.tier==='darkred'&&<div className="disasterAlert" role="note">⚑ Special bulletin · Heavy losses across the electorate after a costly campaign misstep.</div>}
 <div className="played">{cards.map((c,k)=><div key={c.id}>
  <small>{['Venue','Diary','Crew'][k]} · {c.id==='rival'?'contest':c.tag}</small>
  <b>{c.name}</b>
  <strong>+{c.reach}</strong>
 </div>)}</div>
 <div className="breakdown">
  <div className="baseReach"><span>Base campaign reach</span><b>+{base} reach</b></div>
  {lines.map(line=><div key={line.key} className={`line-${line.kind}`+(line.art?' activation':'')}>
   <span className="lineLabel">
    <i className="mark" aria-hidden="true">{line.mark}</i>
    {line.art&&<img src={'../'+line.art.src} alt="" style={{objectPosition:line.art.pos}}/>}
    <span>{line.label}</span>
   </span>
   {line.value&&<b>{line.value}</b>}
  </div>)}
  <div className="net">
   <span>Net campaign reach {signed(reach)}{a.early?' · Early voting (×0.6)':''}</span>
   <b>{pts(total)} primary pts</b>
  </div>
 </div>
 <div className={`verdictBanner banner-${verdict.tier}`}>
  <span>{verdict.label.toUpperCase()}</span>
  <small>{seat} · Two-candidate preferred</small>
 </div>
 <div className="poll">
  <div className="pollNumbers">
   <span>{old.toFixed(2)}%</span>
   <span className="pollArrow" aria-hidden="true">━━━━━━▶</span>
   <Meter from={old} to={now} factor={factor}/>
  </div>
  <div className={`pollDelta ${shift>0?'up':shift<0?'down':'flat'}`}>{arrow} {Math.abs(shift/100).toFixed(2)} pts</div>
  <div className="pollTrack" aria-hidden="true">
   <i className="pollFill" style={{width:Math.max(4,Math.min(96,now))+'%'}}/>
   <i className="pollMid" title="50% threshold"/>
  </div>
  <div className={`seatColumn ${column.flipped?'flipped':''} ${column.favorable?'alp':'opp'}`}>{column.text}</div>
 </div>
 <div className="costline">Stamina spent {a.cost}/{entry.stamina}{turn<20?' · Next turn stamina '+a.next:''} · Poll includes national movement{factor>0?' · Click or Space to skip':''}</div>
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

export function PressResult({entry,archived=false,close}:{entry:TurnResult,archived?:boolean,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal();ref.current?.querySelector<HTMLButtonElement>('.advance')?.focus({preventScroll:true})},[])
 const {card,option,effect,power,success}=entry.response!
 const verdict=option===0?'Hearing promised':power?'Briefing delivered':success?'Strong coverage':'Press backlash'
 return <dialog className="resolution dispatch pressResult" ref={ref} onCancel={e=>{e.preventDefault();close()}} aria-labelledby="pressTitle">
 <div className="mast">
  <div><small className="kicker">Press follow-up{archived?' · Archive':''}</small><strong>{fullDate(entry.date)}</strong></div>
  <span className={`verdictPill ${effect>0?'pill-green':effect<0?'pill-orange':'pill-neutral'}`}>{verdict}</span>
 </div>
 <div className="banner"><figure><img src={'../'+card.photo.src} alt={card.photo.alt} style={{objectPosition:card.photo.pos}}/><figcaption>{card.photo.credit}</figcaption></figure></div>
 <div className="paper">
 <small className="eyebrow">{card.title}</small><h2 id="pressTitle">{verdict}</h2>
 <p><b>Your decision</b> · {card.options[option].label}</p>
 <div className="breakdown">
 {success!==null&&<div className={success?'line-good':'line-bad'}><span><i className="mark" aria-hidden="true">{success?'★':'✕'}</i>Press check · {card.odds}% chance</span><b>{success?'Success':'Failed'}</b></div>}
 <div className={effect>0?'line-good':effect<0?'line-bad':'line-info'}><span><i className="mark" aria-hidden="true">{effect>0?'★':effect<0?'✕':'•'}</i>Local Labor primary</span><b>{pts(effect)} pts</b></div>
 {power>0&&<div className="line-good"><span><i className="mark" aria-hidden="true">★</i>Political power</span><b>+{power}</b></div>}
 </div>
 {option===0?<div className="poll"><small>⚑ New commitment created · Due next turn</small><p>Choose a community forum or listening session next turn for +0.09 points. Breaking the promise costs 0.28 points.</p></div>:
 <p>{power?'You gained resources for redraws, but ceding the microphone cost local support.':success?'The interview reassured undecided voters across the electorate.':'The exchange misfired and handed your opponent an opening.'}</p>}
 </div>
 <footer><span className="footerNote">{archived?'Archived event record':'Consequences applied to campaign'}</span><button className="advance" onClick={close}>{archived?'Close':'Next turn'} →</button></footer>
 </dialog>
}
