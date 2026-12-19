import {useEffect,useMemo,useRef} from 'react'
import type {TurnResult} from './cardRun'
import {house,type House,type Scenario} from './house'
import {nationalTrail} from './national'
import {d} from './Local'
import {pts} from './trail'
import './resolution.css'

type Props={turn:number,scenario:Scenario,seed:number,result:House,entry:TurnResult,next:string,close:()=>void}
const signed=(n:number)=>n>0?'+'+n:String(n)
export function Resolution({turn,scenario,seed,result,entry,next,close}:Props){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal()},[])
 const seat=result.local.name
 const before=useMemo(()=>house(d,window.ENGINE.count,seat,entry.start/100,nationalTrail(seed,turn-1).swing,scenario),[seat,entry.start,turn,seed,scenario])
 const {cards,assessment:a,delta,success}=entry
 const old=before.local.trace.at(-1)!.t[0],now=result.local.trace.at(-1)!.t[0]
 const shift=Math.round(now*100)-Math.round(old*100)
 const outcome=delta>=12?'Breakthrough':delta>0?'Ground gained':delta===0?'Holding steady':delta<=-20?'Heavy setback':'Ground lost'
 const headline=cards[1].name+(!success?' backfires':delta>0?' pays off':delta<0?' falls short':' holds the line')+' in '+cards[0].name
 return <dialog ref={ref} className="resolution" aria-labelledby="reportTitle" onCancel={e=>{e.preventDefault();close()}}>
 <div className="mast"><small>Campaign dispatch · {entry.date} 2028</small><small>Turn {turn} / 20</small></div>
 <div className="paper">
 <small className={delta<0?'loss':'gain'}>{seat} · {outcome}</small>
 <h2 id="reportTitle">{headline}</h2>
 <div className="played">{cards.map((c,k)=><div key={c.id}><small>{['Venue','Diary','Crew'][k]}</small><b>{c.name}</b><strong>+{c.reach}</strong></div>)}</div>
 <div className="breakdown">
 {a.pair.name&&<div>{a.pair.name}<b>+{a.pair.boost} reach</b></div>}
 {a.matched&&<div>Issue match<b>+9 reach</b></div>}
 {a.repeat&&<div>Repeated diary<b>−9 reach</b></div>}
 {a.local.note&&<div>{a.local.note}</div>}
 {a.trait.note&&<div>{a.trait.note}</div>}
 {a.reaction&&<div>{a.reaction}</div>}
 <div>{a.covered?'Rival contested':'Rival unopposed'}<b>−{a.pressure} reach</b></div>
 {a.odds<100&&<div>Risk check · {a.odds}% chance<b>{success?'Success':'Backfire −'+a.riskCost+' reach'}</b></div>}
 <div>Net reach {signed(a.power-a.pressure-(success?0:a.riskCost))}{a.early?' · Early voting':''}<b>{pts(delta)} primary pts</b></div>
 {entry.commitment&&<div>{entry.finish-entry.start-delta>0?'Commitment kept':'Broken commitment'}<b>{pts(entry.finish-entry.start-delta)} pts</b></div>}
 </div>
 <div className="poll"><small>Labor after preferences · {seat}</small>
 <div>{old.toFixed(2)}% → <b>{now.toFixed(2)}%</b> <em>{pts(shift)} pts</em></div>
 {before.local.winner!==result.local.winner&&<b>{result.names[result.local.winner]} takes the lead in {seat}</b>}
 </div>
 <div className="costline">Stamina spent {a.cost}/{entry.stamina}{turn<20?' · Next turn '+a.next:''} · Includes national movement in the poll</div>
 </div>
 <footer><button className="advance" onClick={close}>{next} →</button></footer>
 </dialog>
}
