// A stand-in for the N1.2 and N1.3 player tests, used because no players are available. Twelve scripted players, three groups of four, as the brief recruits.
// It measures whether the rules give a planner something to plan. It cannot measure understanding, fun, preference or replay. Those stay open.
//
// PASS MARKS, set before the first run and not to be moved to fit a result:
//  P1 Lower now   · 8 of 12 players give up score today for a named later gain in at least a quarter of their runs.
//  P2 It lands    · At least 60% of teams and stories placed are later used, or stop a loss.
//  P3 Two lines   · 70% of days offer two plans of clearly different kinds within 0.15 points of the best.
//  P4 Planning    · Planning a day ahead gains at least 0.3 points more in B+ than in B, with a 95% interval above zero.
//  P5 No autopilot· No single named play is taken on more than 70% of the days it is offered.
//  E1 Shines      · An experiment's good hand: the careful planners take the card at least half the time.
//  E2 Trap        · Its wrong hand: they take it at most a quarter of the time.
//  E3 Not a must  · Having the card adds between 0 and 0.4 points a run. More than that is compulsory.
// Usage: node --experimental-strip-types lab-panel.mjs [seeds] [tune|held]
import './beta-env.mjs'
import './allSeats.mjs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const {house,onlySeat,shareTable}=await import('./house.ts')
const {FINAL,areaName,assess,dealDay,moves,opening,settle,strength}=await import('./lab.ts')
const {roll}=await import('./trail.ts')
const {pollStops}=await import('./voting.ts')
const shares=shareTable(Array.from({length:61},(_,k)=>house(onlySeat(data,'Corio'),engine.count,'Corio',k-30,undefined,'blues',undefined,undefined,'ALP').local),'ALP')
export const lean={c:shares[30],lo:-30,shares}
/** Seeds with the lab's calendar. The first half is for tuning. The second is only for confirming. */
export const pool=Array.from({length:6000},(_,i)=>i).filter(x=>[10,11,12,13,14].every(d=>pollStops(x,d)===1))
// What is left standing on day 13 still has eight days to pay. In reach: about two more visits for each Standing, one use for a team or story.
const POINT=.03
const estate=s=>POINT*(4*s.standing.reduce((a,b)=>a+b,0)+10*s.teams.filter(Boolean).length+(s.story>=s.day?5:0)+(s.tracks.support>=67?15:s.tracks.support<=33?-25:0)+(s.due?4:0)-s.pressure)
export const value=s=>s.stake.s+estate(s)
/** depth: days ahead. patience: how much of a later gain they count. noise: how far a guess can be out. fear: extra weight on a backfire. blind: share of new effects they overlook. */
export const players=[
 ['Current player, careful',{depth:1,patience:.9,noise:.05,fear:.1,blind:0}],['Current player, quick',{depth:0,patience:.6,noise:.15,fear:0,blind:.2}],['Current player, bold',{depth:1,patience:.7,noise:.1,fear:-.1,blind:.1}],['Current player, habit',{depth:0,patience:.3,noise:.15,fear:.1,blind:.5}],
 ['Strategy player, planner',{depth:1,patience:1,noise:.03,fear:0,blind:0}],['Strategy player, optimiser',{depth:1,patience:.8,noise:.03,fear:0,blind:0}],['Strategy player, explorer',{depth:1,patience:1,noise:.2,fear:-.1,blind:0}],['Strategy player, defensive',{depth:1,patience:.9,noise:.08,fear:.4,blind:0}],
 ['Casual, cautious',{depth:0,patience:.5,noise:.25,fear:.4,blind:.3}],['Casual, impulsive',{depth:0,patience:.2,noise:.35,fear:-.1,blind:.5}],['Casual, local focus',{depth:0,patience:.6,noise:.25,fear:.2,blind:.2}],['Casual, learner',{depth:1,patience:.6,noise:.25,fear:.1,blind:.3}]
].map(([name,p],k)=>({name,k,...p}))
const settled=(x,s,deal,m,ok)=>settle(x,s,deal,m.plan,m.o,ok).state
/** What this player thinks a move is worth. The true roll is never read. */
function guess(x,s,deal,m,who,depth){
 const a=assess(x.version,s,deal,m.plan,m.o),see=ok=>{const r=settled(x,s,deal,m,ok);if(depth&&r.day<=FINAL){const d=dealDay(x,r);return Math.max(...moves(x,r,d).map(n=>guess(x,r,d,n,who,depth-1)))}return r.stake.s+who.patience*estate(r)}
 if(a.odds===100)return see(true)
 const up=see(true),down=see(false),p=a.odds/100
 return p*up+(1-p)*(down-who.fear*Math.max(0,up-down))
}
const kindOf=m=>[m.name,m.o.cash&&'cash',m.o.pledge&&'pledge',m.o.decoy&&'bus',m.o.second&&'tour',m.o.apology&&'apology',m.plan[1].id==='doors'&&'team'].filter(Boolean).join('+')||'plain'
export function game(x,who,{ban}={}){
 let s=opening(x,lean);const log=[]
 while(s.day<=FINAL){
  const deal=dealDay(x,s),list=moves(x,s,deal).filter(m=>!ban||!ban(m)),r=(tag,j)=>roll(x.seed*31+who.k,tag+j,s.day)
  // Noise belongs to the person, day and plan, so the same person meets the same mood in every version.
  const scored=list.map(m=>{const key=m.plan.map(c=>c.id).join()+JSON.stringify(m.o),fancy=!!(m.o.cash||m.o.pledge||m.o.decoy||m.o.second||m.o.apology)
   return {m,now:guess(x,s,deal,m,{...who,patience:0,fear:0},0),v:guess(x,s,deal,m,who,who.depth)+who.noise*(r('n'+key,0)+r('n'+key,1)-1)*1.7-(fancy&&r('blind',0)<who.blind?1:0)}})
  const pick=scored.reduce((a,b)=>b.v>a.v?b:a),top=Math.max(...scored.map(z=>z.now)),success=roll(x.seed,'card-risk',s.day-1)*100<assess(x.version,s,deal,pick.m.plan,pick.m.o).odds
  const out=settle(x,s,deal,pick.m.plan,pick.m.o,success)
  log.push({day:s.day,move:pick.m,offers:new Set(list.map(kindOf).flatMap(k=>k.split('+'))),gave:top-pick.now,receipts:out.receipts,list,s,deal})
  s=out.state
 }
 return {log,end:s,score:s.stake.s-opening(x,lean).stake.s,total:value(s)-value(opening(x,lean))}
}
const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length)
export function interval(diffs){const n=diffs.length,out=[];for(let b=0;b<2000;b++){let t=0;for(let i=0;i<n;i++)t+=diffs[Math.floor(roll(b,'boot',i)*n)];out.push(t/n)}out.sort((a,b)=>a-b);return [out[50],out[1949]]}
const later=m=>m.plan[1].id==='doors'||m.o.pledge||m.o.decoy||m.o.second||m.o.apology||['Packed Hall','Front Page'].includes(m.name)
export function report(seeds,versions=['A','B','B+']){
 const planner=players[4],rows={}
 for(const version of versions){
  const runs=players.map(who=>seeds.flatMap(seed=>['main','reversed'].map(script=>game({version,script,session:1,seed},who))))
  const gives=runs.map(list=>mean(list.map(r=>Number(r.log.some(d=>d.gave>.03&&later(d.move))))))
  const all=runs.flat(),setups=all.flatMap(r=>r.log.flatMap(d=>d.receipts.filter(q=>/^Team placed|^Story banked/.test(q.text)))).length
  const paid=all.flatMap(r=>r.log.flatMap(d=>d.receipts.filter(q=>/^Used on|stopped the loss|^Spent on the polling/.test(q.text)))).length,open=all.reduce((n,r)=>n+r.end.teams.filter(Boolean).length+Number(r.end.story>=r.end.day),0)
  const lines=mean(runs[4].flatMap(r=>r.log.map(d=>{const v=d.list.map(m=>[guess({version,script:'main',session:1,seed:0},d.s,d.deal,m,{...planner,noise:0},0),kindOf(m)+'@'+m.plan[0].name]),top=Math.max(...v.map(z=>z[0]));return Number(new Set(v.filter(z=>z[0]>=top-.15).map(z=>z[1])).size>1)})))
  const use={};for(const d of all.flatMap(r=>r.log))for(const k of ['Packed Hall','Front Page','team','cash','pledge'])if(d.offers.has(k)){use[k]??=[0,0];use[k][1]++;use[k][0]+=Number(kindOf(d.move).split('+').includes(k))}
  const now=seeds.map(seed=>mean(['main','reversed'].map(script=>game({version,script,session:1,seed},{...planner,depth:0,patience:0,noise:0}).total))),ahead=seeds.map(seed=>mean(['main','reversed'].map(script=>game({version,script,session:1,seed},{...planner,noise:0}).total)))
  rows[version]={gives:gives.filter(g=>g>=.25).length,each:gives.map(g=>+g.toFixed(2)),lands:setups?paid/Math.max(1,setups-open):undefined,lines,use:Object.fromEntries(Object.entries(use).map(([k,[a,b]])=>[k,Math.round(100*a/b)+'% of '+b])),gain:ahead.map((v,i)=>v-now[i]),score:mean(all.map(r=>r.score))}
 }
 return rows
}
if(process.argv[1]?.endsWith('lab-panel.mjs')){
 const n=Number(process.argv[2]??40),held=process.argv[3]==='held',seeds=held?pool.slice(200,200+n):pool.slice(0,n)
 const r=report(seeds)
 for(const [v,x] of Object.entries(r))console.log(v,JSON.stringify({...x,gain:+mean(x.gain).toFixed(2),lines:+x.lines.toFixed(2),lands:x.lands&&+x.lands.toFixed(2),score:+x.score.toFixed(2)}))
 const d=r['B+'].gain.map((g,i)=>g-r.B.gain[i]),[lo,hi]=interval(d)
 console.log((held?'HELD-OUT':'TUNING')+' seeds '+n)
 console.log('P1',r['B+'].gives>=8,r['B+'].gives+'/12','| P2',r['B+'].lands>=.6,'| P3',r['B+'].lines>=.7,'| P4',mean(d)>=.3&&lo>0,mean(d).toFixed(2),[lo.toFixed(2),hi.toFixed(2)].join(' to '),'| P5',Object.values(r['B+'].use).every(u=>parseInt(u)<=70))
 const {experiments}=await import('./lab.ts')
 for(const extra of Object.keys(experiments)){
  const uses={bus:m=>m.o.decoy,tour:m=>m.o.second,apology:m=>m.o.apology}[extra],careful=[players[0],players[4],players[5],players[7]],days={},gain=[]
  // The apology's wrong hand is a second script: a small loss with a Community Forum to hand.
  for(const script of extra==='apology'?['main','reversed']:['main'])for(const seed of seeds)for(const who of careful){const x={version:'B+',script,session:1,seed,extra},g=game(x,who),base=game(x,who,{ban:uses});gain.push(g.total-base.total)
   for(const day of g.log)if(day.list.some(uses)){const t=days[(script==='main'?'':'wrong hand ')+day.day]??=[0,0];t[1]++;t[0]+=Number(!!uses(day.move))}}
  const [a,b]=interval(gain);console.log(extra,'taken by day',JSON.stringify(Object.fromEntries(Object.entries(days).map(([k,[u,t]])=>[k,Math.round(100*u/t)+'% of '+t]))),'worth',mean(gain).toFixed(2),[a.toFixed(2),b.toFixed(2)].join(' to '))
 }
}
