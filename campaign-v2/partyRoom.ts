// Phase F: the leadership challenge. Everything is rebuilt from the list of actions, so a reload can't change a result.
// Private loyalties, promises and votes are invented by the simulation. They describe nobody's real position.
import {challengers,type Challenger} from './nationalLeaders.ts'
import {castOf,type Cast,type Colleague,type Policy,type Post,type RoomId,type Tendency} from './partyRoster.ts'
import {events,type Effect,type RoomEvent} from './partyRoomEvents.ts'
import {roll} from './trail.ts'
import type {Scenario} from './house.ts'

export const CAPITAL=30
export const messages={
 economy:{name:'Economic Credibility',likes:['Pragmatist','Specialist'],dislikes:['Ideologue'],risk:'Colleagues who want more spending will ask for more.'},
 renewal:{name:'Generational Renewal',likes:['Ambitious','Young Gun','Opportunist'],dislikes:['Elder','Loyalist'],risk:'Established ministers feel exposed.'},
 values:{name:'Return to Our Values',likes:['Ideologue','Loyalist','Elder'],dislikes:['Pragmatist','Opportunist'],risk:'Centrists resist.'},
 marginals:{name:'Save the Marginal Seats',likes:['Survivor','Pragmatist'],dislikes:['Ideologue','Elder'],risk:'Safe seats see little in it.'},
 unity:{name:'Party Unity',likes:['Cautious','Mediator','Elder'],dislikes:['Young Gun','Maverick'],risk:'Reformers doubt anything will change.'},
 strength:{name:'Strong Leadership',likes:['Operator','Kingmaker','Loyalist'],dislikes:['Mediator','Cautious'],risk:'People who like to be consulted hesitate.'},
 regions:{name:'Regional Australia',likes:['Survivor','Maverick'],dislikes:['Specialist'],risk:'City members feel their priorities slipping.'},
 reform:{name:'Bold Reform',likes:['Ideologue','Young Gun','Specialist'],dislikes:['Cautious','Survivor'],risk:'Nervous members see a target on their backs.'},
 clean:{name:'Clean Government',likes:['Maverick','Mediator','Specialist'],dislikes:['Operator','Kingmaker'],risk:'People who run things the old way resist.'}
} satisfies Record<string,{name:string,likes:Tendency[],dislikes:Tendency[],risk:string}>
export type Message=keyof typeof messages
export const styles={
 consensus:{name:'Consensus Builder',good:'Other factions listen a little more readily.',bad:'You have 4 time units a round, not 6.'},
 pragmatist:{name:'Pragmatist',good:'Offers of a job count for a little more.',bad:'Your case for change moves people a little less.'},
 conviction:{name:'Conviction Politician',good:'Your case for change moves people more.',bad:'Offers of a job count for less.'},
 operator:{name:'Ruthless Operator',good:'Pressure and leaks do more, and the leader reaches one colleague fewer each round.',bad:'If you win, Party Unity starts 6 lower.'}
}
export type Style=keyof typeof styles
export type Pitch={message:Message,policies:[Policy,Policy],style:Style,/** A state to look after. It becomes a campaign promise. */state?:string}
/** Three to choose from. `backbencher` is no longer offered, and is here for contests that began with it. */
export const levels={
 backbencher:{name:'Backbencher',about:'More time, clearer numbers and a quieter leader.',time:2,base:4,err:.6,hit:.7,capital:.6},
 minister:{name:'Easy',about:'Clear numbers. It’s still a hard fight.',time:0,base:0,err:1,hit:1,capital:1},
 powerbroker:{name:'Medium',about:'Murkier numbers and stronger counteroffers.',time:0,base:-1,err:1.35,hit:1.2,capital:1.4},
 kingmaker:{name:'Hard',about:'A leader who learns, and colleagues who want more.',time:0,base:-3,err:1.35,hit:1.35,capital:2}
}
export type Level=keyof typeof levels
export const timings={
 now:{name:'April 2028',about:'Weeks before the election. Six days. Threatened members are listening.',rounds:6},
 early:{name:'April 2027',about:'A year out. Ten months. Harder to justify, and you must govern for a year if you win.',rounds:10}
}
export type Timing=keyof typeof timings
export type Rules='campaign'|'authentic'

export const lines={
 sound:{name:'Sound Them Out',say:'I’m only sounding people out.',about:'Shows where they stand. Nobody is asked to commit.'},
 seats:{name:'Show Them the Seats',say:'We won’t survive the election unless something changes.',about:'Strongest with colleagues who could lose their seat.'},
 case:{name:'Make Your Case',say:'Let me tell you what I’d do differently.',about:'Works when your message suits them.'},
 personal:{name:'Call on Friendship',say:'We’ve known each other a long time.',about:'Works on people who already like you.'},
 momentum:{name:'Point to the Numbers',say:'Your colleagues are already coming across.',about:'A bluff if you’re behind. It can be checked.'},
 pressure:{name:'Apply Pressure',say:'You don’t want to be on the wrong side of this.',about:'Moves nervous colleagues. Others resent it, and word gets out.'}
}
export type Line=keyof typeof lines
export type Offer={kind:'post',post:string,/** An organiser can ask for a colleague's job as well as their own. */for:string}|{kind:'policy'}|{kind:'campaign'}
export const leaks={
 polling:{name:'Leak the Polling',about:'Everyone in a marginal seat sees the danger. Exposure +15.'},
 dissent:{name:'Leak Cabinet Dissent',about:'The leader looks weaker to everyone. You look less trustworthy. Exposure +15.'},
 numbers:{name:'Leak Your Numbers',about:'Draws in people who follow a winner. An empty boast hurts your credibility. Exposure +12.'}
}
export type Leak=keyof typeof leaks
/** What a colleague who is nearly there asks for before saying yes. */
export type Demand={kind:'post',post:string}|{kind:'policy'}|{kind:'campaign'}|{kind:'respect'}|{kind:'numbers',need:number}
export type Reply='agree'|'half'|'later'|'refuse'
export type Act={type:'call',to:string,say:Line,offer?:Offer[],/** You know a job in this offer is already promised. */double?:true}|{type:'reply',how:Reply}|
 {type:'meeting',faction:string}|{type:'poll'}|{type:'count'}|{type:'research',network:string}|{type:'mobilise',network:string}|{type:'reconcile',network:string}|{type:'leak',kind:Leak}|{type:'announce'}|{type:'event',pick:number}|
 {type:'round'}|{type:'ballot'}|{type:'withdraw'}|{type:'ministry',keep:boolean,/** Portfolios that shape the campaign. */focus:string[],/** Who gets a job promised twice. */give?:Record<string,string>}|{type:'year',pick:number}|{/** The first thing you say to the cameras after you win. */type:'words',pick:number}
export type RoomSave={/** 2: balanced on the real spills. 3: the real jobs and who holds them. 4: the Opposition's Senate whip as well. Contests begun earlier keep the rules they started with. */era?:2|3|4,seed:number,scenario:Scenario,room?:RoomId,who?:Challenger,timing?:Timing,level?:Level,rules?:Rules,pitch:Pitch,/** The speech isn’t signed yet, so the pitch can still change. */draft?:true,/** Which blanks in the speech have been written in. */written?:string[],acts:Act[]}

export type Given=Offer&{to:string,round:number,broken?:true}
export type Mind={/** Movement since the start in how they see you. */warm:number,shown:boolean,heard:boolean,push:number,counter:number,said?:'yes',wavered?:true,used:Line[],/** They will join once you have this many. */when?:number,/** They expect a call back this round. */callback?:number,
 /** What you believe, and how far out it could be. */est:number,err:number}
export type News={round:number,kind:'you'|'rival'|'room'|'leak'|'event',text:string,who?:string}
export const rivals={
 survivor:'Looks after the votes needed to hold on.',operator:'Goes after your organisers and breaks up deals.',statesperson:'Appeals for calm and loyalty.',fighter:'Attacks your record and rallies the loyal.',negotiator:'Would rather make a deal than count votes.',denier:'Doesn’t believe it’s happening, until it is.',strategist:'Saves everything for the last rounds.'
}
export type RivalStyle=keyof typeof rivals
export type Talk={who:string,demand:Demand}
export type Pending={event:RoomEvent,who?:string}
export type Room={era?:2|3|4,/** The leader's own people. Set when the contest opens, from public facts. */core:string[],cast:Cast,seed:number,scenario:Scenario,timing:Timing,level:Level,rules:Rules,pitch:Pitch,rounds:number,round:number,time:number,capital:number,exposure:number,credibility:number,polled:boolean,leaked:Leak[],announced:boolean,freeCall:boolean,
 minds:Record<string,Mind>,given:Given[],endorsed:string[],against:string[],/** The leader knows these colleagues are listening to you. */seen:string[],rivalStyle:RivalStyle,rivalCapital:number,unity:number,respect:number,
 talk?:Talk,event?:Pending,past:string[],mobilised:string[],calmed:string[],momentum:number,news:News[],over?:Outcome,ministry?:{keep:boolean,focus:string[],give:Record<string,string>},year:number[],/** Your first words as leader. */words?:number}
