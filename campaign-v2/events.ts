import {officePost,pressReward,rewardPress,type Treasury} from './politicalPower.ts'
import questions from './questions.json' with {type:'json'}
import {betaStories,betaStoryById,type BetaNewsFx} from './betaNews.ts'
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
type Id=keyof typeof questions | string
export type Decision={id:Id,option:number}
type Order=Plan & {reply?:Decision}
export type Save={version:2,seed:number,orders:Order[]}
export function fresh(seed:number):Save{return {version:2,seed,orders:[]}}
function schedule(seed:number,long:boolean,office=false,beta=false){
 const pool=beta?[...Object.keys(questions),...betaStories.map(s=>s.id)]:(Object.keys(questions) as Id[])
 const deck=shuffled(seed,'cards',pool)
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
export type BetaExtra={unity:number,support:number,calm:number,ppCost:number,standing:number}
function offer(id:Id,seed:number,turn:number,reward=2,beta=false){
 const story=beta?betaStoryById[id]:undefined
 if(story){
  const p0=roll(seed,'news-opt-'+id+'-0',turn)<.5?0:1
  const p1=roll(seed,'news-opt-'+id+'-1',turn)<.5?0:1
  const p2=roll(seed,'news-opt-'+id+'-2',turn)<.5?0:1
  const opts=[p0?story.alt.opts[0]:story.opts[0],p1?story.alt.opts[1]:story.opts[1],p2?story.alt.opts[2]:story.opts[2]] as const
  const stories=[p0?story.alt.stories[0]:story.stories[0],p1?story.alt.stories[1]:story.stories[1],p2?story.alt.stories[2]:story.stories[2]] as [string,string,string]
  const fx=[p0?story.alt.fx[0]:story.fx[0],p1?story.alt.fx[1]:story.fx[1],p2?story.alt.fx[2]:story.fx[2]] as const
  const odds=p1?story.alt.odds:story.odds
  const groups=[p0?story.alt.groups[0]:story.groups[0],p1?story.alt.groups[1]:story.groups[1],p1?story.alt.groups[2]:story.groups[2],p2?story.alt.groups[3]:story.groups[3]] as NonNullable<typeof story>['groups']
  const f0=fx[0] as Extract<BetaNewsFx,{kept:number}>
  const f1=fx[1] as Extract<BetaNewsFx,{win:number}>
  const f2=fx[2] as Extract<BetaNewsFx,{pts:number}>
  return {
   id,title:story.title,question:story.question,photo:story.photo,intro:story.intro,rival:story.rival,stories,
   odds,reward:f2.pp??0,fx,groups,
   options:[
    {label:opts[0],benefit:`Gain ${pts(f0.kept).replace('+','')} pts${f0.standing?' & +1 Standing':''} if you deliver`,cost:`Hold a forum next turn. Breaking your word costs ${pts(f0.broken).replace('−','')} pts.`},
    {label:opts[1],benefit:`${odds}% for +${pts(f1.win).replace('+','')} pts${f1.supportWin?' & +'+f1.supportWin+' Support':f1.calmWin?' & −'+f1.calmWin+' Rival':''}`,cost:`${100-odds}% chance of ${pts(f1.lose)} pts${f1.unityLose?' & −'+f1.unityLose+' Unity':''}.`},
    {label:opts[2],benefit:[f2.pts>0?pts(f2.pts)+' pts':'',f2.pp?'+'+f2.pp+' Power':'',f2.unity?'+'+f2.unity+' Unity':'',f2.support?'+'+f2.support+' Support':'',f2.calm?'−'+f2.calm+' Rival':''].filter(Boolean).join(' · ')||'Stay steady',
     cost:f2.ppCost?`Costs ${f2.ppCost} Power.`:f2.pts<0?`${pts(f2.pts)} pts. Rival takes tonight’s headline.`:'Give the rival tonight’s headline.'}
   ]
  }
 }
 const q=questions[id as keyof typeof questions]
 const odds=60+Math.floor(roll(seed,'press-odds',turn)*11)-5
 return {id,...q,odds,reward,intro:undefined as string|undefined,rival:undefined as string|undefined,stories:undefined as [string,string,string]|undefined,fx:undefined as readonly [BetaNewsFx,BetaNewsFx,BetaNewsFx]|undefined,groups:undefined as NonNullable<typeof story>['groups']|undefined,
  options:replies[id as keyof typeof questions].map((label,i)=>({label,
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

export type AfterTurnResult={
 promise:string,pending?:(ReturnType<typeof offer>&{availablePower?:number}),followUp?:string,promiseStanding?:number,
 response?:{card:ReturnType<typeof offer>,option:number,effect:number,power:number,extra?:BetaExtra,success:boolean|null}
}
export function afterTurn(g:ReturnType<typeof initial>,p:Order,promise:string,journal:string[],timeline=dates,pp?:Treasury,office=false,beta=false):AfterTurnResult{
  const turn=g.orders.length
  let followUp:string|undefined,promiseStanding=0
  if(promise){
   const kept=p.action===0
   const bs=beta?betaStories.find(s=>s.title===promise):undefined
   const prevId=bs?schedule(g.seed,timeline.length>=20,office,beta).get(turn-1):undefined
   const p0=bs&&prevId===bs.id?(roll(g.seed,'news-opt-'+bs.id+'-0',turn-1)<.5?0:1):0
   const f0=(bs?(p0?bs.alt.fx[0]:bs.fx[0]):undefined) as Extract<BetaNewsFx,{kept:number}>|undefined
   const effect=kept?(f0?.kept??stakes.kept):(f0?.broken??stakes.broken)
   if(kept&&f0?.standing)promiseStanding=f0.standing
   g.shift+=effect
   followUp=promise+': '+(kept?'Promised forum delivered':'Commitment broken')+' ('+pts(effect)+' pts)'
   journal.push(timeline[turn-1]+' · '+promise+' · '+(kept?'Forum delivered':'Broken commitment')+' · '+pts(effect)+' pts')
   promise=''
  }
  const id=schedule(g.seed,timeline.length>=20,office,beta).get(turn)
  if(!id){
   if(p.reply)throw Error('Unexpected reply')
   return {promise,pending:undefined,followUp,promiseStanding}
  }
  const card=offer(id,g.seed,turn,pp?Math.min(pressReward,100-pp.balance):2,beta)
  // News choices settle before income from the day's traits and perks.
  if(!p.reply){return {promise,pending:beta&&pp?{...card,availablePower:pp.balance}:card,followUp,promiseStanding}}
  const {option,id:chosen}=p.reply
  if(chosen!==id||!Number.isInteger(option)||!card.options[option])throw Error('Invalid reply')
  const success=roll(g.seed,'press',turn)*100<card.odds
  let effect=0,power=0,extra:BetaExtra={unity:0,support:0,calm:0,ppCost:0,standing:0}
  if(card.fx){
   if(option===0){promise=card.title}
   else if(option===1){
    const f1=card.fx[1] as Extract<BetaNewsFx,{win:number}>
    effect=success?f1.win:f1.lose
    if(success){extra.support=f1.supportWin??0;extra.calm=f1.calmWin??0}
    else if(f1.unityLose)extra.unity=-f1.unityLose
   }else{
    const f2=card.fx[2] as Extract<BetaNewsFx,{pts:number}>
    if(f2.ppCost){
     if(pp&&pp.balance<f2.ppCost)throw Error('Not enough PP')
     if(pp)officePost(pp,turn,card.title,-f2.ppCost)
     extra.ppCost=f2.ppCost
    }else if(f2.pp){
     power=pp?Math.min(f2.pp,100-pp.balance):f2.pp
     if(pp&&power)officePost(pp,turn,card.title,power)
    }
    effect=f2.pts;extra.unity=f2.unity??0;extra.support=f2.support??0;extra.calm=f2.calm??0
   }
  }else{
   effect=[0,success?stakes.win:stakes.lose,stakes.quiet][option]
   if(option===0)promise=card.title
   power=option===2?(pp?rewardPress(pp,turn):2):0
  }
  g.shift+=effect
  g.power+=power
  journal.push(timeline[turn-1]+' · '+card.title+' · '+card.options[option].label+' · '+pts(effect)+' pts'+[' · Forum due next turn',success?' · Strong coverage':' · Backlash',power?' · +'+power+' power':extra.ppCost?' · −'+extra.ppCost+' power':''][option])
  return {promise,pending:undefined,...(beta?{followUp,promiseStanding}:{}),response:{card,option,effect,power,...(beta?{extra}:{}),success:option===1?success:null}}
}
