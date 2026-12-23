import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {attributes} from './attributes.ts'
import {deal,dealtId,checkKeeps} from './hand.ts'
import {localHand} from './localDecisions.ts'
import {previewEffects} from './campaignEffects.ts'
import {news} from './game.ts'
const sites=news.map(n=>n[1])
const raw=deal(1,3,sites,sites[0],10,[],false,0,20)
test('reserves cost 20 after ordinary movement, reproduce exactly and protect held cards',()=>{
 const high=attributes('local',75,74)
 const project=(slot,hand=raw)=>localHand(hand,high,4,1,[],[0,1,slot],'relief')
 const a=project(0),b=project(1)
 assert.equal(a.offers.length,1)
 assert.equal(a.hand[2][0].id,b.hand[2][1].id)
 assert.equal(dealtId(a.hand[2][0]),raw[2][0].id)
 const orig=raw[2][0]
 assert.throws(()=>checkKeeps(raw,a.hand.map(row=>row[0]),[null,null,{slot:0,id:orig.id,name:orig.name}],3))
 const held=structuredClone(raw)
 held[2][0].carried=true
 assert.ok(project(0,held).offers[0].reason)
 assert.deepEqual(project(0,held).hand,held)
 assert.equal(localHand(raw,attributes('local',74,74),4,1,[],[0,0,0]).offers.length,0)
 const report=previewEffects(high,[{},{id:'rally'},{id:'blitz'}],[],undefined,'relief').success
 assert.equal(report.after.unity,35)
 assert.equal(report.after.support,84)
})
test('host replaces only a fresh diary card and cannot duplicate a hearing',()=>{
 const h=structuredClone(raw)
 h[1]=[{id:'radio'},{id:'rally'},{id:'walk'}]
 const tracks=attributes('local',30,75)
 const {hand}=localHand(h,tracks,4,1,[],[1,1,1],'host')
 assert.equal(hand[1][1].id,'listen')
 assert.equal(hand[1][1].original,'rally')
 assert.ok(localHand(hand,tracks,4,1,[],[1,1,1],'host').offers[0].reason)
})

import {readTour} from './tour.ts'
import {nationalChoices} from './nationalDecisions.ts'
import {treasury} from './politicalPower.ts'
test('national choices cannot substitute PP, waive unnecessary travel or replace a carried diary',()=>{
 const tracks=attributes('national',75,75)
 const book=treasury('COA')
 book.balance=0
 assert.deepEqual(nationalChoices(book,tracks,10,0,false).filter(o=>!o.reason).map(o=>o.price),['20 Party Unity','20 Public Confidence'])
 const poll={rows:[{name:'Sydney',state:'NSW'},{name:'Perth',state:'WA'}]}
 const desk={recent:[],funds:6}
 const hand=structuredClone(raw)
 hand[0][0].name='Perth'
 hand[1]=[{name:'Walking',id:'walk',tag:'local',reach:5,cost:2,next:0}]
 hand[2]=[{id:'phones',tag:'local',cost:3,next:0,reach:10}]
 const tour={hand,origin:'Sydney',tracks,stamina:9}
 const ids=hand.map(row=>row[0].id)
 const play=decision=>readTour(tour,poll,desk,{ids,decision},9).trip
 assert.equal(play('cover').spent,9)
 tour.stamina=12
 assert.throws(()=>play('cover'))
 const forum=play('hearing')
 assert.equal(forum.cards[1].id,'forum')
 assert.equal(forum.spent,12)
 assert.equal(previewEffects(tracks,forum.cards,[],undefined,'hearing').success.after.support,55)
 tour.tracks=attributes('national',74,74)
 assert.throws(()=>play('hearing'))
 tour.tracks=tracks
 hand[1][0].carried=true
 assert.throws(()=>play('hearing'))
})
import {begin,play,commit,reply} from './cardRun.ts'
import {combinations,cost,combo} from './hand.ts'
import {localEffect} from './nominees.ts'
test('trait price and media changes apply only to the matching role and band',()=>{
 const price=(party,id,u,s)=>nationalChoices(treasury(party),attributes('national',u,s),5,2,true).find(c=>c.id===id).cost
 assert.equal(price('ALP','summit',20,75),30)
 assert.equal(price('ALP','summit',21,75),35)
 assert.equal(price('COA','summit',20,75),35)
 assert.equal(price('COA','digital',20,75),25)
 assert.equal(price('COA','digital',20,74),30)
 const cards=[{},{tag:'media'},{}]
 assert.equal(localEffect('ali_france',cards,false,true).odds,-5)
 assert.equal(localEffect('ali_france',cards,false,false).odds,-10)
})
test('Packed Hall can exchange reach once for Support while keeping the discount',()=>{
 for(let seed=0;seed<500;seed++){
  let save={...begin(seed,'anthony_albanese','ali_france'),experiment:true}
  const first=play(save,sites)
  const forum=combinations(first.current).find(p=>p[1].id==='forum'&&cost(p)<=10)
  if(!forum)continue
  save=commit(save,forum,undefined,true)
  if(play(save,sites).pending)save=reply(save,sites,2)
  const next=play(save,sites)
  const cards=combinations(next.current).find(p=>combo(p).name==='Packed Hall'&&cost(p)<=next.stamina)
  if(!cards)continue
  const normal=play(commit(save,cards),sites)
  const saved=commit(save,cards,undefined,false,true)
  const trade=play(JSON.parse(JSON.stringify(saved)),sites)
  const a=normal.history.at(-1).assessment,b=trade.history.at(-1).assessment
  assert.equal(a.power-b.power,9)
  assert.equal(a.cost,b.cost)
  assert.equal(trade.g.tracks.support-normal.g.tracks.support,10)
  assert.deepEqual(trade.g.tracks,play(saved,sites).g.tracks)
  return
 }
 assert.fail('No eligible hand found')
})

