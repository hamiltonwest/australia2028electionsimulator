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
