import {sideOf,speak,wordsOf,type Side} from './sides.ts'
import type {TurnResult} from './cardRun.ts'
import type {House} from './house.ts'
import type {FederalReport} from './national.ts'
import {classifyTurn,turnTotal} from './verdict.ts'

export type SeatFlip={
 name:string
 state:string
 from:string
 to:string
 fromName:string
 toName:string
 margin:number
 isHome:boolean
}

export type PartySeats={
 from:number
 to:number
 delta:number
}

export type NationalSummary={
 tppFrom:number
 tppTo:number
 tppDelta:number
 labor:PartySeats
 coalition:PartySeats
 crossbench:PartySeats
 flips:SeatFlip[]
 projection:string
 projectionTone:'alp'|'coa'|'hung'
 headline:FederalReport|null
}

export function nationalReport(before:House,after:House,headline:FederalReport|null):NationalSummary{
 const totalSeats=after.rows.length
 const alpFrom=before.tally.ALP??0,alpTo=after.tally.ALP??0
 const coaFrom=before.tally.COA??0,coaTo=after.tally.COA??0
 const xbFrom=totalSeats-alpFrom-coaFrom,xbTo=totalSeats-alpTo-coaTo
 const flips:SeatFlip[]=[]
 for(let i=0;i<totalSeats;i++){
  const prev=before.rows[i],curr=after.rows[i]
  if(prev&&curr&&prev.winner!==curr.winner){
   flips.push({
    name:curr.name,
    state:curr.state,
    from:prev.winner,
    to:curr.winner,
    fromName:before.names[prev.winner]??prev.winner,
    toName:after.names[curr.winner]??curr.winner,
    margin:curr.margin,
    isHome:curr.name===after.local.name
   })
  }
 }
 flips.sort((a,b)=>Number(b.isHome)-Number(a.isHome)||a.margin-b.margin||a.name.localeCompare(b.name))
 const tppFrom=before.tpp,tppTo=after.tpp
 const tppDelta=Math.round(tppTo*100)-Math.round(tppFrom*100)
 const gov=after.government
 const projection=gov==='ALP'?`LABOR MAJORITY PROJECTED (${alpTo} SEATS)`:
  gov==='COA'?`COALITION MAJORITY PROJECTED (${coaTo} SEATS)`:
  gov?`${(after.names[gov]??gov).toUpperCase()} MAJORITY PROJECTED`:
  `HUNG PARLIAMENT PROJECTED (${after.majority} NEEDED)`
 const projectionTone=gov==='ALP'?'alp':gov==='COA'?'coa':'hung'
 return {
  tppFrom,tppTo,tppDelta,
  labor:{from:alpFrom,to:alpTo,delta:alpTo-alpFrom},
  coalition:{from:coaFrom,to:coaTo,delta:coaTo-coaFrom},
  crossbench:{from:xbFrom,to:xbTo,delta:xbTo-xbFrom},
  flips,
  projection,
  projectionTone,
  headline
 }
}

export type MilestoneId=
 |'majority_gained'
 |'majority_lost'
 |'local_lead_gained'
 |'local_lead_lost'
 |'debate_won'
 |'policy_breakthrough'
 |'campaign_scandal'
 |'rare_combo'

export type Milestone={
 id:MilestoneId
 tone:'gold'|'good'|'bad'
 badge:string
 title:string
 detail:string
}

const rareCombos=new Set([
 'Taking the Fight to Them',
 'National Audience',
 'Packed Hall',
 'Morning Rush',
 'Front Page',
 'Inbox Cleared'
])

