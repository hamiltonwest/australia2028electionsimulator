import {handSlots,type Attributes} from './attributes.ts'
import {combinations,combo,type Card,type Hand,type Pick3} from './hand.ts'
import {comboSlots} from './verdict.ts'
import {paid,recipes} from './recipes.ts'
import {daily} from './days.ts'

import type {EffectReport} from './campaignEffects.ts'
// Describe tomorrow's Diary and Crew capacity when a track crosses a threshold.
export function slotChanges(before:Attributes,after:Attributes){
 const from=handSlots(before),to=handSlots(after)
 return ['Diary','Crew'].flatMap((name,k)=>from[k]===to[k]?[]:[name+' '+from[k]+' → '+to[k]]).join(' · ')
}
// Forecast the next deal for both outcomes. Pins occupy slots in their own row.
export function nextHand(tracks:Attributes|undefined,projection:{success:EffectReport,backfire:EffectReport}|null|undefined,risk:boolean,pinned:boolean[]){
 const held=pinned.filter(Boolean).length
 if(!tracks)return {held,fresh:String(9-held),notes:[] as string[]}
 const outcomes=projection?[projection.success.after,...(risk?[projection.backfire.after]:[])]:[tracks]
 const slots=outcomes.map(t=>handSlots(t))
 const fresh=[...new Set(slots.map(([diary,crew])=>3+diary+crew-held))].join(' or ')
 const moves=outcomes.map(t=>slotChanges(tracks,t))
 const change=moves.length>1&&moves[0]!==moves[1]?'Success '+(moves[0]||'no change')+' / Backfire '+(moves[1]||'no change'):moves[0]
 const full=['Diary','Crew'].flatMap((name,k)=>slots.some(s=>s[k]===1)?[pinned[k+1]?'Pinned '+name+' fills the row':'A '+name+' pin would fill the row']:[])
 return {held,fresh,notes:[...(change?[change]:[]),...full]}
}
export function outlook(result:{success:EffectReport,backfire:EffectReport},risk:number,last:boolean){
 function short({after,before}:EffectReport){
  const values=[]
  if(after.unity!==before.unity)values.push('Unity '+after.unity+'%')
  if(after.support!==before.support)values.push((before.scope==='local'?'Support ':'Confidence ')+after.support+'%')
  const slots=last?'':slotChanges(before,after)
  if(slots)values.push(slots+' tomorrow')
  return values.join(' · ')
 }
 const good=short(result.success),bad=short(result.backfire)
 return risk&&good!==bad?'Success '+(good||'unchanged')+' / Backfire '+(bad||'unchanged'):good
}
type Preview={block?:string,spent:number,risk:number,next:number,combo:string,gain:number,loss:number,context:string,reach?:number}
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
   alt.combo===base.combo?'':daily?[base.combo&&'Lose '+base.combo,alt.combo&&'Gain '+alt.combo].filter(Boolean).join(' · '):alt.combo||'Lose '+base.combo
  ].filter(Boolean).join(' · ')
  return [{k,j,id:card.id,name:card.name,from:cards[k].name,changes,alt,short:Math.max(0,alt.spent-stamina),
   delta:{stamina:base.spent-alt.spent,reach:(alt.reach??0)-(base.reach??0),short:Math.max(0,alt.spent-stamina),
    pair:alt.combo!==base.combo?alt.combo:'',lost:alt.combo!==base.combo?base.combo:'',block:!!alt.block}}]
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

/** Best affordable combo each card could complete with the cards already chosen. */
export function comboHints(hand:Hand,selection:number[],afford:(plan:Pick3)=>boolean){
 const hints=new Map<Card,ReturnType<typeof combo>>(),picked=hand.flatMap((row,k)=>row[selection[k]]??[])
 if(!picked.length)return hints
 for(const plan of combinations(hand)){
  const pair=combo(plan)
  if(!pair.name||!afford(plan))continue
  const slots=comboSlots(plan)
  plan.forEach((c,k)=>{
   if(!slots[k]||!plan.some((other,n)=>n!==k&&slots[n]&&picked.includes(other)))return
   if(plan.some((other,n)=>n!==k&&selection[n]>=0&&hand[n][selection[n]]!==other))return
   if(pair.boost>(hints.get(c)?.boost??0))hints.set(c,pair)
  })
 }
 return hints
}

/** N1.1: as above, and before the first tap it also marks every signature pair the player can afford. */
export function pairHints(hand:Hand,selection:number[],afford:(plan:Pick3)=>boolean){
 const hints=comboHints(hand,selection,afford)
 if(selection.every(j=>j>=0))return hints
 for(const plan of combinations(hand)){
  const pair=paid(plan)
  if(!pair?.parts||plan.some((c,k)=>selection[k]>=0&&hand[k][selection[k]]!==c)||!afford(plan))continue
  plan.forEach((c,k)=>{if(pair.slots[k]&&pair.boost>(hints.get(c)?.boost??0))hints.set(c,combo(plan))})
 }
 return hints
}

export type Delta=ReturnType<typeof compare>['options'][number]['delta']

