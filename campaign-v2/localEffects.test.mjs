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
