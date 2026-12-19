import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {leadership,terms} from './leadership.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const play=s=>leadership(s,data,engine.count)
for(const party of ['ALP','COA'])test(party+' plays 20 turns against an independent opponent',()=>{
 const save={seed:47,scenario:'tight',party,orders:[]}
 const start=play(save)
 assert.deepEqual(start.tracks,{scope:"national",unity:50,support:50})
 save.orders=Array.from({length:20},(_,i)=>({seat:i%2?'Dickson':'Hume',action:i%3===0?2:0}))
 const end=play(save)
 assert.equal(end.rival,null)
 assert.equal(end.polls.length,21)
 assert.deepEqual(end.reports[0][party==='ALP'?'coalition':'labor'],start.rival)
 assert.equal(end.result.rows.length,150)
 assert.deepEqual(play(structuredClone(save)).result,end.result)
 assert.throws(()=>play({...save,orders:[...save.orders,save.orders[0]]}))
 assert.throws(()=>play({...save,orders:Array(4).fill({seat:'Hume',action:2})}))
 assert.throws(()=>play({...save,orders:[{seat:'fake',action:0}]}))
})
test('return visits and early voting reduce gains, leader effects differ',()=>{
 const t=(p,recent=[],turn=1)=>terms(p,{funds:5,recent},turn,{seat:'Sydney',action:2})
 assert.ok(t('ALP').gain>t('COA').gain)
 assert.equal(t('ALP',['Sydney']).risk,45)
 assert.ok(t('COA',[],17).gain<t('COA').gain)
 assert.ok(t('COA').loss>t('ALP').loss)
})
import {drawTour,itinerary,readTour,routeHand} from './tour.ts'
import {combinations,holdBlock} from './hand.ts'
test('national deals retain rival and pins after interstate rerouting and low stamina',()=>{
 const {result,desk}=play({seed:9,scenario:'tight',party:'ALP',orders:[]})
 for(let seed=0;seed<150;seed++){
  const tour=drawTour(seed,3,result,'ALP','Dickson',[{name:'Hume',next:-3}],[])
  const hand=routeHand(tour,result,'Perth')
  assert.equal(hand[0][0].name,'Dickson')
  assert.ok(hand[0].some(c=>c.name==='Perth'))
  const legal=combinations(hand).filter(cards=>itinerary(tour,result,desk,cards).spent<=7)
  assert.ok(legal.length>=3)
  const cards=legal[0]
  const keep=hand.map((row,k)=>{
   const slot=row.findIndex(c=>c!==cards[k]&&!holdBlock(c,3))
   const {id,name}=row[slot]
   return {slot,id,name}
  })
  const order={route:'Perth',ids:cards.map(c=>c.id),keep}
  const {carry}=readTour(tour,result,desk,order,3)
  const next=drawTour(seed,4,result,'ALP','Hume',cards,carry)
  assert.equal(next.hand.flat().filter(c=>c.carried).length,3)
  assert.throws(()=>readTour(tour,result,desk,{...order,route:'fake'},3))
  assert.throws(()=>readTour(tour,result,desk,{...order,ids:['x','y','z']},3))
 }
})
test('dispatch credits only the applicable leader effects and exact repeat penalty',()=>{
 for(const party of ['ALP','COA']){
  const orders=Array.from({length:20},(_,i)=>({seat:'Dickson',action:i%3===0?2:0}))
  const {reports}=play({seed:6,party,scenario:'tight',orders})
  reports.forEach((report,i)=>{
   const move=party==='ALP'?report.labor:report.coalition
   const labels=move.traits.map(t=>t.split(' · ')[0])
   assert.equal(labels.includes('Third-Term Fatigue'),party==='ALP'&&i>0)
   assert.equal(labels.includes('Incumbency Machine'),party==='ALP'&&!move.backfire)
   assert.equal(labels.includes('Inflation Hawk'),party==='COA'&&move.cost===4&&!move.backfire)
   assert.equal(labels.includes('Two-Front Squeeze'),party==='COA'&&move.backfire)
   assert.equal(move.risk,(move.cost===4?30:5)+(party==='ALP'&&i>0?15:0))
  })
 }
})
test('national card effects and the rival replay once from the same starting House',()=>{
 for(const party of ['ALP','COA']){
  const save={seed:7,experiment:true,party,scenario:'tight',orders:[]}
  for(let i=0;i<3;i++){
   const {tour,result,desk}=play(save)
   const cards=combinations(tour.hand).find(p=>itinerary(tour,result,desk,p).spent<=tour.stamina)
   save.orders.push({seat:cards[0].name,action:itinerary(tour,result,desk,cards).action,play:{ids:cards.map(c=>c.id)}})
  }
  const trial={...save,experiment:true},b=play(trial)
  assert.equal(b.pp.balance,party==="ALP"?73:70)
  assert.deepEqual(b.polls[0],play({...save,experiment:undefined,orders:[]}).result)
  assert.deepEqual(b.effects[1].before,b.effects[0].after)
  assert.deepEqual(b.tracks,b.effects[2].after)
  assert.deepEqual(play(JSON.parse(JSON.stringify(trial))).effects,b.effects)
 }
})

