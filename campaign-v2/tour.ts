import {DAYS} from './days.ts'
import {voteDay} from './voting.ts'
import type {ReturnVisit} from './campaignEffects.ts'
import {depleted,handSlots,type Attributes} from './attributes.ts'
import type {Strategy} from './nationalDecisions.ts'
import {assignCrew} from './localDecisions.ts'
import {applySwap,dealtId,replacement,replaceSelected,spareStop,atRival,checkKeeps,combo,deal,nextStamina,type Card,type Carry,type Hand,type Keep,type Pick3} from './hand.ts'
import { baseCities, type BaseCity, type State } from './states.ts'
import type {House} from './house.ts'
import type {Party,Desk} from './federalAI.ts'
import {deckHand,officeHand,deepens,guarded,officeTerms,spoiled,type HQ,type Use} from './officeEffects.ts'
import {tripTerms,type Fresh} from './newRulesNational.ts'

export type TourM5={base:BaseCity,baseFree:boolean,standing:Readonly<Record<string,number>>}
export type TourPlay={/** Morning Rush: bring tomorrow's second Diary card forward. */flip?:true,/** HQ2: today's Advantage, loan and look ahead. */use?:Use,borrow?:number,peek?:true,/** New rules: spend the team in this state. */cash?:true,swap?:true,pledge?:boolean,decision?:Strategy,target?:string,ids:string[],keep?:Keep,route?:string}
export type Tour={/** HQ2. The player's office, never the rival's. */hq?:HQ,/** N1.4 preview rules. */fresh?:Fresh,hearing?:ReturnVisit,due?:boolean,tracks?:Attributes,hand:Hand,stamina:number,origin:string,base?:BaseCity,baseState?:State,baseFree?:boolean,standing?:Readonly<Record<string,number>>}
export function drawTour(seed:number,i:number,poll:House,party:Party,rival:string,previous:Card[],carry:Carry,tracks?:Attributes,hearing?:ReturnVisit,m5?:TourM5,fresh?:Fresh,hq?:HQ):Tour{
 const races=poll.rows.filter(r=>r.winner===party||r.runner===party).sort((a,b)=>a.margin-b.margin)
 const rush=fresh&&previous.length===3?tripTerms(fresh,previous as Pick3).next:0,stamina=Math.min(15,nextStamina(previous)+rush+(hq?.dawn??0))
 const origin=previous[0]?.name??poll.local.name
 // Reserve the maximum travel cost so the hand remains playable after a reroute.
 const due=hearing?.due===i+1
 const hand=hq?.deck?deckHand(hq,{seed,turn:i+1,stamina:stamina-1,slots:handSlots(tracks),vote:voteDay(seed,i+1)!,rival,names:races.slice(0,12).map(r=>r.name),carry,due,low:!!tracks&&depleted(tracks.support),redraw:false}):deal(seed,i,races.slice(0,12).map(r=>r.name),rival,stamina-1,previous,false,0,DAYS,carry,false,due||!!tracks&&depleted(tracks.support),handSlots(tracks),voteDay(seed,i+1))
 if(due&&hearing&&!hand[0].some(c=>c.name===hearing.seat)){
  const slot=spareStop(hand[0])
  hand[0][slot]={...hand[0][slot],name:hearing.seat}
 }
 if(hq&&!hq.deck){const h=officeHand(hand,hq,{seed,turn:i+1,previous,due,low:!!tracks&&depleted(tracks.support),redraw:false});hand[1]=h[1];hand[2]=h[2]}
 return {...(fresh?{fresh}:{}),...(hq?{hq}:{}),hand,stamina,origin,tracks,hearing,due,...(m5?{base:m5.base,baseState:baseCities[m5.base].state,baseFree:m5.baseFree,standing:m5.standing}:{})}
}

export function routeHand(tour:Tour,poll:House,route?:string):Hand{
 const [stops,diary,crew]=tour.hand
 if(route===undefined||stops.some(c=>c.name===route))return tour.hand
 if(!poll.rows.some(r=>r.name===route))throw Error('Invalid route')
 const slot=spareStop(stops)
 return [stops.map((c,j)=>j===slot?{...c,name:route}:c),diary,crew]
}

export function nationalHand(raw:Hand,index:number,decision?:Strategy){
 const forum=replacement(raw,'hearing',0,0,[])
 const diary=raw[1][index]
 const reason=!forum?'Forum already in hand':!diary||diary.carried?'Select a fresh Diary card':''
 const hand=decision==='hearing'&&!reason?replaceSelected(raw,1,index,forum):assignCrew(raw,decision)
 return {hand,reason}
}

