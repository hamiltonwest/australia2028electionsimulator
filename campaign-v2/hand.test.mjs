import {test} from 'node:test'
import assert from 'node:assert/strict'
import {deal,combinations,cost,nextStamina,isForum} from './hand.ts'
import {news} from './game.ts'
const sites=news.map(n=>n[1])
test('stamina resets, does not bank unused points, and caps adjustments',()=>{
 const cards=(...x)=>x.map(next=>({next}))
 assert.equal(nextStamina(cards(0,0,0)),10)
 assert.equal(nextStamina(cards(2,3,2)),15)
 assert.equal(nextStamina(cards(0,-2,-2)),7)
 assert.equal(nextStamina(cards(2,-2,2)),12)
})
test('all sampled hands retain the rival, three legal plays and an affordable promise',()=>{
 for(let seed=0;seed<200;seed++){
  let previous=[]
  for(let turn=0;turn<10;turn++){
   const h=deal(seed,turn,sites,sites[0],7,previous,true)
   assert.equal(h[0][0].name,sites[0])
   for(const row of h)assert.equal(new Set(row.map(c=>c.name)).size,3)
   const legal=combinations(h).filter(p=>cost(p)<=7)
   assert.ok(legal.length>=3&&legal.some(p=>isForum(p[1])))
   assert.ok(!h.flat().some(c=>turn===9&&c.next>0))
   assert.ok(!h.flat().some(c=>c.next&&previous.some(last=>last.id===c.id)))
   previous=legal[0]
  }
 }
})
