// Playing for any party: whose seat it is, whose vote moves, and whose name is on it.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {files} from './allSeats.mjs'
const require=createRequire(import.meta.url)
globalThis.location={search:'?effects=1'};globalThis.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const {sideOf,speak,ballotParty,foeOf,groupOf}=await import('./sides.ts'),{house,shareOf,shareTable,onlySeat}=await import('./house.ts')
const {homes,leadersOf}=await import('./progress.ts'),{otherSeats}=await import('./members.ts'),{leaders}=await import('./calendar.ts'),{partyWord}=await import('./partyColours.ts')
const seats=Object.keys(otherSeats)
test('the opened seats cover every party with a member in the House',()=>{
 assert.deepEqual([...new Set(seats.map(sideOf))].sort(),['COA','CSA','GRN','IND','KAP','ON','XEN'])
 for(const seat of seats)for(const id of leadersOf(seat))assert(leaders[id],seat+' '+id)
})
test('a local gain always helps the party being played, in every scenario',()=>{
 for(const seat of seats){
  const side=sideOf(seat),d=onlySeat(data,seat)
  for(const scenario of ['blues','recovers','rebirth']){
   const at=[-10,-6,-3,0,3,6,10].map(p=>house(d,engine.count,seat,p,undefined,scenario,undefined,undefined,side).local),t=shareTable(at,side)
   for(let k=1;k<t.length;k++)assert(t[k]>t[k-1],seat+' '+scenario+' '+t.map(x=>x.toFixed(1)))
   assert(Math.abs(t[3]-shareOf(at[3],side))<1e-9,seat+' keeps its real starting share')
   assert.notEqual(foeOf(at[3],side),groupOf(side),seat)
  }
 }
})
test('Labor’s own numbers do not depend on the new rules',()=>{
 for(const seat of ['Hotham','Dickson','Wills']){
  const a=house(onlySeat(data,seat),engine.count,seat,2,undefined,'blues').local,b=house(onlySeat(data,seat),engine.count,seat,2,undefined,'blues',undefined,undefined,'ALP').local
  assert.deepEqual(a,b);assert.equal(speak('Labor’s primary. Labor gains.',seat),'Labor’s primary. Labor gains.')
 }
})
test('campaign prose names the player’s party, and party codes never reach the page',()=>{
 for(const seat of seats){const t=speak('Labor gains ground. Voters like Labor’s plan. Labor primary +0.3.',seat);assert(!/Labor/.test(t),t);assert(/^[A-Z]/.test(t),t)}
 assert.equal(ballotParty('Bowman'),'LNP');assert.equal(partyWord('GVIC'),'Greens');assert.equal(partyWord('LP'),'Liberal');assert.equal(partyWord('ON'),'One Nation')
})
