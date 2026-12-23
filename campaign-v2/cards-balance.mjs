import './allSeats.mjs'
import {house} from './house.ts'
import {nationalTrail} from './national.ts'
import {createRequire} from 'node:module'
import {begin,play,commit,assess,reply} from './cardRun.ts'
import {combinations,holdBlock,isForum} from './hand.ts'
import {assignCrew} from './localDecisions.ts'
import {primary} from './game.ts'
import {roll} from './trail.ts'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
require('../assets/js/booths-2025.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const locations=window.BOOTHS2025.Dickson.b.filter(b=>b[4]===1&&b[0]!=null&&!b[5].includes('Brisbane City')).map(b=>b[5]).sort()
const total=Number(process.argv[2]||1000)
const leader=process.argv[3], turns=leader?20:10
const mode=process.argv[6]||'none'
// Pass beta as the seventh value for track effects, scaled draws and free recovery meetings.
const beta=process.argv[7]==='beta'
let lowTurns=0,handTotal=0,turnTotal=0
if(!['none','random','purposeful'].includes(mode)||(!leader&&mode!=='none'))throw Error('Invalid hold mode')
for(const style of ['random','spend','immediate','adaptive']){
 if(process.argv[5] && style!==process.argv[5])continue
 let wins=0,sum=0,holds=0,repeats=0,unique=0
 for(let seed=0;seed<total;seed++){
  let lastCombo=""
  const seen=new Set()
  let save={...begin(seed,leader,process.argv[4]),...(beta?{experiment:true}:{})}
  for(let i=0;i<turns;i++){
   const {g,stamina,current:dealt,previous,promise}=play(save,locations)
   if(beta){
    lowTurns+=Number(g.tracks.unity<=30||g.tracks.support<=30)
    if(g.tracks.unity<=33&&i<19)save={...save,queued:'meeting'}
   }
   handTotal+=dealt.flat().length
   turnTotal++
   const current=beta&&save.queued?assignCrew(dealt,'meeting'):dealt
   const legal=combinations(current).filter(p=>assess(g,p,previous).cost<=stamina)
   const scored=legal.map((p,j)=>{
    const a=assess(g,p,previous)
    const expected=a.swing(true)*a.odds/100+a.swing(false)*(1-a.odds/100)
    const score=style==='random'?roll(seed,'random'+j,i):style==='spend'?a.cost:style==='immediate'?a.swing(true):
      expected+(promise&&isForum(p[1])?37:0)+(i===turns-1?0:(a.next-10)*3)
    return {score,p}
   })
   const cards=scored.sort((a,b)=>b.score-a.score)[0].p
   const name=assess(g,cards,previous).pair.name
   if(name&&lastCombo===name)repeats++
   lastCombo=name
   current.flat().forEach(c=>seen.add(c.id))
   const keep=mode==='none'?undefined:current.map((row,k)=>{
    const choices=row.map((c,slot)=>({slot,id:c.id,name:c.name,
     score:mode==='random'?roll(seed,'hold'+k+slot,i):c.reach-3*c.cost+3*c.next
    })).filter(ref=>ref.id!==cards[k].id&&!holdBlock(row[ref.slot],i))
    const best=choices.sort((a,b)=>b.score-a.score)[0]
    if(!best)return null
    holds++
    return {slot:best.slot,id:best.id,name:best.name}
   })
   save=commit(save,cards,keep?.some(Boolean)?keep:undefined)
   if(play(save,locations).pending)save=reply(save,locations,1)
  }
  unique+=seen.size
  const g=play(save,locations).g
  const share=leader?house(data,engine.count,"Dickson",g.shift/100,nationalTrail(seed,20,data,engine.count).swing).local.trace.at(-1).t[0]:engine.count(primary(g),1,1,data,{coaON:data.coaON,dLG:0,dCoa:0},false,8).t[0]
  wins+=Number(share>50); sum+=share
 }
 console.log(process.argv[4]||"-",leader||"classic",style,mode,wins,'of',total,'mean vote',(sum/total).toFixed(2),'holds/run',holds/total,'repeat combos/run',repeats/total,'unique IDs/run',unique/total,...(beta?['mean hand',(handTotal/turnTotal).toFixed(2),'low turns/run',lowTurns/total]:[]))
}
