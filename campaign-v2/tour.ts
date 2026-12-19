import {atRival,checkKeeps,combo,cost,deal,nextStamina,type Card,type Carry,type Hand,type Keep,type Pick3} from './hand.ts'
import type {House} from './house.ts'
import type {Party,Desk} from './federalAI.ts'

export type TourPlay={ids:string[],keep?:Keep,route?:string}
export type Tour={hand:Hand,stamina:number,origin:string}
export function drawTour(seed:number,i:number,poll:House,party:Party,rival:string,previous:Card[],carry:Carry):Tour{
 const races=poll.rows.filter(r=>r.winner===party||r.runner===party).sort((a,b)=>a.margin-b.margin)
 const stamina=nextStamina(previous)
 const origin=previous[0]?.name??poll.local.name
 // Reserve the maximum travel cost so the hand remains playable after a reroute.
 const hand=deal(seed,i,races.slice(0,12).map(r=>r.name),rival,stamina-1,previous,false,0,20,carry)
 return {hand,stamina,origin}
}

export function routeHand(tour:Tour,poll:House,route?:string):Hand{
 const [stops,diary,crew]=tour.hand
 if(route===undefined||stops.some(c=>c.name===route))return tour.hand
 if(!poll.rows.some(r=>r.name===route))throw Error('Invalid route')
 const slot=stops[2].carried?1:2
 return [stops.map((c,j)=>j===slot?{...c,name:route}:c),diary,crew]
}

export function itinerary(tour:Tour,poll:House,desk:Desk,cards:Pick3){
 const [v,d,c]=cards
 const state=(name:string)=>poll.rows.find(r=>r.name===name)!.state
 const travel=Number(state(tour.origin)!==state(v.name)&&c.id!=='drivers')
 const pair=combo(cards)
 const action=d.tag==='media'&&d.cost>=3&&desk.funds+2>=4?2:d.cost<=2?0:1
 const reach=cards.reduce((n,x)=>n+x.reach,0)+pair.boost
 const risk=(atRival(v)||v.tag==='contest'?12:0)+(d.tag==='media'?6:0)-(c.tag==='media'?8:0)
 const pitch=(reach-39)/12+(atRival(v)?.5:0)
 return {cards,action,travel,spent:cost(cards)+travel,reach,risk,pitch,pair,next:nextStamina(cards)}
}

export function readTour(tour:Tour,poll:House,desk:Desk,play:TourPlay,i:number){
 const hand=routeHand(tour,poll,play.route)
 if(!Array.isArray(play.ids)||play.ids.length!==3)throw Error('Invalid play')
 const cards=hand.map((row,k)=>{
  const card=row.find(c=>c.id===play.ids[k])
  if(!card)throw Error('Card not dealt')
  return card
 }) as Pick3
 const trip=itinerary(tour,poll,desk,cards)
 if(trip.spent>tour.stamina)throw Error('Insufficient stamina')
 return {trip,carry:checkKeeps(hand,cards,play.keep,i)}
}
export type Trip=ReturnType<typeof itinerary>
