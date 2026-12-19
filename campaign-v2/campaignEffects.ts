import {attributes,type Attributes} from './attributes.ts'
import {atRival,type Pick3,type Card} from './hand.ts'

type Change={source:string,name:string,unity:number,support:number}
export function resolveEffects(before:Attributes,changes:Change[]){
 const sources=new Set<string>()
 let unity=0,support=0
 for(const change of changes){
  if(sources.has(change.source))throw Error('Duplicate campaign effect')
  sources.add(change.source)
  unity+=change.unity
  support+=change.support
 }
 const limit=(n:number)=>Math.max(-20,Math.min(20,n))
 const after=attributes(before.scope,before.unity+limit(unity),before.support+limit(support))
 const capped={unity:unity-(after.unity-before.unity),support:support-(after.support-before.support)}
 return {before,after,changes,capped}
}
export type EffectReport=ReturnType<typeof resolveEffects>

// Preview both branches without reading the risk roll. Only the played trio triggers.
export function previewEffects(before:Attributes,cards:Pick3,previous:Card[]){
 const [venue,diary,crew]=cards
 function branch(success:boolean){
  const changes:Change[]=[]
  function add(card:Card,unity:number,support:number){
   changes.push({source:card.id,name:card.name,unity,support})
  }
  if(diary.id==='rally')add(diary,-10,success?10:0)
  if(diary.id==='prep'&&previous[2]?.id==='blitz')add(diary,10,0)
  if(diary.id==='listen'&&before.support<=30)add(diary,0,10)
  if(crew.id==='blitz')add(crew,-10,0)
  if(crew.id==='mentors'&&previous[2]?.id!=='mentors'&&
    (before.scope==='local'?atRival(venue)&&diary.tag!=='rest':!success))add(crew,10,0)
  return resolveEffects(before,changes)
 }
 return {success:branch(true),backfire:branch(false)}
}
