import type {Result} from './rewards.ts'

export type Career={runs:number,wins:number,goals:number}
export type Careers=Record<string,Career>
const thresholds=[1,3,6,10,15]
export function progress(c?:Career){
 const points=c?c.runs+c.wins+c.goals:0
 const stars=thresholds.filter(n=>points>=n).length
 return {points,stars,next:thresholds[stars] as number|undefined}
}
export function validCareer(v:unknown):v is Career{
 if(!v||typeof v!=='object')return false
 const {runs,wins,goals}=v as Career
 return [runs,wins,goals,runs+wins+goals].every(Number.isSafeInteger)&&runs>=1&&wins>=0&&goals>=0&&wins<=runs&&goals<=runs
}
export function advance(careers:Careers,editions:string[],{won,goal}:Result){
 return [...new Set(editions)].map(id=>{
  const prior=careers[id]
  const career={runs:(prior?.runs??0)+1,wins:(prior?.wins??0)+Number(won),goals:(prior?.goals??0)+Number(goal)}
  if(!validCareer(career))throw Error('Invalid career totals.')
  careers[id]=career
  const status=progress(career)
  return {id,...status,gained:status.points-progress(prior).points,promoted:status.stars>progress(prior).stars}
 })
}
