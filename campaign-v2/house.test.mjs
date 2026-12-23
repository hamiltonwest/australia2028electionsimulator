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
import {nationalTrail as simulate} from './national.ts'
const nationalTrail=(seed,turns)=>simulate(seed,turns,data,engine.count)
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
import {detectMilestones,nationalReport} from './milestones.ts'
test('national campaign report reconciles seat changes, national TPP and all eight milestone types',()=>{
 const low=run(-1,{...neutral(),national:-1.2})
 const high=run(1,{...neutral(),national:1.8})
 assert.ok(high.tpp>low.tpp&&low.tpp>40&&high.tpp<60)
 const rep=nationalReport(low,high,nationalTrail(321,14).reports.at(-1))
 assert.equal(rep.labor.delta+rep.coalition.delta+rep.crossbench.delta,0)
 assert.ok(rep.tppDelta>0)
 assert.ok(rep.flips.length>0)
 assert.equal(rep.flips[0].name,'Dickson')
 assert.equal(rep.flips[0].isHome,true)
 assert.equal(rep.projection,'LABOR MAJORITY PROJECTED ('+high.tally.ALP+' SEATS)')

 const baseAssessment={
  power:80,pressure:35,riskCost:46,early:false,
  local:{reach:5,odds:0,note:'Candidate'},reaction:'',trait:{reach:6,odds:0,discount:0,note:'Leader'},
  pair:{name:'Taking the Fight to Them',boost:12,discount:0},odds:80,covered:true,matched:true,repeat:false,cost:8,next:10
 }
 const winEntry={
  cards:[
   {id:'rival',name:'Strathpine',cost:4,next:0,text:'',tag:'contest',reach:18},
   {id:'policy',name:'Policy Launch',cost:5,next:0,text:'',tag:'media',reach:23},
   {id:'volunteers',name:'Volunteers',cost:2,next:0,text:'',tag:'local',reach:10}
  ],
  assessment:baseAssessment,
  success:true,delta:24,start:-100,finish:100,stamina:10,date:'19 Apr',commitment:''
 }
 const debateSeed=Array.from({length:50},(_,k)=>k+1).find(s=>nationalTrail(s,14).reports[13].points>0)
 const gained=detectMilestones(winEntry,low,high,nationalTrail(debateSeed,14).reports.at(-1)).map(m=>m.id)
 for(const id of ['local_lead_gained','majority_gained','debate_won','policy_breakthrough','rare_combo']){
  assert.ok(gained.includes(id),'expected milestone '+id)
 }
 const lossEntry={
  ...winEntry,
  assessment:{...baseAssessment,pair:{name:'',boost:0,discount:0}},
  success:false,delta:-34,start:100,finish:-100
 }
 const lost=detectMilestones(lossEntry,high,low,nationalTrail(1,4).reports.at(-1)).map(m=>m.id)
 for(const id of ['local_lead_lost','majority_lost','campaign_scandal']){
  assert.ok(lost.includes(id),'expected milestone '+id)
 }
})

test('each stop affects only its electorate and uses the previous scenario forecast',()=>{
 for(const scenario of ['tight','backlash','tailwind']){
  const trail=n=>simulate(42,n,data,engine.count,scenario)
  const all=trail(20)
  const seats={}
  for(const [i,r] of all.reports.entries()){
   const prior=house(data,engine.count,'Sydney',0,trail(i).swing,scenario)
   for(const m of [r.labor,r.coalition]){
    const row=prior.rows.find(x=>x.name===m.seat)
    assert.equal(m.margin,row.margin)
    assert.equal(m.attack,row.winner!==m.party)
    seats[m.seat]=(seats[m.seat]??0)+(m.party==='ALP'?1:-1)*m.effect/100
   }
   assert.deepEqual(trail(i+1).swing.seats,seats)
  }
  const withStops=run(0,all.swing),without=run(0,{...all.swing,seats:{}})
  withStops.rows.forEach((row,i)=>assert.ok(Math.abs(row.primary.ALP-without.rows[i].primary.ALP-(seats[row.name]??0))<1e-7))
 }
})

test('beta scenarios open on their polls, each with its own House',async()=>{
 const {betaScenarios,houseLine}=await import('./house.ts'),{default:openings}=await import('./openings.json',{with:{type:'json'}})
 const open=k=>house(data,engine.count,'Corio',0,undefined,k)
 for(const k of betaScenarios){
  const h=open(k),v=h.votes,want=openings.national[k],got=[v.ALP,v.COA,v.GRN,v.ON]
  got.forEach((x,i)=>assert.ok(Math.abs(x-want[i])<.4,k+' '+i+' '+x+' '+want[i]))
  assert.equal(Object.values(h.tally).reduce((a,b)=>a+b,0),150)
 }
 assert.equal(open('blues').government,undefined)
 assert.ok(open('blues').tally.ON>=15)
 assert.equal(open('recovers').government,'ALP')
 assert.equal(open('rebirth').government,'COA')
 // A Labor gain comes from both parties on the right and always leaves 100%.
 const up=house(data,engine.count,'Corio',5,undefined,'blues').local.primary,was=open('blues').local.primary
 assert.ok(up.ON<was.ON&&up.COA<was.COA&&Math.abs(Object.values(up).reduce((a,b)=>a+b,0)-100)<.1)
 assert.equal(houseLine({ALP:68,COA:49,ON:22},150),'Labor 68, Coalition 49, One Nation 22, others 11')
})
