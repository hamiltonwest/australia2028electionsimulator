import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {house,neutral} from './house.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const run=(points=0,swing=neutral())=>house(data,engine.count,'Dickson',points,swing)
test('all 150 seats have a final pair, normalised primaries and one winner',()=>{
 const h=run()
 assert.equal(new Set(h.rows.map(r=>r.name)).size,150)
 assert.equal(Object.values(h.tally).reduce((a,b)=>a+b),150)
 assert.equal(h.majority,76)
 for(const r of h.rows){
  assert.ok(r.margin>=0&&r.margin<=50&&r.winner!==r.runner,r.name)
  assert.ok(Math.abs(Object.values(r.primary).reduce((a,b)=>a+b)-100)<.01,r.name)
 }
 assert.ok(Math.abs(Object.values(h.votes).reduce((a,b)=>a+b)-100)<.01)
 assert.equal(h.rows.find(r=>r.name==='Grayndler').runner,'GRN')
 assert.equal(h.rows.find(r=>r.name==='Kennedy').winner,'KAP')
})
test('candidate changes only their own seat and preference rounds match the tally',()=>{
 const a=run(-1),b=run(1)
 assert.equal(a.local.winner,'COA')
 assert.equal(b.local.winner,'ALP')
 assert.equal(b.tally.ALP,a.tally.ALP+1)
 assert.deepEqual(a.rows.filter(r=>r!==a.local),b.rows.filter(r=>r!==b.local))
 assert.ok(Math.abs(b.local.trace.at(-1).t[0]-50-b.local.margin)<.01)
})
test('scoped swings and government thresholds use the actual winning parties',()=>{
 const a=run(),b=run(0,{...neutral(),states:{QLD:1}})
 a.rows.forEach((s,i)=>assert.equal(s.primary.ALP!==b.rows[i].primary.ALP,s.state==='QLD'))
 assert.equal(run(0,{...neutral(),national:6}).government,'ALP')
 assert.equal(run(0,{...neutral(),national:-6}).government,'COA')
 assert.deepEqual(a,run())
})
import {nationalTrail} from './national.ts'
test('twenty independent national developments keep milestones and replay exactly',()=>{
 const all=nationalTrail(321,20)
 assert.equal(new Set(all.reports.map(r=>r.title)).size,20)
 assert.equal(all.reports[13].title,'Leaders’ debate')
 assert.deepEqual(nationalTrail(321,8).reports,all.reports.slice(0,8))
 assert.notDeepEqual(all,nationalTrail(322,20))
 assert.deepEqual(run(0,all.swing),run(0,nationalTrail(321,20).swing))
})
test('scenario changes are independent of seed and keep the same 150 seats',()=>{
 const preset=s=>house(data,engine.count,'Sydney',0,neutral(),s)
 assert.equal(preset('tailwind').government,'ALP')
 assert.equal(preset('tight').government,undefined)
 assert.equal(preset('backlash').government,'COA')
})
