import {leaders} from './calendar.ts'
import {isForum,type Pick3} from './hand.ts'

export const nominees={
 ali_france:{name:'Ali France',party:'ALP',grade:'N',number:0,total:0,
  art:{src:'assets/img/members/ali-france.jpg',pos:'50% 15%',credit:'Parliamentary portrait from the simulator member directory.'}},
 ...leaders
}
export type Nominee=keyof typeof nominees
export const localTraits={
 ali_france:['Community advocate','Forums and listening sessions gain 5 reach.','Media scrutiny','Media diary checks lose 10 percentage points.'],
 anthony_albanese:['Local organiser','Local diary cards gain 3 reach.','Familiar pitch','Repeating a diary card costs 6 reach.'],
 jim_chalmers:['Policy briefing','Media diary cards gain 4 reach.','Small crowds','Local diary cards lose 2 reach.'],
 tanya_plibersek:['Neighbourhood network','Local crews gain 3 reach.','Press pressure','Media crews lose 3 reach.']
} satisfies Record<Nominee,string[]>

export function localEffect(id:Nominee|undefined,[,d,c]:Pick3,repeat:boolean){
 let reach=0,odds=0
 if(id==='ali_france'){
  if(isForum(d))reach=5
  if(d.tag==='media')odds=-10
 }else if(id==='anthony_albanese'){
  reach=(d.tag==='local'?3:0)-(repeat?6:0)
 }else if(id==='jim_chalmers'){
  reach=d.tag==='media'?4:d.tag==='local'?-2:0
 }else if(id==='tanya_plibersek'){
  reach=c.tag==='local'?3:c.tag==='media'?-3:0
 }
 const note=id&&(reach||odds)?'Candidate · '+nominees[id].name+' '+(reach?(reach>0?'+':'')+reach+' reach':odds+' odds'):''
 return {reach,odds,note}
}
