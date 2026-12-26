// N1.2: the seven-day lab, days 7 to 13 of the 21-day campaign. Test only.
// Nothing here reads or writes a save. A run is a setup and a list of orders, replayed from a fixed end-of-day-6 state.
// Version A pays today's pairs. B pays each visible link. B+ adds results that last: Standing, a team and a story, with the rival's move declared.
import {areaOf,areasOf,sizeReach} from './areas.ts'
import {attributes,depleted,handSlots,type Attributes} from './attributes.ts'
import {hearing,previewEffects} from './campaignEffects.ts'
import {applySwap,checkKeeps,combinations,combo,dealtId,hearingSwap,isForum,nextStamina,printed,type Card,type Carry,type Hand,type Keep,type Pick3} from './hand.ts'
import {assignCrew} from './localDecisions.ts'
import {recipes} from './recipes.ts'
import {begin,campaign,type Lean,type Stake} from './stakes.ts'
import {roll} from './trail.ts'
import {pollStops,voteScale} from './voting.ts'
import type {Note} from './planNotes.ts'

export const FIRST=7,FINAL=13,seat='Corio'
export type Version='A'|'B'|'B+'
export type Script='main'|'reversed'|'recovery'|'hearing'
export type Setup={version:Version,script:Script,session:number}
export const versions:readonly Version[]=['A','B','B+']
export const scripts:Record<Script,string>={main:'Main Script',reversed:'Places and Pressure Reversed',recovery:'Recovery After a Bad Start',hearing:'Hearing Due on Day 9'}
/** Seeds whose calendar gives exactly one polling stop on days 10 to 14, so the script never has to be bent. Every version of a session shares one. */
export const seeds=[0,4,21,36,43] as const
export const seedOf=(s:Setup)=>seeds[(s.session-1)%seeds.length]

type Stop=[id:string,place:string,rival?:true]
/** Two cards a row are the base hand. The third is held back until the row has three slots. */
type Day={venues:[Stop,Stop,Stop],diary:string[],crew:string[],issue:'local'|'media',tactic:number}
const N='Norlane'
const days:Record<number,Day>={
 7:{venues:[['market',N],['office','Newtown',true],['hall','Highton']],diary:['doors','forum','radio'],crew:['volunteers','research','drivers'],issue:'local',tactic:0},
 8:{venues:[['platform','South Geelong',true],['office','Bell Park'],['tv','Belmont']],diary:['radio','listen','photo'],crew:['media','phones','volunteers'],issue:'media',tactic:3},
 9:{venues:[['hall','Highton'],['tv','Corio',true],['office','Newcomb']],diary:['forum','night','listen'],crew:['volunteers','media','phones'],issue:'local',tactic:1},
 10:{venues:[['prepoll','Geelong North Pre-Poll'],['market','North Geelong',true],['office','Geelong West']],diary:['listen','doors','radio'],crew:['drivers','phones','volunteers'],issue:'media',tactic:2},
 11:{venues:[['platform','Geelong',true],['hall','Highton'],['prepoll','Geelong North Pre-Poll']],diary:['photo','forum','listen'],crew:['camera','volunteers','research'],issue:'local',tactic:0},
 12:{venues:[['prepoll','Geelong North Pre-Poll'],['tv','Belmont'],['market','Newcomb',true]],diary:['radio','listen','night'],crew:['research','volunteers','media'],issue:'local',tactic:3},
 13:{venues:[['hall','Highton',true],['prepoll','Geelong Central Pre-Poll'],['office','Bell Park']],diary:['forum','radio','doors'],crew:['volunteers','phones','camera'],issue:'media',tactic:1},
 // Day 14 is only ever a forecast on the debrief.
 14:{venues:[['market','North Geelong'],['tv','Geelong',true],['prepoll','Geelong North Pre-Poll']],diary:['listen','radio','doors'],crew:['volunteers','research','phones'],issue:'local',tactic:0}
}
/** The reversed script swaps Norlane with Geelong, and Belmont with Whittington. */
const mirror:Record<string,string>={Norlane:'Geelong',Geelong:'Norlane',Newtown:'Corio',Corio:'Newtown','South Geelong':'Bell Park','Bell Park':'South Geelong','North Geelong':'Geelong West','Geelong West':'North Geelong',
 'Geelong North Pre-Poll':'Geelong Central Pre-Poll','Geelong Central Pre-Poll':'Geelong North Pre-Poll',Highton:'Newcomb',Newcomb:'Highton',Belmont:'Whittington'}
