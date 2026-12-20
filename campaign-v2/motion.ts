import {useLayoutEffect,useRef} from 'react'
import {playCue,soundPref} from './sound'
export const speeds={Normal:1,Fast:.4,Instant:0}
export type Speed=keyof typeof speeds
export const speedKey='campaign_v2_dispatch_speed'
export const animationPace=()=>{
 const pace=speeds[speedPref()]
 if(typeof document!=='undefined')document.documentElement.dataset.pace=String(pace)
 return pace
}
export function speedPref():Speed{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return 'Instant'
 try{
  const value=localStorage.getItem(speedKey)
  if(value&&Object.hasOwn(speeds,value))return value as Speed
 }catch{}
 return 'Normal'
}

import {comboSlots} from './verdict'
import type {Pick3} from './hand'

// A new deal is signalled only when the player actually returns to the board.
export function useHandMotion(deal:number,combo:Pick3|null){
 const plans=useRef<HTMLDivElement>(null)
 const pace=animationPace()
 const signature=combo?.map(card=>card.id).join('/')
 const mask=combo?comboSlots(combo).map(Number).join(''):''
 useLayoutEffect(()=>{
  const root=plans.current
  if(!root||!deal||!pace)return
  const animations=new Map<Element,Animation>()
  root.querySelectorAll<HTMLElement>('[data-fresh]').forEach((el,index)=>{
   if(!el.animate)return
   animations.set(el,el.animate([
    {opacity:.12,transform:'perspective(500px) translate(-16px,10px) rotateY(-28deg) rotate(-3deg)'},
    {opacity:1,transform:'none'}
   ],{duration:188*pace,delay:index*36*pace,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))
  })
  if(animations.size)playCue('deal',soundPref())
  function settle(e:Event){
   const slot=(e.target as Element).closest('.handSlot')
   if(slot)animations.get(slot)?.cancel()
  }
  root.addEventListener('pointerdown',settle)
  root.addEventListener('focusin',settle)
  return ()=>{
   root.removeEventListener('pointerdown',settle)
   root.removeEventListener('focusin',settle)
   animations.forEach(a=>a.cancel())
  }
 },[deal])
 useLayoutEffect(()=>{
  if(!signature||!plans.current)return
  const effects:Animation[]=[]
  plans.current.querySelectorAll<HTMLElement>('[data-card][aria-pressed=true]').forEach((el,i)=>{
   if(mask[i]!=='1')return
   el.dataset.combo='true'
   if(pace&&el.animate)effects.push(el.animate([
    {transform:'translateY(0)'},{transform:'translateY(-4px)',boxShadow:'inset 0 0 0 3px #ffda84'},{transform:'translateY(0)'}
   ],{duration:210*pace,delay:i*25*pace}))
  })
  const root=plans.current
  return ()=>{
   effects.forEach(a=>a.cancel())
   root.querySelectorAll<HTMLElement>('[data-combo]').forEach(el=>delete el.dataset.combo)
  }
 },[signature,mask,pace])
 return {plans,pace}
}
