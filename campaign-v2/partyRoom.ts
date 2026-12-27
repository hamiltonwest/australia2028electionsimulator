// Phase F: the leadership challenge. Everything is rebuilt from the list of actions, so a reload can't change a result.
// Private loyalties, promises and votes are invented by the simulation. They describe nobody's real position.
import {colleagues,networks,posts,type Colleague,type Faction,type Policy,type Tendency} from './partyRoomFixture.ts'
import {roll} from './trail.ts'
import type {Scenario} from './house.ts'

export const ROUNDS=6,TIME=6,CAPITAL=30
/** The challenger and the leader vote too. */
export const VOTERS=colleagues.length+2,MAJORITY=Math.floor(VOTERS/2)+1
export const byId=new Map(colleagues.map(m=>[m.id,m]))
const postOf=new Map(posts.map(p=>[p.id,p]))

export const messages={
 economy:{name:'Economic Credibility',likes:['Pragmatist','Specialist'],dislikes:['Ideologue'],risk:'Colleagues who want more spending will ask for more.'},
 renewal:{name:'Generational Renewal',likes:['Ambitious','Young Gun','Opportunist'],dislikes:['Elder','Loyalist'],risk:'Established ministers feel exposed.'},
 values:{name:'Return to Our Values',likes:['Ideologue','Loyalist','Elder'],dislikes:['Pragmatist','Opportunist'],risk:'Centrists resist.'},
 marginals:{name:'Save the Marginal Seats',likes:['Survivor','Pragmatist'],dislikes:['Ideologue','Elder'],risk:'Safe seats see little in it.'},
 unity:{name:'Party Unity',likes:['Cautious','Mediator','Elder'],dislikes:['Young Gun','Maverick'],risk:'Reformers doubt anything will change.'}
} satisfies Record<string,{name:string,likes:Tendency[],dislikes:Tendency[],risk:string}>
export type Message=keyof typeof messages
export const styles={
 consensus:{name:'Consensus Builder',good:'Other factions listen a little more readily.',bad:'You have 4 time units a round, not 6.'},
 pragmatist:{name:'Pragmatist',good:'Offers of a job count for a little more.',bad:'Your case for change moves people a little less.'},
 operator:{name:'Ruthless Operator',good:'Pressure and leaks do more, and the leader reaches one colleague fewer each round.',bad:'If you win, Party Unity starts 6 lower.'}
}
export type Style=keyof typeof styles
export type Pitch={message:Message,policies:[Policy,Policy],style:Style}

export const lines={
 sound:{name:'Sound Them Out',say:'I’m only sounding people out.',about:'Shows where they stand. Nobody is asked to commit.'},
 seats:{name:'Show Them the Seats',say:'We won’t survive the election unless something changes.',about:'Strongest with colleagues who could lose their seat.'},
 case:{name:'Make Your Case',say:'Let me tell you what I’d do differently.',about:'Works when your message suits them.'},
 personal:{name:'Call on Friendship',say:'We’ve known each other a long time.',about:'Works on people who already like you.'},
 momentum:{name:'Point to the Numbers',say:'Your colleagues are already coming across.',about:'A bluff if you’re behind. It can be checked.'},
 pressure:{name:'Apply Pressure',say:'You don’t want to be on the wrong side of this.',about:'Moves nervous colleagues. Others resent it, and word gets out.'}
}
export type Line=keyof typeof lines
export type Promise_={kind:'post',post:string,/** An organiser can ask for a colleague's job as well as their own. */for:string}|{kind:'policy'}|{kind:'campaign'}
export const leaks={
 polling:{name:'Leak the Polling',about:'Everyone in a marginal seat sees the danger. Exposure +15.'},
 dissent:{name:'Leak Cabinet Dissent',about:'The leader looks weaker to everyone. You look less trustworthy. Exposure +15.'},
 numbers:{name:'Leak Your Numbers',about:'Draws in people who follow a winner. An empty boast hurts your credibility. Exposure +12.'}
}
export type Leak=keyof typeof leaks
export type Act={type:'call',to:string,say:Line,offer?:Promise_[],/** You know a job in this offer is already promised. */double?:true}|
 {type:'meeting',faction:Faction}|{type:'poll'}|{type:'count'}|{type:'leak',kind:Leak}|{type:'announce'}|{type:'round'}|{type:'ballot'}|{type:'withdraw'}
