import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve,start,news,primary} from './game.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
require('../assets/js/booths-2025.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
test('scenario venues and preference outcomes',()=>{
 for(const strategy of ['responsive','fundraise']){
  let g=start()
  for(const [,venue,issue] of news){
   assert.ok(window.BOOTHS2025.Dickson.b.some(b=>b[5]===venue&&b[4]===1))
   const plan={venue,action:strategy==='responsive'?issue:2,team:1}
   const next=resolve(g,plan)
   assert.deepEqual(next,resolve(JSON.parse(JSON.stringify(g)),plan))
   assert.ok(Math.abs(primary(next).reduce((a,b)=>a+b)-100)<1e-8)
   g=next
  }
  const [a,b]=engine.count(primary(g),1,1,data,{coaON:data.coaON,dLG:0,dCoa:0},false,8).t
  assert.equal(a>b,strategy==='responsive')
  assert.throws(()=>resolve(g,{action:0,team:0,venue:'Warner'}))
 }
})
test('cannot spend more power than available',()=>{
 assert.throws(()=>resolve({...start(),power:1},{action:0,team:0,venue:'Warner'}))
})