export type Outcome={kind:'won'|'lost'|'withdrew',yes:number,no:number,why:string,/** How it was settled, step by step. */steps:{name:string,text:string}[],unopposed?:true}

const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n))
const spread=(seed:number,key:string,lo:number,hi:number)=>lo+roll(seed,key,0)*(hi-lo)
/** How much a change of leader promises. Better polls for the party make a challenge harder. */
export const mood=(r:{scenario:Scenario,cast:Cast,timing:Timing})=>({ALP:{blues:1,rebirth:1.15,recovers:.6},COA:{blues:.9,rebirth:.45,recovers:1.15}} as Record<string,Record<string,number>>)[r.cast.party][r.scenario]*(r.timing==='early'?.85:1)
const has=(m:Colleague,t:Tendency)=>m.traits.includes(t)
/** Primary tendencies count in full and the secondary one counts half. */
const lean=(m:Colleague,list:readonly string[])=>m.traits.reduce((n,t,k)=>n+(list.includes(t)?k<2?1:.5:0),0)
export const postOf=(r:Room,id:string)=>r.cast.posts.find(p=>p.id===id)!
/** Senators can't be Speaker, and members can't lead the Senate. */
export const canHold=(p:Post,m:Colleague)=>!p.house||p.house===(m.seat?'house':'senate')
/** It's their field, or it's their sort of job. */
export const suits=(p:Post,m:Colleague)=>!!p.area?.includes(m.policy)||!!p.likes?.some(t=>m.traits.includes(t))
/** What a job is worth to this person. One that suits them counts for a step more. */
export const worth=(p:Post,m:Colleague)=>p.value+(suits(p,m)?1:0)
export const COMMIT=21,ENDORSE=18,PLEDGES=4
/** Beyond this many jobs, each new one costs credibility. */
export const freeJobs=(r:Room)=>r.cast.id==='ALP'?12:r.cast.id==='LIB'?8:6
export const JOB_DOUBT=4

/** Balance taken from the real federal ballots listed in PARTY-ROOM.md. `core` is the share of the room that is the leader's own; `start` moves everyone else. */
export const balance={
 core:.34,hold:25,
 start:{ALP:{blues:3.3,rebirth:2.6,recovers:3.3},LIB:{blues:3.6,recovers:1.9,rebirth:6.6},test:{blues:0,rebirth:0,recovers:0}} as Record<string,Record<string,number>>,
 level:{ALP:{backbencher:-2.6,minister:0,powerbroker:1.1,kingmaker:3.1},LIB:{backbencher:-4.3,minister:0,powerbroker:1.3,kingmaker:4.2},test:{backbencher:0,minister:0,powerbroker:0,kingmaker:0}} as Record<string,Record<string,number>>,
 /** With the real jobs, and 49 in the Liberal room. */
 start3:{LIB:{blues:2.1,recovers:.6,rebirth:4}} as Record<string,Record<string,number>>,edge3:{andrew_hastie:.8,tim_wilson:-.9,ted_obrien:-.3,mark_butler:1.3} as Partial<Record<Challenger,number>>,
 /** Small nudges so that no challenger is hopeless and none is a sure thing. */
 edge:{tanya_plibersek:2.2,mark_butler:4.3,anika_wells:1.6,tim_wilson:2.6,julian_leeser:1.4,ted_obrien:.3,tony_burke:-.6,jason_clare:-1.2,clare_oneil:-.9,richard_marles:-.5,jim_chalmers:.4} as Partial<Record<Challenger,number>>
}
/** Who the leader can count on: senior people, their own faction and the loyal, with some luck. No beaten leader since 1966 has had less than about a third. */
function coreOf(seed:number,cast:Cast){
 const near=(m:Colleague)=>m.post*.6+(m.faction===cast.leader.faction?3:m.faction===cast.challenger.faction?-1.5:0)+lean(m,['Loyalist'])*4+roll(seed,'core-'+m.id,0)*5
 return [...cast.members].sort((a,b)=>near(b)-near(a)).slice(0,Math.round(cast.members.length*balance.core)).map(m=>m.id)
}
/** Each reason a colleague has, in the brief's ranges. */
// A party that is recovering has less to fear, so the seats argument is weak. The small lift keeps that contest winnable.
export function reasons(r:Room,m:Colleague){
 const x=r.minds[m.id],{seed,pitch,cast}=r,me=cast.challenger,mine=challengers[me.leader].room,level=levels[r.level]
 const [lo,hi]=cast.id==='test'?[-26,6]:cast.id==='ALP'?[-20,9.5]:[-17,11]
 const relation=clamp(spread(seed,'relation-'+m.id,lo,hi)+level.base+(cast.id==='ALP'&&r.scenario==='recovers'?4:0)-(r.timing==='early'?3:0)-lean(m,['Loyalist'])*6+(m.state===me.state?6:0)+lean(m,mine.likes)*5-lean(m,mine.dislikes)*4+x.warm,-25,25)
 const same=(m.faction===me.faction?8:m.faction==='Unaligned'?0:-8)-(m.faction===cast.leader.faction?5:0)
 const faction=clamp((same<0&&pitch.style==='consensus'&&r.era===undefined?same*.85:same)-(m.post>=6?6:0),-20,20)
 const threat=m.margin===undefined?0:m.margin<0?25:m.margin<2?19:m.margin<6?10:m.margin<10?-2:-10,mood_=mood(r)
 const seats=clamp(threat*(threat>0?mood_*(x.shown?1.15:.45):1)*(has(m,'Survivor')?1.15:1),-20,25)
 const message=messages[pitch.message],fit=lean(m,message.likes)*9-lean(m,message.dislikes)*8+(pitch.policies.includes(m.policy)?5:-1)+(pitch.state===m.state?5:0)
 const case_=clamp(fit*(x.heard?1.2:.3)*(pitch.style==='pragmatist'?.85:pitch.style==='conviction'?1.25:1),-15,15)
 let promises=0
 for(const g of r.given)if(!g.broken){
  if(g.kind==='post'&&g.for===m.id){const p=postOf(r,g.post),v=worth(p,m);promises+=(v>=m.wants?19:g.post===m.holds||(r.era??0)>=3&&p.holder===m.id?15:v>m.post?19*v/m.wants*.7:3)+(suits(p,m)?5:0)}
  else if(g.kind==='post'&&g.to===m.id)promises+=6
  else if(g.to===m.id)promises+=g.kind==='policy'?(has(m,'Specialist')||has(m,'Ideologue')?18:9):(m.margin??20)<6?16:4
 }
 promises=clamp(promises*(has(m,'Loyalist')?.75:1)*(has(m,'Ambitious')||has(m,'Operator')?1.15:1)*(pitch.style==='pragmatist'?1.12:pitch.style==='conviction'?.8:1),0,30)
 let backing=0
 if(m.link!=='organiser'&&m.network){
  const w=m.link==='ally'?20:18,boss=cast.networks.find(n=>n.id===m.network)!.organiser
  if(r.endorsed.includes(boss))backing+=w
  if(r.against.includes(boss))backing-=w*.8
 }
 const momentum=clamp((r.momentum-.55)*22*(has(m,'Opportunist')?1.6:has(m,'Pragmatist')?1.2:1)+x.push,-15,15)
 const trust=clamp((r.credibility-50)*.4,-20,20)
 const now=r.era!==undefined?((r.era??0)>=3&&balance.start3[cast.id]||balance.start[cast.id])[r.scenario]+((r.era??0)>=3?balance.edge3[me.leader]??0:0)+balance.level[cast.id][r.level]+(cast.id==='test'?0:balance.edge[me.leader]??0)-(r.core.includes(m.id)?balance.hold:0):0
 return {standing:now,relation,faction,seats,case:case_,promises,backing:clamp(backing,-20,20),momentum,counter:x.counter,trust,private:spread(seed,'private-'+m.id,-8,8)}
}
/** What they actually intend. The screen must never show this number. */
export const intent=(r:Room,m:Colleague)=>clamp(Object.values(reasons(r,m)).reduce((a,b)=>a+b,0),-100,100)
export type Side='confirmed'|'leaning'|'open'|'rival'
/** Where you believe someone stands. Each person is in exactly one group. */
export function sideOf(r:Room,id:string):Side{
 const x=r.minds[id]
 return x.said?'confirmed':x.est>=COMMIT?'leaning':x.est<=-COMMIT?'rival':'open'
}
export const unverified=(r:Room,id:string)=>r.minds[id].err>10
/** You and the leader are certain votes, so each side starts with one. */
export function tally(r:Room){
 const t={confirmed:1,leaning:0,open:0,rival:1}
 for(const m of r.cast.members)t[sideOf(r,m.id)]++
 return {...t,yours:t.confirmed+t.leaning}
}
/** The votes you should expect, from what you believe. */
export function estimate(r:Room){
 let n=1
 for(const m of r.cast.members){const x=r.minds[m.id];n+=x.said?.95:1/(1+Math.exp(-x.est/10))}
 return Math.round(n)
}
/** What it takes to win under the chosen rules. */
export function target(r:Room){
 const {voters,majority,id}=r.cast
 if(r.rules==='authentic'&&id==='ALP')return {votes:Math.ceil(voters*.75),name:'three quarters of the caucus to force a ballot'}
 return {votes:majority,name:'a majority'}
}
export const capacity=(r:Room)=>r.cast.posts.filter(p=>!r.given.some(g=>g.kind==='post'&&g.post===p.id&&!g.broken))
export const pledges=(r:Room)=>r.given.filter(g=>g.kind!=='post').length
export const jobsGiven=(r:Room)=>r.given.filter(g=>g.kind==='post'&&!g.broken).length
export const roundTime=(r:Pick<Room,'pitch'|'level'>)=>(r.pitch.style==='consensus'?4:6)+levels[r.level].time

