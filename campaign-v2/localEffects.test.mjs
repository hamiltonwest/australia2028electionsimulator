import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hearing,previewEffects} from './campaignEffects.ts'
import {attributes,handSlots,slotsAt} from './attributes.ts'
import {assess,begin,commit,play} from './cardRun.ts'
import {combinations,deal,cost,applySwap,hearingSwap} from './hand.ts'
import {news} from './game.ts'
const sites=news.map(n=>n[1])
test('return hearings expire once and cannot award double recovery',()=>{
 const forum={id:'forum'},listen={id:'listen'},other={id:'walk'}
 assert.equal(hearing(18,0,forum,true).next,20)
 assert.throws(()=>hearing(19,0,forum,true))
 assert.throws(()=>hearing(19,20,forum,true))
 assert.equal(hearing(19,20,other).next,20)
 assert.equal(hearing(20,20,other).support,-10)
 const kept=hearing(19,20,listen)
 assert.equal(kept.next,0)
 assert.equal(previewEffects(attributes('local',50,20),[other,listen,other],[],kept).success.after.support,30)
})
test('low Candidate Support guarantees a listening session and affects unprepared media',()=>{
 const {g}=play({...begin(0,'anthony_albanese'),experiment:true},sites)
 for(let seed=0;seed<100;seed++){
  const h=deal(seed,5,sites,sites[0],7,[],false,seed%2,20,[],false,true)
  assert.ok(combinations(h).some(p=>p[1].id==='listen'&&cost(p)<=7))
 }
 const cards=deal(0,0,sites,sites[0],10).map(row=>row[0])
 cards[1]={...cards[1],tag:'media'}
 cards[2]={...cards[2],tag:'local'}
 const high=assess(g,cards,[])
 g.tracks=attributes('local',50,30)
 assert.equal(assess(g,cards,[]).odds,high.odds-8)
 cards[2].tag='media'
 assert.equal(assess(g,cards,[]).scrutiny,0)
})
test('committed forum pledges survive replay and remain optional',()=>{
 for(let seed=0;seed<100;seed++){
  const save={...begin(seed,'anthony_albanese'),experiment:true}
  const cards=combinations(play(save,sites).current).find(p=>p[1].id==='forum'&&cost(p)<=10)
  if(!cards)continue
  assert.equal(play(commit(save,cards),sites).due,0)
  assert.equal(play(JSON.parse(JSON.stringify(commit(save,cards,undefined,true))),sites).due,3)
  return
 }
 assert.fail('No forum')
})
import {assignCrew,localChoices} from './localDecisions.ts'
import {treasury,commitDecision} from './politicalPower.ts'
import {reply} from './cardRun.ts'
test('decision constraints use the opening state and actual payment history',()=>{
 const book=treasury('candidate'),low=attributes('local',20,50)
 const options=(n,d)=>localChoices(book,low,n,4,d,false,true)
 assert.equal(options(4,{tag:'media'}).every(c=>!c.reason),true)
 assert.ok(options(4,{tag:'local'})[3].reason)
 commitDecision(book,{id:'mediation',turn:4,office:'candidate',cost:25})
 assert.equal(options(7)[1].reason,'Available turn 8')
 assert.equal(options(8)[1].reason,'Needs 10 more PP')
 book.balance=0
 assert.equal(options(8)[0].reason,'')
 assert.ok(options(20).every(c=>c.reason))
})
test('meeting removes Crew reach, discount and combos but preserves fatigue and the original cards',()=>{
 const hand=deal(1,1,sites,sites[0],10)
 hand[2][0]={...hand[2][0],next:-2,id:'volunteers',cost:2,reach:10}
 const cards=assignCrew(hand,'meeting').map(row=>row[0])
 assert.equal(cards[2].reach,0)
 assert.equal(cards[2].next,-2)
 assert.equal(hand[2][0].reach,10)
 const {g}=play(begin(1,'anthony_albanese'),sites)
 const a=assess(g,cards,[])
 assert.equal(a.pair.boost,0)
 assert.equal(a.trait.discount,0)
})
test('queue, replay and recover after consecutive high effort plays',()=>{
 for(let seed=0;seed<150;seed++){
  let save={...begin(seed,'anthony_albanese'),experiment:true}
  for(let i=0;i<10;i++){
   const state=play(save,sites)
   if(state.pending){save=reply(save,sites,2);continue}
   const low=state.g.tracks.unity<=30
   const plans=combinations(assignCrew(state.current,low?'meeting':undefined))
    .filter(p=>cost(p)<=state.stamina)
   const effort=p=>Number(p[1].id==='rally')+Number(p[2].id==='blitz')
   const cards=plans.sort((a,b)=>low?effort(a)-effort(b):effort(b)-effort(a))[0]
   if(!low){
    if(!i)assert.throws(()=>play(commit({...save,queued:'meeting'},cards),sites))
    save=commit(save,cards)
    continue
   }
   const next=commit({...save,queued:'meeting'},cards)
   const result=play(next,sites)
   assert.equal(result.pp.entries.filter(e=>e.decision==='meeting').length,1)
   assert.ok(result.g.tracks.unity>state.g.tracks.unity)
   assert.deepEqual(play(JSON.parse(JSON.stringify(next)),sites),result)
   return
  }
 }
 assert.fail('No recovery tested')
})
test('every pairing of track values supports holds, redraws, a meeting and a hearing on seven stamina',()=>{
 const carry=[
  {slot:1,card:{id:'hostile',name:sites[1],cost:5,next:0}},
  {slot:2,card:{id:'rally',name:'Marathon Rally',cost:6,next:-2}},
  {slot:2,card:{id:'blitz',name:'Full Mobilisation',cost:5,next:-2}}
 ]
 const values=[1,2,15,16,30,31,33,34,50,66,67,75,100]
 for(const support of values)for(const unity of values)for(const redraw of [0,1])for(const turn of [9,18,19]){
  const slots=handSlots(attributes('local',unity,support))
  const h=deal(unity*101+support,turn,sites,sites[0],7,[],true,redraw,20,carry,false,true,slots)
  assert.deepEqual(h.map(r=>r.length),[3,...slots])
  assert.equal(h[0][0].id,'rival')
  assert.equal(h.flat().filter(c=>c.carried).length,3)
  assert.equal(carry[2].card.cost,5)
  // A pin in the only Diary slot blocks the hearing until it is swapped.
  const swap=hearingSwap(h)
  assert.equal(!!swap,slots[0]===1)
  const ready=swap??h
  for(const hand of unity<=33?[ready,assignCrew(ready,'meeting')]:[ready]){
   const legal=combinations(hand).filter(p=>cost(p)<=7)
   assert.ok(legal.length>=1)
   assert.ok(legal.some(p=>p[1].id==='listen'))
  }
 }
})
import {organiserSites} from './cardRun.ts'
test('organisers reserve a valid booth through redraw and cannot target a held stop',()=>{
 const save={...begin(6,'anthony_albanese'),experiment:true}
 const {g,current}=play(save,sites)
 const cards=combinations(current).find(p=>cost(p)<=10)
 const kept=current[0][2]
 const keep=[{id:kept.id,name:kept.name,slot:2},null,null]
 assert.notEqual(cards[0].id,kept.id)
 const targets=organiserSites(g,cards,kept.name)
 assert.ok(targets.length)
 for(const target of [kept.name,cards[0].name,'bogus']){
  assert.throws(()=>play(commit({...save,queued:'organisers',target},cards,keep),sites))
 }
 for(const target of targets){
  let next=commit({...save,queued:'organisers',target},cards,keep)
  if(play(next,sites).pending)next=reply(next,sites,2)
  for(const redraw of [false,true]){
   const b=play({...next,redraw},sites)
   assert.equal(b.pp.entries.find(x=>x.decision==='organisers').change,-20)
   assert.ok(b.current[0].some(c=>c.name===target&&!c.carried&&c.id!=='rival'))
   assert.ok(b.current[0].some(c=>c.name===kept.name&&c.carried))
  }
 }
})
test('mobilisation prevents pressure growth without removing existing pressure',()=>{
 const {g,current}=play({...begin(6,'anthony_albanese'),experiment:true},sites)
 const cards=current.map(row=>row[1])
 cards[1]={...cards[1],tag:'local'}
 cards[2]={...cards[2],id:'blitz'}
 g.rivalPressure=4
 assert.equal(assess(g,cards,[]).nextPressure,4)
 assert.equal(assess(g,assignCrew(current,'meeting').map(row=>row[1]),[]).nextPressure,8)
})