export type RoomSave={seed:number,scenario:Scenario,pitch:Pitch,acts:Act[]}

export type Given=Promise_&{to:string,round:number,broken?:true}
type Mind={/** Movement since the start in how they see you. */warm:number,shown:boolean,heard:boolean,push:number,counter:number,said?:'yes',wavered?:true,used:Line[],
 /** What you believe, and how far out it could be. */est:number,err:number}
export type News={round:number,kind:'you'|'rival'|'room'|'leak',text:string,who?:string}
const strategies=['survivor','operator','statesperson'] as const
export type Room={seed:number,scenario:Scenario,pitch:Pitch,round:number,time:number,capital:number,exposure:number,credibility:number,polled:boolean,leaked:Leak[],announced:boolean,
 minds:Record<string,Mind>,given:Given[],endorsed:string[],against:string[],/** The leader knows these colleagues are listening to you. */seen:string[],rivalStyle:typeof strategies[number],rivalCapital:number,
 news:News[],over?:Outcome}
export type Outcome={kind:'won'|'lost'|'withdrew',yes:number,no:number,why:string}

const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n))
const spread=(seed:number,key:string,lo:number,hi:number)=>lo+roll(seed,key,0)*(hi-lo)
/** How much safer the party feels. A government on course to lose is easier to turn on its leader. */
export const mood:Record<string,number>={blues:1,rebirth:1.15,recovers:.35}
const has=(m:Colleague,t:Tendency)=>m.traits.includes(t)
/** Primary tendencies count in full and the secondary one counts half. */
const lean=(m:Colleague,list:readonly Tendency[])=>m.traits.reduce((n,t,k)=>n+(list.includes(t)?k<2?1:.5:0),0)

