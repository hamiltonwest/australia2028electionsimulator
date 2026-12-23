import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {attributes,band} from './attributes.ts'
import {begin,play} from './cardRun.ts'
import {news} from './game.ts'
test('whole percentages, limits and band boundaries',()=>{
 assert.deepEqual(attributes('local',-2,111),{scope:'local',unity:1,support:100})
 assert.equal(attributes('national',73.6).unity,74)
 assert.throws(()=>attributes('local',NaN))
 assert.deepEqual([1,30,31,74,75,100].map(band),['Low','Low','Steady','Steady','High','High'])
})
test('local reload derives attributes from orders independently of polling',()=>{
 const save=begin(47,'anthony_albanese'),sites=news.map(n=>n[1])
 const a=play(save,sites),b=play(JSON.parse(JSON.stringify({...save,tracks:{unity:2}})),sites)
 assert.deepEqual(a.g.tracks,attributes('local'))
 assert.equal(a.g.shift,0)
 assert.deepEqual(b,a)
})

import {previewEffects,resolveEffects} from './campaignEffects.ts'
import {combinations,cost} from './hand.ts'
import {commit} from './cardRun.ts'
test('resolve once per source, net before caps and keep a trace',()=>{
 const before=attributes('local',2,79)
 const changes=[1,2,3].map(source=>({source:String(source),unity:-10,support:10}))
 const report=resolveEffects(before,changes)
 assert.deepEqual(report.after,attributes('local',1,99))
 assert.deepEqual(report.capped,{unity:-29,support:10})
 assert.deepEqual(resolveEffects(before,changes.reverse()).after,report.after)
 assert.throws(()=>resolveEffects(before,[changes[0],changes[0]]))
})
test('preview matches replay and the experimental switch preserves votes and the standard draws',()=>{
 const sites=news.map(n=>n[1])
 for(let seed=0;seed<100;seed++){
  const save=begin(seed,'anthony_albanese')
  const {current,g}=play(save,sites)
  const cards=combinations(current).find(p=>p[1].id==='rally'&&cost(p)<=10)
  if(!cards)continue
  const preview=previewEffects(g.tracks,cards,[])
  assert.equal(preview.success.after.support,60)
  assert.equal(preview.backfire.after.support,50)
  const normal=commit(save,cards),trial={...normal,experiment:true}
  const a=play(normal,sites),b=play(trial,sites)
  assert.deepEqual(b.history[0].effects,preview[b.history[0].success?'success':'backfire'])
  assert.deepEqual(b.g.tracks,b.history[0].effects.after)
  assert.equal(a.g.tracks.unity,50)
  // Only the beta scales its hand. This backfire or success never crosses Support 67.
  assert.deepEqual(a.current.map(r=>r.length),[3,3,3])
  assert.deepEqual(b.current.map(r=>r.length),[3,2,2])
  assert.equal(a.g.shift,b.g.shift)
  assert.deepEqual(play(JSON.parse(JSON.stringify(trial)),sites),b)
  return
 }
 assert.fail('No playable rally')
})
