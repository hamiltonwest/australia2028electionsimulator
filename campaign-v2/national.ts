import {neutral} from './house.ts'
import {roll,shuffled} from './trail.ts'
import {longDates} from './calendar.ts'

const milestones=new Map([[1,'Campaign launch'],[5,'Treasury costings'],[10,'National Press Club'],[14,'Leaders’ debate'],[20,'Election eve address']])
const issues=[
 ['Rental assistance','Inner Metro'],['First home deposits','Outer Metro'],['Regional hospitals','Provincial'],
 ['Farm exports','Rural'],['Flood insurance','QLD'],['Suburban rail','VIC'],['Hospital funding','NSW'],
 ['Mining royalties','WA'],['Shipbuilding contracts','SA'],['Ferry services','TAS'],['Public service jobs','ACT'],
 ['Remote housing','NT'],['Fuel excise','Rural'],['Childcare fees','Outer Metro'],['University funding','Inner Metro']
] as const

// The national contest runs in the background during local campaigns.
// Separate channels keep local redraws and reloading from rerolling headlines.
export function nationalTrail(seed:number,turns:number){
 const swing=neutral()
 const pool=shuffled(seed,'federal-issues',issues)
 const reports=[]
 for(let turn=1;turn<=turns;turn++){
  const milestone=milestones.get(turn)
  const [title,focus]=milestone?[milestone,'']:pool.pop()!
  const sign=roll(seed,'federal-result',turn)<.5?1:-1
  const scale=turn>=17?.6:1
  const points=Math.round(scale*sign*((milestone?14:4)+Math.floor(roll(seed,'federal-size',turn)*8)))
  const bonus=focus?Math.round(scale*sign*17):0
  swing.national+=points/100
  if(focus){
   const scope=focus.length<=3?swing.states:swing.regions
   scope[focus]=(scope[focus]??0)+bonus/100
  }
  reports.push({date:longDates[turn-1],title,focus,points,bonus})
 }
 return {swing,reports}
}