/** Each reason a colleague has, in the brief's ranges. */
export function reasons(r:Room,m:Colleague){
 const x=r.minds[m.id],{seed,pitch}=r
 const relation=clamp(spread(seed,'relation-'+m.id,-19,11)-lean(m,['Loyalist'])*6+(m.state==='QLD'?6:0)+x.warm,-25,25)
 const same=m.faction==='Right'?8:m.faction==='Left'?-13:0
 const faction=clamp((same<0&&pitch.style==='consensus'?same*.9:same)-(m.post>=6?6:0),-20,20)
 const threat=m.margin===undefined?0:m.margin<0?25:m.margin<2?19:m.margin<6?10:m.margin<10?-2:-10
 const seats=clamp(threat*(threat>0?(mood[r.scenario]??1)*(x.shown?1.15:.45):1)*(has(m,'Survivor')?1.15:1),-20,25)
 const message=messages[pitch.message],fit=lean(m,message.likes)*9-lean(m,message.dislikes)*8+(pitch.policies.includes(m.policy)?5:-1)
 const case_=clamp(fit*(x.heard?1.2:.3)*(pitch.style==='pragmatist'?.85:1),-15,15)
 let promises=0
 for(const g of r.given)if(!g.broken){
  if(g.kind==='post'&&g.for===m.id){const v=postOf.get(g.post)!.value;promises+=v>=m.wants?19:v>m.post?19*v/m.wants*.7:3}
  else if(g.kind==='post'&&g.to===m.id)promises+=6
  else if(g.to===m.id)promises+=g.kind==='policy'?(has(m,'Specialist')||has(m,'Ideologue')?18:9):(m.margin??20)<6?16:4
 }
 promises=clamp(promises*(has(m,'Loyalist')?.75:1)*(has(m,'Ambitious')||has(m,'Operator')?1.15:1)*(pitch.style==='pragmatist'?1.12:1),0,30)
 let backing=0
 if(m.link!=='organiser'&&m.network){
  const w=m.link==='ally'?20:18,boss=networks.find(n=>n.id===m.network)!.organiser
  if(r.endorsed.includes(boss))backing+=w
  if(r.against.includes(boss))backing-=w
 }
 const {yours}=tally(r),momentum=clamp((yours/MAJORITY-.55)*22*(has(m,'Opportunist')?1.6:has(m,'Pragmatist')?1.2:1)+x.push,-15,15)
 const trust=clamp((r.credibility-50)*.4,-20,20)
 return {relation,faction,seats,case:case_,promises,backing:clamp(backing,-20,20),momentum,counter:x.counter,trust,private:spread(seed,'private-'+m.id,-8,8)}
}
/** What they actually intend. The screen must never show this number. */
export const intent=(r:Room,m:Colleague)=>clamp(Object.values(reasons(r,m)).reduce((a,b)=>a+b,0),-100,100)
export const COMMIT=21,ENDORSE=18
export type Side='confirmed'|'leaning'|'open'|'rival'
/** Where you believe someone stands. Each person is in exactly one group. */
export function sideOf(r:Room,id:string):Side{
 const x=r.minds[id]
 return x.said?'confirmed':x.est>=COMMIT?'leaning':x.est<=-COMMIT?'rival':'open'
}
export const unverified=(r:Room,id:string)=>r.minds[id].err>10
/** You and the leader are certain votes, so each side starts with one. */
export function tally(r:Room){
 let confirmed=1,leaning=0,open=0,rival=1
 for(const m of colleagues){const s=sideOf(r,m.id);if(s==='confirmed')confirmed++;else if(s==='leaning')leaning++;else if(s==='open')open++;else rival++}
 return {confirmed,leaning,open,rival,yours:confirmed+leaning}
}
/** The votes you should expect, from what you believe. */
export function estimate(r:Room){
 let n=1
 for(const m of colleagues){const x=r.minds[m.id];n+=x.said?.95:1/(1+Math.exp(-x.est/10))}
 return Math.round(n)
}
export const capacity=(r:Room)=>posts.filter(p=>!r.given.some(g=>g.kind==='post'&&g.post===p.id&&!g.broken))
export const pledges=(r:Room)=>r.given.filter(g=>g.kind!=='post').length
export const PLEDGES=4
/** Beyond this many jobs, each new one costs credibility. */
export const FREE_JOBS=6,JOB_DOUBT=4
export const jobsGiven=(r:Room)=>r.given.filter(g=>g.kind==='post'&&!g.broken).length

