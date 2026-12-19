import {test} from 'node:test'
import assert from 'node:assert/strict'
import {openingDesk,plan} from './federalAI.ts'
const races=Array.from({length:10},(_,i)=>({name:'Seat '+i,state:'WA',winner:i%2?'ALP':'COA',runner:i%2?'COA':'ALP',margin:i>=8?20:.2}))
test('both desks fund 20 legal moves with seeded risks and rotation',()=>{
 for(const party of ['ALP','COA']){
  let desk=openingDesk()
  const outcomes=new Set(),modes=new Set()
  for(let t=1;t<=20;t++){
   const m=plan(21,t,party,desk,races,6)
   assert.deepEqual(m,plan(21,t,party,desk,races,6))
   assert.equal(m.next.funds,Math.min(8,desk.funds+2)-m.cost)
   assert.ok(m.next.funds>=0&&m.margin<1&&!desk.recent.includes(m.seat))
   assert.equal(m.backfire,m.effect<0)
   outcomes.add(m.backfire);modes.add(m.mode)
   desk=m.next
  }
  assert.equal(outcomes.size,2)
  assert.equal(modes.size,3)
 }
})
test('majority status switches emphasis between defending and attacking',()=>{
 const attackRate=threshold=>Array.from({length:100},(_,i)=>plan(i,1,'ALP',openingDesk(),races,threshold)).filter(m=>m.attack).length
 assert.ok(attackRate(6)>attackRate(5)+35)
})
