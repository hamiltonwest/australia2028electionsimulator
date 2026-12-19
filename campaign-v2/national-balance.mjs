// Paired national smoke test. Uses visible expected effects, never future outcomes.
// Columns: policy, scenario, party, runs, mean seats, wins, low turns, high turns, responses, travel covers, decisions, rival decisions.
import {createRequire} from 'node:module'
import {leadership,terms,funds} from './leadership.ts'
import {scenarios} from './house.ts'
import {combinations,holdBlock} from './hand.ts'
import {itinerary,routeHand} from './tour.ts'
import {assignCrew} from './localDecisions.ts'
import {blitzTargets,nationalChoices} from './nationalDecisions.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const run=s=>leadership(s,data,engine.count)
const runs=Number(process.argv[2]??3)
const policy=process.argv[3]??'early'
if(!Number.isInteger(runs)||runs<1||!['early','adaptive','organise'].includes(policy))throw Error('Usage: node national-balance.mjs <runs> early|adaptive|organise')
for(const scenario of Object.keys(scenarios))for(const party of ['ALP','COA']){
 let high=0,cover=0,offers=0,seats=0,wins=0,low=0,decisions=0,opposing=0
 for(let seed=0;seed<runs;seed++){
  const save={experiment:true,party,scenario,seed,orders:[]}
  let state=run(save)
  for(let turn=1;turn<=20;turn++){
   const {pp,tracks,desk,tour,result}=state
   if(tracks.unity<=30)low++
   const options=nationalChoices(pp,tracks,turn,0,false)
   if(tracks.unity>=75||tracks.support>=75)high++
   const timely=policy==='organise'?options.find(c=>c.id==='restTeam'||c.id==='consult'):policy==='adaptive'&&options.find(c=>'prompt' in c&&c.id===(tracks.unity<tracks.support?'restTeam':'explain'))
   if(timely)offers++
   const recovery=timely?timely.id:options.find(c=>(c.id==='meeting'||policy==='early'&&c.id==='summit')&&!c.reason)?.id
   const route=result.rows.filter(r=>(r.winner===party||r.runner===party)&&!desk.recent.includes(r.name)).sort((a,b)=>a.margin-b.margin)[0].name
   const hand=assignCrew(routeHand(tour,result,route),recovery)
   const plays=combinations(hand).flatMap(cards=>{
    const useCover=policy!=='early'&&!recovery&&tracks.unity>=75&&itinerary(tour,result,desk,cards).canCover
    const trip=itinerary(tour,result,desk,cards,useCover?'cover':undefined)
    if(trip.spent>tour.stamina)return []
    const seat=cards[0].name,action=trip.action
    const t=terms(party,desk,turn,{seat,action},trip)
    const target=blitzTargets(result,seat).sort((a,b)=>a.margin-b.margin)[0]?.name
    const digital=!useCover&&!recovery&&nationalChoices(pp,tracks,turn,funds(desk)-t.cost,!!target).some(o=>o.id==='digital'&&!o.reason)
    const score=(policy==='organise'&&turn<20&&['blitz','rally'].some(id=>cards.some(c=>c.id===id))?-15:0)+(t.gain-(t.gain+t.loss)*t.risk/100)*(digital?1.35:1)+4*(trip.pitch+t.cost)*(1-t.risk/100)
      -Math.min(12,result.rows.find(r=>r.name===seat).margin)*2+(turn===20?0:2*(trip.next-10))
    return [{cards,score,seat,action,decision:useCover?'cover':digital?'digital':recovery,target:digital?target:undefined}]
   })
   if(plays.length<3)throw Error('Insufficient options')
   const {cards,seat,action,decision,target}=plays.sort((a,b)=>b.score-a.score)[0]
   if(decision==='cover')cover++
   const keep=hand.map((row,k)=>{
    const slot=row.findIndex(c=>c!==cards[k]&&!holdBlock(c,turn-1)&&c.reach>=12&&c.next>=0)
    return slot<0?null:{slot,id:row[slot].id,name:row[slot].name}
   })
   save.orders.push({seat,action,play:{ids:cards.map(c=>c.id),decision,target,route,keep}})
   state=run(save)
  }
  seats+=state.result.tally[party]
  wins+=Number(state.result.government===party)
  decisions+=state.pp.entries.filter(e=>e.decision).length
  opposing+=state.rivalPP.entries.filter(e=>e.decision).length
 }
 console.log(policy,scenario,party,runs,seats/runs,wins,low,high,offers,cover,decisions,opposing)
}