export function visitAction(d:Card,desk:Desk){
 return d.tag==='media'&&d.cost>=3&&desk.funds+2>=4?2:d.cost<=2?0:1
}

/** The day's facts, without the rival's move when it has been spoiled. */
export const quiet=(f:Fresh,h?:HQ):Fresh=>spoiled(h)||f.intent?.kind==='canvass'&&guarded(h,f.turn)?{...f,intent:undefined}:deepens(h)?{...f,deep:true}:f
export function itinerary(tour:Tour,poll:House,desk:Desk,cards:Pick3,decision?:Strategy){
 const [v,d,c]=cards
 const state=(name:string)=>poll.rows.find(r=>r.name===name)!.state
 const interstate=state(tour.origin)!==state(v.name)
 const baseTrip=!!(interstate&&tour.baseFree&&state(v.name)===tour.baseState)
 const now=tour.fresh?tripTerms(quiet(tour.fresh,tour.hq),cards):undefined,office=tour.hq&&tour.fresh?officeTerms(tour.hq,cards,tour.fresh.turn,{off:0,held:tour.standing?.[state(v.name)]??0,others:Object.entries(tour.standing??{}).filter(([k])=>k!==state(v.name)),far:interstate,unity:tour.tracks?.unity??0,place:state(v.name)}):undefined
 let travel=Number(interstate&&!baseTrip&&(c.id!=='drivers'||!!c.meeting)&&(now?.travels??true)&&!office?.freeTravel)
 const pair:ReturnType<typeof combo>=now?{name:now.paid.name,boost:now.paid.boost,discount:now.paid.discount}:combo(cards),price=cards.reduce((n,x)=>n+x.cost,0)-pair.discount-(office?.discount??0)
 const action=visitAction(d,desk)
 const reach=cards.reduce((n,x)=>n+x.reach,0)+pair.boost+(now?.extra??0)+(office?.reach??0)
 const scrutiny=!now?.calm&&tour.tracks&&tour.tracks.support<=30&&desk.recent.includes(v.name)&&d.id!=='listen'?8:0
 const rawRisk=scrutiny+(atRival(v)&&!now?.shielded||v.tag==='contest'?12:0)+(d.tag==='media'?6:0)-((now?now.steady:c.tag==='media')?8:0)+(now?.risk??0)
 const risk=now?.briefing?Math.floor(Math.max(0,rawRisk)/2):rawRisk
 const mobilisation=tour.tracks&&c.id==='blitz'&&!c.meeting&&!atRival(v)?.5:0
 const pitch=(reach-39+(now?.ease??0))/12+(atRival(v)?.5:0)+mobilisation+(office?.calm??0)/2+(office?.hush?.5:0)
 // Only the cheapest crew and a Listening Session at the promised stop
 // qualify for emergency assistance on the deadline.
 const relief=tour.due&&v.name===tour.hearing?.seat&&d.id==='listen'&&c.cost===Math.min(...tour.hand[2].map(x=>x.cost))?
  Math.max(0,price+travel-tour.stamina):0
 const canCover=travel===1&&price+travel-relief===tour.stamina+1
 if(decision==='cover'&&canCover)travel=0
 return {...(now?{now}:{}),...(office?{office}:{}),baseTrip,canCover,relief,mobilisation,scrutiny,cards,action,travel,spent:price+travel-relief,reach,risk,pitch,pair,next:Math.min(15,nextStamina(cards)+(now?.next??0)+(office?.next??0))}
}

export function readTour(tour:Tour,poll:House,desk:Desk,play:TourPlay,i:number){
 if(play.swap!==undefined&&!tour.tracks)throw Error('Hearing swap unavailable')
 const raw=applySwap(routeHand(tour,poll,play.route),play.swap)
 if(!Array.isArray(play.ids)||play.ids.length!==3)throw Error('Invalid play')
 const {hand,reason}=nationalHand(raw,raw[1].findIndex(c=>dealtId(c)===play.ids[1]),play.decision)
 if(play.decision==='hearing'&&(reason||!tour.tracks||tour.tracks.support<75))throw Error('Public Hearing unavailable')
 const cards=hand.map((row,k)=>{
  const card=row.find(c=>dealtId(c)===play.ids[k])
  if(!card)throw Error('Card not dealt')
  return card
 }) as Pick3
 const trip=itinerary(tour,poll,desk,cards,play.decision)
 if(play.decision==='cover'&&(!trip.canCover||!tour.tracks||tour.tracks.unity<75))throw Error('Travel cover unavailable')
 if(trip.spent>tour.stamina)throw Error('Insufficient stamina')
 return {trip,carry:checkKeeps(raw,cards,play.keep,i)}
}
export type Trip=ReturnType<typeof itinerary>
