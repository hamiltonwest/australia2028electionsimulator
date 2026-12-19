// Reproduce the federal campaign using only information visible before each turn.
import {createRequire} from 'node:module'
import {leadership,terms} from './leadership.ts'
import {combinations} from './hand.ts'
import {itinerary} from './tour.ts'
import {roll} from './trail.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const runs=Number(process.argv[2]||10)
for(const party of ['ALP','COA'])for(const policy of ['random','planned']){
 let wins=0,seats=0,min=27
 for(let seed=0;seed<runs;seed++){
  const save={party,scenario:'tight',seed,orders:[]}
  for(let i=0;i<20;i++){
   const {result,tour,desk}=leadership(save,data,engine.count)
   const options=combinations(tour.hand).map((cards,j)=>{
    const trip=itinerary(tour,result,desk,cards)
    const order={seat:cards[0].name,action:trip.action,play:{ids:cards.map(c=>c.id)}}
    const t=terms(party,desk,i+1,order,trip)
    const score=policy==='random'?roll(seed,'choose'+j,i):
      t.gain-(t.gain+t.loss)*t.risk/100+5*(trip.pitch+t.cost)*(1-t.risk/100)+(i===19?0:2*(trip.next-10))
    return {order,score,legal:trip.spent<=tour.stamina}
   }).filter(o=>o.legal)
   min=Math.min(min,options.length)
   save.orders.push(options.sort((a,b)=>b.score-a.score)[0].order)
  }
  const {result}=leadership(save,data,engine.count)
  wins+=Number(result.government===party)
  seats+=result.tally[party]
 }
 console.log(party,policy,wins,'majorities in',runs,'mean seats',seats/runs,'minimum legal plays',min)
}
