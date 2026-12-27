import {pressReward,rewardPress,type Treasury} from './politicalPower.ts'
import questions from './questions.json' with {type:'json'}
import {advance,initial,pts,roll,shuffled} from './trail.ts'
import {dates,type Plan} from './game.ts'

const replies={
 CAMP_ECON_02:['Invite shoppers to a public hearing','Challenge the chains on local radio','Gather receipts quietly'],
 CAMP_HOUS_02:['Promise a renters’ forum','Call for longer leases on air','Send a private brief to the housing team'],
 CAMP_HLTH_01:['Host a hearing with local patients','Press the minister for a clinic on air','Collect cases for the health committee'],
 CAMP_CRIS_01:['Convene a public recovery meeting','Demand emergency support on live television','Suspend appearances and organise supplies'],
 CAMP_IR_01:['Bring employers and workers together','Back flexible hours on talkback','Seek a private party briefing'],
 CAMP_B2_01:['Hold a commuter forum','Call for more rail funding on air','Request the project figures privately']
} satisfies Record<keyof typeof questions,string[]>
type Id=keyof typeof questions
export type Decision={id:Id,option:number}
type Order=Plan & {reply?:Decision}
export type Save={version:2,seed:number,orders:Order[]}
export function fresh(seed:number):Save{return {version:2,seed,orders:[]}}
function schedule(seed:number,long:boolean,office=false){
 const deck=shuffled(seed,'cards',Object.keys(questions) as Id[])
 if(long){
  // With a campaign office, questions keep to the evenings it is shut, and leave day 8 to preference deals.
  const rounds=(office?[2,6,10,14,16,18]:[2,5,8,12,16,19]).slice(0,roll(seed,'extra',1)<.5?5:6)
  return new Map(rounds.map((turn,i)=>[turn,deck[i]]))
 }
 const times=[2,roll(seed,'timing',1)<.5?4:5,7]
 if(roll(seed,'timing',2)<.5)times.push(9)
 return new Map(times.map((turn,i)=>[turn,deck[i]]))
}
/** What each answer is worth, in hundredths of a point. The screen prints these same numbers. */
export const stakes={kept:9,broken:-28,win:22,lose:-21,quiet:-7} as const
function offer(id:Id,seed:number,turn:number,reward=2){
 const odds=60+Math.floor(roll(seed,'press-odds',turn)*11)-5
 return {id,...questions[id],odds,reward,options:replies[id].map((label,i)=>({label,
  benefit:['Gain 0.09 points if you deliver','Reach the whole electorate','Gain '+reward+' political power'][i],
  cost:['Hold a forum next turn. Breaking your word costs 0.28 points.',odds+'% chance of success. A poor answer loses support.','Give the rival tonight’s headline.'][i]}))}
}
export function replay(save:Save,venues:readonly string[]){
 if(save.version!==2||!Number.isInteger(save.seed)||save.seed<0||save.seed>4294967295||!Array.isArray(save.orders)||save.orders.length>10)throw Error('Unrecognised save')
 let g=initial(save.seed)
 let pending:ReturnType<typeof offer>|undefined
 let promise=''
 const journal:string[]=[]
 for(const p of save.orders){
  if(pending||!venues.includes(p.venue))throw Error('Invalid campaign order')
  g=advance(g,p)
  ;({promise,pending}=afterTurn(g,p,promise,journal))
 }
 return {g,pending,promise,journal}
}
export function answer(save:Save,venues:readonly string[],option:number):Save{
 const {pending}=replay(save,venues)
 if(!pending||!Number.isInteger(option)||!pending.options[option])throw Error('No such choice')
 const orders=save.orders.slice()
 orders[orders.length-1]={...orders.at(-1)!,reply:{id:pending.id,option}}
 return {...save,orders}
}

export function afterTurn(g:ReturnType<typeof initial>,p:Order,promise:string,journal:string[],timeline=dates,pp?:Treasury,office=false){
  const turn=g.orders.length
  if(promise){
   const kept=p.action===0, effect=kept?stakes.kept:stakes.broken
   g.shift+=effect
   journal.push(timeline[turn-1]+' · '+promise+' · '+(kept?'Forum delivered':'Broken commitment')+' · '+pts(effect)+' pts')
   promise=''
  }
  const id=schedule(g.seed,timeline.length>=20,office).get(turn)
  if(!id){
   if(p.reply)throw Error('Unexpected reply')
   return {promise,pending:undefined}
  }
  const card=offer(id,g.seed,turn,pp?Math.min(pressReward,100-pp.balance):2)
  if(!p.reply){return {promise,pending:card}}
  const {option,id:chosen}=p.reply
  if(chosen!==id||!Number.isInteger(option)||!card.options[option])throw Error('Invalid reply')
  const success=roll(g.seed,'press',turn)*100<card.odds
  const effect=[0,success?stakes.win:stakes.lose,stakes.quiet][option]
  g.shift+=effect
  if(option===0)promise=card.title
  const power=option===2?(pp?rewardPress(pp,turn):2):0
  g.power+=power
  journal.push(timeline[turn-1]+' · '+card.title+' · '+card.options[option].label+' · '+pts(effect)+' pts'+[' · Forum due next turn',success?' · Strong coverage':' · Backlash',' · +'+power+' power'][option])
  return {promise,pending:undefined,response:{card,option,effect,power,success:option===1?success:null}}
}
