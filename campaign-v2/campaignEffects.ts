import {DAYS,when} from './days.ts'
import {responses,type ResponseId} from './dilemmas.ts'
import type {Action} from './localDecisions.ts'
import {attributes,depleted,type Attributes} from './attributes.ts'
import {atRival,type Pick3,type Card} from './hand.ts'

export type Change={spend?:boolean,source:string,name:string,unity:number,support:number}
export function resolveEffects(before:Attributes,changes:Change[],/** Political Survivor: the first fall into the lowest band stops just above it. */floor=false){
 const sources=new Set<string>()
 let unity=0,support=0,unityCost=0,supportCost=0
 for(const change of changes){
  if(sources.has(change.source))throw Error('Duplicate campaign effect')
  sources.add(change.source)
  if(change.spend){
   unityCost-=change.unity
   supportCost-=change.support
   continue
  }
  unity+=change.unity
  support+=change.support
 }
 const limit=(n:number)=>Math.max(-20,Math.min(20,n))
 let after=attributes(before.scope,before.unity+limit(unity)-unityCost,before.support+limit(support)-supportCost)
 if(floor){
  const u=depleted(after.unity)&&!depleted(before.unity)?34-after.unity:0,s=depleted(after.support)&&!depleted(before.support)?34-after.support:0
  if(u||s){changes=[...changes,{source:'survivor',name:'Political Survivor',unity:u,support:s}];unity+=u;support+=s;after=attributes(before.scope,after.unity+u,after.support+s)}
 }
 const capped={unity:unity-unityCost-(after.unity-before.unity),support:support-supportCost-(after.support-before.support)}
 return {before,after,changes,capped}
}
export type EffectReport=ReturnType<typeof resolveEffects>

// Preview both branches without reading the risk roll. Only the played trio triggers.
export function previewEffects(before:Attributes,cards:Pick3,previous:Card[],hearingEffect?:ReturnType<typeof hearing>,action?:string,repeat=false,convert=false,/** New rules: Unity from the day's stop. */stopUnity=0,/** Office purchases. */office?:{success:Change[],backfire:Change[],floor?:boolean},extra?:Change,combo?:{success?:Change,cushion?:string}){
 const [venue,diary,crew]=cards
 function branch(success:boolean){
  const changes:Change[]=[]
  function add(card:Card,unity:number,support:number){
   changes.push({source:card.id,name:card.name,unity,support})
  }
  if(diary.id==='rally')add(diary,-10,success?10:0)
  if(diary.id==='prep'&&!previous[2]?.meeting&&previous[2]?.id==='blitz')add(diary,10,0)
  if(hearingEffect?.support)changes.push({source:'hearing',name:hearingEffect.note,unity:0,support:hearingEffect.support})
  else if(diary.id==='listen'&&(depleted(before.support)||before.scope==='national'&&repeat))add(diary,0,10)
  if(before.scope==='national'&&!success&&diary.tag==='media')add(diary,0,-10)
  if(action&&Object.hasOwn(responses,action))changes.push({source:action,...responses[action as ResponseId]})
  if(stopUnity&&(success||stopUnity<0))changes.push({source:'stop',name:venue.name,unity:stopUnity,support:0})
  if(convert)changes.push({source:'packed',name:'Packed Hall',unity:0,support:10})
  if(action==='relief'||action==='cover')changes.push({source:action,name:action==='cover'?'Frontbench Travel':'Call In Reserves',unity:-20,support:0,spend:true})
  if(action==='host'||action==='hearing')changes.push({source:'spend-'+action,name:action==='host'?'Community Host':'Public Hearing',unity:0,support:-20,spend:true})
  if(action==='summit')changes.push({source:'summit',name:'Backbench Peace Summit',unity:20,support:-10})
  if(action==='organisers')changes.push({source:'organisers',name:'Borrow Organisers',unity:-10,support:0})
  if(action==='mediation')changes.push({source:'mediation',name:'Branch Mediation',unity:20,support:-10})
  if(action==='barbecue')changes.push({source:'barbecue',name:'Thank-You Barbecue',unity:8,support:0})
  if(action==='phonebank')changes.push({source:'phonebank',name:'Phone Bank',unity:0,support:8})
  if(crew.meeting)changes.push({source:'meeting',name:'Team Meeting',unity:15,support:0})
  else if(crew.id==='blitz')add(crew,-10,0)
  if(!crew.meeting&&crew.id==='mentors'&&previous[2]?.id!=='mentors'&&
    (before.scope==='local'?atRival(venue)&&diary.tag!=='rest':!success))add(crew,10,0)
  if(office)changes.push(...office[success?'success':'backfire'])
  if(extra)changes.push(extra)
  if(success&&combo?.success&&(combo.success.unity||combo.success.support))changes.push(combo.success)
  if(!success&&combo?.cushion){
   const negUnity=changes.filter(c=>!c.spend&&c.unity<0).reduce((n,c)=>n-c.unity,0)
   if(negUnity>0)changes.push({source:'combo-cushion',name:combo.cushion+' (x3)',unity:Math.ceil(negUnity/2),support:0})
  }
  return resolveEffects(before,changes,office?.floor)
 }
 return {success:branch(true),backfire:branch(false)}
}

// Deadlines use the same one-based turns shown on the board.
export function hearing(turn:number,due:number,diary:Card,pledge=false){
 if(pledge&&(due||turn>DAYS-2||diary.id!=='forum'))throw Error('Invalid community pledge')
 if(pledge)return {next:turn+2,note:'Return hearing promised by '+when(turn+2)}
 if(!due)return {next:0,note:''}
 if(diary.id==='listen'||diary.id==='forum')return {next:0,note:'Return hearing kept',support:10}
 if(turn>=due)return {next:0,note:'Return hearing missed',support:-10}
 return {next:due,note:'Return hearing due by '+when(due)}
}

export type ReturnVisit={state:string,seat:string,due:number}
export function stateHearing(turn:number,open:ReturnVisit|undefined,diary:Card,seat:string,state:string,promise=false){
 if(promise&&(open||turn>DAYS-2||diary.id!=='forum'))throw Error('Invalid state hearing')
 if(promise)return {pending:{state,seat,due:turn+2},note:state+' hearing promised by '+when(turn+2),next:turn+2}
 if(!open)return {pending:undefined,note:'',next:0}
 const kept=state===open.state&&(diary.id==='forum'||diary.id==='listen')
 if(kept||turn>=open.due)return {pending:undefined,note:open.state+' hearing '+(kept?'kept':'missed'),support:kept?10:-10,next:0}
 return {pending:open,note:open.state+' hearing due by '+when(open.due),next:open.due}
}
