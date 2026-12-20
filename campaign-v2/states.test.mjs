import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {house,scenarios} from './house.ts'
import {stateTally,coalitionParty,stateSettings,fitText} from './states.ts'
const require=createRequire(import.meta.url)
globalThis.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),raw=window.SIM.DATA,data=engine.prepare(raw)
test('state summaries add up to the national forecast in every scenario',()=>{
 for(const scenario in scenarios){
  const h=house(data,engine.count,'Dickson',0,undefined,scenario),states=stateTally(h,raw.seats),total={}
  for(const s of states){
   assert.equal(s.lines.reduce((n,l)=>n+l.seats,0),s.total)
   for(const l of s.lines){const p=['LIB','NAT','LNP','CLP'].includes(l.party)?'COA':l.party;total[p]=(total[p]??0)+l.seats}
  }
  assert.equal(states.reduce((n,s)=>n+s.total,0),150)
  assert.deepEqual(total,h.tally)
 }
})
test('Coalition seats are split by party room',()=>{
 const seat=n=>raw.seats.find(s=>s.n===n),party=n=>coalitionParty(seat(n).st,seat(n).b)
 assert.deepEqual(['New England','Gippsland','Hume','Dickson','Solomon','Durack','Barker'].map(party),['NAT','NAT','LIB','LNP','CLP','LIB','LIB'])
})

test('summary text lands wholly on its state when there is room',()=>{
 // An L-shaped state: the middle of its box is mostly sea.
 const w=120,h=100,land=new Int8Array(w*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)land[y*w+x]=x<60||y>=70?1:0
 const at=fitText(land,w,h,[[30,16],[50,14],[50,14]])
 assert.ok(at.cover>.985&&at.x+25<=60)
 assert.ok(fitText(land,w,h,[[110,16],[110,14],[110,14]]).cover<.985)
 const s=stateSettings([{party:'ALP',name:'Labor',colour:'',seats:21},{party:'IND',name:'Independent',colour:'',seats:1}])
 assert.deepEqual([s[0],s.at(-1)],[['21 Labor','1 Independent'],['21 ALP, 1 IND']])
})
