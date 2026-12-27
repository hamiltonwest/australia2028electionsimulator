import {openingDesk,plan,type Move} from './federalAI.ts'
import {neutral,house,type Scenario,type Prepared,type Counter} from './house.ts'
import {roll,shuffled} from './trail.ts'
import {national as stakes,resisted,voteScale,decisive,swings} from './voting.ts'
import {DAYS,longDates,milestones} from './days.ts'

const issues=[
 ['Rental assistance','Inner Metro'],['First home deposits','Outer Metro'],['Regional hospitals','Provincial'],
 ['Farm exports','Rural'],['Flood insurance','QLD'],['Suburban rail','VIC'],['Hospital funding','NSW'],
 ['Mining royalties','WA'],['Shipbuilding contracts','SA'],['Ferry services','TAS'],['Public service jobs','ACT'],
 ['Remote housing','NT'],['Fuel excise','Rural'],['Childcare fees','Outer Metro'],['University funding','Inner Metro']
] as const

// A neutral home-seat adjustment keeps national decisions independent of local cards.
// Cache one campaign so reading a forecast or journal does not recount 3,000 races.
function simulate(seed:number,data:Prepared,count:Counter,scenario:Scenario){
 const swing={...neutral(),seats:{} as Record<string,number>}
 const snapshots=[structuredClone(swing)]
 let left=openingDesk(),right=openingDesk()
 const agenda=federalAgenda(seed)
 const reports=[]
 for(let turn=1;turn<=DAYS;turn++){
  const {title,focus}=agenda[turn-1]
  const poll=house(data,count,data.seats[0].n,0,swing,scenario)
  const labor=plan(seed,turn,'ALP',left,poll.rows,poll.majority)
  const coalition=plan(seed,turn,'COA',right,poll.rows,poll.majority)
  left=labor.next
  right=coalition.next
  reports.push(resolveFederal(seed,turn,swing,title,focus,labor,coalition))
  snapshots.push(structuredClone(swing))
 }
 return {seed,data,count,scenario,snapshots,reports}
}

type Timeline=ReturnType<typeof simulate>
export type FederalReport=Timeline['reports'][number]
let cache:Timeline|undefined
export function nationalTrail(seed:number,turns:number,data:Prepared,count:Counter,scenario:Scenario='tight'){
 if(!Number.isInteger(turns)||turns<0||turns>DAYS)throw Error('Invalid campaign turn')
 if(!cache||cache.seed!==seed||cache.data!==data||cache.count!==count||cache.scenario!==scenario){
  cache=simulate(seed,data,count,scenario)
 }
 return {swing:cache.snapshots[turns],upcoming:cache.reports[turns] as FederalReport|undefined,reports:cache.reports.slice(0,turns)}
}

export function federalAgenda(seed:number){
 const pool=shuffled(seed,'federal-issues',issues)
 return longDates.map((date,i)=>{
  const milestone=milestones.get(i+1)
  const [title,focus]=milestone?[milestone,'']:pool.pop()!
  return {date,title,focus}
 })
}

export function resolveFederal(seed:number,turn:number,swing:ReturnType<typeof neutral>&{seats:Record<string,number>},title:string,focus:string,labor:Move,coalition:Move,/** The player's own national campaign. Local campaigns keep the old backdrop. */led=false){
  const milestone=milestones.has(turn)
  for(const m of [labor,coalition]){
   if(m.spread){
    const extra=(m.party==='ALP'?1:-1)*m.spread.effect/100
    swing.seats[m.spread.seat]=(swing.seats[m.spread.seat]??0)+extra
   }
   for(const x of m.reaches??[])swing.seats[x.seat]=(swing.seats[x.seat]??0)+(m.party==='ALP'?1:-1)*x.effect/100
   if(m.boost)swing.states[m.boost.state]=(swing.states[m.boost.state]??0)+(m.party==='ALP'?1:-1)*m.boost.points/100
   const delta=m.party==='ALP'?m.effect:-m.effect
   swing.seats[m.seat]=(swing.seats[m.seat]??0)+delta/100
  }
  const sign=labor.pitch>coalition.pitch?1:-1
  const scale=voteScale(turn)
  const won=led?swings.size*decisive(labor.pitch-coalition.pitch):1
  const points=Math.round(100*resisted(swing.national,won*stakes.headline*scale*sign*((milestone?14:4)+Math.floor(roll(seed,'federal-size',turn)*8))/100,led?swings.room:undefined))
  const bonus=focus?Math.round(won*stakes.headline*scale*sign*17):0
  swing.national+=points/100
  if(focus){
   const scope=focus.length<=3?swing.states:swing.regions
   scope[focus]=(scope[focus]??0)+bonus/100
  }
  return {date:longDates[turn-1],title,focus,points,bonus,labor,coalition}
}