test('each track sets its own row at the published thresholds and opens at 3/2/2',()=>{
 assert.deepEqual([1,33,34,50,66,67,100].map(slotsAt),[1,1,2,2,2,3,3])
 assert.deepEqual(handSlots(attributes('local',31,72)),[3,1])
 assert.deepEqual(handSlots(attributes('national',72,31)),[1,3])
 assert.deepEqual(handSlots(),[3,3])
 for(let seed=0;seed<200;seed++){
  const save=begin(seed,'anthony_albanese'),trial={...save,experiment:true}
  assert.deepEqual(play(trial,sites).current.map(r=>r.length),[3,2,2])
  assert.deepEqual(play({...trial,redraw:true},sites).current.map(r=>r.length),[3,2,2])
  assert.deepEqual(play(save,sites).current.map(r=>r.length),[3,3,3])
 }
})
test('a pin in every row leaves four fresh cards at 50/50 and replays with the next hand',()=>{
 for(let seed=0;seed<100;seed++){
  let save={...begin(seed,'anthony_albanese'),experiment:true}
  const {current,stamina}=play(save,sites)
  const cards=combinations(current).filter(p=>cost(p)<=stamina&&p[0].id!=='rival'&&p.reduce((n,c)=>n+c.cost,0)>6)
   .find(p=>!['rally','prep'].includes(p[1].id)&&!['blitz','mentors'].includes(p[2].id))
  if(!cards)continue
  const keep=current.map((row,k)=>{
   const slot=row.findIndex(c=>c!==cards[k]&&c.id!=='rival')
   return {slot,id:row[slot].id,name:row[slot].name}
  })
  save=commit(save,cards,keep)
  if(play(save,sites).pending)save=reply(save,sites,2)
  const next=play(JSON.parse(JSON.stringify(save)),sites)
  assert.deepEqual(next.g.tracks,attributes('local'))
  assert.equal(next.current.flat().filter(c=>!c.carried).length,4)
  assert.equal(next.current.flat().length,7)
 }
})
test('a hearing swap needs a blocked Diary row, replays and cannot be forged',()=>{
 const save={...begin(3,'anthony_albanese'),experiment:true}
 const {current}=play(save,sites)
 assert.equal(hearingSwap(current),undefined)
 assert.throws(()=>applySwap(current,true),/unavailable/)
 const cards=combinations(current).find(p=>cost(p)<=10)
 const order=commit(save,cards)
 order.orders[0].swap=true
 assert.throws(()=>play(order,sites),/unavailable/)
 // Drop Support to one slot through two live responses, then carry a Diary pin.
 let found=0
 for(let seed=0;seed<400&&!found;seed++){
  let s={...begin(seed,'anthony_albanese'),experiment:true}
  for(let i=0;i<18&&!found;i++){
   const state=play(s,sites)
   if(state.pending){s=reply(s,sites,2);i--;continue}
   const down=dilemmas(state.pp,state.g.tracks,i+1).find(o=>['restTeam','consult'].includes(o.id)&&!o.reason)
   const plans=combinations(state.current).filter(p=>cost(p)<=state.stamina&&p[1].id!=='rally')
   const pins=state.current[1].map((c,slot)=>({slot,id:c.id,name:c.name,c})).filter(({c})=>!c.carried&&!['forum','listen'].includes(c.id)&&!holdBlock(c,i))
   const pick=plans.find(p=>pins.some(x=>x.id!==p[1].id))
   if(hearingSwap(state.current)){
    const swapped=applySwap(state.current,true)
    const play1=combinations(swapped).find(p=>cost(p)<=state.stamina)
    assert.ok(play1)
    const next=commit(s,play1),result=play(next,sites)
    assert.equal(next.orders.at(-1).swap,true)
    assert.equal(next.orders.at(-1).ids[1],state.current[1][0].id)
    assert.equal(result.history.at(-1).cards[1].id,'listen')
    assert.deepEqual(play(JSON.parse(JSON.stringify(next)),sites),result)
    found++;break
   }
   const cardsNow=pick??plans[0]??combinations(state.current)[0]
   const pin=pins.find(x=>x.id!==cardsNow[1].id)
   s=commit({...s,queued:down?.id},cardsNow,pin&&i<18?[null,{slot:pin.slot,id:pin.id,name:pin.name},null]:undefined)
  }
 }
 assert.equal(found,1)
})
import {dilemmas} from './dilemmas.ts'
import {holdBlock} from './hand.ts'

test('a row reduced to one card always has its recovery action',()=>{
 const trio=[{},{id:'listen'},{}]
 for(const value of [1,30,31,33,34]){
  const open=value<=33,low=attributes('local',value,value)
  assert.equal(slotsAt(value)===1,open)
  assert.equal(previewEffects(low,trio,[]).success.after.support,value+(open?10:0))
  assert.equal(!localChoices(treasury('candidate'),low,5,0).find(c=>c.id==='meeting').reason,open)
  assert.equal(!nationalChoices(treasury('ALP'),attributes('national',value,value),5,0,false).find(c=>c.id==='meeting').reason,open)
  if(open)for(let seed=0;seed<40;seed++)
   assert.equal(deal(seed,5,sites,sites[0],7,[],false,0,20,[],false,true,handSlots(low))[1][0].id,'listen')
 }
})
import {nationalChoices} from './nationalDecisions.ts'