export function costOf(r:Room,a:Act):{time:number,capital:number}{
 if(a.type==='call'){const m=r.cast.byId.get(a.to);return {time:r.freeCall||r.minds[a.to]?.callback===r.round?0:m?.link==='organiser'?2:1,capital:0}}
 return ({meeting:{time:3,capital:10},poll:{time:1,capital:10},count:{time:1,capital:5},research:{time:1,capital:0},mobilise:{time:1,capital:15},reconcile:{time:2,capital:0},leak:{time:1,capital:0},announce:{time:1,capital:5}} as Record<string,{time:number,capital:number}>)[a.type]??{time:0,capital:0}
}
/** Why an action can't be taken. Empty when it can. */
export function blocked(r:Room,a:Act):string{
 if(a.type==='ministry')return r.over?.kind!=='won'||r.ministry?'No ministry to form.':a.focus.length>3||new Set(a.focus).size!==a.focus.length||a.focus.some(f=>!focuses[f])?'Choose up to three.':''
 if(a.type==='words')return r.over?.kind!=='won'||r.words!==undefined||r.ministry?'Not now.':firstWords(r)[a.pick]?'':'Unknown choice.'
 if(a.type==='year')return r.timing!=='early'||!r.ministry||r.year.length>=yearOf(r).length?'Not now.':yearOf(r)[r.year.length].choices[a.pick]?'':'Unknown choice.'
 if(r.over)return 'The contest is over.'
 if(a.type==='event')return !r.event?'Nothing to answer.':r.event.event.choices[a.pick]?'':'Unknown choice.'
 if(r.event)return 'Deal with '+title(r)+' first.'
 if(a.type==='reply')return r.talk?a.how==='half'&&!['post','policy','campaign'].includes(r.talk.demand.kind)?'There’s no half measure here.':a.how==='agree'&&['policy','campaign'].includes(r.talk.demand.kind)&&pledges(r)>=PLEDGES?'You can’t carry any more promises into the campaign.':'':'Nobody is on the line.'
 if(r.talk)return 'Finish your call first.'
 const c=costOf(r,a)
 if(c.time>r.time)return 'Needs '+c.time+' time.'
 if(c.capital>r.capital)return 'Needs '+c.capital+' Political Capital.'
 if(a.type==='poll'&&r.polled)return 'You already have the polling.'
 if(a.type==='leak'&&(!Object.hasOwn(leaks,a.kind)||r.leaked.includes(a.kind)))return 'Already leaked.'
 if(a.type==='leak'&&a.kind==='polling'&&!r.polled)return 'Commission polling first.'
 if(a.type==='announce'&&r.announced)return 'You have already declared.'
 if(a.type==='meeting'&&!r.cast.factions.includes(a.faction))return 'Unknown faction.'
 if(a.type==='research'||a.type==='mobilise'||a.type==='reconcile'){
  const n=r.cast.networks.find(n=>n.id===a.network);if(!n)return 'Unknown network.'
  if(a.type==='mobilise'&&!r.endorsed.includes(n.organiser))return 'Needs '+r.cast.byId.get(n.organiser)!.name+' on your side.'
  if(a.type==='mobilise'&&r.mobilised.includes(n.id))return 'Already mobilised.'
  if(a.type==='reconcile'&&r.calmed.includes(n.id))return 'You’ve already mended fences there.'
 }
 if(a.type==='call'){
  const m=r.cast.byId.get(a.to),x=m&&r.minds[m.id]
  if(!m||!x||!Object.hasOwn(lines,a.say))return 'Unknown call.'
  if(x.used.includes(a.say)&&!a.offer?.length)return 'They have heard that already.'
  const seen=new Set<string>()
  for(const o of a.offer??[]){
   if(o.kind==='post'){
    const p=r.cast.posts.find(p=>p.id===o.post),to=r.cast.byId.get(o.for)
    if(!p||!to||o.for!==m.id&&(m.link!=='organiser'||to.network!==m.network))return 'That job can’t be offered here.'
    if(!canHold(p,to))return to.name+' sits in the '+(p.house==='house'?'Senate':'House')+'.'
    if(seen.has(o.post)||seen.has('for-'+o.for))return 'Offer each job once.'
    if(r.given.some(g=>g.kind==='post'&&g.for===o.for&&!g.broken))return to.name+' already has a promise.'
    if(!a.double&&r.given.some(g=>g.kind==='post'&&g.post===o.post&&!g.broken))return p.name+' is already promised.'
    seen.add(o.post).add('for-'+o.for)
   }else{
    if(seen.has(o.kind)||r.given.some(g=>g.kind===o.kind&&g.to===m.id))return 'You have promised that already.'
    if(pledges(r)+[...seen].filter(s=>s==='policy'||s==='campaign').length>=PLEDGES)return 'You can’t carry any more promises into the campaign.'
    seen.add(o.kind)
   }
  }
 }
 return ''
}