/** Every different pair in this hand the player can afford, best reach first. Each comes with its strongest third card. */
export type PairPlan={name:string,boost:number,discount:number,named:boolean,slots:readonly boolean[],cards:number[],spent:number,reach:number}
export function pairPlans(hand:Hand,stamina:number,preview:(plan:Pick3)=>{spent:number,reach:number,block?:boolean}):PairPlan[]{
 const best=new Map<string,PairPlan>()
 for(const plan of combinations(hand)){
  const pair=combo(plan)
  // A card swapped in by a Decision has to stay, because the swap belongs to its slot.
  if(!pair.name||hand.some((row,k)=>row.some(c=>c.original)&&!plan[k].original))continue
  const {spent,reach,block}=preview(plan)
  if(block||spent>stamina)continue
  const slots=comboSlots(plan),key=[pair.name,...plan.map((c,k)=>slots[k]?c.id+c.name:'')].join('/')
  if((best.get(key)?.reach??-Infinity)>=reach)continue
  best.set(key,{name:pair.name,boost:pair.boost,discount:pair.discount,named:!!paid(plan)?.parts,slots,cards:plan.map((c,k)=>hand[k].indexOf(c)),spent,reach})
 }
 return [...best.values()].sort((a,b)=>b.reach-a.reach)
}

/** Signature pairs in this hand that cannot be played now, and what each is waiting for. */
export type PairGap={name:string,reason:string,has:string}
export function pairGaps(hand:Hand,stamina:number,preview:(plan:Pick3)=>{spent:number,block?:boolean},winner=(plan:Pick3)=>paid(plan)?.name):PairGap[]{
 if(hand[2].some(c=>c.meeting))return [{name:'Pairs Are Off',reason:'Team Meeting replaces your Crew',has:''}]
 const plans=combinations(hand).map(plan=>({plan,...preview(plan)})),short:PairGap[]=[],missing:PairGap[]=[]
 for(const recipe of recipes){
  if(!recipe.parts)continue
  const all=plans.filter(p=>recipe.test(p.plan)),wins=all.filter(p=>winner(p.plan)===recipe.name)
  if(wins.some(p=>!p.block&&p.spent<=stamina))continue
  if(all.length){
   const open=wins.filter(p=>!p.block),least=Math.min(...open.map(p=>p.spent))
   const reason=open.length?least-stamina+' stamina short':wins.length?'Undo your decision first':winner(all[0].plan)+' pays instead'
   short.push({name:recipe.name,reason,has:recipe.parts.map(p=>all[0].plan[p.row].name).join(' · ')})
   continue
  }
  const gone=recipe.parts.filter(p=>!hand[p.row].some(p.is))
  if(gone.length===1)missing.push({name:recipe.name,reason:'Needs '+gone[0].needs,has:recipe.parts.filter(p=>p!==gone[0]).map(p=>hand[p.row].find(p.is)!.name).join(' · ')})
 }
 return [...short,...missing]
}

type Links={name:string,named:boolean,tier?:number,boost:number,discount:number,slots:readonly boolean[],links?:readonly boolean[],/** The rows a named play itself needs. */parts:readonly boolean[],label:string}
/** Pairs and card marks when matching neighbours pay. Named plays show before the first tap, links once a card is chosen. */
export function linkPlans(hand:Hand,selection:readonly number[],pay:(plan:Pick3)=>Links,preview:(plan:Pick3)=>{spent:number,reach:number,block?:boolean}){
 const best=new Map<string,PairPlan>(),marks=new Map<Card,{label:string,worth:number,tier:number}>(),picked=hand.map((row,k)=>row[selection[k]]),chosen=picked.filter(Boolean)
 for(const p of combinations(hand)){
  const x=pay(p),t=preview(p)
  if(!x.name||t.block)continue
  const key=[x.name,...p.map((c,k)=>x.slots[k]?c.id+c.name:'')].join('/')
  if((best.get(key)?.reach??-Infinity)<t.reach&&!hand.some((row,k)=>row.some(c=>c.original)&&!p[k].original))
   best.set(key,{name:x.name,boost:x.boost,discount:x.discount,named:x.named,slots:x.slots,cards:p.map((c,k)=>hand[k].indexOf(c)),spent:t.spent,reach:t.reach})
  if(p.some((c,k)=>selection[k]>=0&&picked[k]!==c)||!x.named&&!chosen.length)continue
  p.forEach((c,k)=>{
   // A link counts only between neighbours that are both in the plan. Old pairs join every row they use.
   const linked=p.some((o,n)=>n!==k&&chosen.includes(o)&&(x.links?Math.abs(n-k)===1&&x.links[Math.min(n,k)]:x.slots[k]&&x.slots[n]))
   const own=x.named&&x.parts[k],worth=own?100+x.boost:x.links?(x.tier??2):x.boost
   const showTier=chosen.length>=2?(x.tier||2):Math.min(2,x.tier||2),showBoost=showTier===3?x.boost:Math.min(3,x.boost||3)
   const maxTier=Math.max(marks.get(c)?.tier??0,x.tier??2)
   if((own||linked)&&worth>(marks.get(c)?.worth??0))marks.set(c,{label:own||!x.links?x.label:x.tier?'x'+showTier+' +'+showBoost:'Link +'+Math.min(3,x.boost||3),worth,tier:maxTier})
   else if((own||linked)&&marks.has(c))marks.get(c)!.tier=maxTier
  })
 }
 return {pairs:[...best.values()].sort((a,b)=>b.reach-a.reach),hints:new Map([...marks].map(([c,m])=>[c,m.label])),tiers:new Map([...marks].map(([c,m])=>[c,m.tier]))}
}