const card=(id:string)=>printed.flat().find(c=>c.id===id)!
const areaCount=()=>areasOf(seat)!.areas.length
export const areaName=(index:number)=>areasOf(seat)!.areas[index].name

export type State={day:number,stamina:number,tracks:Attributes,standing:number[],built:boolean[],lastArea:number,teams:boolean[],planted:boolean[],
 /** The day a banked story runs out. */
 story:number,due:number,pressure:number,previous:Card[],carry:Carry,stake:Stake,start:number}
export function opening(setup:Setup,lean:Lean):State{
 const stake=begin(lean),n=areaCount(),flat=()=>Array.from({length:n},()=>false),at=(o:Record<string,number>)=>Array.from({length:n},(_,k)=>o[areaName(k)]??0)
 const base={day:FIRST,stamina:10,tracks:attributes('local',50,59),standing:at({Geelong:1,Norlane:1,Belmont:1,Whittington:1}),built:flat(),lastArea:-1,teams:flat(),planted:flat(),story:0,due:0,pressure:4,previous:[] as Card[],carry:[] as Carry,stake,start:stake.s}
 if(setup.script==='reversed')return {...base,pressure:8}
 if(setup.script==='recovery')return {...base,tracks:attributes('local',33,33),standing:at({Norlane:1}),pressure:12,stamina:9}
 if(setup.script==='hearing'){
  const home=areaOf(seat,N)!.index,teams=flat(),planted=flat()
  if(setup.version==='B+')teams[home]=planted[home]=true
  return {...base,day:9,due:9,standing:at({Geelong:1,Norlane:2,Belmont:1,Whittington:1}),teams,planted}
 }
 return base
}

/** Today's legal deal. `notes` lists every card the rules put in place of a scripted one. */
export function dealDay(setup:Setup,s:State):{hand:Hand,notes:string[],issue:'local'|'media',tactic:number}{
 const day=days[s.day],notes:string[]=[],place=(p:string)=>setup.script==='reversed'?mirror[p]??p:p
 const stops=day.venues.map(([id,where,rival])=>{
  const c=card(id);let name=place(where)
  // One polling stop goes to the area with a team, if it has a centre. Otherwise it stays where the script put it.
  if(c.poll){
   const team=s.teams.findIndex((t,k)=>t&&!!centreIn(k)),here=areaOf(seat,name)?.index
   if(team>=0&&here!==undefined&&!s.teams[here]&&s.day!==FINAL){name=centreIn(team)!;notes.push('Early Voting Centre moved to '+areaName(team))}
  }
  return {...c,name,...(rival?{contested:true}:{})}
 })
 const [diarySlots,crewSlots]=handSlots(s.tracks),rows:Card[][]=[stops]
 ;[day.diary,day.crew].forEach((order,k)=>{
  const slots=[diarySlots,crewSlots][k],kept=s.carry[k+1]?.card
  const row=order.filter(id=>id!==kept?.id).slice(0,kept?slots-1:slots).map(card)
  if(kept){row.push({...kept,carried:true});notes.push(kept.name+' was pinned')}
  rows.push(row)
 })
 const keptStop=s.carry[0]?.card
 if(keptStop){
  // A kept stop takes the last ordinary place. The polling stop and the rival's stop stay.
  const slot=rows[0].map(c=>!c.poll&&!c.contested).lastIndexOf(true)
  if(!rows[0].some(c=>c.name===keptStop.name))rows[0][slot]={...keptStop,carried:true,contested:false}
  notes.push(keptStop.name+' was pinned')
 }
 // A due hearing or low Support always leaves a way to answer it. A pin is never overridden: the hearing swap covers that.
 const must=s.due===s.day||depleted(s.tracks.support),free=rows[1].map(c=>!c.carried).lastIndexOf(true)
 if(must&&free>=0&&!rows[1].some(c=>depleted(s.tracks.support)?c.id==='listen':isForum(c))){notes.push('Listening Session replaced '+rows[1][free].name);rows[1][free]=card('listen')}
 return {hand:rows as Hand,notes,issue:day.issue,tactic:day.tactic}
}
const centreIn=(area:number)=>['Geelong North Pre-Poll','Geelong Central Pre-Poll'].find(n=>areaOf(seat,n)?.index===area)
export const pollsExpected=(setup:Setup,day:number)=>pollStops(seedOf(setup),day)

