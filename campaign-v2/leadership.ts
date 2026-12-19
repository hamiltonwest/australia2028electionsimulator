import {nationalChoices,blitzTargets} from './nationalDecisions.ts'
import {commitDecision,type Treasury,treasury,openTurn} from './politicalPower.ts'
import {previewEffects,type EffectReport} from './campaignEffects.ts'
import {attributes} from './attributes.ts'
import {drawTour,readTour,type TourPlay,type Trip} from './tour.ts'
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
 {mode:'Volunteer drive',cost:1,risk:5,gain:14,loss:10},
 {mode:'Town hall',cost:2,risk:14,gain:28,loss:10},
 {mode:'Ad blitz',cost:4,risk:30,gain:46,loss:25}
]
export type Order={seat:string,action:number,play?:TourPlay}
export type Leadership={experiment?:true,seed:number,party:Party,scenario:Scenario,orders:Order[],review?:boolean}
export const funds=(desk:Desk)=>Math.min(8,desk.funds+2)
export function terms(party:Party,desk:Desk,turn:number,{seat,action}:Order,trip?:Trip){
 const option=actions[action]
 if(!Number.isInteger(action)||!option)throw Error('Unknown action')
 const repeat=desk.recent.includes(seat)
 const scale=(turn>=17?.6:1)*(repeat?.5:1)
 const gain=Math.round((trip?Math.max(2,option.gain+(.55*(trip.reach-39))):option.gain)*scale*(party==='ALP'?1.2:1))
 const loss=Math.round(option.loss*(turn>=17?.6:1)*(party==='COA'?1.25:1))
 return {...option,repeat,gain,loss,risk:Math.max(3,option.risk+Number(repeat&&party==='ALP')*15+(trip?.risk??0))}
}

function visit(save:Leadership,turn:number,desk:Desk,poll:House,order:Order,trip?:Trip,pp?:Treasury,tracks=attributes('national')):Move{
 const {party,seed}=save
 const target=poll.rows.find(r=>r.name===order.seat)
 const {cost,risk,mode,gain,loss,repeat}=terms(party,desk,turn,order,trip)
 if(!target||cost>funds(desk))throw Error('Invalid campaign stop')
 const decision=order.play?.decision,second=order.play?.target
 if(second!==undefined&&decision!=='digital')throw Error('Unexpected blitz target')
 let choice
 if(decision!==undefined){
  if(!pp||!trip)throw Error('Decisions unavailable')
  const eligible=blitzTargets(poll,order.seat).some(r=>r.name===second)
  choice=nationalChoices(pp,tracks,turn,funds(desk)-cost,eligible).find(o=>o.id===decision)
  if(!choice||choice.reason)throw Error('Invalid national decision')
  commitDecision(pp,{office:party,id:choice.id,cost:choice.cost,turn})
 }
 const backfire=roll(seed,party+'-event',turn)*100<risk
 const pitch=(backfire?-2:cost+(trip?.pitch??0)+Number(party==='COA'&&cost===4))+roll(seed,party+'-pitch',turn)*6
 const traits:string[]=[]
 if(trip?.scrutiny)traits.push('Low confidence · +8 risk points')
 if(party==='ALP'){
  if(repeat)traits.push(roles.ALP.liability+' · +15 risk points')
  if(!backfire)traits.push(roles.ALP.strength+' · +20% visit gain')
 }else if(backfire)traits.push(roles.COA.liability+' · +25% visit loss')
 else if(cost===4)traits.push(roles.COA.strength+' · +1 pitch')
 const effect=backfire?-loss:gain
 return {...(choice?{decision:choice.name,ppCost:choice.cost}:{}),
  ...(second?{spread:{seat:second,effect:effect/2}}:{}),party,traits,seat:target.name,state:target.state,attack:target.winner!==party,margin:target.margin,
  mode,cost:cost+Number(!!second),risk,backfire,effect,pitch,
  next:{funds:funds(desk)-cost-Number(!!second),recent:[order.seat,...desk.recent.slice(0,2)]}}
}

export function leadership(save:Leadership,data:Prepared,count:Counter){
 const {seed,scenario,party,orders}=save
 if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Object.hasOwn(roles,party)||!Object.hasOwn(scenarios,scenario)||
  !Array.isArray(orders)||orders.length>20||(save.review!==undefined&&typeof save.review!=='boolean'))throw Error('Invalid campaign')
 const swing={...neutral(),seats:{} as Record<string,number>}
 const agenda=federalAgenda(seed)
 const forecast=()=>house(data,count,roles[party].home,0,swing,scenario)
 const polls=[forecast()],reports=[]
 let desk=openingDesk(),opponent=openingDesk()
 let previous:Card[]=[],carry:Carry=[]
 const pp=save.experiment?treasury(party):undefined
 let tracks=attributes('national')
 const effects:EffectReport[]=[]
 const trips:(Trip|undefined)[]=[]
 const other=party==='ALP'?'COA':'ALP'
 for(const [i,order] of orders.entries()){
  const poll=polls[i],turn=i+1
  const ai=plan(seed,turn,other,opponent,poll.rows,poll.majority)
  let trip:Trip|undefined
  if(order.play){
   const tour=drawTour(seed,i,poll,party,ai.seat,previous,carry,pp?tracks:undefined)
   const resolved=readTour(tour,poll,desk,order.play,i)
   trip=resolved.trip
   if(trip.cards[0].name!==order.seat||trip.action!==order.action)throw Error('Invalid itinerary')
   carry=resolved.carry

  }else if(previous.length)throw Error('Missing cards')
  trips.push(trip)
  const player=visit(save,turn,desk,poll,order,trip,pp,tracks)
  if(trip){
   if(save.experiment){
    const report=previewEffects(tracks,trip.cards,previous,undefined,order.play?.decision)[player.backfire?'backfire':'success']
    effects[i]=report
    tracks=report.after
   }
   previous=trip.cards
  }
  if(pp&&turn<20)openTurn(pp,turn+1,tracks)
  desk=player.next
  opponent=ai.next
  const {title,focus}=agenda[i]
  reports.push(resolveFederal(seed,turn,swing,title,focus,party==='ALP'?player:ai,party==='ALP'?ai:player))
  polls.push(forecast())
 }
 const result=polls[orders.length]
 const rival=orders.length<20?plan(seed,orders.length+1,other,opponent,result.rows,result.majority):null
 const tour=rival?drawTour(seed,orders.length,result,party,rival.seat,previous,carry,pp?tracks:undefined):null
 return {pp,tracks,effects,result,polls,reports,desk,rival,tour,trips,issue:agenda[orders.length]}
}
