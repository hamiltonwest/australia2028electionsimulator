import {type Side} from './sides.ts'
import {nominees,localTraits,type Nominee} from './nominees.ts'
import {leaders,type Leader} from './calendar.ts'
import {daily} from './days.ts'
import type {Pick3} from './hand.ts'
import {paid} from './recipes.ts'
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
 {tier:'gold',label:'Exceptional Breakthrough',rank:3},
 {tier:'green',label:'Successful Campaign Stop',rank:2},
 {tier:'lightgreen',label:'Modest Gains',rank:1},
 {tier:'neutral',label:'Uneventful Appearance',rank:0},
 {tier:'orange',label:'Campaign Setback',rank:-1},
 {tier:'red',label:'Major Embarrassment',rank:-2},
 {tier:'darkred',label:'Campaign Disaster',rank:-3}
]

export function netReach(entry:TurnResult):number{
 const {assessment:a,success}=entry
 return a.power+(success?a.hq?.wins??0:0)-a.pressure-(success?0:a.riskCost)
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

export const comboSlots=(plan:Pick3):[boolean,boolean,boolean]=>[...paid(plan)?.slots??[false,false,false]] as [boolean,boolean,boolean]

export type BreakdownLine={
 key:string
 kind:'good'|'bad'|'info'
 mark:'★'|'✕'|'•'
 label:string
 value:string
 art?:{src:string,pos?:string,role:'Candidate'|'Party Leader'|'Campaign Adviser',name:string,grade:string}
}

export type AbilityShowcase={
 key:'candidate'|'leader'
 role:'Candidate'|'Party Leader'|'Campaign Adviser'
 name:string
 party:string
 grade:string
 number:number
 total:number
 art:{src:string,pos?:string,credit:string}
 trait:string
 effect:string
 positive:boolean
}

const signed=(n:number)=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0'

export function abilityShowcases(entry:TurnResult,nominee?:Nominee,leader?:Leader):AbilityShowcase[]{
 const {assessment:a}=entry
 const cards:AbilityShowcase[]=[]
 if(a.local.note&&nominee){
  const person=nominees[nominee],l=a.local
  const score=l.reach+(l.discount??0)*4+Math.round(l.odds/2)+(l.sup??0)+(l.uni??0)+(l.pp??0)+(l.stand??0)*4-(l.rival??0)+(l.shield??0)/2+(l.freeTravel?4:0)
  const positive=score>0
  const effect=[
   l.reach?signed(l.reach)+' reach':'',
   l.discount?signed(-l.discount)+' stamina':'',
   l.odds?signed(l.odds)+'% odds':'',
   l.sup?signed(l.sup)+' Support':'',
   l.uni?signed(l.uni)+' Unity':'',
   l.pp?signed(l.pp)+' PP':'',
   l.stand?signed(l.stand)+' Standing':'',
   l.freeTravel?'free travel':'',
   l.rival?signed(l.rival)+' rival pressure':'',
   l.shield?'−'+l.shield+' backfire loss':''
  ].filter(Boolean).join(' · ')
  cards.push({
   key:'candidate',
   role:'Candidate',
   name:person.name,
   party:person.party,
   grade:person.grade,
   number:person.number,
   total:person.total,
   art:person.art,
   trait:l.on?.length?l.on.join(' and '):positive?localTraits[nominee][0]:localTraits[nominee][2],
   effect,
   positive
  })
 }
 if(a.trait.note&&leader){
  const person=leaders[leader]
  const t=a.trait
  const score=t.reach+t.discount*4+Math.round(t.odds/2)+(t.sup??0)+(t.uni??0)+(t.pp??0)+(t.stand??0)*4-(t.rival??0)+(t.shield??0)/2+(t.freeTravel?4:0)+(t.noRepeat?8:0)+(t.onIssue?8:0)+(t.early??0)/2
  const positive=score>=0
  const effect=[
   t.reach?signed(t.reach)+' reach':'',
   t.discount?signed(-t.discount)+' stamina':'',
   t.odds?signed(t.odds)+'% odds':'',
   t.sup?signed(t.sup)+' Support':'',
   t.uni?signed(t.uni)+' Unity':'',
   t.pp?signed(t.pp)+' PP':'',
   t.stand?signed(t.stand)+' Standing':'',
   t.freeTravel?'free travel':'',
   t.rival?(t.rival<=-12?'pressure frozen':signed(t.rival)+' rival pressure'):'',
   t.shield?'−'+t.shield+' backfire loss':'',
   t.noRepeat?'no repeat penalty':'',
   t.onIssue?'counts on issue':'',
   t.early?signed(t.early)+'% early scale':''
  ].filter(Boolean).join(' · ')
  cards.push({
   key:'leader',
   role:person.party==='IND'?'Campaign Adviser':'Party Leader',
   name:person.name,
   party:person.party,
   grade:person.grade,
   number:person.number,
   total:person.total,
   art:person.art,
   trait:t.on?.length?t.on.join(' and '):positive?person.strength:person.liability,
   effect,
   positive
  })
 }
 return cards
}

export function dispatchLines(entry:TurnResult,nominee?:Nominee,leader?:Leader):BreakdownLine[]{
 const {cards,assessment:a,success,delta}=entry
 const lines:BreakdownLine[]=[]
 if(a.pair.name){
  lines.push({
   key:'combo',
   kind:'good',
   mark:'★',
   label:a.pair.name+' combo'+(a.pair.discount?' (−1 stamina)':''),
   value:a.convert?'+10 Candidate Support':'+'+a.pair.boost+' reach'
  })
 }
 if(a.matched){
  lines.push({key:'issue',kind:'good',mark:'★',label:'Issue alignment ('+(cards[1].tag==='media'?'media':'local')+' brief)',value:'+9 reach'})
 }
 if(a.repeat){
  lines.push({key:'repeat',kind:'bad',mark:'✕',label:'Repeated diary card',value:'−9 reach'})
 }
 if(a.local.note&&nominee){
  const person=nominees[nominee],l=a.local
  const score=l.reach+(l.discount??0)*4+Math.round(l.odds/2)+(l.sup??0)+(l.uni??0)+(l.pp??0)+(l.stand??0)*4-(l.rival??0)+(l.shield??0)/2+(l.freeTravel?4:0)
  const positive=score>0
  const traitName=l.on?.length?l.on.join(' and '):positive?localTraits[nominee][0]:localTraits[nominee][2]
  const parts=[
   l.reach?signed(l.reach)+' reach':'',
   l.discount?signed(-l.discount)+' stamina':'',
   l.odds?signed(l.odds)+'% odds':'',
   l.sup?signed(l.sup)+' Support':'',
   l.uni?signed(l.uni)+' Unity':'',
   l.pp?signed(l.pp)+' PP':'',
   l.stand?signed(l.stand)+' Standing':'',
   l.freeTravel?'free travel':'',
   l.rival?signed(l.rival)+' rival pressure':'',
   l.shield?'−'+l.shield+' backfire loss':''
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
  const t=a.trait
  const score=t.reach+t.discount*4+Math.round(t.odds/2)+(t.sup??0)+(t.uni??0)+(t.pp??0)+(t.stand??0)*4-(t.rival??0)+(t.shield??0)/2+(t.freeTravel?4:0)+(t.noRepeat?8:0)+(t.onIssue?8:0)+(t.early??0)/2
  const positive=score>=0
  const traitName=t.on?.length?t.on.join(' and '):positive?person.strength:person.liability
  const parts=[
   t.reach?signed(t.reach)+' reach':'',
   t.discount?signed(-t.discount)+' stamina':'',
   t.odds?signed(t.odds)+'% odds':'',
   t.sup?signed(t.sup)+' Support':'',
   t.uni?signed(t.uni)+' Unity':'',
   t.pp?signed(t.pp)+' PP':'',
   t.stand?signed(t.stand)+' Standing':'',
   t.freeTravel?'free travel':'',
   t.rival?(t.rival<=-12?'pressure frozen':signed(t.rival)+' rival pressure'):'',
   t.shield?'−'+t.shield+' backfire loss':'',
   t.noRepeat?'no repeat penalty':'',
   t.onIssue?'counts on issue':'',
   t.early?signed(t.early)+'% early scale':''
  ].filter(Boolean).join(', ')
  lines.push({
   key:'leader',
   kind:positive?'good':'bad',
   mark:positive?'★':'✕',
   label:`Leader · ${person.name} (${traitName})`,
   value:parts,
   art:{src:person.art.src,pos:person.art.pos,role:person.party==='IND'?'Campaign Adviser':'Party Leader',name:person.name,grade:person.grade}
  })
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
 if(a.tacticName){
  const n=a.adjustment
  lines.push({
   key:'tactic',kind:n>0?'good':n<0?'bad':'info',mark:n>0?'★':n<0?'✕':'•',
   label:'Rival tactic · '+a.tacticName,value:signed(n)+' reach'
  })
 }
 lines.push({
  key:'rival',
  kind:'bad',
  mark:'✕',
  label:(a.covered?'Rival interference (contested at stop)':'Rival interference (unopposed)')+
   (a.rivalPressure?' · includes '+a.rivalPressure+' accumulated pressure':''),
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

export type ScoringStep={
 phase:1|2|3|4|5|6|7|8|9
 key:string
 atMs:number
 reach:number
 caption:string
}

export type ScoringTimeline={
 steps:ScoringStep[]
 pollAtMs:number
 pollDurationMs:number
 consequenceAtMs:number
 totalMs:number
 significant:boolean
}

export function buildScoringTimeline(entry:TurnResult,nominee?:Nominee,leader?:Leader,seatFlipped=false):ScoringTimeline{
 const {cards,assessment:a,success}=entry
 const verdict=classifyTurn(entry)
 const significant=seatFlipped||verdict.tier==='gold'||verdict.tier==='darkred'
 const stepGap=significant?290:250
 const steps:ScoringStep[]=[]
 let t=0
 let reach=0
 steps.push({phase:1,key:'deal',atMs:t,reach,caption:'Selected cards take the stage'})
 for(let k=0;k<3;k++){
  t+=230
  reach+=cards[k].reach
  steps.push({phase:2,key:'card-'+k,atMs:t,reach,caption:`${['Venue','Diary','Crew'][k]} · ${cards[k].name} (+${cards[k].reach})`})
 }
 if(a.pair.name){
  t+=stepGap
  reach+=a.pair.boost
  steps.push({phase:3,key:'combo',atMs:t,reach,caption:a.convert?'Packed Hall · +10 Candidate Support':`Combination · ${a.pair.name} (+${a.pair.boost})`})
 }
 if(a.matched){
  t+=210
  reach+=9
  steps.push({phase:3,key:'issue',atMs:t,reach,caption:'Issue alignment (+9)'})
 }
 if(a.repeat){
  t+=210
  reach-=9
  steps.push({phase:3,key:'repeat',atMs:t,reach,caption:'Repeated diary card (−9)'})
 }
 if(a.local.note&&nominee){
  t+=stepGap+40
  reach+=a.local.reach
  steps.push({phase:4,key:'candidate',atMs:t,reach,caption:`Candidate card · ${nominees[nominee].name}`})
 }
 if(a.trait.note&&leader){
  t+=stepGap+40
  reach+=a.trait.reach
  steps.push({phase:5,key:'leader',atMs:t,reach,caption:`${leaders[leader].party==='IND'?'Campaign adviser':'Party leader'} card · ${leaders[leader].name}`})
 }
 if(a.odds<100){
  t+=stepGap+30
  if(!success)reach-=a.riskCost
  steps.push({phase:6,key:'risk',atMs:t,reach,caption:success?`Risk check passed (${a.odds}%)`:`Risk check backfired (−${a.riskCost})`})
 }
 if(a.tacticName){
  t+=220
  reach+=a.adjustment
  steps.push({phase:7,key:'tactic',atMs:t,reach,caption:'Rival tactic revealed'})
 }
 t+=stepGap
 reach-=a.pressure
 steps.push({phase:7,key:'rival',atMs:t,reach,caption:`Rival interference (−${a.pressure})`})
 if(entry.commitment){
  t+=220
  steps.push({phase:7,key:'commitment',atMs:t,reach,caption:entry.finish-entry.start-entry.delta>0?'Commitment delivered':'Commitment broken'})
 }
 const pollAtMs=t+240
 const pollDurationMs=significant?960:660
 steps.push({phase:8,key:'poll',atMs:pollAtMs,reach,caption:'Counting electorate shift'})
 const consequenceAtMs=pollAtMs+pollDurationMs
 steps.push({phase:9,key:'consequence',atMs:consequenceAtMs,reach,caption:verdict.label})
 const totalMs=consequenceAtMs+(significant?620:360)
 return {steps,pollAtMs,pollDurationMs,consequenceAtMs,totalMs,significant}
}

export function seatStatus(before:House,after:House,side:Side='ALP',name='Labor'):{flipped:boolean,favorable:boolean,text:string}{
 const seat=after.local.name.toUpperCase()
 const winnerName=after.names[after.local.winner].toUpperCase()
 if(before.local.winner!==after.local.winner){
  const alpWon=after.local.winner===side
  return {
   flipped:true,
   favorable:alpWon,
   text:alpWon?`SEAT MOVES INTO ${name.toUpperCase()} COLUMN`:`SEAT FALLS INTO ${winnerName} COLUMN`
  }
 }
 const alpLeads=after.local.winner===side
 return {
  flipped:false,
  favorable:alpLeads,
  text:alpLeads?`${name.toUpperCase()} HOLDS LEAD IN ${seat} (+${after.local.margin.toFixed(2)}%)`:`${winnerName} LEADS ${seat} BY ${after.local.margin.toFixed(2)}%`
 }
}
