// How far a national campaign moves the House, against real Australian campaigns (BALANCE-B2).
// Usage: node --experimental-strip-types national-swing.mjs <seeds> ['{"size":2}']. RULES=new plays the new card rules.
import './beta-env.mjs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const {leadership,terms}=await import('./leadership.ts')
const {itinerary}=await import('./tour.ts')
const {combinations,dealtId}=await import('./hand.ts')
const {DAYS}=await import('./days.ts')
const {roll}=await import('./trail.ts')
const {swings}=await import('./voting.ts')
const {seatTargets}=await import('./house.ts')
const seeds=Number(process.argv[2]??10),from=Number(process.env.FROM??0);Object.assign(swings,JSON.parse(process.argv[3]??'{}'))
const run=s=>leadership(s,data,engine.count)
/** Strong play takes the best visible plan each day, middling one from the middle, weak the worst. Random picks any. Nobody sees a roll. */
const pick={strong:p=>p[0],middling:p=>p[p.length>>1],random:(p,s,i)=>p[Math.floor(roll(s,'swing',i)*p.length)],weak:p=>p.at(-1)}
const q=(a,f)=>a[Math.min(a.length-1,Math.max(0,Math.round(f*(a.length-1))))]
for(const [name,choose] of Object.entries(pick)){
 const all=[],goals={},vote=[],each={},sides={}
 for(const party of ['ALP','COA'])for(const scenario of ['blues','recovers','rebirth'])for(let seed=from;seed<from+seeds;seed++){
  const save={experiment:true,party,scenario,seed,orders:[],...(process.env.RULES==='new'?{rules:'new'}:{})};let st=run(save)
  for(let i=0;i<DAYS;i++){
   const {tour,result,desk,standing}=st
   const plans=combinations(tour.hand).flatMap(p=>{
    const t=itinerary(tour,result,desk,p);if(t.spent>tour.stamina)return []
    const row=result.rows.find(r=>r.name===p[0].name),a=terms(party,desk,i+1,{seat:row.name,action:t.action},t,standing[row.state]??0),due=tour.hearing
    return [{t,seat:row.name,score:a.gain-(a.gain+a.loss)*a.risk/100+22*(t.pitch+a.cost)*(1-a.risk/100)-Math.min(12,row.margin)*2+(i<DAYS-1?3*(t.next-10):0)+(due&&row.state===due.state&&['listen','forum'].includes(p[1].id)?40:0)}]
   }).sort((a,b)=>b.score-a.score)
   const {t,seat}=choose(plans,seed,i);save.orders.push({seat,action:t.action,play:{ids:t.cards.map(dealtId)}});st=run(save)
  }
  for(const r of st.reports){const me=party==='ALP'?r.labor:r.coalition,it=party==='ALP'?r.coalition:r.labor;for(const [k,m] of [['me '+party,me],['rival of '+party,it]]){const x=sides[k]??=[0,0,0,0,0];x[0]++;x[1]+=m.pitch;x[2]+=m.cost;x[3]+=m.backfire;x[4]+=m.effect}}
  const d=st.result.tally[party]-st.polls[0].tally[party];all.push(d);(goals[party+' '+scenario]??=[]).push(st.result.tally[party]>=seatTargets[scenario][party].seats?100:0);(each[party+' '+scenario]??=[]).push(d);vote.push((st.result.tpp-st.polls[0].tpp)*(party==='ALP'?1:-1))
 }
 all.sort((a,b)=>a-b);vote.sort((a,b)=>a-b);const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
 console.log(name.padEnd(9),'seats mean',mean(all).toFixed(1).padStart(5),' 5–95%',q(all,.05),'to',q(all,.95),' range',all[0],'to',all.at(-1),' | 2PP mean',mean(vote).toFixed(1),' 5–95%',q(vote,.05).toFixed(1),'to',q(vote,.95).toFixed(1),'|',Object.entries(each).map(([k,a])=>k+' '+mean(a).toFixed(0)).join(', '))
 if(process.env.GOALS)console.log('    goal reached %',Object.entries(goals).map(([k,a])=>k+' '+mean(a).toFixed(0)).join(', '))
 if(process.env.WHY)for(const [k,x] of Object.entries(sides))console.log('   ',k.padEnd(14),'pitch',(x[1]/x[0]).toFixed(2),'cost',(x[2]/x[0]).toFixed(2),'backfire',(100*x[3]/x[0]).toFixed(0)+'%','effect',(x[4]/x[0]).toFixed(0))
}
