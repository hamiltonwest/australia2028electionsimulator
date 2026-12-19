import type {Attributes} from './attributes.ts'
import type {House} from './house.ts'
import type {Treasury} from './politicalPower.ts'

const options=[
 {id:'meeting',name:'Team meeting',cost:0,gap:1,max:20,detail:'+15 Party Unity. Crew benefits and combos are suspended. Costs and fatigue remain.'},
 {id:'summit',name:'Backbench Peace Summit',cost:35,gap:4,max:3,detail:'+20 Party Unity. Concessions cost 10 Public Confidence.'},
 {id:'digital',name:'Outer-Suburbs Digital Blitz',cost:30,gap:3,max:3,detail:'Spend 1 extra fund to spread half the visit effect to another outer-metro seat in this state. Backfires spread too.'}
] as const
export type Strategy=typeof options[number]['id']
export function blitzTargets(poll:House,seat?:string){
 const source=poll.rows.find(r=>r.name===seat)
 return source?.region==='Outer Metro'?poll.rows.filter(r=>r.state===source.state&&r.region===source.region&&r.name!==seat):[]
}
export function nationalChoices(pp:Treasury,tracks:Attributes,turn:number,spare:number,hasTarget:boolean){
 return options.map(o=>{
  const used=pp.entries.filter(e=>e.decision===o.id)
  const ready=(used.at(-1)?.turn??-20)+o.gap
  let reason=''
  if(turn>=20&&o.id!=='digital')reason='No next turn'
  else if(o.id==='meeting'&&tracks.unity>30)reason='Needs Party Unity at 30% or below'
  else if(o.id==='summit'&&tracks.unity>40)reason='Needs Party Unity at 40% or below'
  else if(o.id==='summit'&&tracks.support<=10)reason='Needs at least 11% Confidence'
  else if(o.id==='digital'&&!hasTarget)reason='Plan an outer-metro visit with another eligible seat in the state'
  else if(o.id==='digital'&&spare<1)reason='Reserve 1 fund after the visit'
  else if(used.length>=o.max)reason='All uses spent'
  else if(ready>turn)reason='Available turn '+ready
  else if(pp.balance<o.cost)reason='Needs '+(o.cost-pp.balance)+' more PP'
  return {...o,reason,left:o.max-used.length}
 })
}
