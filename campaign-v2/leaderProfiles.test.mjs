import test from 'node:test'
import assert from 'node:assert/strict'
import {profiles,profileIds} from './leaderProfiles.ts'
import {good,bad,risky} from './memberEffects.ts'
import {leaderEffect,leaderWords} from './cardRun.ts'
import {cards} from './collection/catalogue.ts'
import {ticketFor} from './collection/store.ts'
import {localLeaders,homeReady} from './collection/access.ts'

test('P4.7 · every regular leader has a ticket and alternatives respect party and ownership',()=>{
 const album={owned:new Set(cards.map(c=>c.id))}
 const regular=cards.filter(c=>c.kind==='leader'&&!c.hidden)
 assert.equal(regular.length,119)
 assert.equal(profileIds.length,90)
 for(const c of cards)assert.ok(ticketFor(c,album),c.id)
 const partial={owned:new Set(['candidate:henry_pike','leader:adam_bandt'])}
 assert.equal(homeReady(partial,'Bowman'),false)
 partial.owned.add('leader:andrew_hastie')
 assert.equal(homeReady(partial,'Bowman'),true)
 assert.ok(!localLeaders('Wide Bay').includes('andrew_hastie'))
 assert.ok(localLeaders('Wide Bay').includes('angus_taylor'))
 assert.equal(localLeaders('Bradfield')[0],'campaign_manager')
 assert.ok(localLeaders('Bradfield').includes('monique_ryan'))
})

test('P4.7 · both printed triggers work and dual roles count a weakness once',()=>{
 for(const id of profileIds){
  const [,up,,down]=profiles[id]
  const [gain,x,on]=good[up], [loss,y,off]=bad[down]??risky[down]
  assert.deepEqual(leaderWords(id),[gain,loss])
  let positive=false,negative=false
  for(const v of [{id:'hall',tag:'local'},{id:'tv',tag:'media'},{id:'rival',tag:'contest'}])
  for(const d of [{id:'forum',tag:'local'},{id:'walk',tag:'local'},{id:'radio',tag:'media'},{id:'prep',tag:'rest'}])
  for(const tag of ['local','media','rest'])
  for(const repeat of [true,false]){
   const c={tag},p={v,d,c,repeat}
   const bonus=on(p)?x:0, cost=off(p)?y:0
   positive ||= bonus>0
   negative ||= cost<0
   for(const both of [true,false]){
    const {reach,odds}=leaderEffect(id,[v,d,c],repeat,both)
    assert.equal(reach,bonus+(both||down in risky?0:cost),id)
    assert.equal(odds,!both&&down in risky?cost:0,id)
   }
  }
  assert.ok(positive&&negative,id)
 }
})
