import {DAYS,debateTurn,when} from './days.ts'
import {dilemmas,type ResponseId} from './dilemmas.ts'
import {depleted,type Attributes} from './attributes.ts'
import type {House} from './house.ts'
import type {Treasury} from './politicalPower.ts'

const options=[
 {id:'cover',name:'Frontbench Travel',cost:0,gap:1,max:20,detail:'A frontbencher covers 1 interstate stamina to make an over-budget visit possible.'},
 {id:'hearing',name:'Public Hearing',cost:0,gap:1,max:20,detail:'Replace the selected fresh Diary card with Community Forum · 4 stamina · 18 reach.'},
 {id:'meeting',name:'Team Meeting',cost:0,gap:1,max:20,detail:'+15 Party Unity. Crew benefits and combos are suspended. Costs and fatigue remain.'},
 {id:'summit',name:'Backbench Peace Summit',cost:35,gap:4,max:3,detail:'+20 Party Unity. Concessions cost 10 Public Confidence.'},
 {id:'digital',name:'Outer-Suburbs Digital Blitz',cost:30,gap:3,max:3,detail:'Spend 1 extra fund to spread half the visit effect to another outer-metro seat in this state. Backfires spread too.'}
] as const
// Everyday ways to spend power. Listed only when the caller passes today's plan.
const everyday=[
 {id:'fundraiser',name:'Fundraiser Dinner',cost:20,gap:2,max:5,detail:'+1 fund tomorrow.'},
 {id:'adbuy',name:'Targeted Ad Buy',cost:25,gap:2,max:5,detail:'+0.3 points for you in one marginal seat in this state.'},
 {id:'tour',name:'Shadow Cabinet Tour',cost:30,gap:3,max:3,detail:'A frontbencher repeats half of today’s visit in another seat in this state. Backfires repeat too.'},
 {id:'debate',name:'Debate Prep',cost:40,gap:1,max:1,detail:'On debate day: +4 pitch and −10 risk.'},
 {id:'preferences',name:'Preference Deal',cost:35,gap:1,max:1,detail:'+0.25 points for you across this state for the rest of the campaign.'},
 {id:'prepoll',name:'Pre-Poll Staffing',cost:30,gap:2,max:4,detail:'Today’s visit counts at full strength despite early voting.'}
] as const
export type NationalPlan={planned:boolean,spare:number,early:boolean,state:string,ads:string[],tours:string[]}
export type Strategy=ResponseId|typeof options[number]['id']|typeof everyday[number]['id']
const near=(r:House['rows'][number])=>r.margin<6
export function adTargets(poll:House,seat?:string){
 const source=poll.rows.find(r=>r.name===seat)
 return source?poll.rows.filter(r=>r.state===source.state&&r.name!==seat&&near(r)).map(r=>r.name).sort():[]
}
export function tourTargets(poll:House,seat?:string){
 const source=poll.rows.find(r=>r.name===seat)
 return source?poll.rows.filter(r=>r.state===source.state&&r.name!==seat).map(r=>r.name).sort():[]
}
export function blitzTargets(poll:House,seat?:string){
 const source=poll.rows.find(r=>r.name===seat)
 return source?.region==='Outer Metro'?poll.rows.filter(r=>r.state===source.state&&r.region===source.region&&r.name!==seat):[]
}
export function nationalChoices(pp:Treasury,tracks:Attributes,turn:number,spare:number,hasTarget:boolean,plan?:NationalPlan){
 return [...dilemmas(pp,tracks,turn).map(c=>({...c,price:undefined})),...options.filter(o=>o.id==='cover'?tracks.unity>=75:o.id==='hearing'?tracks.support>=75:true).map(o=>{
  const discount=pp.office==='ALP'&&o.id==='summit'&&tracks.unity<=20?'Albanese':
   pp.office==='COA'&&o.id==='digital'&&tracks.support>=75?'Taylor':''
  const cost=o.cost-(discount?5:0)
  const used=pp.entries.filter(e=>e.decision===o.id)
  const ready=(used.at(-1)?.turn??-20)+o.gap
  let reason=''
  if(turn>=DAYS&&(o.id==='summit'||o.id==='meeting'))reason='No next turn'
  else if(o.id==='meeting'&&!depleted(tracks.unity))reason='Needs Party Unity at 33% or below'
  else if(o.id==='summit'&&tracks.unity>40)reason='Needs Party Unity at 40% or below'
  else if(o.id==='summit'&&tracks.support<=10)reason='Needs at least 11% Confidence'
  else if(o.id==='digital'&&!hasTarget)reason='Plan an outer-metro visit with another eligible seat in the state'
  else if(o.id==='digital'&&spare<1)reason='Reserve 1 fund after the visit'
  else if(used.length>=o.max)reason='All uses spent'
  else if(ready>turn)reason='Available '+when(ready)
  else if(pp.balance<cost)reason='Needs '+(cost-pp.balance)+' more PP'
  const price=o.id==='cover'?'20 Party Unity':o.id==='hearing'?'20 Public Confidence':undefined
  return {...o,cost,detail:o.detail+(discount?' '+discount+' saves 5 PP.':''),price,reason,left:o.max-used.length}
 }),...(plan?everyday:[]).map(o=>{
  const used=pp.entries.filter(e=>e.decision===o.id)
  const ready=(used.at(-1)?.turn??-20)+o.gap
  let reason=''
  if(o.id==='debate'&&turn>=debateTurn)reason='The debate has passed'
  else if(o.id!=='debate'&&!plan!.planned)reason='Choose today’s stop first'
  else if(o.id==='fundraiser'&&plan!.spare+2>=8)reason='Funds are full tomorrow anyway'
  else if(o.id==='adbuy'&&!plan!.ads.length)reason='No other marginal seat in this state'
  else if(o.id==='tour'&&!plan!.tours.length)reason='No other seat in this state'
  else if(o.id==='prepoll'&&!plan!.early)reason='Early voting has not started'
  else if(used.length>=o.max)reason='All uses spent'
  else if(ready>turn)reason='Available '+when(ready)
  else if(pp.balance<o.cost)reason='Needs '+(o.cost-pp.balance)+' more PP'
  const detail=o.id==='debate'?'Leaders’ debate '+when(debateTurn)+': +4 pitch and −10 risk.':
   (o.id==='adbuy'||o.id==='tour'||o.id==='preferences')&&plan!.state?o.detail.replace('this state',plan!.state):o.detail
  const aim=o.id==='adbuy'?{label:'Marginal Seat',empty:'Choose a seat',options:plan!.ads}:o.id==='tour'?{label:'Second Seat',empty:'Choose a seat',options:plan!.tours}:undefined
  return {...o,detail,price:undefined,aim,reason,left:o.max-used.length}
 })]
}
