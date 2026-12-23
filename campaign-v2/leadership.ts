import {DAYS} from './days.ts'
import {national as stakes,voteScale} from './voting.ts'
import {nationalChoices,blitzTargets,adTargets,tourTargets} from './nationalDecisions.ts'
import {debateTurn} from './days.ts'
import {commitDecision,type Treasury,treasury,openTurn} from './politicalPower.ts'
import {stateHearing,type ReturnVisit,previewEffects,type EffectReport} from './campaignEffects.ts'
import {attributes} from './attributes.ts'
import {assignCrew} from './localDecisions.ts'
import {combinations,dealtId} from './hand.ts'
import {nationalHand,itinerary,drawTour,readTour,type TourPlay,type Trip} from './tour.ts'
import type {Carry,Card} from './hand.ts'
import {type Party,type Desk,type Move,openingDesk,plan} from './federalAI.ts'
import {house,neutral,scenarios,type Scenario,type Prepared,type Counter,type House} from './house.ts'
import {federalAgenda,resolveFederal} from './national.ts'
import {roll} from './trail.ts'

export const roles={
 ALP:{party:'Labor',office:'Prime Minister',name:'Anthony Albanese',home:'Grayndler',
  strength:'Incumbency Machine',good:'Successful visits gain 20% more support.',
  liability:'Third-Term Fatigue',bad:'Revisiting a seat within three turns adds 15% backfire risk.'},
 COA:{party:'Coalition',office:'Opposition Leader',name:'Angus Taylor',home:'Hume',
  strength:'Inflation Hawk',good:'A successful ad blitz adds 1 to your national pitch.',
  liability:'Two-Front Squeeze',bad:'Backfires cost 25% more support.'}
}
export const actions=[
 {mode:'Volunteer Drive',cost:1,risk:5,gain:14,loss:10},
 {mode:'Town Hall',cost:2,risk:14,gain:28,loss:10},
 {mode:'Ad Blitz',cost:4,risk:30,gain:46,loss:25}
]
export type Order={seat:string,action:number,play?:TourPlay}
export type Leadership={experiment?:true,seed:number,party:Party,scenario:Scenario,orders:Order[],review?:boolean}
export const funds=(desk:Desk)=>Math.min(8,desk.funds+2)
export function terms(party:Party,desk:Desk,turn:number,order:Order,trip?:Trip){
 const {seat,action}=order
 const option=actions[action]
 if(!Number.isInteger(action)||!option)throw Error('Unknown action')
 const repeat=desk.recent.includes(seat)
 const late=stakes.visit*(order.play?.decision==='prepoll'?1:voteScale(turn,trip?.cards[0].poll)),scale=late*(repeat?.5:1)
 const gain=Math.round((trip?Math.max(2,option.gain+(.55*(trip.reach-39))):option.gain)*scale*(party==='ALP'?1.2:1))
 const loss=Math.round(option.loss*late*(party==='COA'?1.25:1))
 return {...option,repeat,gain,loss,risk:Math.max(3,option.risk+Number(repeat&&party==='ALP')*15+(trip?.risk??0))}
}

