// Spend only on incomplete pools, small jurisdictions first so their national slots help.
import {draw} from './collection/draw.ts'
import {pool} from './collection/catalogue.ts'
import {dustFor} from './collection/profile.ts'
import {costs,payout} from './collection/rewards.ts'
let seed=4500
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const stats=[]
for(let i=0;i<1000;i++){
 const owned=new Set(['leader:anthony_albanese','candidate:richard_marles'])
 let tokens=-1,dust=0,packs=0
 for(const [kind,keys] of [['candidate','NT ACT TAS SA WA QLD VIC NSW'],['leader','ALP LIB NAT GRN ONP IND']]){
  for(const key of keys.split(' ')){
   const group=pool(kind,key)
   while(group.some(c=>!owned.has(c.id))){
    const ids=draw(kind,key,owned,random).map(c=>c.id)
    tokens+=costs[kind];packs++
    dust+=dustFor(ids,owned).totalDust
    ids.forEach(id=>owned.add(id))
   }
  }
 }
 if(owned.size!==248)throw Error('Incomplete')
 const row={packs,tokens,dust}
 for(const [name,cases] of Object.entries({finish:[[false,false]],win:[[true,false]],goal:[[true,true]],mixed:[[true,true],[false,false]]})){
  let t=0,d=dust,n=0
  while(t<tokens||d<18*costs.vault){
   const [won,goal]=cases[n%cases.length],reward=payout({won,goal})
   t+=reward.tokens;d+=reward.dust;n++
   if(t>=tokens)row[name+'Regular']??=n
  }
  row[name]=n
 }
 stats.push(row)
}
for(const key in stats[0]){
 const series=stats.map(r=>r[key]).sort((a,b)=>a-b)
 console.log(key,...[100,500,900].map(i=>series[i]))
}
