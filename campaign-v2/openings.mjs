// Writes openings.json: every seat's first preferences at the start of each beta scenario.
// National votes come from the sandbox's polling file. The sandbox's own projection spreads them across the seats.
// Run `node openings.mjs` after the polls are refreshed, then rebuild and rerun the balance checks.
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
const require=createRequire(import.meta.url)
globalThis.window=globalThis
require('../assets/js/sim-data.js');require('../assets/js/national-polls.js')
const engine=require('../assets/js/engine.js'),polls=window.NATIONAL_POLLS
const data=engine.prepare(structuredClone(window.SIM.DATA)),now=polls.average
const month=key=>{
 const rows=polls.polls.concat(window.SIM.DATA.polls??[]).filter((p,i,all)=>new Date(p.ts*1000).toISOString().startsWith(key)&&all.findIndex(q=>q.p===p.p&&q.d===p.d)===i)
 // Some firms publish the Liberals and Nationals apart.
 const votes=rows.map(p=>p.v.length===6?[p.v[0],p.v[1]+(p.v[2]??0),...p.v.slice(3)]:p.v)
 return {n:rows.length,mean:[0,1,2,3,4].map(i=>votes.reduce((s,v)=>s+v[i],0)/votes.length)}
}
const january=month('2026-01')
const national={
 blues:now,
 // Labor and One Nation back where the polls had them in January 2026, Labor's best full set of numbers against One Nation this year.
 recovers:january.mean,
 // The sandbox's Coalition recovery: four points back from One Nation, on top of today's polls.
 rebirth:now.map((v,i)=>v+[0,4,0,-4,0][i])
}
const out={cutoff:polls.cutoff,january:january.n,national:{},seats:{}}
for(const [key,target] of Object.entries(national)){
 const sum=target.reduce((a,b)=>a+b,0)
 let aim=target.map(v=>v*100/sum)
 const goal=aim.slice(),weight=data.seats.reduce((s,x)=>s+x.fv,0),five=j=>j===0?0:j<3?1:j===3?2:j===4?3:4
 let seats,got
 // Rounding each seat back to 100 moves the total a little, so step onto the target.
 for(let k=0;k<12;k++){
  const shift=aim.map((v,i)=>v-data.nat5[i]*100)
  seats=data.seats.map(s=>engine.shiftSeat(s.p,shift,data.nat100,data))
  got=[0,0,0,0,0];data.seats.forEach((s,i)=>seats[i].forEach((v,j)=>got[five(j)]+=v*s.fv/weight))
  aim=aim.map((v,i)=>v+goal[i]-got[i])
 }
 out.national[key]=got.map(v=>+v.toFixed(1))
 data.seats.forEach((s,i)=>{(out.seats[s.n]??={})[key]=Object.fromEntries(seats[i].map((v,j)=>[j,+v.toFixed(2)]).filter(([,v])=>v>0))})
}
writeFileSync(new URL('./openings.json',import.meta.url),JSON.stringify(out))
console.log(out.national)