const rivalStyles=Object.keys(rivals) as RivalStyle[]
export function open(s:Omit<RoomSave,'acts'>):Room{
 const {seed,scenario,pitch,era,who='jim_chalmers',timing='now',level='minister',rules='campaign'}=s,cast=castOf(s.room??'test',who,scenario,(era??0)>=3,era!==3),mine=challengers[who].room
 const r:Room={...(era?{era}:{}),core:era?coreOf(seed,cast):[],cast,seed,scenario,timing,level,rules,pitch,rounds:timings[timing].rounds,round:1,time:0,capital:CAPITAL,exposure:5,credibility:50,polled:false,leaked:[],announced:false,freeCall:!!mine.free,minds:{},given:[],endorsed:[],against:[],seen:[],
  rivalStyle:rivalStyles[Math.floor(roll(seed,'rival-style',0)*rivalStyles.length)],rivalCapital:Math.round((cast.id==='ALP'?120:cast.id==='LIB'?70:45)*levels[level].capital*(timing==='early'?1.5:1)),unity:0,respect:0,past:[],mobilised:[],calmed:[],momentum:0,news:[],year:[]}
 r.time=roundTime(r)
 for(const m of cast.members)r.minds[m.id]={warm:0,shown:false,heard:false,push:0,counter:0,used:[],est:0,err:30}
 // The two steps settle the momentum everyone feels at the start.
 for(let k=0;k<2;k++){for(const m of cast.members)look(r,m,18*levels[level].err*(mine.network?.65:1),'start');pulse(r)}
 return r
}
const pulse=(r:Room)=>{r.momentum=tally(r).yours/r.cast.majority}
function look(r:Room,m:Colleague,err:number,key:string){
 const x=r.minds[m.id];x.err=Math.round(Math.min(key==='start'?err:x.err,err))
 x.est=Math.round(clamp(intent(r,m)+(roll(r.seed,'look-'+key+'-'+m.id,r.round)-.5)*2*err,-100,100))
}
const say=(r:Room,kind:News['kind'],text:string,who?:string)=>{r.news.push({round:r.round,kind,text,who})}
const fill=(r:Room,text:string,who?:string)=>{const m=who?r.cast.byId.get(who):undefined;return text.replaceAll('{leader}',r.cast.leader.name.split(' ').at(-1)!).replaceAll('{who}',m?.name??'a colleague').replaceAll('{net}',m?.network?r.cast.networks.find(n=>n.id===m.network)!.name:'local').replaceAll('{state}',m?.state??'the state').replaceAll('{seat}',m?.seat??'the seat')}
export const title=(r:Room)=>r.event?fill(r,r.event.event.title,r.event.who):''
/** The event in front of you, with names filled in. */
export const eventNow=(r:Room)=>r.event&&{...r.event.event,title:title(r),text:fill(r,r.event.event.text,r.event.who),choices:r.event.event.choices.map(c=>fill(r,c[0],r.event!.who)),who:r.event.who}
function expose(r:Room,n:number){r.exposure=clamp(r.exposure+Math.round(n*(n>0&&r.timing==='early'?.65:1)),0,100)}
const trust=(r:Room,n:number)=>{r.credibility=clamp(r.credibility+n,0,100)}
function join(r:Room,m:Colleague){
 const x=r.minds[m.id];if(x.said)return
 x.said='yes';x.wavered=undefined;x.when=undefined;x.callback=undefined
 say(r,'you',m.name+' is with you.',m.id)
 if(m.link==='organiser'&&!r.endorsed.includes(m.id)){
  r.endorsed.push(m.id);r.against=r.against.filter(id=>id!==m.id);expose(r,r.cast.id==='test'?6:4);if(!r.seen.includes(m.id))r.seen.push(m.id)
  for(const a of r.cast.members)if(a.network===m.network&&a.link==='ally'&&!r.minds[a.id].said){
   if(holdsOut(r,a)){say(r,'room',a.name+' won’t follow '+m.name+'.',a.id);look(r,a,8,'follow')}
   else{r.minds[a.id].said='yes';r.minds[a.id].wavered=undefined;say(r,'you',a.name+' follows '+m.name+'.',a.id)}
  }
  for(const a of r.cast.members)if(a.network===m.network&&a.link==='associate')look(r,a,14,'follow')
 }
 pulse(r)
}
function leave(r:Room,m:Colleague){const x=r.minds[m.id];x.said=undefined;x.wavered=true;r.endorsed=r.endorsed.filter(id=>id!==m.id);look(r,m,10,'waver')}
/** An ally breaks with their organiser only over a firm deal with the leader or real bad blood. */
const holdsOut=(r:Room,a:Colleague)=>r.minds[a.id].counter<=-20||r.minds[a.id].warm<=-12

/** What someone who is nearly there would ask for. It follows from who they are, so it can be learned. */
export function demandOf(r:Room,m:Colleague):Demand{
 const taken=(p:Post)=>Number(!!p.holder&&!!r.minds[p.holder]?.said),job=capacity(r).filter(p=>canHold(p,m)&&p.holder!==m.id&&worth(p,m)>=m.wants&&p.value>m.post).sort((a,b)=>Number(suits(b,m))-Number(suits(a,m))||taken(a)-taken(b)||a.value-b.value)[0],full=pledges(r)>=PLEDGES
 if(has(m,'Cautious')&&!has(m,'Ambitious'))return {kind:'numbers',need:Math.round(r.cast.majority*.8)}
 if((has(m,'Loyalist')||has(m,'Elder')||has(m,'Mediator'))&&roll(r.seed,'respect-'+m.id,0)<.7)return {kind:'respect'}
 if((m.margin??20)<4&&!full&&!has(m,'Ambitious'))return {kind:'campaign'}
 if((has(m,'Specialist')||has(m,'Ideologue'))&&!full)return {kind:'policy'}
 return job?{kind:'post',post:job.id}:{kind:'numbers',need:r.cast.majority-2}
}
export const demandText=(r:Room,t:Talk)=>{
 const m=r.cast.byId.get(t.who)!,d=t.demand,l=r.cast.leader.name.split(' ').at(-1)
 return d.kind==='post'?m.name+' is close, and wants to know about a job: '+postOf(r,d.post).name+'.':
  d.kind==='policy'?m.name+' will come across if you protect their work on '+m.policy+'.':
  d.kind==='campaign'?m.name+' will come across if you’ll campaign in '+(m.seat??m.state)+' yourself.':
  d.kind==='respect'?m.name+' won’t be part of humiliating '+l+', and wants your word on that.':
  m.name+' doesn’t want to be first. Come back with '+d.need+' votes, and you have theirs too.'
}
function answer(r:Room,how:Reply){
 const {who,demand:d}=r.talk!,m=r.cast.byId.get(who)!,x=r.minds[who];r.talk=undefined
 if(how==='later'){x.callback=r.round+1;x.warm-=1;say(r,'you','You’ll ring '+m.name+' back '+(r.timing==='early'?'next month':'tomorrow')+'. That call is free.',who);look(r,m,7,'later');return}
 if(how==='refuse'){x.warm-=4;trust(r,1);say(r,'you','You said no. '+m.name+' thanked you for being straight.',who);look(r,m,7,'refuse');return}
 if(how==='half'){x.warm+=5;look(r,m,7,'half');if(intent(r,m)>=COMMIT-6)join(r,m);else say(r,'you',m.name+' heard “I’ll do my best” and wants more than that.',who);return}
 if(d.kind==='post')r.given.push({kind:'post',post:d.post,for:who,to:who,round:r.round})
 else if(d.kind==='policy'||d.kind==='campaign')r.given.push({kind:d.kind,to:who,round:r.round})
 else if(d.kind==='respect'){r.respect++;x.warm+=8}
 else{x.when=d.need;x.warm+=2;if(tally(r).confirmed>=d.need)join(r,m);else say(r,'you',m.name+' will join you once you have '+d.need+' confirmed.',who);look(r,m,7,'agree');return}
 // They asked for something and got it. A deal struck this way holds unless they were never close.
 x.warm+=Math.max(0,Math.min(14,COMMIT+3-intent(r,m)))
 overpromise(r,d.kind==='post'?1:0);join(r,m);look(r,m,7,'agree')
}
/** Nobody believes a leader who has promised everyone a job. */
const overpromise=(r:Room,n:number)=>{if(n)trust(r,-Math.min(n,Math.max(0,jobsGiven(r)-freeJobs(r)))*JOB_DOUBT)}
const press=(r:Room,m:Colleague)=>clamp(lean(m,['Cautious','Survivor','Opportunist'])*8-lean(m,['Loyalist','Maverick','Ideologue'])*8+(r.pitch.style==='operator'?7:0),-16,18)

