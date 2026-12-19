import type {Action} from './localDecisions'
import {hearing,previewEffects,type EffectReport} from './campaignEffects'
import type {Attributes} from './attributes'
import type {Pick3,Card} from './hand'
import {slotChanges} from './compare'

function movement({before,after}:EffectReport){
 const values=[]
 if(before.unity!==after.unity)values.push('Unity '+before.unity+'% → '+after.unity+'%')
 if(before.support!==after.support)values.push((before.scope==='local'?'Support':'Confidence')+' '+before.support+'% → '+after.support+'%')
 return values.join(' · ')||'No change'
}

export function Preview({tracks,cards,previous,risk,hearingEffect,action,repeat,convert}:{convert?:boolean,repeat?:boolean,action?:Action|'summit'|'digital'|'cover'|'hearing',hearingEffect?:ReturnType<typeof hearing>,tracks:Attributes,cards:Pick3,previous:Card[],risk:boolean}){
 const outcomes=previewEffects(tracks,cards,previous,hearingEffect,action,repeat,convert)
 const good=movement(outcomes.success),bad=movement(outcomes.backfire)
 if(good==='No change'&&(!risk||bad===good))return null
 return <div className="effectPreview">{risk&&good!==bad?'Success · '+good+' / Backfire · '+bad:good}</div>
}

export function Summary({report,animate=false,last=false}:{last?:boolean,report?:EffectReport,animate?:boolean}){
 if(!report?.changes.length)return null
 const {changes,capped}=report
 const signed=(n:number)=>n>0?'+'+n:String(n)
 const lines=changes.map(c=>c.name+' '+[
  c.unity&&signed(c.unity)+' Unity',
  c.support&&signed(c.support)+(report.before.scope==='local'?' Support':' Confidence')
 ].filter(Boolean).join(', '))
 if(capped.unity||capped.support)lines.push('Limit applied · Unity '+signed(-capped.unity)+' / '+(report.before.scope==='local'?'Support':'Confidence')+' '+signed(-capped.support))
 return <div className={'effectReport'+(animate?' showChange':'')}>
  <strong>{movement(report)}</strong>
  {!last&&slotChanges(report.before,report.after)&&<div>Next hand · {slotChanges(report.before,report.after)}</div>}
  <div>{lines.join(' · ')}</div>
 </div>
}
