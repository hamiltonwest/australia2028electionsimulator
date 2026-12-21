import {adaptedTraits,style} from './vault.ts'
import {leaders} from './calendar.ts'
import {atRival,isForum,type Pick3} from './hand.ts'

export const nominees={
 ali_france:{name:'Ali France',party:'ALP',grade:'N',number:0,total:0,
  art:{src:'assets/img/members/ali-france.jpg',pos:'50% 15%',credit:'Parliamentary portrait from the simulator member directory.'}},
 ...leaders
}
export type Nominee=keyof typeof nominees
export const localTraits={
 ...adaptedTraits({
  field:['Ground Organiser','Local crews gain 2 reach.','Press Pressure','Media crews lose 3 reach.'],
  forum:['Community Voice','Forums and listening sessions gain 5 reach.','Live Scrutiny','Media diary checks lose 10 percentage points.'],
  media:['Public Speaker','Media diary cards gain 4 reach.','Local Disconnect','Local diary cards lose 2 reach.']
 }),
 ali_france:['Community Advocate','Forums and listening sessions gain 5 reach.','Media Scrutiny','Media diary checks lose 10 percentage points.'],
 anthony_albanese:['Local Organiser','Local diary cards gain 1 reach.','Repetition Fatigue','Repeating a diary card costs 6 reach.'],
 jim_chalmers:['Policy Briefing','Media diary cards gain 4 reach.','Small Crowds','Local diary cards lose 2 reach.'],
 richard_marles:['Defence Minister','Visit your rival’s stop to gain 5 reach.','Media Scrutiny','Media diary cards lose 3 reach.'],
 tanya_plibersek:['Neighbourhood Network','Local crews gain 2 reach.','Press Pressure','Media crews lose 3 reach.']
} satisfies Record<Nominee,string[]>

export function localEffect(id:Nominee|undefined,[v,d,c]:Pick3,repeat:boolean,lowSupport=false){
 let reach=0,odds=0
 if(id==='ali_france'||style(id)==='forum'){
  if(isForum(d))reach=5
  if(d.tag==='media')odds=id==='ali_france'&&lowSupport?-5:-10
 }else if(id==='anthony_albanese'){
  reach=(d.tag==='local'?1:0)-(repeat?6:0)
 }else if(id==='jim_chalmers'||style(id)==='media'){
  reach=d.tag==='media'?4:d.tag==='local'?-2:0
 }else if(id==='richard_marles'){
  reach=(atRival(v)?5:0)-(d.tag==='media'?3:0)
 }else if(id==='tanya_plibersek'||style(id)==='field'){
  reach=c.tag==='local'?2:c.tag==='media'?-3:0
 }
 const note=id&&(reach||odds)?'Candidate · '+nominees[id].name+' '+(reach?(reach>0?'+':'')+reach+' reach':odds+' odds'):''
 return {reach,odds,note}
}