import {dilemmas} from './dilemmas.ts'
test('time-limited dilemmas use their own replayable schedule and present opposing responses',()=>{
 const schedules=new Set()
 for(let seed=0;seed<32;seed++){
  const book=treasury('candidate',seed)
  const turns=[]
  for(let turn=1;turn<=20;turn++){
   const opts=dilemmas(book,attributes('local'),turn)
   if(!opts.length)continue
   assert.equal(opts.length,2)
   assert.deepEqual(opts,dilemmas(book,attributes('local'),turn))
   assert.ok(turn-(turns.at(-1)??0)>=3)
   turns.push(turn)
   const effects=opts.map(o=>previewEffects(attributes('local'),[{},{},{}],[],undefined,o.id).success.after)
   assert.ok(effects[0].unity>50&&effects[0].support<50)
   assert.ok(effects[1].unity<50&&effects[1].support>50)
  }
  assert.equal(turns.length,4)
  schedules.add(turns.join())
 }
 assert.ok(schedules.size>2)
})
test('a dilemma expires and committed decisions replay once with the advertised trade',()=>{
 let save={...begin(5,'anthony_albanese'),experiment:true}
 for(let i=0;i<5;i++){
  if(play(save,sites).pending)save=reply(save,sites,2)
  const {g,current,stamina,pp}=play(save,sites)
  const cards=combinations(current).filter(p=>cost(p)<=stamina).sort((a,b)=>cost(a)-cost(b))[0]
  const options=dilemmas(pp,g.tracks,i+1)
  if(!options.length){
   assert.throws(()=>play(commit({...save,queued:'extend'},cards),sites))
   save=commit(save,cards)
  }else{
   const selected=options[0].id
   const next=commit({...save,queued:selected},cards)
   const result=play(next,sites)
   assert.equal(result.pp.entries.filter(e=>e.decision===selected).length,1)
   assert.equal(result.history.at(-1).effects.changes.filter(c=>c.source===selected).length,1)
   assert.deepEqual(play(JSON.parse(JSON.stringify(next)),sites),result)
   return
  }
 }
 assert.fail('No opportunity')
})

test('a purchased forum can also fulfil a previous state hearing',()=>{
 const before=attributes('national',60,75)
 const kept={support:10,note:'NSW hearing kept',next:0}
 const report=previewEffects(before,[{},{id:'forum'},{}],[],kept,'hearing')
 for(const outcome of Object.values(report)){
  assert.equal(outcome.after.support,65)
  assert.equal(outcome.changes.length,2)
 }
})