function visit(save:Leadership,turn:number,desk:Desk,poll:House,order:Order,trip?:Trip,pp?:Treasury,tracks=attributes('national')):Move{
 const {party,seed}=save
 const target=poll.rows.find(r=>r.name===order.seat)
 const {cost,risk:base,mode,gain,loss,repeat}=terms(party,desk,turn,order,trip)
 if(!target||cost>funds(desk))throw Error('Invalid campaign stop')
 const decision=order.play?.decision,second=order.play?.target
 if(second!==undefined&&decision!=='digital'&&decision!=='adbuy'&&decision!=='tour')throw Error('Unexpected blitz target')
 let choice
 if(decision!==undefined){
  if(!pp||!trip)throw Error('Decisions unavailable')
  const eligible=blitzTargets(poll,order.seat).some(r=>r.name===second)
  const ads=adTargets(poll,order.seat),tours=tourTargets(poll,order.seat)
  choice=nationalChoices(pp,tracks,turn,funds(desk)-cost,eligible,{planned:true,spare:funds(desk)-cost,early:voteScale(turn)<1,state:target.state,ads,tours}).find(o=>o.id===decision)
  if(!choice||choice.reason)throw Error('Invalid national decision')
  if(decision==='adbuy'&&!ads.includes(second!)||decision==='tour'&&!tours.includes(second!))throw Error('Invalid national target')
  commitDecision(pp,{office:party,id:choice.id,cost:choice.cost,turn})
 }
 const prepped=turn===debateTurn&&!!pp?.entries.some(e=>e.decision==='debate')
 const risk=prepped?Math.max(3,base-10):base
 const backfire=roll(seed,party+'-event',turn)*100<risk
 const pitch=(backfire?-2:cost+(trip?.pitch??0)+Number(party==='COA'&&cost===4))+roll(seed,party+'-pitch',turn)*6+(prepped?4:0)
 const traits:string[]=[]
 if(trip?.scrutiny)traits.push('Low confidence · +8 risk points')
 if(party==='ALP'){
  if(repeat)traits.push(roles.ALP.liability+' · +15 risk points')
  if(!backfire)traits.push(roles.ALP.strength+' · +20% visit gain')
 }else if(backfire)traits.push(roles.COA.liability+' · +25% visit loss')
 else if(cost===4)traits.push(roles.COA.strength+' · +1 pitch')
 const effect=backfire?-loss:gain
 if(prepped)traits.push('Debate Prep · +4 pitch, −10 risk')
 const spread=!second?undefined:decision==='adbuy'?{seat:second,effect:Math.round(30*stakes.visit*voteScale(turn))}:{seat:second,effect:effect/2}
 return {...(choice?{decision:choice.name,price:choice.price,ppCost:choice.cost}:{}),
  ...(spread?{spread}:{}),...(decision==='preferences'?{boost:{state:target.state,points:25*stakes.visit}}:{}),party,traits,seat:target.name,state:target.state,attack:target.winner!==party,margin:target.margin,
  mode,cost:cost+Number(decision==='digital'),risk,backfire,effect,pitch,
  next:{funds:funds(desk)-cost-Number(decision==='digital')+Number(decision==='fundraiser'),recent:[order.seat,...desk.recent.slice(0,2)]}}
}

// Build an order from yesterday's geography and public results only.
// The visit roll is evaluated after the plan is locked.
function rivalOrder(seed:number,turn:number,party:Party,desk:Desk,poll:House,previous:Card[],lastStop:string,tracks:ReturnType<typeof attributes>,pp:Treasury,hearing?:ReturnVisit){
 const tour=drawTour((seed^0x627573)>>>0,turn-1,poll,party,lastStop,previous,[],tracks,hearing)
 if(!previous.length)tour.origin=roles[party].home
 const choices=nationalChoices(pp,tracks,turn,0,false)
 const timely=choices.find(o=>'prompt' in o&&
  ((tracks.unity<=55&&tracks.support>40&&o.id==='restTeam')||
   (tracks.support<=55&&tracks.unity>40&&o.id==='explain')))
 const recovery=choices.find(o=>o.id==='summit'&&!o.reason)??choices.find(o=>o.id==='meeting'&&!o.reason)??timely
 const hand=assignCrew(tour.hand,recovery?.id)
 let best=-Infinity
 let order:Order|undefined
 const forum=tracks.support>=75&&!recovery&&hearing?nationalHand(hand,0,'hearing'):undefined
 const plans=combinations(hand)
 if(forum&&!forum.reason)plans.push(...combinations(forum.hand).filter(p=>p[1].original))
 for(const cards of plans){
  const intervention=cards[1].original?'hearing':!recovery&&tracks.unity>=75&&itinerary(tour,poll,desk,cards).canCover?'cover':undefined
  const trip=itinerary(tour,poll,desk,cards,intervention)
  if(trip.spent>tour.stamina)continue
  const seat=cards[0].name,action=trip.action
  const row=poll.rows.find(r=>r.name===seat)!
  const t=terms(party,desk,turn,{seat,action},trip)
  const extra=blitzTargets(poll,seat).sort((a,b)=>a.margin-b.margin)[0]
  const digital=!intervention&&!recovery&&extra&&nationalChoices(pp,tracks,turn,funds(desk)-t.cost,true).some(o=>o.id==='digital'&&!o.reason)
  const expectation=t.gain-(t.gain+t.loss)*t.risk/100
  const honour=hearing&&row.state===hearing.state&&['listen','forum'].includes(cards[1].id)
  const score=(honour?20:0)+expectation*(digital?1.35:1)+(trip.pitch+t.cost)*4*(1-t.risk/100)
    -Math.min(12,row.margin)*2+(turn===DAYS?0:(trip.next-10)*2)
    +roll(seed,'rival-order-'+cards.map(c=>c.id).join('/'),turn)*8
  if(score<=best)continue
  best=score
  const pledge=cards[1].id==='forum'&&turn<=DAYS-2&&!hearing&&tracks.support<75
  order={seat,action,play:{pledge,ids:cards.map(dealtId),decision:digital?'digital':intervention??recovery?.id,target:digital?extra.name:undefined}}
 }
 if(!order)throw Error('No affordable national stop')
 return {order,tour}
}

