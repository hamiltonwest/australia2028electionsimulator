import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {house,scenarios} from './house.ts'
import {stateTally,chipRows,fitText} from './states.ts'
import {coalitionParty,official,solid,tint} from './partyColours.ts'
import {readFileSync} from 'node:fs'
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
 for(const n of [1,2,3,4,5,6,7]){
  const lines=Array.from({length:n},(_,i)=>({party:'P'+i,name:'P'+i,seats:n-i}))
  for(const rows of chipRows(lines))assert.deepEqual(rows.flat(),lines)
  assert.ok(chipRows(lines)[0].length<=2)
 }
})

test('party colours match the main simulator',()=>{
 const css=readFileSync('../assets/css/site.css','utf8').match(/:root\{([\s\S]*?)\n\}/)[1],app=readFileSync('../assets/js/app.js','utf8')
 for(const [party,name] of Object.entries({ALP:'alp',COA:'coa',LIB:'coa',NAT:'nat',GRN:'grn',ON:'on',IND:'ind',KAP:'kap',CSA:'csa',XEN:'xen'}))
  assert.equal(official[party].toLowerCase(),css.match(new RegExp('--'+name+':(#\\w+)'))[1].toLowerCase(),party)
 for(const party of ['LNP','CLP'])assert(app.includes(party+':[')&&app.slice(app.indexOf('const COASUB')).split('\n')[0].includes(official[party]),party)
 // Washed out, and still different from each other on the map and in the pie.
 for(const shade of [solid,tint]){const all=Object.keys(official).filter(p=>p!=='COA').map(shade);assert.equal(new Set(all).size,all.length)}
 const light=h=>[1,3,5].reduce((n,i)=>n+parseInt(h.slice(i,i+2),16),0)
 assert(light(solid('OTH'))<light(solid('IND'))&&light(solid('LNP'))>light(solid('LIB')))
})
