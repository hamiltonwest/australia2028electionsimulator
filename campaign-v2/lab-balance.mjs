// N1.2: scripted players in the lab. Shows whether planning a day ahead pays, before any person plays. Not an estimate of people.
// Usage: node --experimental-strip-types lab-balance.mjs
import './beta-env.mjs'
import './allSeats.mjs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const {house,onlySeat,shareTable}=await import('./house.ts')
const {FINAL,assess,canCash,dealDay,legal,opening,scripts,seeds,settle,versions}=await import('./lab.ts')
const {roll}=await import('./trail.ts')
const shares=shareTable(Array.from({length:61},(_,k)=>house(onlySeat(data,'Corio'),engine.count,'Corio',k-30,undefined,'blues',undefined,undefined,'ALP').local),'ALP'),lean={c:shares[30],lo:-30,shares}
const moves=(x,s,deal)=>legal(x,s,deal).flatMap(p=>canCash(x.version,s,p[0])?[[p,{}],[p,{cash:true}]]:[[p,{}]])
// Expected forecast after this day, or after this day and the best next one. Nobody sees a roll.
const worth=(x,s,deal,p,o,depth)=>{const a=assess(x.version,s,deal,p,o),value=ok=>{const r=settle(x,s,deal,p,o,ok).state;return depth&&r.day<=FINAL?best(x,r,depth-1)[0]:r.stake.s}
 return a.odds===100?value(true):value(true)*a.odds/100+value(false)*(1-a.odds/100)}
const best=(x,s,depth)=>{const deal=dealDay(x,s);let top=[-1e9];for(const [p,o] of moves(x,s,deal)){const w=worth(x,s,deal,p,o,depth);if(w>top[0])top=[w,p,o]}return top}
const policies={random:(x,s,n)=>{const m=moves(x,s,dealDay(x,s));return m[Math.floor(roll(n,'lab-random',s.day)*m.length)]},
 'biggest number':(x,s)=>moves(x,s,dealDay(x,s)).sort((a,b)=>b[0].reduce((n,c)=>n+c.reach,0)-a[0].reduce((n,c)=>n+c.reach,0))[0],
 'best today':(x,s)=>best(x,s,0).slice(1),'one day ahead':(x,s)=>best(x,s,1).slice(1)}
console.log('version | policy | mean change in forecast | days | teams placed | stories used | gave up reach today')
for(const version of versions)for(const [name,choose] of Object.entries(policies)){
 let total=0,n=0,days=0,teams=0,stories=0,lower=0
 for(const script of Object.keys(scripts))for(const session of [1,2,3,4,5])for(let rep=0;rep<(name==='random'?20:1);rep++){
  const x={version,script,session};let s=opening(x,lean)
  while(s.day<=FINAL){
   const deal=dealDay(x,s),[p,o]=choose(x,s,rep),now=worth(x,s,deal,p,o,0)
   lower+=Number(best(x,s,0)[0]-now>.02)
   const r=settle(x,s,deal,p,o,roll(seeds[session-1],'card-risk',s.day-1)*100<assess(version,s,deal,p,o).odds)
   teams+=r.receipts.filter(q=>/^Team placed/.test(q.text)).length;stories+=r.receipts.filter(q=>/^Used on/.test(q.text)).length
   s=r.state;days++
  }
  total+=s.stake.s-s.start;n++
 }
 console.log([version,name,(total/n).toFixed(2),days/n,(teams/n).toFixed(2),(stories/n).toFixed(2),Math.round(100*lower/days)+'%'].join(' | '))
}
