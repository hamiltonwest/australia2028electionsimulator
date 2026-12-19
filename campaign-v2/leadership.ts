import {type Party,type Desk,type Move,openingDesk,plan} from './federalAI.ts'
import {house,neutral,scenarios,type Scenario,type Prepared,type Counter,type House} from './house.ts'
import {federalAgenda,resolveFederal} from './national.ts'
import {roll} from './trail.ts'

export const roles={
 ALP:{party:'Labor',office:'Prime Minister',name:'Anthony Albanese',home:'Grayndler',
  strength:'Incumbency Machine',good:'Successful visits gain 20% more support.',
  liability:'Third-Term Fatigue',bad:'Revisiting a seat within three turns adds 15% backfire risk.'},
 COA:{party:'Coalition',office:'Opposition Leader',name:'Angus Taylor',home:'Hume',
  strength:'Inflation Hawk',good:'A successful ad blitz adds 1 to your national pitch.',
  liability:'Two-Front Squeeze',bad:'Backfires cost 25% more support.'}
}
export const actions=[
 {mode:'Volunteer drive',cost:1,risk:5,gain:14,loss:10},
 {mode:'Town hall',cost:2,risk:14,gain:28,loss:10},
 {mode:'Ad blitz',cost:4,risk:30,gain:46,loss:25}
]
export type Order={seat:string,action:number}
export type Leadership={seed:number,party:Party,scenario:Scenario,orders:Order[],review?:boolean}
export const funds=(desk:Desk)=>Math.min(8,desk.funds+2)
export function terms(party:Party,desk:Desk,turn:number,{seat,action}:Order){
 const option=actions[action]
 if(!Number.isInteger(action)||!option)throw Error('Unknown action')
 const repeat=desk.recent.includes(seat)
 const scale=(turn>=17?.6:1)*(repeat?.5:1)
 const gain=Math.round(option.gain*scale*(party==='ALP'?1.2:1))
 const loss=Math.round(option.loss*(turn>=17?.6:1)*(party==='COA'?1.25:1))
 return {...option,repeat,gain,loss,risk:option.risk+Number(repeat&&party==='ALP')*15}
}

function visit(save:Leadership,turn:number,desk:Desk,poll:House,order:Order):Move{
 const {party,seed}=save
 const target=poll.rows.find(r=>r.name===order.seat)
 const {cost,risk,mode,gain,loss}=terms(party,desk,turn,order)
 if(!target||cost>funds(desk))throw Error('Invalid campaign stop')
 const backfire=roll(seed,party+'-event',turn)*100<risk
 const pitch=(backfire?-2:cost+Number(party==='COA'&&cost===4))+roll(seed,party+'-pitch',turn)*6
 return {party,seat:target.name,state:target.state,attack:target.winner!==party,margin:target.margin,
  mode,cost,risk,backfire,effect:backfire?-loss:gain,pitch,
  next:{funds:funds(desk)-cost,recent:[order.seat,...desk.recent.slice(0,2)]}}
}

export function leadership(save:Leadership,data:Prepared,count:Counter){
 const {seed,scenario,party,orders}=save
 if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Object.hasOwn(roles,party)||!Object.hasOwn(scenarios,scenario)||
  !Array.isArray(orders)||orders.length>20||(save.review!==undefined&&typeof save.review!=='boolean'))throw Error('Invalid campaign')
 const swing={...neutral(),seats:{} as Record<string,number>}
 const agenda=federalAgenda(seed)
 const forecast=()=>house(data,count,roles[party].home,0,swing,scenario)
 const polls=[forecast()],reports=[]
 let desk=openingDesk(),opponent=openingDesk()
 const other=party==='ALP'?'COA':'ALP'
 for(const [i,order] of orders.entries()){
  const poll=polls[i],turn=i+1
  const ai=plan(seed,turn,other,opponent,poll.rows,poll.majority)
  const player=visit(save,turn,desk,poll,order)
  desk=player.next
  opponent=ai.next
  const {title,focus}=agenda[i]
  reports.push(resolveFederal(seed,turn,swing,title,focus,party==='ALP'?player:ai,party==='ALP'?ai:player))
  polls.push(forecast())
 }
 const result=polls[orders.length]
 const rival=orders.length<20?plan(seed,orders.length+1,other,opponent,result.rows,result.majority):null
 return {result,polls,reports,desk,rival,issue:agenda[orders.length]}
}