import {attributes,handSlots,slotsAt} from './attributes.ts'
import {assignCrew} from './localDecisions.ts'
import {blitzTargets,nationalChoices} from './nationalDecisions.ts'
import {treasury} from './politicalPower.ts'
test('national recovery survives interstate travel, low Confidence, held-only Crew and seven stamina',()=>{
 const {result,desk}=play({seed:7,scenario:'tight',party:'ALP',orders:[]})
 for(const unity of [1,15,30,33,34,66,67,75]){
  const tracks=attributes('national',unity,30)
  const held=[null,null,{slot:2,card:{id:'blitz',cost:5,next:-2,reach:22,tag:'local'}}]
  const tour=drawTour(5,18,result,'ALP','Hume',[{name:'Sydney',next:-3}],held,tracks)
  assert.deepEqual(tour.hand.map(row=>row.length),[3,1,slotsAt(unity)])
  const hand=assignCrew(routeHand(tour,result,'Perth'),unity<=30?'meeting':undefined)
  const legal=combinations(hand).map(p=>itinerary(tour,result,desk,p)).filter(t=>t.spent<=7)
  assert.ok(legal.length>=1&&legal.some(t=>t.cards[1].id==='listen'))
  for(const t of legal){
   const repeat=itinerary(tour,result,{...desk,recent:[t.cards[0].name]},t.cards)
   assert.equal(repeat.scrutiny,t.cards[1].id==='listen'?0:8)
  }
 }
})
test('digital blitz uses a real outer metro pair, charges both budgets and propagates the signed result',()=>{
 for(const party of ['ALP','COA']){
  const save={seed:5,experiment:true,scenario:'tight',party,orders:[]}
  const {result,tour,desk}=play(save)
  const row=result.rows.find(r=>blitzTargets(result,r.name).length)
  const target=blitzTargets(result,row.name)[0].name
  const cards=combinations(routeHand(tour,result,row.name)).find(p=>p[0].name===row.name&&itinerary(tour,result,desk,p).spent<=10)
  const order={seat:row.name,action:itinerary(tour,result,desk,cards).action,play:{decision:'digital',route:row.name,target,ids:cards.map(c=>c.id)}}
  const run=play({...save,orders:[order]})
  const move=party==='ALP'?run.reports[0].labor:run.reports[0].coalition
  assert.equal(move.spread.effect,move.effect/2)
  assert.equal(run.pp.entries[1].change,-30)
  assert.equal(run.desk.funds,8-move.cost)
  for(const bad of [row.name,'fake',undefined])assert.throws(()=>play({...save,orders:[{...order,play:{...order.play,target:bad}}]}))
 }
 const choices=nationalChoices(treasury('ALP'),attributes('national',20,50),1,0,true)
 assert.deepEqual(choices.map(c=>!!c.reason),[false,false,true])
})

test('both national opponents commit before play and respect budgets in all scenarios',()=>{
 for(const party of ['ALP','COA'])for(const scenario of ['tight','tailwind','backlash']){
  const save={experiment:true,party,scenario,seed:47,orders:[]}
  let state=play(save)
  for(let i=0;i<20;i++){
   const {tour,result,desk,rival,tracks}=state
   const decision=tracks.unity<=30&&i<19?'meeting':undefined
   const options=combinations(assignCrew(tour.hand,decision)).map(p=>itinerary(tour,result,desk,p)).filter(t=>t.spent<=tour.stamina)
   assert.ok(options.length>=1)
   const trip=options.sort((a,b)=>b.reach-a.reach)[0]
   save.orders.push({seat:trip.cards[0].name,action:trip.action,play:{decision,ids:trip.cards.map(c=>c.id)}})
   state=play(save)
   const report=state.reports[i]
   const ai=party==='ALP'?report.coalition:report.labor
   assert.equal(ai.seat,rival.seat)
   assert.equal(ai.mode,rival.mode)
   const history=state.opponentHistory[i]
   assert.ok(history.trip.spent<=history.stamina)
   assert.ok(history.balance>=0&&history.balance<=100&&ai.next.funds>=0)
   assert.deepEqual(history.slots,[3,...handSlots(history.outcome.before)])
   assert.deepEqual(tour.hand.map(row=>row.length),[3,...handSlots(tracks)])
   assert.equal(state.result.rows.length,150)
  }
  assert.equal(state.rivalPP.entries.filter(e=>e.source==='income').length,19)
  assert.deepEqual(play(JSON.parse(JSON.stringify(save))).reports,state.reports)
 }
})

import {stateHearing} from './campaignEffects.ts'
test('state hearings count only in the promised state and expire once',()=>{
 const pledge=stateHearing(18,undefined,{id:'forum'},'Hume','NSW',true).pending
 assert.equal(pledge.due,20)
 assert.equal(stateHearing(19,pledge,{id:'listen'},'Perth','WA').pending,pledge)
 assert.equal(stateHearing(20,pledge,{id:'forum'},'Sydney','NSW').support,10)
 assert.equal(stateHearing(20,pledge,{id:'listen'},'Perth','WA').support,-10)
 assert.throws(()=>stateHearing(19,undefined,{id:'forum'},'Hume','NSW',true))
 const {result,desk}=play({seed:1,scenario:'tight',party:'COA',orders:[]})
 const carry=[null,null,{slot:2,card:{id:'blitz',cost:5,next:-2,reach:22,tag:'local'}}]
 const tour=drawTour(7,19,result,'COA','Perth',[{name:'Perth',next:-3}],carry,attributes('national',10,20),pledge)
 assert.ok(combinations(tour.hand).some(p=>p[0].name==='Hume'&&p[1].id==='listen'&&itinerary(tour,result,desk,p).spent<=7))
})