export function costOf(r:Room,a:Act):{time:number,capital:number}{
 if(a.type==='call'){const m=byId.get(a.to);return {time:m?.link==='organiser'?2:1,capital:0}}
 return {meeting:{time:3,capital:10},poll:{time:1,capital:10},count:{time:1,capital:5},leak:{time:1,capital:0},announce:{time:1,capital:5},round:{time:0,capital:0},ballot:{time:0,capital:0},withdraw:{time:0,capital:0}}[a.type]
}
/** Why an action can't be taken. Empty when it can. */
export function blocked(r:Room,a:Act):string{
 if(r.over)return 'The contest is over.'
 const c=costOf(r,a)
 if(c.time>r.time)return 'Needs '+c.time+' time.'
 if(c.capital>r.capital)return 'Needs '+c.capital+' Political Capital.'
 if(a.type==='poll'&&r.polled)return 'You already have the polling.'
 if(a.type==='leak'&&(!Object.hasOwn(leaks,a.kind)||r.leaked.includes(a.kind)))return 'Already leaked.'
 if(a.type==='leak'&&a.kind==='polling'&&!r.polled)return 'Commission polling first.'
 if(a.type==='announce'&&r.announced)return 'You have already declared.'
 if(a.type==='meeting'&&!['Left','Right','Unaligned'].includes(a.faction))return 'Unknown faction.'
 if(a.type==='call'){
  const m=byId.get(a.to),x=m&&r.minds[m.id]
  if(!m||!x||!Object.hasOwn(lines,a.say))return 'Unknown call.'
  if(x.used.includes(a.say)&&!a.offer?.length)return 'They have heard that already.'
  const seen=new Set<string>()
  for(const o of a.offer??[]){
   if(o.kind==='post'){
    const p=postOf.get(o.post),to=byId.get(o.for)
    if(!p||!to||o.for!==m.id&&(m.link!=='organiser'||to.network!==m.network))return 'That job can’t be offered here.'
    if(seen.has(o.post)||seen.has('for-'+o.for))return 'Offer each job once.'
    if(r.given.some(g=>g.kind==='post'&&g.for===o.for&&!g.broken))return to.name+' already has a promise.'
    if(!a.double&&r.given.some(g=>g.kind==='post'&&g.post===o.post&&!g.broken))return p.name+' is already promised.'
    seen.add(o.post).add('for-'+o.for)
   }else{
    if(seen.has(o.kind)||r.given.some(g=>g.kind===o.kind&&g.to===m.id))return 'You have promised that already.'
    if(pledges(r)>=PLEDGES)return 'You can’t carry any more promises into the campaign.'
    seen.add(o.kind)
   }
  }
 }
 return ''
}

export function open({seed,scenario,pitch}:Omit<RoomSave,'acts'>):Room{
 const r:Room={seed,scenario,pitch,round:1,time:pitch.style==='consensus'?TIME-2:TIME,capital:CAPITAL,exposure:5,credibility:50,polled:false,leaked:[],announced:false,minds:{},given:[],endorsed:[],against:[],seen:[],
  rivalStyle:strategies[Math.floor(roll(seed,'rival-style',0)*3)],rivalCapital:45,news:[]}
 for(const m of colleagues)r.minds[m.id]={warm:0,shown:false,heard:false,push:0,counter:0,used:[],est:0,err:30}
 // The two steps settle the momentum everyone feels at the start.
 for(let k=0;k<2;k++)for(const m of colleagues)look(r,m,18,'start')
 return r
}
function look(r:Room,m:Colleague,err:number,key:string){
 const x=r.minds[m.id];x.err=Math.min(key==='start'?err:x.err,err)
 x.est=Math.round(clamp(intent(r,m)+(roll(r.seed,'look-'+key+'-'+m.id,r.round)-.5)*2*err,-100,100))
}
const say=(r:Room,kind:News['kind'],text:string,who?:string)=>{r.news.push({round:r.round,kind,text,who})}
function expose(r:Room,n:number){r.exposure=clamp(r.exposure+Math.round(n),0,100)}
function join(r:Room,m:Colleague){
 const x=r.minds[m.id];if(x.said)return
 x.said='yes';x.wavered=undefined
 say(r,'you',m.name+' is with you.',m.id)
 if(m.link!=='organiser')return
 r.endorsed.push(m.id);expose(r,6);if(!r.seen.includes(m.id))r.seen.push(m.id)
 for(const a of colleagues)if(a.network===m.network&&a.link==='ally'&&!r.minds[a.id].said){
  if(holdsOut(r,a)){say(r,'room',a.name+' won’t follow '+m.name+'.',a.id);look(r,a,8,'follow')}
  else{r.minds[a.id].said='yes';r.minds[a.id].wavered=undefined;say(r,'you',a.name+' follows '+m.name+'.',a.id)}
 }
 for(const a of colleagues)if(a.network===m.network&&a.link==='associate')look(r,a,14,'follow')
}
/** An ally breaks with their organiser only over a firm deal with the leader or real bad blood. */
const holdsOut=(r:Room,a:Colleague)=>r.minds[a.id].counter<=-20||r.minds[a.id].warm<=-12

