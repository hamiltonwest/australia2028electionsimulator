// Deterministic projections. Draw only, never touch a player's collection.
import {cards} from './collection/catalogue.ts'
import {draw,completesTicket} from './collection/draw.ts'
import {payout,costs} from './collection/rewards.ts'
let seed=4400
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const kind of ['candidate','leader']){
 const groups=[...new Set(cards.filter(c=>c.kind===kind).map(c=>c.pool))]
 for(const key of groups){
  let ready=0,dupes=0
  for(let i=0;i<500;i++){
   const owned=new Set(['candidate:richard_marles','leader:anthony_albanese'])
   for(let j=0;j<5;j++){
    const result=draw(kind,key,owned,random)
    if(j===0&&result.some(c=>completesTicket(c,owned)))ready++
    for(const c of result){if(owned.has(c.id))dupes++;owned.add(c.id)}
   }
  }
  console.log(key,kind,kind==='candidate'?ready/5+'% first playable':'', (100*dupes/7500).toFixed(1)+'% duplicates in first five packs')
 }
}
for(const won of [false,true])for(const goal of [false,true]){
 const {dust,tokens}=payout({won,goal})
 console.log({won,goal,dust,tokens,runsToVault:Math.ceil(costs.vault/dust)})
}
