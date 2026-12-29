// How long a collection takes, with the real packs. Opens the pack with the most missing cards first. node --experimental-strip-types collection-balance.mjs 1000
import {draw,drawLeader} from './collection/draw.ts'
import {cards} from './collection/catalogue.ts'
import {dustFor} from './collection/profile.ts'
import {stock,shelves} from './collection/store.ts'
import {payout} from './collection/rewards.ts'
import {GUARANTEE,legendId,legendOf,legends,rollLegend} from './collection/legends.ts'
let seed=4500
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),runs=+(process.argv[2]??600),regular=cards.filter(c=>!c.hidden),rows=[]
for(let i=0;i<runs;i++){
 const owned=new Set(['leader:anthony_albanese','leader:angus_taylor','candidate:richard_marles']),row={};let packs=0,dry=0,dust=0,found=0
 while(!row.regular||!row.all19){
  const left=shelves.map(k=>[k,cards.filter(c=>!c.hidden&&!owned.has(c.id)&&(c.kind==='leader'?c.state:c.pool)===k).length]),key=left.sort((a,b)=>b[1]-a[1])[0][0]
  const l=rollLegend(owned,dry,random),ids=[...draw(key,owned,random).map(c=>c.id),...(l?[]:[drawLeader(key,owned,random).id])]
  dust+=dustFor(ids,owned).totalDust;ids.forEach(x=>owned.add(x));packs++;dry=l?0:dry+1
  if(l){owned.add(legendId(l));for(const w of l.who)owned.add('leader:'+w);found++;row.first??=packs;if(found===10)row.ten=packs;if(found===19)row.all19=packs}
  if(!row.half&&regular.filter(c=>owned.has(c.id)).length>=122){row.half=packs;row.dustHalf=Math.round(dust/packs)}
  if(!row.regular&&regular.every(c=>owned.has(c.id))){row.regular=packs;row.dustPack=Math.round(dust/packs)}
 }
 rows.push(row)
}
for(const k of ['half','regular','first','ten','all19','dustHalf','dustPack']){const v=rows.map(r=>r[k]).sort((a,b)=>a-b);console.log(k.padEnd(9),'10%',v[Math.floor(runs*.1)],' typical',v[Math.floor(runs/2)],' 90%',v[Math.floor(runs*.9)])}

// Games to own everything, regular cards and Vault Legends, with the starter token. Win and target chances are separate guesses until real players are in.
for(const [who,win,goal] of [['weak',.25,.25],['average',.5,.5],['strong',.8,.75]]){
 const v=rows.map(r=>{let tokens=1,n=0;while(tokens<Math.max(r.regular,r.all19)){tokens+=payout({won:random()<win,goal:random()<goal}).tokens;n++}return n}).sort((a,b)=>a-b)
 console.log('games',who.padEnd(8),'10%',v[Math.floor(runs*.1)],' typical',v[Math.floor(runs/2)],' 90%',v[Math.floor(runs*.9)],' mean',(v.reduce((a,b)=>a+b)/runs).toFixed(1))
}
