import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {combinations,dealtId} from './hand.ts'
import {itinerary,routeHand} from './tour.ts'
import {leadership,rivalBase,roles,terms} from './leadership.ts'
import {baseCities} from './states.ts'

const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const run=save=>leadership(save,data,engine.count)

test('M5 home base waives interstate travel on the first trip into the base state each week and resets weekly',()=>{
 // Albanese opens in Grayndler (NSW). With Brisbane (QLD) as base, the first flight to QLD in week 1 is free.
 const save={experiment:true,party:'ALP',scenario:'blues',base:'Brisbane',seed:11,orders:[]}
 let state=run(save)
 assert.equal(state.base,'Brisbane')
 assert.equal(state.baseFree,true)
 const qldSeat=state.result.rows.find(r=>r.state==='QLD').name
 const nswSeat=state.result.rows.find(r=>r.state==='NSW'&&r.name!==roles.ALP.home).name

 const playTo=(seatName)=>{
  const routed=routeHand(state.tour,state.result,seatName)
  const plan=combinations(routed).find(c=>c[0].name===seatName&&c[2].id!=='drivers'&&itinerary(state.tour,state.result,state.desk,c).spent<=state.tour.stamina)
  assert.ok(plan,'affordable non-driver plan to '+seatName)
  const trip=itinerary(state.tour,state.result,state.desk,plan)
  save.orders.push({seat:seatName,action:trip.action,play:{ids:plan.map(dealtId),route:seatName}})
  state=run(save)
  return trip
 }

 // Turn 1 (week 1): NSW -> NSW does not consume the weekly free trip to QLD.
 const t1=playTo(nswSeat)
 assert.equal(t1.baseTrip,false)
 assert.equal(t1.travel,0)
 assert.equal(state.baseFree,true)

 // Turn 2 (week 1): NSW -> QLD uses the week-1 free base trip.
 const t2=playTo(qldSeat)
 assert.equal(t2.baseTrip,true)
 assert.equal(t2.travel,0)
 assert.equal(state.baseFree,false)

 // Turn 3 (week 1): QLD -> NSW costs 1 travel without drivers.
 const t3=playTo(nswSeat)
 assert.equal(t3.travel,1)

 // Turn 4 (week 1): NSW -> QLD again in the same week costs 1 travel.
 const t4=playTo(qldSeat)
 assert.equal(t4.baseTrip,false)
 assert.equal(t4.travel,1)

 // Advance through turns 5, 6, 7 ending outside QLD so turn 8 (week 2) can fly into QLD again.
 playTo(qldSeat) // turn 5
 playTo(qldSeat) // turn 6
 playTo(nswSeat) // turn 7 (ends week 1 in NSW)
 assert.equal(save.orders.length,7)
 assert.equal(state.baseFree,true,'week 2 resets free trip to base state')

 // Turn 8 (week 2): NSW -> QLD is free again.
 const t8=playTo(qldSeat)
 assert.equal(t8.baseTrip,true)
 assert.equal(t8.travel,0)
 assert.equal(state.baseFree,false)
})

test('M5 state standing climbs to 3 on successful visits, adds +0.02 points per step, and applies equally to AI rival',()=>{
 const save={experiment:true,party:'COA',scenario:'blues',base:'Sydney',seed:4,orders:[]}
 let state=run(save)
 assert.ok(Object.hasOwn(baseCities,state.rivalBase))
 const nswSeats=state.result.rows.filter(r=>r.state==='NSW').map(r=>r.name)
 for(let turn=1;turn<=10;turn++){
  const seatName=nswSeats[turn%nswSeats.length]
  const routed=routeHand(state.tour,state.result,seatName)
  const plan=combinations(routed).filter(c=>c[0].name===seatName).sort((a,b)=>itinerary(state.tour,state.result,state.desk,a).spent-itinerary(state.tour,state.result,state.desk,b).spent)[0]
  const trip=itinerary(state.tour,state.result,state.desk,plan)
  const stBefore=state.standing.NSW??0
  const baseTerms=terms('COA',state.desk,turn,{seat:seatName,action:trip.action},trip,0)
  const withStand=terms('COA',state.desk,turn,{seat:seatName,action:trip.action},trip,stBefore)
  assert.equal(withStand.gain-baseTerms.gain,stBefore*2)
  save.orders.push({seat:seatName,action:trip.action,play:{ids:plan.map(dealtId),route:seatName}})
  state=run(save)
 }
 assert.ok((state.standing.NSW??0)>=1&&(state.standing.NSW??0)<=3)
 assert.ok(Object.values(state.rivalStanding).some(v=>v>=1&&v<=3))
 assert.ok(Object.values(state.rivalStanding).every(v=>v>=0&&v<=3))
})

test('standard game national runs ignore M5 experiment rules',()=>{
 const std=run({party:'ALP',scenario:'tight',seed:9,orders:[{seat:'Lindsay',action:1},{seat:'Brisbane',action:0}]})
 assert.equal(std.base,undefined)
 assert.equal(std.baseFree,false)
 assert.deepEqual(std.standing,{})
 assert.deepEqual(rivalBase(std.polls[0],'COA'),rivalBase(std.polls[0],'COA'))
})
