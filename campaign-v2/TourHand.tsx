import {Budget,PinLabel,RowLimit,RowPicker} from './HandTools'
import {CardFace} from './CardFace'
import {Decisions} from './Decisions'
import {nationalChoices,blitzTargets,type Strategy} from './nationalDecisions'
import {nationalHand} from './tour'
import {previewEffects,stateHearing} from './campaignEffects'
import {applySwap,hearingSwap,dealtId} from './hand'
import type {Treasury} from './politicalPower'
import type {Attributes} from './attributes'
import type {Card} from './hand'
import {Preview} from './EffectSummary'
import {useHandMotion} from './motion'
import {Compare} from './Compare'
import {compare,nextHand,outlook} from './compare'
import {useState} from 'react'
import {type Desk,type Party} from './federalAI'
import type {House} from './house'
import {atRival,holdBlock,type Keep,type Pick3} from './hand'
import {itinerary,routeHand,type Tour} from './tour'
import {funds,terms,type Order} from './leadership'
import {pts} from './trail'
import {playCue,soundPref} from './sound'

type Props={restorePlan:(venue:string|undefined,pin:number)=>void,pp?:Treasury,target?:string,setTarget:(seat?:string)=>void,tracks?:Attributes,previous:Card[],deal:boolean,heldStop:number,holdStop:(n:number)=>void,tour:Tour,poll:House,desk:Desk,party:Party,turn:number,route?:string,venue?:string,select:(seat:string)=>void,commit:(order:Order)=>void}
export function TourHand({restorePlan,pp,target,setTarget,tracks,previous,deal,heldStop,holdStop,tour,poll,desk,party,turn,route,venue,select,commit}:Props){
 const [pledge,promise]=useState('')
 const [decision,setDecision]=useState<Strategy>()
 const [undo,setUndo]=useState<()=>void>()
 const [picks,pick]=useState([-1,-1,-1])
 const [swap,setSwap]=useState(false)
 const routed=routeHand(tour,poll,route)
 const canSwap=!!tracks&&!!hearingSwap(routed)
 const {hand,reason}=nationalHand(canSwap&&swap?applySwap(routed,true):routed,picks[1],decision)
 const [otherPins,pin]=useState([-1,-1,-1])
 const pins=[heldStop,otherPins[1],otherPins[2]]
 const selected=[hand[0].findIndex(c=>c.name===venue),picks[1],picks[2]]
 const cards=selected.map((j,k)=>hand[k][j]).filter(Boolean)
 const trip=cards.length===3?itinerary(tour,poll,desk,cards as Pick3,decision):null
 const {plans,pace}=useHandMotion(Number(deal),trip?.pair.name?trip.cards:null)
 const chosen=trip?terms(party,desk,turn,{seat:trip.cards[0].name,action:trip.action},trip):null
 const targets=blitzTargets(poll,venue).map(r=>r.name).sort()
 const choices=pp&&tracks?nationalChoices(pp,tracks,turn,chosen?funds(desk)-chosen.cost:0,!!chosen&&targets.length>0):[]
 for(const choice of choices){
  if(choice.id==='hearing')choice.reason=reason
  if(choice.id==='cover'&&!trip?.canCover)choice.reason='Choose an interstate trip short by 1 stamina'
 }
 const queued=choices.find(c=>c.id===decision)
 const invalid=queued?.reason||(decision==='digital'&&!targets.includes(target??'')?'Target changed. Undo and select again.':'')
 const queue=(id?:Strategy,seat?:string)=>{setUndo(undefined);setDecision(id);setTarget(seat)}
 const state=(seat:string)=>poll.rows.find(r=>r.name===seat)!.state
 const canPledge=tracks&&turn<=18&&!tour.hearing&&trip?.cards[1].id==='forum'
 const accepted=!!canPledge&&pledge===venue
 const followup=tracks&&trip?stateHearing(turn,tour.hearing,trip.cards[1],trip.cards[0].name,state(trip.cards[0].name),accepted):undefined
 const projected=tracks&&trip?previewEffects(tracks,trip.cards,previous,followup,decision,chosen?.repeat):undefined
 const keep:Keep=pins.map((slot,k)=>{
  const card=hand[k][slot]
  if(!card||selected[k]===slot)return null
  return {slot,id:card.id,name:card.name}
 })
 const tomorrow=nextHand(tracks,projected,true,keep.map(Boolean))
 const last=turn===20
 const swaps=trip?compare(hand,trip.cards,tour.stamina,last,plan=>{
  const t=itinerary(tour,poll,desk,plan,decision)
  const a=terms(party,desk,turn,{seat:plan[0].name,action:t.action},t)
  const stateResult=stateHearing(turn,tour.hearing,plan[1],plan[0].name,state(plan[0].name),accepted&&trip.cards[0]===plan[0]&&trip.cards[1]===plan[1])
  const blocked=decision==='hearing'&&!plan[1].original||decision==='cover'&&!t.canCover||
    decision==='digital'&&(funds(desk)<=a.cost||!blitzTargets(poll,plan[0].name).some(r=>r.name===target))
  const details=tracks?[t.pair.name,queued?.name,stateResult.note,party==='ALP'?'Incumbency +20% on success':'Backfires cost 25% more',
    a.repeat&&'Repeat · half gains',a.repeat&&party==='ALP'&&'+15 risk',party==='COA'&&a.cost===4&&'+1 pitch on success',
    outlook(previewEffects(tracks,plan,previous,stateResult,decision,a.repeat),a.risk,last)].filter(Boolean):[]
  return {block:blocked?'Undo decision first':'',spent:t.spent,risk:a.risk,next:t.next,combo:t.pair.name,gain:a.gain,loss:-a.loss,
   context:[(a.cost+Number(decision==='digital'))+' funds',t.travel?'Interstate +1':'Free travel',t.reach+' reach',...details].join(' · ')}
 },tracks?pins:undefined):null
 const interstate=!!venue&&state(venue)!==state(tour.origin)
 const drivers=hand[2][picks[2]]?.id==='drivers'&&decision!=='meeting'
 const travel=trip?.travel??Number(interstate&&!drivers)
 const spent=trip?.spent??(cards.reduce((sum,c)=>sum+c.cost,0)+(pp?travel:0))
 const over=spent>tour.stamina
 function snapshot(){
  if(pp)setUndo(()=>()=>{
   pick(picks);pin(otherPins);promise(pledge);setSwap(swap);restorePlan(venue,heldStop);setUndo(undefined)
  })
 }
 function play(k:number,j:number){
  snapshot()
  if(k===1)promise('')
  if(k===0)select(hand[0][j].name)
  else pick(old=>old.map((x,n)=>n===k?j:x))
  if(k!==0&&pins[k]===j)pin(old=>old.map((x,n)=>n===k?-1:x))
  playCue((['card-0','card-1','card-2'] as const)[k],soundPref())
 }
 return <div ref={plans} data-motion={pace?true:undefined} className="plans tourHand">
 <div className="bank">{pp?<Budget total={tour.stamina} spent={spent} last={last} next={trip?.next} undo={undo} travel={travel}/>:<b>Stamina {tour.stamina-spent} / {tour.stamina}</b>}<span>Funds {funds(desk)} / 8</span> {pp?<Decisions<Strategy> choices={choices} targets={targets} balance={pp.balance} queued={decision} queue={queue}/>:<span>From {tour.origin} · {state(tour.origin)}</span>}</div>
 <p>Play one per row. {last?'Final turn.':'Keep one spare per row for next turn.'} Interstate travel costs 1 stamina unless you take drivers.</p>
 {pp&&<RowPicker selected={selected} pins={pins} counts={hand.map(row=>row.length)}/>}
 {hand.map((row,k)=><div key={k} className={'suit s'+k}>
 {tracks&&k>0&&row.length<3&&<RowLimit tracks={tracks} row={k} count={row.length} last={last} swapped={swap}
  swap={k===1&&canSwap?()=>{snapshot();promise('');setSwap(!swap);pick(old=>old.map((x,n)=>n===1?0:x))}:undefined}/>}
 <div className="suitname"><small>{['Venue','Diary','Crew'][k]}</small></div>
 {row.map((c,j)=>{
  const active=selected[k]===j
  const pinned=keep[k]?.slot===j
  const reason=holdBlock(c,turn-1)
  const title=k===0?c.text.split(' · ')[0]:c.name
  return <div key={c.id} data-fresh={!c.carried||undefined} className={'handSlot'+(pinned?' pinned':'')+(c.carried?' carried':'')}>
   <button data-card={c.id} data-swap={swaps?.options.find(o=>o.id===c.id)?.changes} aria-pressed={active} onClick={()=>play(k,j)}>
    {pp?<CardFace card={c} row={k} slot={j} last={last} previous={previous} selected={active} price={c.cost} desk={desk} turn={turn}
    seat={k===0?state(c.name):venue} travel={k===0&&state(c.name)!==state(tour.origin)&&!drivers&&!(active&&decision==='cover'&&trip?.canCover)}/>:<>
 <span className="edge"><span className="coin">{c.cost}</span>{atRival(c)?'Rival':c.tag}{active&&<b>✓</b>}</span>
    <b>{k===0?(j+1)+' · ':''}{c.name}</b>
    <span className="hint">{k===0?state(c.name)+' · '+title:k===1?(c.tag==='media'&&c.cost>=3&&funds(desk)>=4?'Ad blitz · 4 funds':c.cost<=2?'Drive · 1 fund':'Town hall · 2 funds'):c.meeting?c.text:c.id==='drivers'?'Free interstate travel':c.tag==='media'?'−8 risk points':c.text}</span>
    {c.relief&&<b>Emergency −{c.relief} stamina</b>}
    {tracks&&k===1&&c.id==='rally'&&<span className="hint">−10 Unity · +10 Confidence on success</span>}
    {tracks&&k===1&&c.tag==='media'&&<span className="hint">Backfire · −10 Confidence</span>}
    <span className="reach">{c.reach} reach</span>
    {!!c.next&&!last&&<span className={c.next>0?'positive':'negative'}>{c.next>0?'+':''}{c.next} next</span>}
    </>}
 </button>
   {(!last||c.carried)&&(reason||active?<span className="pinState">{c.swap?'Swapped in':reason||'Playing'}</span>:
   <button className="holdButton" aria-label={(pinned?'Release ':pp?'Pin for tomorrow · ':'Keep ')+c.name} aria-pressed={pinned} onClick={()=>{
    snapshot()
    if(k===0)holdStop(pinned?-1:j)
    else pin(old=>old.map((x,n)=>n===k?(pinned?-1:j):x))
    playCue(pinned?'release':'pin',soundPref())
   }}>{pp?<PinLabel pinned={pinned}/>:pinned?'✓ Kept':'Keep'}</button>)}
  </div>
 })}
 </div>)}
 <div className={'resolve'+(over?' over':'')} aria-live="polite">
 <div>
 {trip&&chosen?<><b>{chosen.mode} · {trip.reach} reach {trip.pair.name&&' · '+trip.pair.name+' +'+trip.pair.boost}</b>
 <div>Pitch {trip.pitch>=0?'+':''}{trip.pitch.toFixed(2)} · {chosen.cost} funds · {pts(chosen.gain)} pts or {chosen.risk}% risk of {pts(-chosen.loss)}</div>
 <div>{trip.travel?'Travel costs 1':'Free travel'}{chosen.repeat?' · Repeat visit, half gain':''}</div></>:'Choose a venue, diary and crew'}
 {canPledge&&venue&&<label><input type="checkbox" checked={accepted} onChange={e=>promise(e.target.checked?venue:'')}/> Promise a {state(venue)} hearing by turn {turn+2} · +10 Confidence if kept, −10 if missed</label>}
 {tour.hearing&&<div>Forum or Listening session in {tour.hearing.state} by turn {tour.hearing.due} <button onClick={()=>select(tour.hearing!.seat)}>Return to {tour.hearing.seat}</button></div>}
 {!!trip?.relief&&<b>Hearing assistance · −{trip.relief} stamina</b>}
 {!!trip?.mobilisation&&<b>Mobilisation · +0.5 pitch</b>}
 {!!trip?.scrutiny&&<b>Low Confidence · +8 risk on repeat visits</b>}
 {queued&&<div><b>{queued.name} · {queued.price??queued.cost+' PP'} reserved</b> {invalid||queued.detail}
 {decision==='digital'&&!invalid&&chosen&&<span> {target} · {pts(chosen.gain/2)} or {pts(-chosen.loss/2)} pts</span>}
 <button onClick={()=>queue()}>Undo</button></div>}
 {tracks&&trip&&!over&&<Preview repeat={chosen?.repeat} hearingEffect={followup} action={decision} tracks={tracks} cards={trip.cards} previous={previous} risk/>}
 {over&&<b>Over by {spent-tour.stamina} stamina{swaps?.fix&&' · Try '+swaps.fix.name+' for '+swaps.fix.from}</b>}
 {!last&&<div className="pinCount">{tomorrow.held} {pp?'pinned':'kept'} · {tomorrow.fresh} fresh next turn{tomorrow.notes.map(note=>' · '+note).join('')} · {trip?.next??'—'} stamina</div>}
 </div>
 <button disabled={!trip||over||!!invalid} onClick={()=>{
  if(trip&&!over&&!invalid)commit({seat:trip.cards[0].name,action:trip.action,play:{...(cards[1].swap?{swap:true as const}:{}),pledge:accepted||undefined,decision,target,ids:cards.map(dealtId),route,keep}})
 }}>End turn →</button>
 {swaps&&<Compare data={swaps} apply={play}/>}
 </div>
 </div>
}