function call(r:Room,a:Extract<Act,{type:'call'}>){
 const m=byId.get(a.to)!,x=r.minds[m.id],n=r.news.length,again=x.used.includes(a.say)
 const before=intent(r,m)
 if(!again){
  x.used.push(a.say)
  if(a.say==='sound')x.warm+=3
  if(a.say==='seats'){x.shown=true;if((m.margin??0)>=10)x.warm-=3}
  if(a.say==='case')x.heard=true
  if(a.say==='personal')x.warm+=reasons(r,m).relation>=0?10:reasons(r,m).relation>=-10?5:-2
  if(a.say==='momentum'){
   const {yours,rival}=tally(r)
   if(yours>=rival)x.push+=has(m,'Opportunist')||has(m,'Cautious')?12:6
   else if(roll(r.seed,'bluff-'+m.id,r.round)<.5){r.credibility=Math.max(0,r.credibility-8);x.warm-=6;say(r,'room',m.name+' checked your numbers. They didn’t add up.',m.id)}
   else x.push+=has(m,'Opportunist')?10:5
  }
  if(a.say==='pressure'){
   const p=lean(m,['Cautious','Survivor','Opportunist'])*8-lean(m,['Loyalist','Maverick','Ideologue'])*8+(r.pitch.style==='operator'?6:0)
   x.warm+=clamp(p,-16,16);expose(r,4);r.credibility=Math.max(0,r.credibility-1)
  }
 }
 for(const o of a.offer??[]){
  if(o.kind==='post'&&r.given.some(g=>g.kind==='post'&&g.post===o.post&&!g.broken))say(r,'you',postOf.get(o.post)!.name+' is now promised twice.',m.id)
  r.given.push({...o,to:m.id,round:r.round})
 }
 look(r,m,a.say==='sound'?4:7,'call-'+a.say)
 const now=intent(r,m)
 if(x.said){if(now>before)x.wavered=undefined}
 else if(a.say!=='sound'){
  if(now>=(m.link==='organiser'?ENDORSE:COMMIT))join(r,m)
  else if(now<-COMMIT&&roll(r.seed,'report-'+m.id,r.round)<.5){expose(r,3);if(!r.seen.includes(m.id))r.seen.push(m.id);say(r,'room',m.name+' told the leader’s office about your call.',m.id)}
 }
 // Nobody believes a leader who has promised everyone a job.
 if(x.said&&a.offer?.length){const over=Math.min(a.offer.filter(o=>o.kind==='post').length,Math.max(0,jobsGiven(r)-FREE_JOBS));r.credibility=Math.max(0,r.credibility-over*JOB_DOUBT)}
 // An offer that isn't taken up goes back in the folder.
 if(!x.said&&a.offer?.length){
  r.given=r.given.filter(g=>g.to!==m.id)
  look(r,m,7,'refused')
  say(r,'room',m.name+' turned the offer down.',m.id)
 }
 expose(r,1)
 if(r.news.length===n)say(r,'you',a.say==='sound'?'You sounded out '+m.name+'.':m.name+' listened, but won’t commit.',m.id)
}
/** Two people learn they were promised the same job. */
function clashes(r:Room){
 for(const p of posts){
  const same=r.given.filter(g=>g.kind==='post'&&g.post===p.id&&!g.broken)
  if(same.length<2||roll(r.seed,'clash-'+p.id,r.round)>=.35)continue
  same.slice(1).forEach(g=>g.broken=true)
  for(const g of same)r.minds[g.to].warm-=14
  r.credibility=Math.max(0,r.credibility-15);expose(r,10)
  say(r,'leak','Both people you promised '+p.name+' have found out.')
 }
}
/** The leader works from public facts and reports. It never reads anyone's private intention. */
export function rivalTargets(r:Room){
 const value=(m:Colleague)=>(m.link==='organiser'?r.rivalStyle==='operator'?9:4:0)+(m.margin!==undefined&&m.margin<2?r.rivalStyle==='survivor'?-2:0:2)+(m.faction==='Left'?r.rivalStyle==='survivor'?5:2:0)+(m.post>=5?2:0)+roll(r.seed,'rival-pick-'+m.id,r.round)*3
 return colleagues.filter(m=>r.seen.includes(m.id)&&r.minds[m.id].counter>-30).sort((a,b)=>value(b)-value(a))
}
function rival(r:Room){
 // The leader hears about supporters as word gets out.
 for(const m of colleagues)if(r.minds[m.id].said&&!r.seen.includes(m.id)&&roll(r.seed,'word-'+m.id,r.round)<r.exposure/110)r.seen.push(m.id)
 const calls=1+Number(r.seen.length>=6)+Number(r.seen.length>=11)-Number(r.pitch.style==='operator')+Math.floor(r.round/2)+Number(r.exposure>=20)+Number(r.exposure>=40)+Number(r.exposure>=60)
 if(r.rivalStyle==='statesperson'&&r.exposure>=30&&r.round%2===0){
  for(const id of r.seen)r.minds[id].counter=Math.max(-30,r.minds[id].counter-6)
  say(r,'rival','The leader spoke to colleagues about loyalty and calm.')
 }
 const list=rivalTargets(r).slice(0,calls)
 for(const m of list){
  const paid=r.rivalCapital>=5,x=r.minds[m.id]
  if(paid)r.rivalCapital-=5
  const hit=(paid?24:10)*(has(m,'Loyalist')?1.2:has(m,'Maverick')?.7:1)
  x.counter=Math.max(-30,x.counter-Math.round(hit))
  if(m.link==='organiser'&&!x.said&&intent(r,m)<-COMMIT&&!r.against.includes(m.id)){r.against.push(m.id);say(r,'rival',m.name+' has publicly backed the leader.',m.id)}
  if(x.said){
   if(intent(r,m)<0){x.said=undefined;x.wavered=true;x.used=x.used.filter(u=>u==='sound'&&false);look(r,m,10,'waver');r.endorsed=r.endorsed.filter(id=>id!==m.id);say(r,'rival','The leader called '+m.name+', who is no longer sure about you.',m.id)}
   else if(paid)say(r,'rival',m.name+' says the leader made an offer, and turned it down.',m.id)
  }
 }
 if(list.length<calls){
  // With nothing to go on, the leader makes routine calls to colleagues in shaky seats.
  const quiet=colleagues.filter(m=>!r.minds[m.id].said&&!r.seen.includes(m.id)).sort((a,b)=>roll(r.seed,'quiet-'+b.id,r.round)-roll(r.seed,'quiet-'+a.id,r.round)).slice(0,1)
  for(const m of quiet)r.minds[m.id].counter=Math.max(-30,r.minds[m.id].counter-5)
 }
}
function ballot(r:Room){
 let yes=1
 for(const m of colleagues){
  const n=intent(r,m)+(roll(r.seed,'ballot-'+m.id,0)-.5)*20+(r.minds[m.id].said?12:0)
  if(n>0)yes++
 }
 const no=VOTERS-yes,won=yes>=MAJORITY
 r.over={kind:won?'won':'lost',yes,no,why:won?yes===MAJORITY?'By the barest majority.':yes/VOTERS>=.75?'An overwhelming mandate.':'A clear result.':yes===no?'A tie. The leader stays.':(MAJORITY-yes)+(MAJORITY-yes===1?' vote':' votes')+' short.'}
 say(r,'room',won?'You won the ballot '+yes+' to '+no+'.':'You lost the ballot '+yes+' to '+no+'.')
}
export function act(r:Room,a:Act){
 const no=blocked(r,a);if(no)throw Error(no)
 const c=costOf(r,a);r.time-=c.time;r.capital-=c.capital
 if(a.type==='call')call(r,a)
 else if(a.type==='meeting'){
  for(const m of colleagues)if(m.faction===a.faction){const x=r.minds[m.id];x.heard=true;x.warm+=1;look(r,m,14,'meeting')}
  expose(r,9);say(r,'you','You put your case to the '+a.faction+(a.faction==='Unaligned'?' members.':' faction.'))
 }else if(a.type==='poll'){r.polled=true;expose(r,2);say(r,'you',(mood[r.scenario]??1)>=.9?'Private polling: the party does better with you as leader.':'Private polling: the party does no better with you as leader.')}
 else if(a.type==='count'){
  const list=colleagues.filter(m=>!r.minds[m.id].said).sort((x,y)=>r.minds[y.id].err-r.minds[x.id].err||Math.abs(r.minds[x.id].est)-Math.abs(r.minds[y.id].est)).slice(0,9)
  for(const m of list)look(r,m,4,'count')
  for(const m of colleagues)if(r.minds[m.id].said&&intent(r,m)<6)r.minds[m.id].wavered=true
  expose(r,2);say(r,'you','An independent count checked '+list.length+' colleagues.')
 }else if(a.type==='leak'){
  r.leaked.push(a.kind);const more=r.pitch.style==='operator'?1.3:1
  if(a.kind==='polling')for(const m of colleagues){if((m.margin??20)<6)r.minds[m.id].shown=true;r.minds[m.id].push+=2*more}
  if(a.kind==='dissent'){for(const m of colleagues)r.minds[m.id].warm+=(has(m,'Loyalist')?-3:3)*more;r.credibility=Math.max(0,r.credibility-5)}
  if(a.kind==='numbers'){
   const t=tally(r),true_=t.yours>=MAJORITY-4
   for(const m of colleagues)r.minds[m.id].push+=(has(m,'Opportunist')||has(m,'Pragmatist')?8:2)*(true_?1:.5)*more
   if(!true_&&roll(r.seed,'boast',r.round)<.6){r.credibility=Math.max(0,r.credibility-14);say(r,'leak','Reporters checked your numbers and found them thin.')}
  }
  expose(r,a.kind==='numbers'?12:15);say(r,'leak',{polling:'Leaked polling shows seats falling.',dissent:'Ministers are quoted questioning the leader.',numbers:'A report says you are close to a majority.'}[a.kind])
 }else if(a.type==='announce'){r.announced=true;r.credibility=Math.min(100,r.credibility+15);expose(r,30);say(r,'you','You have declared your challenge in public.')}
 else if(a.type==='withdraw'){r.over={kind:'withdrew',yes:0,no:0,why:'You stood aside before the ballot.'}}
 else if(a.type==='ballot')ballot(r)
 else{
  clashes(r);rival(r)
  // The room keeps moving, so old information gets less certain.
  for(const m of colleagues)if(!r.minds[m.id].said)r.minds[m.id].err=Math.min(30,r.minds[m.id].err+3)
  if(r.round>=ROUNDS||r.exposure>=100)ballot(r)
  else{r.round++;r.time=r.pitch.style==='consensus'?TIME-2:TIME}
 }
 return r
}
export function run(save:RoomSave){
 if(!Number.isInteger(save.seed)||!Object.hasOwn(messages,save.pitch?.message)||!Object.hasOwn(styles,save.pitch.style)||save.pitch.policies?.length!==2||save.pitch.policies[0]===save.pitch.policies[1]||!Array.isArray(save.acts))throw Error('Invalid challenge')
 const r=open(save)
 for(const a of save.acts)act(r,a)
 return r
}