export type Pay={name:string,links:[boolean,boolean],reach:number,discount:number,lines:Note[],slots:[boolean,boolean,boolean]}
const linkTag=(a:Card,b:Card)=>a.tag===b.tag&&(a.tag==='local'||a.tag==='media')
const played=(name:string,plan:Pick3)=>recipes.find(r=>r.name===name)!.test(plan)
/** What the three cards earn together. B's two named plays top the links up to what today's pairs pay. */
export function pay(version:Version,plan:Pick3):Pay{
 if(version==='A'){
  const p=combo(plan),r=recipes.find(x=>x.name===p.name&&x.test(plan))
  return {name:p.name,links:[false,false],reach:p.boost,discount:p.discount,lines:p.name?[[p.name,p.boost]]:[],slots:[...r?.slots??[false,false,false]] as [boolean,boolean,boolean]}
 }
 const [v,d,c]=plan,links:[boolean,boolean]=[linkTag(v,d),linkTag(d,c)]
 // A Team Meeting breaks only the Crew link, so Packed Hall survives it.
 const name=played('Packed Hall',plan)?'Packed Hall':!c.meeting&&played('Front Page',plan)?'Front Page':''
 const top=version==='B'?name==='Packed Hall'?5:name==='Front Page'?6:0:0,lines:Note[]=[]
 if(links[0])lines.push([d.tag==='local'?'Local link, Venue to Diary':'Media link, Venue to Diary',2])
 if(links[1])lines.push([d.tag==='local'?'Local link, Diary to Crew':'Media link, Diary to Crew',2])
 if(top)lines.push([name,top])
 const hall=name==='Packed Hall',front=name==='Front Page'
 return {name,links,reach:lines.reduce((n,x)=>n+x[1],0),discount:Number(links[0]&&links[1]),lines,slots:[links[0]||hall,links[0]||links[1]||!!name,links[1]||front]}
}
export type Options={cash?:boolean,pledge?:boolean}
export const tactics=[['Ad Blitz','Media Diary −8 reach, Local Diary +3'],['Doorstep Blitz','Local Diary −8 reach, Media Diary +3'],['Rival Rally','+9 reach at their stop, −5 elsewhere'],['Press Ambush','−8 reach at their stop, +2 elsewhere']] as const
/** The same tactics as rival.ts, with the day's own chosen by the script. */
function tacticReach(index:number,[v,d]:Pick3){
 if(index===2)return v.contested&&d.tag!=='rest'?9:-5
 if(index===3)return v.contested?-8:2
 return d.tag==='rest'?0:d.tag===(index===0?'media':'local')?-8:3
}
/** The area the rival is working today. One Standing goes there tonight unless something stops it. */
export const threatened=(hand:Hand)=>areaOf(seat,hand[0].find(c=>c.contested)?.name??'')?.index??-1
export const canCash=(version:Version,s:State,v:Card)=>version==='B+'&&!!v.poll&&!!s.teams[areaOf(seat,v.name)?.index??-1]

