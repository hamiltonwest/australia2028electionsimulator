import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {leadership,challengers,roles,terms} from './leadership.ts'
import {combinations,dealtId} from './hand.ts'
import {itinerary} from './tour.ts'
import {openingDesk} from './federalAI.ts'
import {DAYS} from './days.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA),defaults=engine.htvDefault(data)
const run=s=>leadership(s,data,engine.count,defaults)
const base=(leader,more={})=>({experiment:true,rules:'new',party:challengers[leader].side,scenario:'blues',seed:77,leader,orders:[],...more})
function finish(save,days=DAYS){
 save=structuredClone(save);let s=run(save)
 for(let i=0;i<days;i++){
  const plan=combinations(s.tour.hand).map(c=>({c,t:itinerary(s.tour,s.result,s.desk,c)})).find(x=>x.t.spent<=s.tour.stamina)
  save.orders.push({seat:plan.c[0].name,action:plan.t.action,play:{ids:plan.c.map(dealtId)}});s=run(save)
 }
 return s
}
test('Every challenger can lead all 21 days from their own seat',()=>{
 for(const id of Object.keys(challengers)){const s=finish(base(id));assert.equal(s.reports.length,DAYS);assert.equal(s.result.local.name,challengers[id].home)}
})
test('The new leader’s traits apply and the usual leader’s don’t',()=>{
 const desk=openingDesk(),go=(who,action,recent=[])=>terms(who,{...desk,recent},1,{seat:'Dickson',action})
 assert(go(challengers.jim_chalmers,1).gain>go({...roles.ALP,fx:{}},1).gain);assert.equal(go(challengers.jim_chalmers,0).gain,go({...roles.ALP,fx:{}},0).gain)
 assert.equal(go(challengers.jim_chalmers,2).risk,go(roles.ALP,2).risk+10)
 const s=finish(base('jim_chalmers'),5);for(const r of s.reports)assert(!r.labor.traits.some(t=>/Incumbency|Third-Term/.test(t)))
})
test('The opening is applied once, to the right side',()=>{
 const opening={unity:33,support:67,power:35,swing:1.4,room:9},s=run(base('jim_chalmers',{opening})),plain=run(base('jim_chalmers'))
 assert.equal(s.tracks.unity,33);assert.equal(s.tracks.support,67);assert.equal(s.pp.balance,35);assert.deepEqual(s.tour.slots??s.tour.hand.map(r=>r.length),[3,3,1])
 assert(s.result.tpp>plain.result.tpp+.5);assert.equal(s.rivalTracks.unity,50)
 const later=finish(base('jim_chalmers',{opening}),1);assert(Math.abs(later.polls[0].tpp-s.result.tpp)<1e-9)
 const coa=run(base('andrew_hastie',{opening}));assert(coa.result.tpp<run(base('andrew_hastie')).result.tpp)
})
test('Bad leaders and openings are refused, and the usual leaders are unchanged',()=>{
 assert.throws(()=>run({...base('jim_chalmers'),party:'COA'}));assert.throws(()=>run({...base('jim_chalmers'),leader:'nobody'}))
 for(const o of [{unity:0,support:50,power:40,swing:0},{unity:50,support:50,power:40,swing:9}])assert.throws(()=>run(base('jim_chalmers',{opening:o})))
 const {leader,...usual}=base('jim_chalmers');assert.throws(()=>run({...usual,opening:{unity:50,support:50,power:40,swing:0}}))
 assert.equal(run(usual).tracks.unity,50);assert.equal(run(usual).result.local.name,'Grayndler')
})
test('Promises and what you carry in are settled once during the election',()=>{
 const opening={unity:50,support:50,power:40,swing:1,fade:.6,mods:[{id:'debts'},{id:'divided'}],tasks:[{id:'state',kind:'state',state:'TAS',name:'x',about:'x',need:2,by:3}]}
 const a=finish(base('jim_chalmers',{opening}),4),b=finish(base('jim_chalmers',{opening:{...opening,tasks:[],mods:[]}}),4)
 assert.equal(a.promises.length,1);assert(a.promises[0].done||a.promises[0].missed===3);assert.notEqual(a.tracks.unity,b.tracks.unity)
 assert.equal(a.pp.entries.filter(e=>e.source==='leadership').length,4)
 const late=finish(base('jim_chalmers',{opening}),8),kept=finish(base('jim_chalmers',{opening:{...opening,fade:undefined}}),8);assert(kept.result.tpp>late.result.tpp)
 assert.throws(()=>run(base('jim_chalmers',{opening:{...opening,mods:[{id:'nope'}]}})))
})