export const bands=['Very receptive','Receptive','Unlikely','Dangerous'] as const
/** What you can expect from a call, using only what you believe. `gain` lists people who would be newly confirmed, each once. */
export function preview(r:Room,a:Extract<Act,{type:'call'}>){
 const m=byId.get(a.to)!,x=r.minds[m.id],was=reasons(r,m)
 const t:Room={...r,minds:{...r.minds,[m.id]:{...x,used:[...x.used]}},given:[...r.given,...(a.offer??[]).map(o=>({...o,to:m.id,round:r.round}))]}
 const y=t.minds[m.id],fresh=!x.used.includes(a.say)
 if(fresh){
  if(a.say==='sound')y.warm+=3
  if(a.say==='seats')y.shown=true
  if(a.say==='case')y.heard=true
  if(a.say==='personal')y.warm+=x.est>=0?8:2
  if(a.say==='momentum')y.push+=tally(r).yours>=tally(r).rival?6:-1
  if(a.say==='pressure')y.warm+=clamp(lean(m,['Cautious','Survivor','Opportunist'])*8-lean(m,['Loyalist','Maverick','Ideologue'])*8+(r.pitch.style==='operator'?7:0),-16,18)
 }
 const is=reasons(t,m),moved=(Object.keys(is) as (keyof typeof is)[]).map(k=>({k,by:is[k]-was[k]})).filter(z=>Math.abs(z.by)>=1)
 const chance=x.est+moved.reduce((n,z)=>n+z.by,0)-(m.link==='organiser'?ENDORSE:COMMIT)
 const gain=x.said?[]:[m,...(m.link==='organiser'?colleagues.filter(c=>c.network===m.network&&c.link==='ally'&&!r.minds[c.id].said&&!holdsOut(r,c)):[])].map(c=>c.id)
 return {band:bands[chance>=8?0:chance>=-6?1:chance>=-35?2:3],chance,moved,gain}
}

