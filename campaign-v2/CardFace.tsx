import {atRival,type Card} from './hand'
import {actions} from './leadership'
import {visitAction} from './tour'
import type {Desk} from './federalAI'
import './card-face.css'

type Props={
 card:Card,row:number,slot:number,selected:boolean,price:number,last:boolean,
 seat?:string,desk?:Desk,travel?:boolean,previous:Card[],turn:number
}

// Show base contributions here. Shared discounts, caps and total risk belong to the plan.
export function CardFace({card:c,row,slot,selected,price,last,seat,desk,travel,previous,turn}:Props){
 const rival=atRival(c)
 const tag=rival?'Rival':c.tag
 const team=c.meeting||c.tag==='rest'
 const area=team?'Your team':seat||'Chosen seat'
 const notes:string[]=[]
 if(c.meeting)notes.push('Meeting · +15 Unity')
 else if(row===0){
  notes.push(c.text.split(' · ')[0])
  if(rival||c.tag==='contest')notes.push(desk?'+12 risk pts':'+29 risk pts')
  if(travel)notes.push('+1 travel')
 }else if(row===1){
  if(desk){
   const action=actions[visitAction(c,desk)]
   notes.push(action.cost+(action.cost===1?' fund':' funds'))
  }
  if(c.tag==='media')notes.push(desk?'+6 risk pts · −10 Confidence if failed':'+21 risk pts')
  if(c.id==='rally')notes.push('−10 Unity · +10 '+(desk?'Confidence':'Support')+' on success')
  if(c.id==='forum')notes.push(turn<=18?'Keep or promise hearing':'Keep hearing')
  if(c.id==='listen')notes.push(desk?'Hearing · +10 Confidence if low or revisiting':'Hearing · +10 Support if low')
  if(c.id==='prep'&&previous[2]?.id==='blitz'&&!previous[2].meeting)notes.push('+10 Unity')
  if(!desk&&c.id===previous[1]?.id)notes.push('Repeat penalty')
 }else{
  if(c.tag==='media')notes.push(desk?'−8 risk pts':'+15 odds if at risk')
  if(c.id==='blitz')notes.push(desk?'−10 Unity · +0.5 pitch away from rival':'−10 Unity · block pressure')
  if(c.id==='mentors'&&previous[2]?.id!=='mentors')notes.push(desk?'+10 Unity on backfire':'+10 Unity if challenging rival')
  if(c.id==='drivers'&&desk)notes.push('Free interstate travel')
 }
 if(price<c.cost)notes.push('−1 cost included')
 if(c.relief)notes.push('Relief −'+c.relief+' included')
 if(c.next&&!last)notes.push((c.next>0?'+':'')+c.next+' stamina tomorrow')
 return <>
  <span className="edge costLine"><span className="coin">{price}</span>stamina
   <span className="baseReach">+{c.reach} reach</span></span>
  <b className="cardTitle">{selected?'✓ ':''}{row===0?(slot+1)+' · ':''}{c.name}</b>
  <span className="cardArea">{tag} · {area}</span>
  {!!notes.length&&<span className="hint">{notes.join(' · ')}</span>}
 </>
}