function call(r:Room,a:Extract<Act,{type:'call'}>){
 const m=r.cast.byId.get(a.to)!,x=r.minds[m.id],n=r.news.length,again=x.used.includes(a.say)
 const before=intent(r,m)
 r.freeCall=false;x.callback=undefined
 if(!again){
  x.used.push(a.say)
  if(a.say==='sound')x.warm+=3
  if(a.say==='seats'){x.shown=true;if((m.margin??0)>=10)x.warm-=3}
  if(a.say==='case')x.heard=true
  if(a.say==='personal'){const rel=reasons(r,m).relation;x.warm+=rel>=0?10:rel>=-10?5:-2}
  if(a.say==='momentum'){
   const {yours,rival}=tally(r)
   if(yours>=rival)x.push+=has(m,'Opportunist')||has(m,'Cautious')?12:6
   else if(roll(r.seed,'bluff-'+m.id,r.round)<.5){trust(r,-8);x.warm-=6;say(r,'room',m.name+' checked your numbers. They didn’t add up.',m.id)}
   else x.push+=has(m,'Opportunist')?10:5
  }
  if(a.say==='pressure'){x.warm+=press(r,m);expose(r,4);trust(r,-1)}
 }
 for(const o of a.offer??[]){
  if(o.kind==='post'&&r.given.some(g=>g.kind==='post'&&g.post===o.post&&!g.broken))say(r,'you',postOf(r,o.post).name+' is now promised twice.',m.id)
  r.given.push({...o,to:m.id,round:r.round})
 }
 look(r,m,a.say==='sound'?4:7,'call-'+a.say)
 const now=intent(r,m),need=m.link==='organiser'?ENDORSE:COMMIT
 if(x.said){if(now>before)x.wavered=undefined}
 else if(a.say!=='sound'){
  if(now>=need)join(r,m)
  else if(now<-COMMIT&&roll(r.seed,'report-'+m.id,r.round)<(r.cast.id==='test'?.5:.35)){expose(r,3);if(!r.seen.includes(m.id))r.seen.push(m.id);say(r,'room',m.name+' told the leader’s office about your call.',m.id)}
 }
 if(x.said&&a.offer?.length)overpromise(r,a.offer.filter(o=>o.kind==='post').length)
 // An offer that isn't taken up goes back in the folder.
 if(!x.said&&a.offer?.length){
  r.given=r.given.filter(g=>g.to!==m.id)
  look(r,m,7,'refused')
  say(r,'room',m.name+' turned the offer down.',m.id)
 }else if(!x.said&&a.say!=='sound'&&now>=need-17&&x.when===undefined&&m.link!=='organiser')r.talk={who:m.id,demand:demandOf(r,m)}
 expose(r,r.cast.id==='test'?1:.6)
 if(r.news.length===n&&!r.talk)say(r,'you',a.say==='sound'?'You sounded out '+m.name+'.':m.name+' listened, but won’t commit.',m.id)
}
/** Two people learn they were promised the same job, or a minister learns theirs has been promised away. */
function clashes(r:Room){
 for(const p of r.cast.posts){
  const same=r.given.filter(g=>g.kind==='post'&&g.post===p.id&&!g.broken)
  if(same.length>1&&roll(r.seed,'clash-'+p.id,r.round)<.35){
   same.slice(1).forEach(g=>g.broken=true)
   for(const g of same)r.minds[g.to].warm-=14
   trust(r,-15);expose(r,10)
   say(r,'leak','Both people you promised '+p.name+' have found out.')
  }
  const holder=p.holder&&r.cast.byId.get(p.holder),g=same[0]
  if(holder&&g&&g.kind==='post'&&g.for!==holder.id&&!r.past.includes('lost-'+p.id)&&roll(r.seed,'lost-'+p.id,r.round)<.2&&!r.given.some(q=>q.kind==='post'&&q.for===holder.id)){
   r.past.push('lost-'+p.id);r.minds[holder.id].warm-=12;look(r,holder,10,'lost');say(r,'leak',holder.name+' has heard that you promised '+p.name+' to someone else.',holder.id)
   if(r.minds[holder.id].said&&intent(r,holder)<0)leave(r,holder)
  }
 }
}
/** The leader works from public facts and reports. It never reads anyone's private intention. */
export function rivalTargets(r:Room){
 const s=r.rivalStyle,value=(m:Colleague)=>(m.link==='organiser'?s==='operator'?9:4:0)+(m.margin!==undefined&&m.margin<2?s==='survivor'?-2:0:2)+(m.faction===r.cast.leader.faction?s==='survivor'||s==='fighter'?5:2:0)+(m.post>=5?2:0)+(r.level==='kingmaker'&&m.link==='ally'?3:0)+roll(r.seed,'rival-pick-'+m.id,r.round)*3
 return r.cast.members.filter(m=>r.seen.includes(m.id)&&r.minds[m.id].counter>-30).sort((a,b)=>value(b)-value(a))
}
function rival(r:Room){
 const s=r.rivalStyle,big=r.cast.id==='ALP'?2.4:r.cast.id==='LIB'?1.3:1,late=r.round/r.rounds,l=r.cast.leader.name.split(' ').at(-1)!
 // The leader hears about supporters as word gets out.
 for(const m of r.cast.members)if(r.minds[m.id].said&&!r.seen.includes(m.id)&&roll(r.seed,'word-'+m.id,r.round)<r.exposure/110)r.seen.push(m.id)
 let calls=1+Number(r.seen.length>=6*big)+Number(r.seen.length>=11*big)-Number(r.pitch.style==='operator')+Math.floor(late*3)+Number(r.exposure>=20)+Number(r.exposure>=40)+Number(r.exposure>=60)
 calls=Math.round(calls*big)
 if(s==='denier'&&late<=.34){calls=0;if(r.round===1)say(r,'rival',l+' laughs off talk of a challenge.')}
 if(s==='strategist')calls=Math.round(calls*(late<.5?.4:1.6))
 if(s==='denier'&&late>.34)calls=Math.round(calls*1.3)
 if((s==='statesperson'||s==='negotiator')&&r.exposure>=30&&r.round%2===0){
  for(const id of r.seen)r.minds[id].counter=Math.max(-30,r.minds[id].counter-5)
  say(r,'rival',s==='statesperson'?l+' spoke to colleagues about loyalty and calm.':l+' let it be known that nobody will be punished for changing their mind.')
 }
 if(s==='fighter'&&r.exposure>=25&&r.round%2===1&&r.round>1){trust(r,-6);say(r,'rival',l+' attacked your record in front of the whole room.')}
 const list=rivalTargets(r).slice(0,Math.max(0,calls)),hit_=levels[r.level].hit
 for(const m of list){
  const paid=r.rivalCapital>=5,x=r.minds[m.id]
  if(paid)r.rivalCapital-=5
  const hit=(paid?24:10)*(has(m,'Loyalist')?1.2:has(m,'Maverick')?.7:1)*hit_
  x.counter=Math.max(-30,x.counter-Math.round(hit))
  if(m.link==='organiser'&&!x.said&&intent(r,m)<-COMMIT&&!r.against.includes(m.id)){r.against.push(m.id);say(r,'rival',m.name+' has publicly backed '+l+'.',m.id)}
  if(x.said){
   if(intent(r,m)<0){leave(r,m);say(r,'rival',l+' called '+m.name+', who is no longer sure about you.',m.id)}
   else if(paid&&roll(r.seed,'told-'+m.id,r.round)<.5)say(r,'rival',m.name+' says '+l+' made an offer, and turned it down.',m.id)
  }
 }
 if(list.length<calls){
  // With nothing to go on, the leader makes routine calls.
  const quiet=r.cast.members.filter(m=>!r.minds[m.id].said&&!r.seen.includes(m.id)).sort((a,b)=>roll(r.seed,'quiet-'+b.id,r.round)-roll(r.seed,'quiet-'+a.id,r.round)).slice(0,Math.round(big))
  for(const m of quiet)r.minds[m.id].counter=Math.max(-30,r.minds[m.id].counter-5)
 }
}
/** People who have made up their minds come forward by themselves, and conditional supporters check your count. */
function arrivals(r:Room){
 const keen=r.cast.members.filter(m=>{const x=r.minds[m.id];return !x.said&&(x.when!==undefined&&tally(r).confirmed>=x.when&&intent(r,m)>0||(x.heard||x.shown||m.network&&r.endorsed.includes(r.cast.networks.find(n=>n.id===m.network)!.organiser))&&intent(r,m)>=COMMIT+6)}).sort((a,b)=>intent(r,b)-intent(r,a)).slice(0,r.cast.id==='ALP'?4:r.cast.id==='LIB'?2:1)
 for(const m of keen)join(r,m)
}
function draw(r:Room){
 const t=tally(r),ok=(e:RoomEvent)=>!r.past.includes(e.id)&&(e.when===undefined||e.when==='trailing'&&mood(r)>=.75||e.when==='safe'&&mood(r)<.7||e.when==='exposed'&&r.exposure>=35||e.when==='quiet'&&r.exposure<20||e.when==='ahead'&&t.yours>=r.cast.majority-3||e.when==='late'&&r.round>=r.rounds-1)
 const pool=events.filter(ok);if(!pool.length)return
 // Late and situational events are more likely while they fit.
 const weight=(e:RoomEvent)=>(e.when?2.2:1)*(e.kind==='drama'?.7:1)
 let at=roll(r.seed,'event',r.round)*pool.reduce((n,e)=>n+weight(e),0),e=pool[0];for(const x of pool){at-=weight(x);e=x;if(at<=0)break}
 const people=r.cast.members.filter(m=>{const x=r.minds[m.id],s=sideOf(r,m.id);return e.who==='yes'?!!x.said:e.who==='open'?s==='open'||s==='leaning':e.who==='rival'?s==='rival':e.who==='organiser'?m.link==='organiser'&&!x.said&&s!=='rival':e.who==='marginal'?!x.said&&(m.margin??20)<4:e.who==='minister'?!x.said&&m.post>=3:e.who==='back'?!x.said&&m.post<=1:false})
 if(e.who&&!people.length)return
 r.past.push(e.id);r.event={event:e,who:e.who?people[Math.floor(roll(r.seed,'event-who',r.round)*people.length)].id:undefined}
}
function apply(r:Room,f:Effect,who?:string){
 const m=who?r.cast.byId.get(who):undefined,x=m&&r.minds[m.id]
 if(f.cred)trust(r,f.cred);if(f.exp)expose(r,f.exp);if(f.cap)r.capital=clamp(r.capital+f.cap,0,60);if(f.time)r.time=Math.max(0,r.time+f.time);if(f.unity)r.unity+=f.unity;if(f.rival)r.rivalCapital=Math.max(0,r.rivalCapital+f.rival*2)
 if(f.push)for(const c of r.cast.members)r.minds[c.id].push+=f.push
 if(f.by&&f.all){const a=f.all;for(const c of r.cast.members)if(c.id!==who&&(a.traits?c.traits.some(t=>a.traits!.includes(t)):true)&&(!a.marginal||(c.margin??20)<6)&&(!a.net||c.network===m?.network)&&(!a.ministers||c.post>=3)&&(!a.back||c.post<=1)){r.minds[c.id].warm+=f.by;if(a.net)look(r,c,14,'event')}}
 if(m&&x){
  if(f.w)x.warm+=f.w;if(f.counter)x.counter=Math.min(0,x.counter+f.counter)
  if(f.lose&&x.said)leave(r,m)
  if(f.join&&!x.said){if(intent(r,m)>=0){x.warm+=Math.max(0,COMMIT+3-intent(r,m));join(r,m)}else x.warm+=12}
  look(r,m,9,'event')
 }
}
const votes=(r:Room)=>{let yes=1;for(const m of r.cast.members)if(intent(r,m)+(roll(r.seed,'ballot-'+m.id,0)-.5)*20+(r.minds[m.id].said?12:0)>0)yes++;return yes}
function ballot(r:Room){
 const {voters,majority,id,challenger:me,leader}=r.cast,yes=votes(r),no=voters-yes,l=leader.name.split(' ').at(-1)!,you=me.name.split(' ').at(-1)!,steps:Outcome['steps']=[]
 const end=(kind:'won'|'lost',why:string,a=yes,b=no,unopposed?:true)=>{r.over={kind,yes:a,no:b,why,steps,...(unopposed?{unopposed}:{})};say(r,'room',unopposed?'You are elected unopposed.':kind==='won'?'You won the ballot '+a+' to '+b+'.':'The challenge failed, '+a+' to '+b+'.')}
 if(r.rules==='authentic'&&id==='ALP'){
  const need=Math.ceil(voters*.75)
  steps.push({name:'Petition',text:yes+' of '+voters+' signed. A sitting Labor prime minister can only be challenged if '+need+' do.'})
  if(yes<need){
   // The rule protects a prime minister who wants to stay. One who has clearly lost the room may choose to go.
   if(r.era!==undefined?yes>=majority&&r.exposure>=25&&roll(r.seed,'stand-down',0)<.7:yes>=Math.ceil(voters*.6)&&r.exposure>=40&&roll(r.seed,'stand-down',0)<.35)steps.push({name:'The Leader Resigns',text:l+' has lost the room and asks for a ballot, which the rules also allow.'})
   else{end('lost',(need-yes)+' signatures short. '+l+' stays.');return}
  }
  // Members get half the say. They tend to like a sitting leader, and like a quiet, credible change better than a brawl.
  const members=clamp(.44+(r.credibility-50)/400+(mood(r)-.6)*.12+(roll(r.seed,'members',0)-.5)*.14-(r.exposure>=70?.03:0)+(r.announced?.03:0),.2,.8),share=(yes/voters+members)/2
  steps.push({name:'Caucus Vote',text:Math.round(yes/voters*100)+'% for '+you+'. This is half the result.'},{name:'Members’ Vote',text:Math.round(members*100)+'% for '+you+'. This is the other half.'})
  end(share>.5?'won':'lost','Combined: '+(share*100).toFixed(1)+'% for '+you+'.');return
 }
 if(id==='LIB')steps.push({name:'Spill Motion',text:yes>=majority?'The motion to declare the leadership vacant is carried.':'The motion to declare the leadership vacant fails.'})
 if(yes<majority){steps.push({name:id==='LIB'?'Result':'Leadership Ballot',text:yes===no?'A tie, so the leader stays.':l+' survives.'});end('lost',yes===no?'A tie. The leader stays.':(majority-yes)+(majority-yes===1?' vote':' votes')+' short.');return}
 if(r.era!==undefined?r.exposure>=40&&yes/voters>=.6&&roll(r.seed,'aside',0)<.25:r.exposure>=55&&yes/voters>=.7){steps.push({name:'Leadership Ballot',text:l+' sees the numbers and stands aside before the count.'});end('won',l+' stood aside. You had '+yes+' of '+voters+' votes.',yes,no,true);return}
 steps.push({name:'Leadership Ballot',text:you+' is elected leader.'})
 end('won',yes===majority?'By the barest majority.':yes/voters>=(r.era!==undefined?.65:.75)?'An overwhelming mandate.':'A clear result.')
}
export function act(r:Room,a:Act){
 const no=blocked(r,a);if(no)throw Error(no)
 const c=costOf(r,a);r.time-=c.time;r.capital-=c.capital
 const net=a.type==='research'||a.type==='mobilise'||a.type==='reconcile'?r.cast.members.filter(m=>m.network===a.network):[],netName=net.length?r.cast.networks.find(n=>n.id===net[0].network)!.name:''
 if(a.type==='call')call(r,a)
 else if(a.type==='reply')answer(r,a.how)
 else if(a.type==='event'){const e=r.event!;r.event=undefined;const [label,fx,text]=e.event.choices[a.pick];say(r,'event',fill(r,e.event.title+': '+label+'. '+text,e.who),e.who);apply(r,fx,e.who)}
 else if(a.type==='meeting'){
  for(const m of r.cast.members)if(m.faction===a.faction){const x=r.minds[m.id];x.heard=true;x.warm+=1;look(r,m,14,'meeting')}
  expose(r,9);say(r,'you','You put your case to '+(a.faction==='Unaligned'?'the unaligned members':a.faction==='Moderates'?'the Moderates':'the '+a.faction)+'.')
 }else if(a.type==='research'){for(const m of net)if(!r.minds[m.id].said)look(r,m,7,'research');say(r,'you','Your team looked closely at '+netName+'.')}
 else if(a.type==='mobilise'){r.mobilised.push(a.network);for(const m of net)if(!r.minds[m.id].said){const x=r.minds[m.id];x.heard=true;x.warm+=6;look(r,m,10,'mobilise')}expose(r,5);say(r,'you',r.cast.byId.get(r.cast.networks.find(n=>n.id===a.network)!.organiser)!.name+' worked the phones for you in '+netName+'.')}
 else if(a.type==='reconcile'){r.calmed.push(a.network);r.unity+=2;trust(r,3);for(const m of net)if(!r.minds[m.id].said){r.minds[m.id].warm+=5;look(r,m,14,'calm')}say(r,'you','You listened to '+netName+' and mended some fences.')}
 else if(a.type==='poll'){r.polled=true;expose(r,2);say(r,'you',mood(r)>=.75?'Private polling: the party does better with you as leader.':'Private polling: the party does no better with you as leader.')}
 else if(a.type==='count'){
  const n=r.cast.id==='ALP'?25:r.cast.id==='LIB'?14:9,list=r.cast.members.filter(m=>!r.minds[m.id].said).sort((x,y)=>r.minds[y.id].err-r.minds[x.id].err||Math.abs(r.minds[x.id].est)-Math.abs(r.minds[y.id].est)).slice(0,n)
  for(const m of list)look(r,m,4,'count')
  for(const m of r.cast.members)if(r.minds[m.id].said&&intent(r,m)<6)r.minds[m.id].wavered=true
  expose(r,2);say(r,'you','An independent count checked '+list.length+' colleagues.')
 }else if(a.type==='leak'){
  r.leaked.push(a.kind);const more=r.pitch.style==='operator'?1.3:1
  if(a.kind==='polling')for(const m of r.cast.members){if((m.margin??20)<6)r.minds[m.id].shown=true;r.minds[m.id].push+=2*more}
  if(a.kind==='dissent'){for(const m of r.cast.members)r.minds[m.id].warm+=(has(m,'Loyalist')?-3:2.5)*more;trust(r,-5)}
  if(a.kind==='numbers'){
   const true_=tally(r).yours>=r.cast.majority*.8
   for(const m of r.cast.members)r.minds[m.id].push+=(has(m,'Opportunist')||has(m,'Pragmatist')?8:2)*(true_?1:.5)*more
   if(!true_&&roll(r.seed,'boast',r.round)<.6){trust(r,-14);say(r,'leak','Reporters checked your numbers and found them thin.')}
  }
  for(const m of r.cast.members)if(r.minds[m.id].err>14)look(r,m,r.minds[m.id].err,'leak')
  expose(r,a.kind==='numbers'?12:15);say(r,'leak',{polling:'Leaked polling shows seats falling.',dissent:'Ministers are quoted questioning the leader.',numbers:'A report says you are close to a majority.'}[a.kind])
 }else if(a.type==='announce'){r.announced=true;trust(r,15);expose(r,30);say(r,'you','You have declared your challenge in public.')}
 else if(a.type==='withdraw'){r.over={kind:'withdrew',yes:0,no:0,why:'You stood aside before the ballot.',steps:[]}}
 else if(a.type==='ballot')ballot(r)
 else if(a.type==='ministry')r.ministry={keep:a.keep,focus:a.focus,give:a.give??{}}
 else if(a.type==='year')r.year.push(a.pick)
 else if(a.type==='words')r.words=a.pick
 else{
  clashes(r);rival(r);pulse(r);arrivals(r)
  // The room keeps moving, so old information gets less certain.
  for(const m of r.cast.members){const x=r.minds[m.id];if(!x.said){x.err=Math.min(Math.round(30*levels[r.level].err),x.err+3);look(r,m,x.err,'round')}}
  if(r.round>=r.rounds||r.exposure>=100)ballot(r)
  else{r.round++;r.time=roundTime(r);r.freeCall=!!challengers[r.cast.challenger.leader].room.free;r.capital=Math.min(60,r.capital+(r.timing==='early'?4:3));draw(r)}
 }
 pulse(r)
 return r
}
export function valid(s:RoomSave){
 return Number.isInteger(s?.seed)&&Object.hasOwn(messages,s.pitch?.message)&&Object.hasOwn(styles,s.pitch.style)&&s.pitch.policies?.length===2&&s.pitch.policies[0]!==s.pitch.policies[1]&&Array.isArray(s.acts)&&
  (s.level===undefined||Object.hasOwn(levels,s.level))&&(s.timing===undefined||Object.hasOwn(timings,s.timing))&&(s.rules===undefined||['campaign','authentic'].includes(s.rules))&&(s.who===undefined||Object.hasOwn(challengers,s.who)&&(s.room==='test'?s.who==='jim_chalmers':s.room===(challengers[s.who].side==='ALP'?'ALP':'LIB')))
}
export function run(save:RoomSave){
 if(!valid(save))throw Error('Invalid challenge')
 const r=open(save)
 for(const a of save.acts)act(r,a)
 return r
}