// ——— After the ballot ———
export type Change={why:string,unity?:number,support?:number,power?:number,swing?:number}
/** What the ballot does to the election campaign, one reason a line. */
export function settle(r:Room){
 const o=r.over;if(o?.kind!=='won')throw Error('No new leader')
 const share=o.yes/VOTERS,out:Change[]=[]
 out.push(share>=.75?{why:'An overwhelming ballot',unity:12,power:5}:share>=.65?{why:'A strong ballot',unity:7,power:5}:share>=.55?{why:'A clear ballot',unity:2}:{why:'A narrow ballot',unity:-7,power:-5})
 const held=r.given.filter(g=>!g.broken),jobs=held.filter(g=>g.kind==='post') as Extract<Given,{kind:'post'}>[]
 const factions=new Set(jobs.map(g=>byId.get(g.for)!.faction))
 if(factions.has('Left')&&factions.has('Right'))out.push({why:'Both major factions have a place',unity:4})
 else if(jobs.length>=3)out.push({why:'One major faction was left out',unity:-8})
 if(r.exposure<40)out.push({why:'A private transition',unity:3,support:3})
 else if(r.exposure>=60)out.push({why:'A public brawl',unity:-3,support:-5,swing:-.8})
 if(r.leaked.length)out.push({why:r.leaked.length===1?'A damaging leak':r.leaked.length+' damaging leaks',unity:-Math.min(12,4*r.leaked.length),support:-2*r.leaked.length})
 const doubled=new Set(jobs.map(g=>g.post).filter((p,k,all)=>all.indexOf(p)!==k)).size+r.given.filter(g=>g.broken).length
 if(doubled)out.push({why:doubled===1?'A job promised twice':doubled+' jobs promised twice',unity:-6*Math.min(2,doubled)})
 if(r.pitch.style==='operator')out.push({why:'You won by pressure',unity:-6})
 out.push({why:'A fresh face',support:8,swing:.9})
 if((mood[r.scenario]??1)>=.9)out.push({why:'Replacing an unpopular leader',support:4,swing:.7})
 if(r.announced)out.push({why:'You made your case in public',support:4})
 const sum=(k:'unity'|'support'|'power'|'swing')=>out.reduce((n,c)=>n+(c[k]??0),0)
 return {changes:out,opening:{unity:clamp(50+sum('unity'),25,75),support:clamp(50+sum('support'),25,80),power:clamp(40+sum('power'),20,60),swing:Math.round(clamp(sum('swing'),-3,3)*10)/10},
  owed:held.filter(g=>g.kind!=='post'),jobs}
}
