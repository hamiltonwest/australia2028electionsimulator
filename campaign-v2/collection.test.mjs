import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {manifest} from './collection/generate.mjs'
import {cards,classic,byId,editions,pool} from './collection/catalogue.ts'
import {collection} from './collection.mjs'
import data from './collection/catalogue.json' with {type:'json'}

test('P4 · the committed catalogue matches all source cards, traits, credits and original numbers',()=>{
 assert.deepEqual(data,JSON.parse(JSON.stringify(manifest)))
 assert.equal(byId.size,266)
 assert.equal(new Set(cards.map(c=>c.number)).size,266)
 assert.equal(classic.size,116)
 for(const card of cards){
  assert.ok(card.art.credit&&existsSync(new URL('../'+card.art.src,import.meta.url)),card.id)
  assert.ok(card.traits.length===4&&card.traits.every(Boolean),card.id)
  if(card.kind!=='candidate')assert.equal(+card.number,collection[card.person].number)
 }
 assert.equal(cards.filter(c=>!c.adapted).length,64)
 assert.deepEqual(editions('bob_katter').map(c=>c.kind),['vault','candidate'])
})
test('P4 · every edition belongs to its own pack family',()=>{
 for(const [kind,sizes] of Object.entries({
  candidate:{NSW:46,VIC:38,QLD:30,WA:16,SA:10,TAS:5,ACT:3,NT:2},
  leader:{ALP:30,LIB:28,NAT:16,GRN:12,ONP:5,IND:7},
  vault:{ALP:5,LIB:5,NAT:4,GRN:1,KAP:1,DEM:2}
 }))for(const [key,size] of Object.entries(sizes))assert.equal(pool(kind,key).length,size,key)
})
