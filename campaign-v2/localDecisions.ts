import {daily,DAYS,when} from './days.ts'
import {dilemmas,type ResponseId} from './dilemmas.ts'
import {depleted,type Attributes} from './attributes.ts'
import {replaceSelected,replacement,type Card,type Hand} from './hand.ts'
import type {Treasury} from './politicalPower.ts'

const catalogue=[
 {id:'meeting',name:'Team Meeting',cost:0,gap:1,max:20,detail:'+15 Unity. Give up Crew benefits and combos. Costs and fatigue still apply.'},
 {id:'mediation',name:'Branch Mediation',cost:25,gap:4,max:2,detail:'+20 Unity, −10 Candidate Support. Keep your crew in the field.'},
 {id:'organisers',name:'Borrow Organisers',cost:20,gap:3,max:3,detail:'Guarantee '+(daily?'a place you choose':'an unvisited booth')+' in tomorrow’s Venue row. Lose 10 Unity.'},
 {id:'radio',name:'Call Local Radio',cost:15,gap:3,max:3,detail:'Clear 4 points of next rival pressure on success. Add 8 risk points. Pay even on a backfire.'}
] as const
// Everyday ways to spend power. Listed only when the caller passes today's plan.
const everyday=[
 {id:'extra',name:'Extra Volunteers',cost:20,gap:1,max:4,detail:'+1 Stamina today.'},
 {id:'doorknock',name:'Doorknock Blitz',cost:20,gap:2,max:6,detail:'+8 reach at today’s stop if you have not been there before.'},
 {id:'release',name:'Press Release',cost:15,gap:2,max:6,detail:'Today’s Diary card counts as on the brief · +9 reach.'},
 {id:'shadow',name:'Shadow the Rival',cost:30,gap:3,max:3,detail:'Volunteers follow the rival · it costs 8 less reach today and built-up pressure clears.'},
 {id:'standby',name:'Crisis Comms on Standby',cost:15,gap:1,max:8,detail:'+15% odds on today’s risk check.'},
 {id:'barbecue',name:'Thank-You Barbecue',cost:15,gap:3,max:4,detail:'+8 Unity.'},
 {id:'phonebank',name:'Phone Bank',cost:20,gap:3,max:4,detail:'+8 Candidate Support.'},
 {id:'postal',name:'Postal Vote Drive',cost:30,gap:1,max:1,detail:'Early votes count 10% more in your seat for the rest of the campaign.'}
] as const
export type PlanFlags={planned:boolean,fresh:boolean,onBrief:boolean,covered:boolean,risky:boolean,early:boolean,seat:string}
export type Action=ResponseId|typeof catalogue[number]['id']|typeof everyday[number]['id']|'host'|'relief'
export function localOffers(hand:Hand,tracks:Attributes,turn:number,seed:number,previous:Card[],slots:number[]){
 return (['host','relief'] as const).flatMap(id=>{
  const row=id==='host'?1:2
  const value=row===1?tracks.support:tracks.unity
  if(value<75)return []
  const card=replacement(hand,id,turn,seed,previous)
  const old=hand[row][slots[row]]
  const reason=!card?'Already in the hand':!old||old.carried?'Select a fresh '+(row===1?'Diary':'Crew')+' card':''
  return [{id,name:row===1?'Community Host':'Call In Reserves',price:row===1?'20 Candidate Support':'20 Unity',
   cost:0,max:20,gap:1,left:20,row,card,reason,detail:card?'Replace '+(old?.name??'your selection')+' with '+card.name+' · '+card.cost+' stamina · '+card.reach+' reach':'No replacement available'}]
 })
}
export function localHand(raw:Hand,tracks:Attributes,turn:number,seed:number,previous:Card[],slots:number[],action?:Action){
 const offers=localOffers(raw,tracks,turn,seed,previous,slots)
 const offer=offers.find(o=>o.id===action)
 const hand=offer&&!offer.reason?replaceSelected(raw,offer.row,slots[offer.row],offer.card):assignCrew(raw,action)
 return {offers,hand}
}
export function localChoices(book:Treasury,tracks:Attributes,turn:number,pressure:number,diary?:Card,covered=false,hasTargets=false,plan?:PlanFlags){
 return [...dilemmas(book,tracks,turn),...[...catalogue,...(plan?everyday:[])].map(option=>{
  const uses=book.entries.filter(e=>e.decision===option.id)
  const ready=(uses.at(-1)?.turn??-20)+option.gap
  let reason=''
  if(turn>=DAYS)reason='No next turn'
  else if(option.id==='meeting'&&!depleted(tracks.unity))reason='Needs Unity at 33% or below'
  else if(option.id==='mediation'&&tracks.unity>40)reason='Needs Unity at 40% or below'
  else if(option.id==='mediation'&&tracks.support<=10)reason='Needs at least 11% Support'
  else if(option.id==='organisers'&&tracks.unity<=10)reason='Needs at least 11% Unity'
  else if(option.id==='organisers'&&!hasTargets)reason=daily?'Complete a plan first':'Complete a plan with an unvisited booth available'
  else if(option.id==='radio'&&!pressure)reason='No rival pressure'
  else if(option.id==='radio'&&covered)reason='This stop already clears pressure'
  else if(option.id==='radio'&&diary?.tag!=='media')reason='Choose a media Diary card'
  else if(plan&&(option.id==='extra'||option.id==='doorknock'||option.id==='release'||option.id==='shadow'||option.id==='standby')&&!plan.planned)reason='Complete a plan first'
  else if(option.id==='doorknock'&&!plan?.fresh)reason='Choose a stop you have not visited'
  else if(option.id==='release'&&plan?.onBrief)reason='Your Diary card is already on the brief'
  else if(option.id==='release'&&diary?.tag==='rest')reason='Choose an active Diary card'
  else if(option.id==='shadow'&&plan?.covered)reason='You already contest the rival today'
  else if(option.id==='standby'&&!plan?.risky)reason='No risk check today'
  else if(option.id==='barbecue'&&(tracks.unity<=40||tracks.unity>=75))reason='Needs Unity between 41% and 74%'
  else if(option.id==='phonebank'&&(tracks.support<=40||tracks.support>=75))reason='Needs Support between 41% and 74%'
  else if(option.id==='postal'&&plan?.early)reason='Early voting has started'
  else if(uses.length>=option.max)reason='All uses spent'
  else if(ready>turn)reason='Available '+when(ready)
  else if(book.balance<option.cost)reason='Needs '+(option.cost-book.balance)+' more PP'
  const detail=option.id==='postal'&&plan?option.detail.replace('Corio',plan.seat):option.detail
  return {...option,detail,reason,left:option.max-uses.length}
 })]
}
export function assignCrew(hand:Hand,action?:string):Hand{
 if(action!=='meeting')return hand
 return [hand[0],hand[1],hand[2].map(c=>({...c,meeting:true,reach:0,tag:'rest',next:Math.min(c.next,0),text:'In team meeting · no field benefits'}))]
}