export const bands=['Very receptive','Receptive','Unlikely','Dangerous'] as const
/** What you can expect from a call, using only what you believe. `gain` lists people who would be newly confirmed, each once. */
export function preview(r:Room,a:Extract<Act,{type:'call'}>){
 const m=r.cast.byId.get(a.to)!,x=r.minds[m.id],was=reasons(r,m)
 const t:Room={...r,minds:{...r.minds,[m.id]:{...x,used:[...x.used]}},given:[...r.given,...(a.offer??[]).map(o=>({...o,to:m.id,round:r.round}))]}
 const y=t.minds[m.id],fresh=!x.used.includes(a.say)
 if(fresh){
  if(a.say==='sound')y.warm+=3
  if(a.say==='seats')y.shown=true
  if(a.say==='case')y.heard=true
  if(a.say==='personal')y.warm+=x.est>=0?8:2
  if(a.say==='momentum'){const n=tally(r);y.push+=n.yours>=n.rival?6:-1}
  if(a.say==='pressure')y.warm+=press(r,m)
 }
 const is=reasons(t,m),moved=(Object.keys(is) as (keyof typeof is)[]).map(k=>({k,by:is[k]-was[k]})).filter(z=>Math.abs(z.by)>=1)
 const chance=x.est+moved.reduce((n,z)=>n+z.by,0)-(m.link==='organiser'?ENDORSE:COMMIT)
 return {band:bands[chance>=8?0:chance>=-6?1:chance>=-35?2:3],chance,moved,gain:gainOf(r,m)}
}
export const gainOf=(r:Room,m:Colleague)=>r.minds[m.id].said?[]:[m,...(m.link==='organiser'?r.cast.members.filter(c=>c.network===m.network&&c.link==='ally'&&!r.minds[c.id].said&&!holdsOut(r,c)):[])].map(c=>c.id)