/** The live game's local sum with candidate and leader traits left out. n1-lab.test.mjs holds the two together. */
export function assess(version:Version,s:State,deal:{issue:string,tactic:number},plan:Pick3,o:Options={}){
 const [v,d,c]=plan,area=areaOf(seat,v.name)!,p=pay(version,plan)
 const repeat=d.id===s.previous[1]?.id,covered=!!v.contested&&d.tag!=='rest',held=s.standing[area.index]
 const story=version==='B+'&&s.story>=s.day&&d.tag==='media',cash=!!o.cash&&canCash(version,s,v)
 const reach:Note[]=([['Three cards',plan.reduce((n,x)=>n+x.reach,0)],...p.lines,['Today’s Issue',deal.issue===d.tag?9:0],['Banked story',story?8:0],['Team turns out the vote',cash?12:0],['Repeated Diary card',repeat?-9:0],
  [area.name+(area.size==='large'?', a large area':', a small area'),sizeReach[area.size]],['Standing in '+area.name,held*(v.poll?3:2)],
  // B+ shows the rival's move on the map, so the hidden reach penalty goes.
  ['Rival’s '+tactics[deal.tactic][0].toLowerCase(),version==='B+'?0:tacticReach(deal.tactic,plan)]] as Note[]).filter(([,n],i)=>i===0||n)
 const travel=area.near||c.id==='drivers'&&!c.meeting?0:1
 const price:Note[]=([['Three cards',plan.reduce((n,x)=>n+x.cost,0)],[p.discount&&version!=='A'?'Both links lit':p.name,-p.discount],['Travel',travel]] as Note[]).filter(([,n],i)=>i===0||n)
 const power=reach.reduce((n,x)=>n+x[1],0),cost=Math.max(0,price.reduce((n,x)=>n+x[1],0))
 const risk=(v.contested||v.tag==='contest'?29:0)+(d.tag==='media'?21:0),scrutiny=s.tracks.support<=30&&d.tag==='media'&&c.tag!=='media'?8:0
 const odds=risk?Math.min(95,100-risk-scrutiny+(c.tag==='media'?15:0)):100
 const pressure=s.pressure+(covered?32:40)+3,scale=Math.min(1,voteScale(s.day,v.poll))
 const swing=(ok:boolean)=>Math.round((power-pressure-(ok?0:46))*scale*.6)
 return {pay:p,area,reach,price,power,cost,odds,pressure,covered,repeat,story,cash,swing,next:nextStamina(plan),nextPressure:covered?0:Math.min(12,s.pressure+4)}
}
export type Receipt={mark:'gain'|'loss'|'held'|'note',source:string,text:string}
/** One branch of the day. The forecast and the committed result both come from here. */
export function settle(setup:Setup,s:State,deal:ReturnType<typeof dealDay>,plan:Pick3,o:Options,success:boolean,carry:Carry=[]):{state:State,receipts:Receipt[],share:number}{
 const {version}=setup,plus=version==='B+',a=assess(version,s,deal,plan,o),[,d,c]=plan,receipts:Receipt[]=[],say=(mark:Receipt['mark'],source:string,text:string)=>{receipts.push({mark,source,text})}
 const standing=s.standing.slice(),teams=s.teams.slice(),planted=s.planted.slice(),built=s.built.slice(),here=a.area.index,rival=threatened(deal.hand)
 if(a.cash){teams[here]=false;say('note','Team in '+a.area.name,'Spent on the polling stop for +12 reach')}
 // The rival's move, settled in the live game's order: what they take first, then what today's visit builds.
 if(rival>=0){
  const there=areaName(rival)
  if(a.covered)say('held',there,standing[rival]?'You met the rival. No Standing lost'+(teams[rival]?' and the team stays':''):'You met the rival')
  else if(!standing[rival])say('note',there,'The rival had nothing to take')
  else if(plus&&teams[rival]){teams[rival]=false;say('held',there,'Your team stopped the loss and is spent')}
  else{standing[rival]--;say('loss',there,'Rival unanswered. Standing '+(standing[rival]+1)+' → '+standing[rival])}
 }
 if(success){
  const was=standing[here],visit=here===s.lastArea?0:a.area.size==='small'&&!built[here]?2:1,hall=plus&&a.pay.name==='Packed Hall'?1:0
  standing[here]=Math.min(3,was+visit+hall)
  if(visit)built[here]=true
  if(standing[here]>was)say('gain',a.area.name,'Standing '+was+' → '+standing[here]+(hall&&standing[here]===was+visit+hall?', 1 from Packed Hall':''))
  if(hall&&was+visit+hall>3)say('note','Packed Hall','Standing is full, so nothing extra lands')
  if(!visit)say('note',a.area.name,'Second day running in this area, so the visit builds nothing')
  if(plus&&d.id==='doors'){
   if(planted[here])say('note','Doorknocking','This area has already had its team')
   else if(teams.filter(Boolean).length>=3)say('note','Doorknocking','Three teams is the most you can have')
   else{teams[here]=planted[here]=true;say('gain','Doorknocking','Team placed in '+a.area.name)}
  }
 }else if(plus){
  if(a.pay.name)say('note',a.pay.name,'No reward on a backfire')
  if(d.id==='doors')say('note','Doorknocking','No team placed on a backfire')
 }
 let story=0
 if(a.story)say('gain','Banked story','Used on '+d.name+' for +8 reach')
 else if(plus&&s.story===s.day)say('loss','Banked story','Expired unused')
 if(plus&&success&&a.pay.name==='Front Page'){story=s.day+1;say('gain','Front Page','Story banked. Tomorrow’s Media Diary gains 8 reach, then it expires')}
 const due=hearing(s.day,s.due,d,o.pledge&&!s.due&&d.id==='forum'),tracks=previewEffects(s.tracks,plan,s.previous,due)[success?'success':'backfire'].after
 if(due.note)say(due.support?due.support>0?'gain':'loss':'note','Hearing',due.note)
 const was=handSlots(s.tracks),now=handSlots(tracks)
 if(tracks.support!==s.tracks.support)say(tracks.support>s.tracks.support?'gain':'loss','Support',s.tracks.support+' → '+tracks.support+(now[0]!==was[0]?', so Diary goes '+was[0]+' → '+now[0]:''))
 if(tracks.unity!==s.tracks.unity)say(tracks.unity>s.tracks.unity?'gain':'loss','Unity',s.tracks.unity+' → '+tracks.unity+(now[1]!==was[1]?', so Crew goes '+was[1]+' → '+now[1]:''))
 const stake={...s.stake};campaign(stake,a.swing(success),success)
 return {receipts,share:stake.s,state:{...s,day:s.day+1,stamina:a.next,tracks,standing,teams,planted,built,lastArea:here,story,due:due.next,pressure:a.nextPressure,previous:[plan[0],d,c],carry,stake}}
}
export type Order={ids:string[],keep?:Keep,swap?:true,meeting?:true}&Options
export type Entry={day:number,before:State,plan:Pick3,order:Order,cost:number,odds:number,success:boolean,receipts:Receipt[],from:number,to:number,played:string,notes:string[],cash:boolean}
/** The hand as the player has arranged it: a hearing swap, then a Team Meeting when Unity has cost a Crew slot. */
export function arrange(s:State,hand:Hand,o:{swap?:boolean,meeting?:boolean}):Hand{
 const swapped=o.swap?applySwap(hand,true):hand
 if(o.meeting&&!depleted(s.tracks.unity))throw Error('Team Meeting unavailable')
 return o.meeting?assignCrew(swapped,'meeting'):swapped
}
export function run(setup:Setup,orders:readonly Order[],lean:Lean):{state:State,history:Entry[]}{
 let state=opening(setup,lean);const history:Entry[]=[]
 for(const order of orders){
  if(state.day>FINAL)throw Error('The lab has ended')
  const deal=dealDay(setup,state),raw=order.swap?applySwap(deal.hand,true):deal.hand,hand=arrange(state,deal.hand,order)
  const plan=hand.map((row,k)=>{const c=row.find(x=>dealtId(x)===order.ids[k]);if(!c)throw Error('Card was not dealt');return c}) as Pick3
  if(order.cash&&!canCash(setup.version,state,plan[0]))throw Error('No team to spend here')
  if(order.pledge&&(state.due||plan[1].id!=='forum'))throw Error('Invalid pledge')
  const a=assess(setup.version,state,deal,plan,order)
  if(a.cost>state.stamina)throw Error('Over budget')
  const carry=state.day===FINAL?[]:checkKeeps(raw,plan,order.keep,state.day-1)
  const success=roll(seedOf(setup),'card-risk',state.day-1)*100<a.odds
  const {state:next,receipts,share}=settle(setup,state,deal,plan,order,success,carry)
  history.push({day:state.day,before:state,plan,order,cost:a.cost,odds:a.odds,success,receipts,from:state.stake.s,to:share,played:a.pay.name||(a.pay.links.some(Boolean)?a.pay.links.every(Boolean)?'Both Links':'One Link':''),notes:deal.notes,cash:a.cash})
  state=next
 }
 return {state,history}
}
/** Every affordable plan, for hints, tests and the session file. */
export const legal=(setup:Setup,s:State,deal:ReturnType<typeof dealDay>,hand:Hand=deal.hand)=>combinations(hand).filter(p=>assess(setup.version,s,deal,p).cost<=s.stamina)
export {hearingSwap}
/** The known fact about tomorrow. Fixed by the script or calendar, never by a roll. */
export function tomorrow(setup:Setup,after:State[]):string{
 const day=after[0].day
 if(day===10)return 'Early voting opens tomorrow'
 if(day===12){
  const shows=after.map(s=>dealDay(setup,s).hand[1].some(c=>c.id==='radio'))
  return shows.every(Boolean)?'Morning Radio is in tomorrow’s Diary':shows.some(Boolean)?'Morning Radio is in tomorrow’s Diary only if this works':'A commitment takes Morning Radio out of tomorrow’s Diary'
 }
 if(day>FINAL)return 'The test ends today'
 return 'Tomorrow’s issue is '+(days[day].issue==='local'?'Local':'Media')
}
export const nextStops=(setup:Setup,s:State)=>dealDay(setup,{...s,carry:[]}).hand[0]
/** The day that moved the forecast most, for the debrief. */
export const decisive=(history:readonly Entry[])=>[...history].sort((a,b)=>Math.abs(b.to-b.from)-Math.abs(a.to-a.from))[0]
