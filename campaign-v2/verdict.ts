import {nominees,localTraits,type Nominee} from './nominees.ts'
import {leaders,type Leader} from './calendar.ts'
import type {TurnResult} from './cardRun.ts'
import type {House} from './house.ts'
import {pts} from './trail.ts'

const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const months:Record<string,[number,string]>={Mar:[2,'March'],Apr:[3,'April']}

export function fullDate(short:string):string{
 const [dayRaw,monRaw]=short.trim().split(/\s+/)
 const day=Number(dayRaw),entry=months[monRaw]
 if(!Number.isInteger(day)||!entry)return short+' 2028'
 const dt=new Date(Date.UTC(2028,entry[0],day))
 return `${weekdays[dt.getUTCDay()]} ${day} ${entry[1]} 2028`
}

export type VerdictTier='gold'|'green'|'lightgreen'|'neutral'|'orange'|'red'|'darkred'
export type Verdict={tier:VerdictTier,label:string,rank:number}

export const VERDICTS:readonly Verdict[]=[
 {tier:'gold',label:'Exceptional breakthrough',rank:3},
 {tier:'green',label:'Successful campaign stop',rank:2},
 {tier:'lightgreen',label:'Modest gains',rank:1},
 {tier:'neutral',label:'Uneventful appearance',rank:0},
 {tier:'orange',label:'Campaign setback',rank:-1},
 {tier:'red',label:'Major embarrassment',rank:-2},
 {tier:'darkred',label:'Campaign disaster',rank:-3}
]

export function netReach(entry:TurnResult):number{
 const {assessment:a,success}=entry
 return a.power-a.pressure-(success?0:a.riskCost)
}

export function turnTotal(entry:TurnResult):number{
 return entry.finish-entry.start
}

export function classifyTurn(entry:TurnResult):Verdict{
 const total=turnTotal(entry)
 const reach=netReach(entry)
 if(total>=17||(total>=12&&reach>=26))return VERDICTS[0]
 if(total>=9)return VERDICTS[1]
 if(total>=2)return VERDICTS[2]
 if(total>=-2)return VERDICTS[3]
 if(total>=-15)return VERDICTS[4]
 if(total>=-28||(entry.success&&total>=-30))return VERDICTS[5]
 return VERDICTS[6]
}

export type BreakdownLine={
 key:string
 kind:'good'|'bad'|'info'
 mark:'★'|'✕'|'•'
 label:string
 value:string
 art?:{src:string,pos?:string,role:'Candidate'|'Party leader',name:string,grade:string}
}

const signed=(n:number)=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0'

export function dispatchLines(entry:TurnResult,nominee?:Nominee,leader?:Leader):BreakdownLine[]{
 const {cards,assessment:a,success,delta}=entry
 const lines:BreakdownLine[]=[]
 if(a.pair.name){
  lines.push({
   key:'combo',
   kind:'good',
   mark:'★',
   label:a.pair.name+' combo'+(a.pair.discount?' (−1 stamina)':''),
   value:'+'+a.pair.boost+' reach'
  })
 }
 if(a.matched){
  lines.push({key:'issue',kind:'good',mark:'★',label:'Issue alignment ('+(cards[1].tag==='media'?'media':'local')+' brief)',value:'+9 reach'})
 }
 if(a.repeat){
  lines.push({key:'repeat',kind:'bad',mark:'✕',label:'Repeated diary card',value:'−9 reach'})
 }
 if(a.local.note&&nominee){
  const person=nominees[nominee]
  const positive=a.local.reach>0||(a.local.reach===0&&a.local.odds>0)
  const traitName=positive?localTraits[nominee][0]:localTraits[nominee][2]
  const parts=[
   a.local.reach?signed(a.local.reach)+' reach':'',
   a.local.odds?signed(a.local.odds)+'% odds':''
  ].filter(Boolean).join(', ')
  lines.push({
   key:'candidate',
   kind:positive?'good':'bad',
   mark:positive?'★':'✕',
   label:`Candidate · ${person.name} (${traitName})`,
   value:parts,
   art:{src:person.art.src,pos:person.art.pos,role:'Candidate',name:person.name,grade:person.grade}
  })
 }
 if(a.trait.note&&leader){
  const person=leaders[leader]
  const score=a.trait.reach+a.trait.discount*4+Math.round(a.trait.odds/2)
  const positive=score>=0
  const traitName=positive?person.strength:person.liability
  const parts=[
   a.trait.reach?signed(a.trait.reach)+' reach':'',
   a.trait.discount?'−'+a.trait.discount+' stamina':'',
   a.trait.odds?signed(a.trait.odds)+'% odds':''
  ].filter(Boolean).join(', ')
  lines.push({
   key:'leader',
   kind:positive?'good':'bad',
   mark:positive?'★':'✕',
   label:`Leader · ${person.name} (${traitName})`,
   value:parts,
   art:{src:person.art.src,pos:person.art.pos,role:'Party leader',name:person.name,grade:person.grade}
  })
 }
 if(a.reaction){
  const match=a.reaction.match(/^(.*)\s([+-]\d+)\sreach$/)
  if(match){
   const n=Number(match[2])
   lines.push({
    key:'tactic',
    kind:n>0?'good':n<0?'bad':'info',
    mark:n>0?'★':n<0?'✕':'•',
    label:'Rival tactic · '+match[1],
    value:signed(n)+' reach'
   })
  }else{
   lines.push({key:'tactic',kind:'info',mark:'•',label:a.reaction,value:''})
  }
 }
 if(a.odds<100){
  lines.push({
   key:'risk',
   kind:success?'good':'bad',
   mark:success?'★':'✕',
   label:`Risk check (${a.odds}% odds)`,
   value:success?'Passed':'Backfire −'+a.riskCost+' reach'
  })
 }
 lines.push({
  key:'rival',
  kind:'bad',
  mark:'✕',
  label:a.covered?'Rival interference (contested at stop)':'Rival interference (unopposed)',
  value:'−'+a.pressure+' reach'
 })
 if(entry.commitment){
  const diff=entry.finish-entry.start-delta
  const kept=diff>0
  lines.push({
   key:'commitment',
   kind:kept?'good':'bad',
   mark:kept?'★':'✕',
   label:(kept?'Commitment kept · ':'Broken commitment · ')+entry.commitment,
   value:pts(diff)+' pts'
  })
 }
 return lines
}

export function seatStatus(before:House,after:House):{flipped:boolean,favorable:boolean,text:string}{
 const seat=after.local.name.toUpperCase()
 const winnerName=after.names[after.local.winner].toUpperCase()
 if(before.local.winner!==after.local.winner){
  const alpWon=after.local.winner==='ALP'
  return {
   flipped:true,
   favorable:alpWon,
   text:alpWon?`SEAT MOVES INTO LABOR COLUMN`:`SEAT FALLS INTO ${winnerName} COLUMN`
  }
 }
 const alpLeads=after.local.winner==='ALP'
 return {
  flipped:false,
  favorable:alpLeads,
  text:alpLeads?`LABOR HOLDS LEAD IN ${seat} (+${after.local.margin.toFixed(2)}%)`:`${winnerName} LEADS ${seat} BY ${after.local.margin.toFixed(2)}%`
 }
}
