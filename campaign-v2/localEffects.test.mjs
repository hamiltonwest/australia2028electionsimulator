import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hearing,previewEffects} from './campaignEffects.ts'
import {attributes} from './attributes.ts'
import {assess,begin,commit,play} from './cardRun.ts'
import {combinations,deal,cost} from './hand.ts'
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
test('every Unity value supports holds, redraws, a meeting and a hearing on seven stamina',()=>{
 const carry=[
  {slot:1,card:{id:'hostile',name:sites[1],cost:5,next:0}},
  {slot:2,card:{id:'rally',name:'Marathon rally',cost:6,next:-2}},
  {slot:2,card:{id:'blitz',name:'Full mobilisation',cost:5,next:-2}}
 ]
 for(let unity=1;unity<=100;unity++)for(const redraw of [0,1])for(const turn of [9,18,19]){
  const h=deal(unity,turn,sites,sites[0],7,[],true,redraw,20,carry,false,true,unity)
  assert.deepEqual(h.map(r=>r.length),[3,3,unity<=15?1:unity<=30?2:3])
  assert.equal(h[0][0].id,'rival')
  assert.equal(h.flat().filter(c=>c.carried).length,3)
  assert.equal(carry[2].card.cost,5)
  for(const hand of unity<=30?[h,assignCrew(h,'meeting')]:[h]){
   const legal=combinations(hand).filter(p=>cost(p)<=7)
   assert.ok(legal.length>=3)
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
