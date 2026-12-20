import type {EffectReport} from './campaignEffects'
import {slotChanges} from './compare'
import './resources.css'
import {withIcons} from './Mod'

function movement({before,after}:EffectReport){
 const values=[]
 if(before.unity!==after.unity)values.push('Unity '+before.unity+'% → '+after.unity+'%')
 if(before.support!==after.support)values.push((before.scope==='local'?'Support':'Confidence')+' '+before.support+'% → '+after.support+'%')
 return values.join(' · ')||'No change'
}

export function Summary({report,animate=false,last=false}:{last?:boolean,report?:EffectReport,animate?:boolean}){
 if(!report?.changes.length)return null
 const {changes,capped}=report
 const signed=(n:number)=>(n<0?'−':n>0?'+':'')+Math.abs(n)
 const lines=changes.map(c=>c.name+' '+[
  c.unity&&signed(c.unity)+' Unity',
  c.support&&signed(c.support)+(report.before.scope==='local'?' Support':' Confidence')
 ].filter(Boolean).join(', '))
 if(capped.unity||capped.support)lines.push('Limit applied · Unity '+signed(-capped.unity)+' / '+(report.before.scope==='local'?'Support':'Confidence')+' '+signed(-capped.support))
 return <div className={'effectReport'+(animate?' showChange':'')}>
  <strong>{withIcons(movement(report))}</strong>
  {!last&&slotChanges(report.before,report.after)&&<div>Next hand · {slotChanges(report.before,report.after)}</div>}
  <div>{withIcons(lines.join(' · '))}</div>
 </div>
}