export function leadership(save:Leadership,data:Prepared,count:Counter){
 const {seed,scenario,party,orders}=save
 if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Object.hasOwn(roles,party)||!Object.hasOwn(scenarios,scenario)||
  !Array.isArray(orders)||orders.length>DAYS||(save.review!==undefined&&typeof save.review!=='boolean'))throw Error('Invalid campaign')
 const swing={...neutral(),seats:{} as Record<string,number>}
 const agenda=federalAgenda(seed)
 const forecast=()=>house(data,count,roles[party].home,0,swing,scenario)
 const polls=[forecast()],reports=[]
 let desk=openingDesk(),opponent=openingDesk()
 let previous:Card[]=[],carry:Carry=[]
 const pp=save.experiment?treasury(party,seed):undefined
 let tracks=attributes('national')
 let hearing:ReturnVisit|undefined,rivalHearing:ReturnVisit|undefined
 const effects:EffectReport[]=[]
 const trips:(Trip|undefined)[]=[]
 const other=party==='ALP'?'COA':'ALP'
 const rivalPP=pp?treasury(other,seed):undefined
 let rivalTracks=attributes('national'),rivalCards:Card[]=[]
 const opponentHistory=[]
 const chooseRival=(poll:House,turn:number)=>rivalPP?rivalOrder(seed,turn,other,opponent,poll,rivalCards,desk.recent[0]??roles[party].home,rivalTracks,rivalPP,rivalHearing):null
 for(const [i,order] of orders.entries()){
  const poll=polls[i],turn=i+1
  const choice=chooseRival(poll,turn)
  let ai:Move
  if(choice&&rivalPP){
   const {trip}=readTour(choice.tour,poll,opponent,choice.order.play!,i)
   ai=visit({...save,party:other},turn,opponent,poll,choice.order,trip,rivalPP,rivalTracks)
   const followup=stateHearing(turn,rivalHearing,trip.cards[1],ai.seat,ai.state,choice.order.play?.pledge)
   rivalHearing=followup.pending
   if(followup.note)ai.hearing=followup.note
   const outcome=previewEffects(rivalTracks,trip.cards,rivalCards,followup,choice.order.play?.decision,opponent.recent.includes(ai.seat))[ai.backfire?'backfire':'success']
   opponentHistory.push({trip,stamina:choice.tour.stamina,slots:choice.tour.hand.map(row=>row.length),outcome,balance:rivalPP.balance})
   rivalCards=trip.cards
   rivalTracks=outcome.after
   if(turn<DAYS)openTurn(rivalPP,turn+1,rivalTracks)
  }else ai=plan(seed,turn,other,opponent,poll.rows,poll.majority)
  let trip:Trip|undefined
  if(order.play){
   const tour=drawTour(seed,i,poll,party,ai.seat,previous,carry,pp?tracks:undefined,hearing)
   const resolved=readTour(tour,poll,desk,order.play,i)
   trip=resolved.trip
   if(trip.cards[0].name!==order.seat||trip.action!==order.action)throw Error('Invalid itinerary')
   carry=resolved.carry

  }else if(previous.length)throw Error('Missing cards')
  trips.push(trip)
  const player=visit(save,turn,desk,poll,order,trip,pp,tracks)
  if(trip){
   if(save.experiment){
    const followup=stateHearing(turn,hearing,trip.cards[1],player.seat,player.state,order.play?.pledge)
    hearing=followup.pending
    if(followup.note)player.hearing=followup.note
    const report=previewEffects(tracks,trip.cards,previous,followup,order.play?.decision,desk.recent.includes(player.seat))[player.backfire?'backfire':'success']
    effects[i]=report
    tracks=report.after
   }
   previous=trip.cards
  }
  if(pp&&turn<DAYS)openTurn(pp,turn+1,tracks)
  desk=player.next
  opponent=ai.next
  const {title,focus}=agenda[i]
  reports.push(resolveFederal(seed,turn,swing,title,focus,party==='ALP'?player:ai,party==='ALP'?ai:player))
  polls.push(forecast())
 }
 const result=polls[orders.length]
 const planned=orders.length<DAYS?chooseRival(result,orders.length+1):null
 const rival=planned?{seat:planned.order.seat,mode:actions[planned.order.action].mode}:
  orders.length<DAYS?plan(seed,orders.length+1,other,opponent,result.rows,result.majority):null
 const tour=rival?drawTour(seed,orders.length,result,party,rival.seat,previous,carry,pp?tracks:undefined,hearing):null
 return {rivalPP,rivalTracks,opponentHistory,pp,tracks,effects,result,polls,reports,desk,rival,tour,trips,issue:agenda[orders.length]}
}