// ——— After the ballot ———
export type Change={why:string,unity?:number,support?:number,power?:number,swing?:number}
/** Portfolios you put at the front of the campaign. Each is one effect in partyRoomMods.ts. */
export const focuses:Record<string,{name:string,mod:string}>={treasury:{name:'Treasury',mod:'treasury'},health:{name:'Health',mod:'health'},education:{name:'Education',mod:'education'},defence:{name:'Defence',mod:'defence'},foreign:{name:'Foreign Affairs',mod:'foreign'},infrastructure:{name:'Infrastructure',mod:'infrastructure'},director:{name:'Campaign Director',mod:'director'}}
/** Jobs promised to more than one person. */
export const contested=(r:Room)=>r.cast.posts.map(p=>({post:p,to:r.given.filter((g):g is Extract<Given,{kind:'post'}>=>g.kind==='post'&&g.post===p.id&&!g.broken).map(g=>g.for)})).filter(x=>x.to.length>1)
export type YearEvent={when:string,title:string,text:string,choices:{label:string,about:string,fx:Omit<Change,'why'>}[]}
/** Four decisions for a leader who has a year before the election. */
export function yearOf(r:Room):YearEvent[]{
 const l=r.cast.leader.name.split(' ').at(-1)!,gov=r.cast.government,p=r.pitch.policies
 return [
  {when:'Month One',title:'The Losing Side',text:l+'’s supporters are waiting to see how you treat them.',choices:[
   {label:'Bring some of them in',about:'Steadier room, fewer rewards for friends.',fx:{unity:7,power:-4}},{label:'Reward the people who backed you',about:'Loyal and capable, but the other side remembers.',fx:{unity:-5,power:8}},{label:'Treat it as finished',about:'You move on. Not everyone does.',fx:{unity:1,support:2}}]},
  {when:'The First Hundred Days',title:'Your First Big Decision',text:'You promised to be different on '+p[0]+' and '+p[1]+'. Which way?',choices:[
   {label:'Go hard on '+p[0],about:'People notice. Some don’t like it.',fx:{support:7,unity:-3,swing:.3}},{label:'Take it step by step',about:'Safe, and a little dull.',fx:{unity:3,support:1}},{label:'Put '+p[1]+' first',about:'Better in the room than on the street.',fx:{unity:4,support:2,swing:.1}}]},
  roll(r.seed,'year',2)<.5?{when:'Six Months',title:'The Polls Slip',text:'The honeymoon is over, and a colleague has said so on television.',choices:[
   {label:'Defend your plans',about:'Voters respect it more than colleagues do.',fx:{support:5,unity:-2,swing:.2}},{label:'Negotiate',about:'You give a little and keep the peace.',fx:{unity:6,support:-3}},{label:gov?'Reshuffle':'Change the front bench',about:'A clear message, and a new set of enemies.',fx:{power:7,unity:-6}}]}:
   {when:'Six Months',title:'Trouble on the Front Bench',text:'A colleague has questioned a decision that was announced in July.',choices:[
   {label:'Back the decision',about:'You look firm.',fx:{support:5,unity:-3}},{label:'Meet them halfway',about:'It’s calmer, and the policy is softer.',fx:{unity:5,swing:-.2}},{label:'Move them on',about:'Nobody else tries it.',fx:{power:6,unity:-5,support:1}}]},
  {when:'The Run to April',title:'How Will You Win?',text:'The campaign plan is due.',choices:[
   {label:'Defend what we hold',about:'Fewer risks and a tidy party.',fx:{unity:5,swing:.1}},{label:'Go after new ground',about:'Bigger crowds and longer odds.',fx:{support:5,swing:.4,unity:-3}},{label:'Rebuild the party machine',about:'More of everything except headlines.',fx:{power:12,support:-2}}]}]
}
/** What you can say first, with the doors still open behind you. Small, and none of them is best for everyone. */
export function firstWords(r:Room):YearEvent['choices']{
 const l=r.cast.leader.name.split(' ').at(-1)!,p=r.pitch.policies[0]
 return [{label:'Thank '+l+' First',about:'Your side wanted something louder.',fx:{unity:3,support:-1}},{label:'Talk About '+p[0].toUpperCase()+p.slice(1),about:'Voters hear it. '+l+'’s friends hear what you left out.',fx:{support:3,unity:-1}},{label:'Say You’ll Get to Work',about:'Safe. Nobody will quote it.',fx:{unity:1,support:1}}]
}
const sums=(list:Change[],k:'unity'|'support'|'power'|'swing')=>list.reduce((n,c)=>n+(c[k]??0),0)
export type Task={id:string,kind:'state'|'seat'|'policy',name:string,about:string,state?:string,seat?:string,policy?:string,need:number,by:number}
/** What the ballot does to the election campaign, one reason a line. */
export function settle(r:Room){
 const o=r.over;if(o?.kind!=='won')throw Error('No new leader')
 const {cast}=r,share=o.yes/cast.voters,out:Change[]=[],l=cast.leader.name.split(' ').at(-1)!,early=r.timing==='early',give=r.ministry?.give??{},keep=r.ministry?.keep
 const [huge,strong,clear]=r.era!==undefined?[.65,.6,.54]:[.75,.65,.55]
 out.push(o.unopposed?{why:'Elected unopposed',unity:15,power:5}:share>=huge?{why:'An overwhelming ballot',unity:12,power:5}:share>=strong?{why:'A strong ballot',unity:7,power:5}:share>=clear?{why:'A clear ballot',unity:2}:{why:'A narrow ballot',unity:-7,power:-5})
 const held=r.given.filter(g=>!g.broken),jobs=held.filter((g):g is Extract<Given,{kind:'post'}>=>g.kind==='post')
 const factions=new Set(jobs.map(g=>cast.byId.get(g.for)!.faction)),major=cast.factions.filter(f=>f!=='Unaligned'&&f!=='Centre Right')
 if(major.every(f=>factions.has(f)||f===cast.challenger.faction&&jobs.length>0))out.push({why:'Every major faction has a place',unity:4})
 else if(jobs.length>=3)out.push({why:'A major faction was left out',unity:-8})
 if(r.exposure<40)out.push({why:'A private transition',unity:3,support:3})
 else if(r.exposure>=60)out.push({why:'A public brawl',unity:-3,support:-5,swing:-.8})
 if(r.leaked.length)out.push({why:r.leaked.length===1?'A damaging leak':r.leaked.length+' damaging leaks',unity:-Math.min(12,4*r.leaked.length),support:-2*r.leaked.length})
 const doubled=contested(r).length+r.given.filter(g=>g.broken).length
 if(doubled)out.push({why:doubled===1?'A job promised twice':doubled+' jobs promised twice',unity:-6*Math.min(2,doubled)})
 const crowd=Math.max(0,jobs.length-freeJobs(r));if(crowd)out.push({why:'A crowded front bench',unity:-Math.min(8,2*crowd)})
 if(keep===true)out.push({why:l+' stays in the '+(cast.government?'ministry':'team'),unity:6,support:-1})
 else if(keep===false&&r.respect)out.push({why:'You broke your word about '+l,unity:-6,support:-2})
 else if(r.respect)out.push({why:'You promised '+l+' would be treated with respect',unity:2})
 if(r.unity)out.push({why:'How you behaved during the contest',unity:clamp(r.unity,-10,10)})
 if(r.pitch.style==='operator')out.push({why:'You won by pressure',unity:-6})
 if(cast.challenger.leader==='tanya_plibersek')out.push({why:'Voters already know you',support:4})
 out.push({why:'A fresh face',support:8,swing:.9})
 if(mood(r)>=.75)out.push({why:'Replacing an unpopular leader',support:4,swing:.7})
 else out.push({why:'Voters weren’t asking for a change',support:-4,swing:-.4})
 if(r.announced)out.push({why:'You made your case in public',support:4})
 if(r.words!==undefined){const w=firstWords(r)[r.words];out.push({why:'Your first words: '+w.label,...w.fx})}
 const mods:{id:string,state?:string}[]=[],year:Change[]=[]
 if(early){
  // Most of the excitement has gone by the time people vote.
  out.push({why:'A year has passed',support:-8,swing:-.8})
  yearOf(r).forEach((y,k)=>{const c=y.choices[r.year[k]];if(c)year.push({why:y.when+': '+c.label,...c.fx})})
 }
 const all=[...out,...year],opening={unity:Math.round(clamp(50+sums(all,'unity'),25,75)),support:Math.round(clamp(50+sums(all,'support'),25,80)),power:Math.round(clamp(40+sums(all,'power'),20,60)),swing:Math.round(clamp(sums(all,'swing'),-3,3)*10)/10}
 // Three things people will feel during the campaign, good and bad.
 const add=(id:string,state?:string)=>{if(!mods.some(m=>m.id===id))mods.push(state?{id,state}:{id})}
 if(!early)add('fresh');if(share>=huge||o.unopposed)add('mandate');else if(share<clear)add('divided')
 if(r.exposure>=80)add('chaos');else if(r.leaked.length>=2)add('leaky')
 if(r.pitch.state)add('state',r.pitch.state);if(r.endorsed.length>=(cast.id==='ALP'?6:3))add('machine')
 if(r.pitch.message==='marginals')add('saviour');if(keep&&opening.unity>=55)add('united');if(keep===false&&r.exposure>=60)add('bitter')
 if(jobs.length>=freeJobs(r)+3)add('debts')
 const best=mods.slice(0,4);for(const f of r.ministry?.focus??[])best.push({id:focuses[f].mod})
 const people=held.filter(g=>g.kind!=='post'),tasks:Task[]=[]
 if(r.pitch.state)tasks.push({id:'state',kind:'state',state:r.pitch.state,name:'Look After '+r.pitch.state,about:'Visit '+(small.has(r.pitch.state)?2:4)+' electorates in '+r.pitch.state+'.',need:small.has(r.pitch.state)?2:4,by:12})
 for(const g of people){
  const m=cast.byId.get(g.to)!;if(tasks.length>=3)break
  if(g.kind==='campaign'&&m.seat)tasks.push({id:'seat-'+m.id,kind:'seat',seat:m.seat,name:m.name+' in '+m.seat,about:'Hold an event in '+m.seat+', or anywhere else in '+m.state+' twice.',state:m.state,need:1,by:13})
  else if(g.kind==='policy'&&!tasks.some(t=>t.kind==='policy'))tasks.push({id:'policy-'+m.policy,kind:'policy',policy:m.policy,name:'A Promise on '+m.policy[0].toUpperCase()+m.policy.slice(1),about:'Hold a successful town hall or bigger event about it.',need:1,by:8})
 }
 const label=early?opening.unity>=60&&opening.support>=55?'Established Authority':opening.unity>=60?'Restored Stability':opening.power>=52?'Rebuilt Party Machine':opening.support>=58?'Economic Recovery':opening.unity<40?'Cabinet Unrest':opening.support<45?'Lost Momentum':'Unfulfilled Expectations':undefined
 return {changes:out,year,label,opening:{...opening,mods:best,tasks,...(early?{}:{/** Points that fade when the honeymoon ends. */fade:.6}),room:r.seed},owed:people,jobs,give}
}
const small=new Set(['TAS','ACT','NT','SA'])
