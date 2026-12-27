import {DEAL_DAY,honour} from './preferences.ts'
import {leaderGroups,naturalDeal} from './nationalPreferences.ts'
// Paired national smoke test. Uses visible expected effects, never future outcomes.
// Columns: policy, scenario, party, runs, mean seats, wins, low turns, high turns, responses, travel covers, decisions, rival decisions.
import {openSync,writeSync,closeSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {leadership,terms,funds,challengers,isChallenger,profileOf} from './leadership.ts'
import {scenarios,betaScenarios} from './house.ts'
import {applySwap,combinations,dealtId,hearingSwap,holdBlock} from './hand.ts'
import {depleted,handSlots} from './attributes.ts'
import {itinerary,routeHand,nationalHand} from './tour.ts'
import {assignCrew} from './localDecisions.ts'
import {blitzTargets,nationalChoices} from './nationalDecisions.ts'
import {DAYS} from './days.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const defaults=engine.htvDefault(data)
const strategy=process.env.TICKET
if(strategy&&!['open','friend','cross'].includes(strategy))throw Error('Use TICKET=open, friend or cross')
const run=s=>leadership(s,data,engine.count,defaults)
const runs=Number(process.argv[2]??3)
const policy=process.argv[3]??'early'
if(!Number.isInteger(runs)||runs<1||!['early','adaptive','organise','poor','quiet'].includes(policy))throw Error('Usage: node national-balance.mjs <runs> early|adaptive|organise')
// Optional fourth argument writes one row per run, preserving the original summary.
const file=process.argv[4]?openSync(process.argv[4],'wx'):undefined
const revision=file===undefined?'':execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
if(file!==undefined)writeSync(file,'revision,policy,scenario,party,seed,opening,turn1,turn5,turn10,turn15,final,opening_gap,final_gap,home_winner,government,hung,high_turns,cover_legal_turns,hearing_legal_turns,cover_used,hearing_used,diary1,diary2,diary3,crew1,crew2,crew3,swaps,longest_low,distinct_openings\n')
// LEADER=jim_chalmers plays someone else in the top job. ONLY=blues plays one starting condition.
const leader=process.env.LEADER
if(leader&&!isChallenger(leader))throw Error('Unknown LEADER')
const who=party=>profileOf({party,leader})
for(const scenario of (process.env.ONLY?[process.env.ONLY]:strategy?betaScenarios:Object.keys(scenarios)))for(const party of leader?[challengers[leader].side]:process.env.PARTY?[process.env.PARTY]:['ALP','COA']){
 let high=0,cover=0,offers=0,seats=0,wins=0,low=0,decisions=0,opposing=0
 for(let seed=0;seed<runs;seed++){
  const save={experiment:true,...(leader?{leader}:{}),party,scenario,seed,orders:[],...(process.env.RULES==='new'?{rules:'new'}:{})}
  let state=run(save)
  const diaryTurns=[0,0,0],crewTurns=[0,0,0],pairs=new Set()
  let swaps=0,lowRun=0,longestLow=0
  let eligibleCover=0,eligibleHearing=0,highAtStart=high
  for(let turn=1;turn<=DAYS;turn++){
   const {pp,tracks,desk,tour,result}=state
   if(tracks.unity<=30)low++
   const [diarySlots,crewSlots]=handSlots(tracks)
   diaryTurns[diarySlots-1]++
   crewTurns[crewSlots-1]++
   lowRun=Math.min(diarySlots,crewSlots)===1?lowRun+1:0
   longestLow=Math.max(longestLow,lowRun)
   const options=nationalChoices(pp,tracks,turn,0,false)
   if(tracks.unity>=75||tracks.support>=75)high++
   const timely=policy==='organise'?options.find(c=>c.id==='restTeam'||c.id==='consult'):policy==='adaptive'&&options.find(c=>'prompt' in c&&c.id===(tracks.unity<tracks.support?'restTeam':'explain'))
   if(timely)offers++
   const recovery=timely?timely.id:options.find(c=>(c.id==='meeting'||policy==='early'&&c.id==='summit')&&!c.reason)?.id
   const route=result.rows.filter(r=>(r.winner===party||r.runner===party)&&!desk.recent.includes(r.name)).sort((a,b)=>a.margin-b.margin)[0].name
   const dealt=routeHand(tour,result,route)
   // Swap a blocking pin when a hearing is due, Confidence is low or nothing else is affordable.
   const alternative=hearingSwap(dealt)
   const swap=!!alternative&&(tour.due||depleted(tracks.support)||!combinations(dealt).some(c=>itinerary(tour,result,desk,c).spent<=tour.stamina))
   const raw=swap?applySwap(dealt,true):dealt
   if(swap)swaps++
   // Count each action once per turn on this route, before committing another decision.
   if(file!==undefined){
    if(tracks.unity>=75&&combinations(raw).some(c=>itinerary(tour,result,desk,c).canCover))eligibleCover++
    if(tracks.support>=75&&raw[1].some((_,j)=>{
     const {hand,reason}=nationalHand(raw,j,'hearing')
     return !reason&&combinations(hand).some(c=>c[1]===hand[1][j]&&itinerary(tour,result,desk,c,'hearing').spent<=tour.stamina)
    }))eligibleHearing++
   }
   const hand=assignCrew(raw,recovery)
   const plays=combinations(hand).flatMap(cards=>{
    const useCover=policy!=='early'&&!recovery&&tracks.unity>=75&&itinerary(tour,result,desk,cards).canCover
    const trip=itinerary(tour,result,desk,cards,useCover?'cover':undefined)
    if(trip.spent>tour.stamina)return []
    const seat=cards[0].name,action=trip.action
    const t=terms(who(party),desk,turn,{seat,action},trip,state.standing[result.rows.find(r=>r.name===seat).state])
    const target=blitzTargets(result,seat).sort((a,b)=>a.margin-b.margin)[0]?.name
    const digital=!useCover&&!recovery&&nationalChoices(pp,tracks,turn,funds(desk)-t.cost,!!target).some(o=>o.id==='digital'&&!o.reason)
    const score=(policy==='organise'&&turn<DAYS&&['blitz','rally'].some(id=>cards.some(c=>c.id===id))?-15:0)+(t.gain-(t.gain+t.loss)*t.risk/100)*(digital?1.35:1)+4*(trip.pitch+t.cost)*(1-t.risk/100)
      -Math.min(12,result.rows.find(r=>r.name===seat).margin)*2+(turn===DAYS?0:2*(trip.next-10))
    // RULES=new: spend a team when back in its state, and value a new team or story.
    const home=result.rows.find(r=>r.name===seat).state,cash=!!state.ground?.teams[home],bonus=trip.now?(cash?t.gain/2:0)+(cards[1].id==='doors'&&!state.ground.planted[home]?10:0)+(trip.pair.name==='Front Page'?8:0)+(trip.pair.name==='National Audience'?t.gain/3:0):0
    return [{cash,cards,score:score+bonus,seat,action,decision:useCover?'cover':digital?'digital':recovery,target:digital?target:undefined}]
   })
   if(!plays.length)throw Error('Insufficient options')
   // 'poor' plays the worst legal plan each day and 'quiet' a middling one.
   plays.sort((a,b)=>b.score-a.score)
   const {cash,cards,seat,action,decision,target}=policy==='poor'?plays.at(-1):policy==='quiet'?plays[plays.length>>1]:plays[0]
   if(decision==='cover')cover++
   pairs.add(cards[1].id+'/'+cards[2].id)
   const keep=hand.map((row,k)=>{
    const slot=row.findIndex(c=>c!==cards[k]&&!holdBlock(c,turn-1)&&c.reach>=12&&c.next>=0)
    return slot<0?null:{slot,id:row[slot].id,name:row[slot].name}
   })
   save.orders.push({seat,action,play:{...(cash?{cash:true}:{}),...(swap?{swap:true}:{}),ids:cards.map(dealtId),decision,target,route,keep}})
   if(turn===DEAL_DAY&&strategy){
    const who=leaderGroups(party),deal=strategy==='open'?'open':naturalDeal(strategy==='friend'?party:party==='ALP'?'COA':'ALP')
    save.ticket={deal,o:honour(deal,defaults[who.me],who)}
   }
   state=run(save)
  }
  // Browser reward tests need one complete, legal beta order history.
  if(process.env.REWARD_FIXTURE==='1'&&scenario==='blues'&&party==='ALP'){
   console.log(JSON.stringify(save))
   process.exit(0)
  }
  if(file!==undefined){
   const {polls,result}=state
   const counts=[0,1,5,10,15,DAYS].map(i=>polls[i].tally[party])
   const used=id=>save.orders.filter(o=>o.play.decision===id).length
   writeSync(file,[revision,policy,scenario,party,seed,...counts,result.majority-counts[0],result.majority-counts[5],
    result.local.winner,result.government??'hung',Number(!result.government),high-highAtStart,eligibleCover,eligibleHearing,used('cover'),used('hearing'),...diaryTurns,...crewTurns,swaps,longestLow,pairs.size].join(',')+'\n')
  }
  seats+=state.result.tally[party]
  wins+=Number(state.result.government===party)
  decisions+=state.pp.entries.filter(e=>e.decision).length
  opposing+=state.rivalPP.entries.filter(e=>e.decision).length
 }
 console.log(policy,scenario,party,runs,seats/runs,wins,low,high,offers,cover,decisions,opposing)
}
if(file!==undefined)closeSync(file)
