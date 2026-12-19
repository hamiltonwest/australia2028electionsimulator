import {combinations,crewSlots,type Hand,type Pick3} from './hand.ts'

import type {EffectReport} from './campaignEffects.ts'
export function outlook(result:{success:EffectReport,backfire:EffectReport},risk:number,last:boolean){
 function short({after,before}:EffectReport){
  const values=[]
  if(after.unity!==before.unity)values.push('Unity '+after.unity+'%')
  if(after.support!==before.support)values.push((before.scope==='local'?'Support ':'Confidence ')+after.support+'%')
  if(!last&&crewSlots(after.unity)<3)values.push(crewSlots(after.unity)+' Crew tomorrow')
  return values.join(' · ')
 }
 const good=short(result.success),bad=short(result.backfire)
 return risk&&good!==bad?'Success '+(good||'unchanged')+' / Backfire '+(bad||'unchanged'):good
}
type Preview={block?:string,spent:number,risk:number,next:number,combo:string,gain:number,loss:number,context:string}
const signed=(n:number)=>n>0?'+'+n:String(n)
export function compare(hand:Hand,cards:Pick3,stamina:number,final:boolean,preview:(plan:Pick3)=>Preview,pins?:number[]){
 function evaluate(plan:Pick3){
  const p=preview(plan)
  if(!pins)return p
  const lost=plan.filter((card,k)=>hand[k][pins[k]]===card).map(c=>c.name)
  p.context=[p.context,!final&&p.next+' stamina tomorrow',lost.length&&'Releases '+lost.join(', ')].filter(Boolean).join(' · ')
  return p
 }
 const base=evaluate(cards)
 const options=hand.flatMap((row,k)=>row.flatMap((card,j)=>{
  if(card.id===cards[k].id)return []
  const trial:Pick3=[...cards]
  trial[k]=card
  const alt=evaluate(trial)
  const changes=[
   signed(alt.spent-base.spent)+' stamina cost',
   signed(alt.risk-base.risk)+' risk pts',
   !final&&alt.next!==base.next?signed(alt.next-base.next)+' tomorrow':'',
   alt.combo!==base.combo?alt.combo||'Lose '+base.combo:''
  ].filter(Boolean).join(' · ')
  return [{k,j,id:card.id,name:card.name,from:cards[k].name,changes,alt,short:Math.max(0,alt.spent-stamina)}]
 }))
 const fix=base.spent>stamina?options.find(o=>!o.short&&!o.alt.block):undefined
 const candidates=(pins?combinations(hand):[]).flatMap(plan=>{
  const moves=plan.flatMap((c,k)=>cards[k]===c?[]:[{k,j:hand[k].indexOf(c)}])
  if(moves.length<2)return []
  const alt=evaluate(plan)
  return alt.spent>stamina||alt.block?[]:[{moves,alt,name:plan.map(c=>c.name).join(' · ')}]
 })
 const expected=(p:Preview)=>p.gain+(p.loss-p.gain)*p.risk/100
 const ranks:[string,(p:Preview)=>number][]=[
  ['Best expected swing',expected],['Lowest risk',p=>-p.risk],['Least stamina',p=>-p.spent]
 ]
 const plans=ranks.flatMap(([label,score])=>{
  const best=candidates.sort((a,b)=>score(b.alt)-score(a.alt)||expected(b.alt)-expected(a.alt))[0]
  return best?[{...best,label}]:[]
 }).filter((p,i,list)=>list.findIndex(x=>x.moves===p.moves)===i)
 return {base,options,fix,plans}
}
