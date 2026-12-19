import {test} from 'node:test'
import assert from 'node:assert/strict'
import {attributes} from './attributes.ts'
import {deal,dealtId,checkKeeps} from './hand.ts'
import {localHand} from './localDecisions.ts'
import {previewEffects} from './campaignEffects.ts'
import {news} from './game.ts'
const sites=news.map(n=>n[1])
const raw=deal(1,3,sites,sites[0],10,[],false,0,20)
test('reserves cost 20 after ordinary movement, reproduce exactly and protect held cards',()=>{
 const high=attributes('local',75,74)
 const project=(slot,hand=raw)=>localHand(hand,high,4,1,[],[0,1,slot],'relief')
 const a=project(0),b=project(1)
 assert.equal(a.offers.length,1)
 assert.equal(a.hand[2][0].id,b.hand[2][1].id)
 assert.equal(dealtId(a.hand[2][0]),raw[2][0].id)
 const orig=raw[2][0]
 assert.throws(()=>checkKeeps(raw,a.hand.map(row=>row[0]),[null,null,{slot:0,id:orig.id,name:orig.name}],3))
 const held=structuredClone(raw)
 held[2][0].carried=true
 assert.ok(project(0,held).offers[0].reason)
 assert.deepEqual(project(0,held).hand,held)
 assert.equal(localHand(raw,attributes('local',74,74),4,1,[],[0,0,0]).offers.length,0)
 const report=previewEffects(high,[{},{id:'rally'},{id:'blitz'}],[],undefined,'relief').success
 assert.equal(report.after.unity,35)
 assert.equal(report.after.support,84)
})
test('host replaces only a fresh diary card and cannot duplicate a hearing',()=>{
 const h=structuredClone(raw)
 h[1]=[{id:'radio'},{id:'rally'},{id:'walk'}]
 const tracks=attributes('local',30,75)
 const {hand}=localHand(h,tracks,4,1,[],[1,1,1],'host')
 assert.equal(hand[1][1].id,'listen')
 assert.equal(hand[1][1].original,'rally')
 assert.ok(localHand(hand,tracks,4,1,[],[1,1,1],'host').offers[0].reason)
})
