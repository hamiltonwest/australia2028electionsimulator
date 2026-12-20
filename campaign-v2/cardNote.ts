import {atRival,type Card} from './hand'
import {actions} from './leadership'
import {visitAction} from './tour'
import type {Desk} from './federalAI'

type Props={
 card:Card,row:number,price:number,last:boolean,
 seat?:string,desk?:Desk,travel?:boolean,previous:Card[],turn:number
}

/** The single line under a card name. Shared discounts, caps and total risk belong to the plan. */
export function cardNote({card:c,row,price,last,seat,desk,travel,previous,turn}:Props){
 const rival=atRival(c)
 const notes:string[]=[]
 if(c.meeting)notes.push('Meeting · +15 Unity')
 else if(row===0){
  notes.push(...(c.contested?[c.text.split(' · ')[0]]:[]),...(rival?[]:[c.text.split(' · ')[0]]))
  if(desk&&seat)notes.push(seat)
  if(rival||c.tag==='contest')notes.push(desk?'+12 risk':'+29 risk')
  if(travel)notes.push('+1 travel')
 }else if(row===1){
  if(desk){
   const action=actions[visitAction(c,desk)]
   notes.push(action.cost+(action.cost===1?' fund':' funds'))
  }
  if(c.tag==='media')notes.push(desk?'+6 risk, −10 Confidence if it fails':'+21 risk')
  if(c.id==='rally')notes.push('−10 Unity, +10 '+(desk?'Confidence':'Support')+' if it works')
  if(c.id==='forum')notes.push(turn<=18?'Keeps or promises a hearing':'Keeps a hearing')
  if(c.id==='listen')notes.push(desk?'Keeps a hearing, +10 Confidence if low or revisiting':'Keeps a hearing, +10 Support if low')
  if(c.id==='prep'&&previous[2]?.id==='blitz'&&!previous[2].meeting)notes.push('+10 Unity')
  if(!desk&&c.id===previous[1]?.id)notes.push('Repeat penalty')
 }else{
  if(c.tag==='media')notes.push(desk?'−8 risk':'−15 risk')
  if(c.id==='blitz')notes.push(desk?'−10 Unity, +0.5 pitch away from rival':'−10 Unity, blocks new pressure')
  if(c.id==='mentors'&&previous[2]?.id!=='mentors')notes.push(desk?'+10 Unity on backfire':'+10 Unity at the rival stop')
  if(c.id==='drivers'&&desk)notes.push('Free interstate travel')
 }
 if(price<c.cost)notes.push('−1 cost included')
 if(c.relief)notes.push('Relief −'+c.relief+' included')
 if(c.next&&!last)notes.push((c.next>0?'+':'−')+Math.abs(c.next)+' stamina tomorrow')
 return notes.join(' · ')
}