export function detectMilestones(entry:TurnResult,before:House,after:House,nat:FederalReport|null):Milestone[]{
 const seat=after.local.name,side=sideOf(seat)
 // National milestones are Labor's and the Coalition's to win. Smaller parties hear only about their own seat.
 const list=laborMilestones(entry,before,after,nat,side).filter(m=>side==='ALP'||!['majority_gained','majority_lost'].includes(m.id)&&!(m.id==='debate_won'&&m.title.startsWith('Leaders')))
 return list.map(m=>({...m,title:speak(m.title,seat),detail:speak(m.detail,seat)}))
}
function laborMilestones(entry:TurnResult,before:House,after:House,nat:FederalReport|null,side:Side):Milestone[]{
 const list:Milestone[]=[]
 const seat=after.local.name
 const verdict=classifyTurn(entry)
 const total=turnTotal(entry)
 const [v,d]=entry.cards
 const pair=entry.assessment.pair.name

 if(before.local.winner!==side&&after.local.winner===side){
  list.push({
   id:'local_lead_gained',
   tone:'gold',
   badge:'Electorate Milestone',
   title:`${side==='ALP'?'Labor':wordsOf(seat).name} Takes the Lead in ${seat}`,
   detail:`${seat} moves into ${side==='ALP'?'the Labor':'your'} column by ${after.local.margin.toFixed(2)} points after preferences.`
  })
 }else if(before.local.winner===side&&after.local.winner!==side){
  const opp=after.names[after.local.winner]??after.local.winner
  list.push({
   id:'local_lead_lost',
   tone:'bad',
   badge:'Electorate Warning',
   title:`${side==='ALP'?'Labor':wordsOf(seat).name} Falls Behind in ${seat}`,
   detail:`${opp} moves ahead in ${seat} by ${after.local.margin.toFixed(2)} points after preferences.`
  })
 }

 if(before.government!=='ALP'&&after.government==='ALP'){
  list.push({
   id:'majority_gained',
   tone:'gold',
   badge:'National Milestone',
   title:'Majority Threshold Crossed',
   detail:`Labor reaches ${after.tally.ALP??0} projected House seats, passing the ${after.majority}-seat majority line.`
  })
 }else if(before.government==='ALP'&&after.government!=='ALP'){
  list.push({
   id:'majority_lost',
   tone:'bad',
   badge:'National Setback',
   title:'Projected Labor Majority Lost',
   detail:after.government==='COA'
    ?`The Coalition overtakes Labor with ${after.tally.COA??0} projected House seats.`
    :`Labor slips to ${after.tally.ALP??0} projected seats, leaving a hung parliament on current numbers.`
  })
 }

 const nationalDebateWin=nat?.title==='Leaders’ debate'&&nat.points>0
 const localDebateWin=d.id==='night'&&entry.success&&total>=9
 if(nationalDebateWin||localDebateWin){
  list.push({
   id:'debate_won',
   tone:'good',
   badge:'Debate Milestone',
   title:nationalDebateWin?'Leaders’ Debate Won':'Commanding Studio Debate Victory',
   detail:nationalDebateWin
    ?'A strong national debate night lifts Labor across key battlegrounds.'
    :`Winning the televised exchange out of ${v.name} boosts local momentum in ${seat}.`
  })
 }

 if(verdict.tier==='gold'||(d.id==='policy'&&entry.success&&total>=11)){
  list.push({
   id:'policy_breakthrough',
   tone:'gold',
   badge:'Breakthrough',
   title:d.id==='policy'?'Major Policy Breakthrough':'Exceptional Campaign Breakthrough',
   detail:`A high-impact stop in ${v.name} delivers one of the strongest swings of the campaign.`
  })
 }

 const broken=Boolean(entry.commitment)&&entry.finish-entry.start-entry.delta<0
 if(verdict.tier==='darkred'||(!entry.success&&total<=-20)||(broken&&total<=-18)){
  list.push({
   id:'campaign_scandal',
   tone:'bad',
   badge:'Campaign Crisis',
   title:broken?'Broken Promise Fallout':'Significant Campaign Scandal',
   detail:broken
    ?`Failing to honour the ${entry.commitment} pledge triggers a sharp local backlash in ${seat}.`
    :`A costly public misstep in ${v.name} hands the opposition a major opening.`
  })
 }

 if(rareCombos.has(pair)){
  list.push({
   id:'rare_combo',
   tone:'good',
   badge:'Signature Combo',
   title:`${pair} Combination Triggered`,
   detail:`Matching ${v.name}, ${d.name.toLowerCase()} and ${entry.cards[2].name.toLowerCase()} unlocked +${entry.assessment.pair.boost} bonus reach.`
  })
 }

 return list
}
