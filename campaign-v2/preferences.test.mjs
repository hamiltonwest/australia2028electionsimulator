import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {house} from './house.ts'
import {deals,followFrom,honour,honours,overrides,rivalReply} from './preferences.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const defaults=engine.htvDefault(data)
const share=(seat,cards)=>{const l=house(data,engine.count,seat,0,undefined,'tight',cards).local;return l.winner==='ALP'?50+l.margin:50-l.margin}

test('a deal moves your card into the place its terms need, and nothing else',()=>{
 const o=defaults[0]
 for(const deal of Object.keys(deals)){const n=honour(deal,o);assert.ok(honours(deal,n),deal);assert.deepEqual([...n].sort(),[...o].sort())}
 assert.equal(honour('greens',o)[0],2)
 const on=honour('onenation',o);assert.ok(on.indexOf(3)<on.indexOf(2))
})
test('booth coverage runs from −4 points at no standing to +6 at full standing',()=>{
 assert.equal(followFrom([],6),-.04)
 assert.equal(followFrom([3,3,3,3,3,3],6),.06)
 assert.equal(followFrom([3,0],2),.01)
})
test('an open ticket with no rival deal changes nothing; deals move the seat the expected way',()=>{
 for(const seat of ['Dickson','Corio','Grayndler']){
  const base=share(seat)
  assert.ok(Math.abs(share(seat,overrides({deal:'open',o:defaults[0]},defaults,null))-base)<1e-9,seat)
  const greens=share(seat,overrides({deal:'greens',o:honour('greens',defaults[0])},defaults,null))
  // In a Labor v Greens seat the Greens are never excluded, so their card never counts.
  if(seat==='Grayndler')assert.ok(Math.abs(greens-base)<.05,seat);else assert.ok(greens>base,seat+' Greens Swap helps Labor')
  if(seat!=='Grayndler')assert.ok(share(seat,overrides({deal:'open',o:defaults[0]},defaults,'onenation'))<=base,seat+' a Coalition–One Nation deal does not help Labor against the Coalition')
 }
})
test('the rival reply is seeded and never a One Nation deal after a One Nation Exchange',()=>{
 for(let seed=0;seed<200;seed++){
  assert.equal(rivalReply(seed,'greens'),rivalReply(seed,'greens'))
  assert.notEqual(rivalReply(seed,'onenation'),'onenation')
 }
})
