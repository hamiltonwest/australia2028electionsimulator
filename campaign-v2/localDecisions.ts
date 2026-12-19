import type {Attributes} from './attributes.ts'
import type {Card,Hand} from './hand.ts'
import type {Treasury} from './politicalPower.ts'

const catalogue=[
 {id:'meeting',name:'Team meeting',cost:0,gap:1,max:20,detail:'+15 Unity. Give up Crew benefits and combos. Costs and fatigue still apply.'},
 {id:'mediation',name:'Branch mediation',cost:25,gap:4,max:2,detail:'+20 Unity, −10 Candidate Support. Keep your crew in the field.'},
 {id:'organisers',name:'Borrow organisers',cost:20,gap:3,max:3,detail:'Guarantee an unvisited booth in tomorrow’s Venue row. Lose 10 Unity.'},
 {id:'radio',name:'Call local radio',cost:15,gap:3,max:3,detail:'Clear 4 points of next rival pressure on success. Add 8 risk points. Pay even on a backfire.'}
] as const
export type Action=typeof catalogue[number]['id']
export function localChoices(book:Treasury,tracks:Attributes,turn:number,pressure:number,diary?:Card,covered=false,hasTargets=false){
 return catalogue.map(option=>{
  const uses=book.entries.filter(e=>e.decision===option.id)
  const ready=(uses.at(-1)?.turn??-20)+option.gap
  let reason=''
  if(turn>=20)reason='No next turn'
  else if(option.id==='meeting'&&tracks.unity>30)reason='Needs Unity at 30% or below'
  else if(option.id==='mediation'&&tracks.unity>40)reason='Needs Unity at 40% or below'
  else if(option.id==='mediation'&&tracks.support<=10)reason='Needs at least 11% Support'
  else if(option.id==='organisers'&&tracks.unity<=10)reason='Needs at least 11% Unity'
  else if(option.id==='organisers'&&!hasTargets)reason='Complete a plan with an unvisited booth available'
  else if(option.id==='radio'&&!pressure)reason='No rival pressure'
  else if(option.id==='radio'&&covered)reason='This stop already clears pressure'
  else if(option.id==='radio'&&diary?.tag!=='media')reason='Choose a media Diary card'
  else if(uses.length>=option.max)reason='All uses spent'
  else if(ready>turn)reason='Available turn '+ready
  else if(book.balance<option.cost)reason='Needs '+(option.cost-book.balance)+' more PP'
  return {...option,reason,left:option.max-uses.length}
 })
}
export function assignCrew(hand:Hand,action?:Action|'summit'|'digital'):Hand{
 if(action!=='meeting')return hand
 return [hand[0],hand[1],hand[2].map(c=>({...c,meeting:true,reach:0,tag:'rest',next:Math.min(c.next,0),text:'In team meeting · no field benefits'}))]
}
