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
import {localSites} from './places.ts'
import {pollStops,voteScale} from './voting.ts'
import type {Note} from './planNotes.ts'

export const FIRST=7,FINAL=13,seat='Corio'
export type Version='A'|'B'|'B+'
export type Script='main'|'reversed'|'recovery'|'hearing'
/** N1.3: one new card at a time, on top of B+. */
export type Extra='bus'|'apology'|'tour'
export type Setup={version:Version,script:Script,session:number,extra?:Extra,/** Scripted players only. */seed?:number}
export const experiments:Record<Extra,string>={bus:'Bus Crew',apology:'Public Apology',tour:'Two-Town Tour'}
/** The numbers under test, in one place. */
export const strength={story:8,team:12,top:{hall:5,front:6},/** Standing a shadowing rival takes. */shadow:2,/** What a second stop's half of the Diary reach is worth. */second:.5,/** Tomorrow's stamina lost to a far second stop. */road:2}
export const versions:readonly Version[]=['A','B','B+']
export const scripts:Record<Script,string>={main:'Main Script',reversed:'Places and Pressure Reversed',recovery:'Recovery After a Bad Start',hearing:'Hearing Due on Day 9'}
/** Seeds whose calendar gives exactly one polling stop on days 10 to 14, so the script never has to be bent. Every version of a session shares one. */
export const seeds=[0,4,21,36,43] as const
export const seedOf=(s:Setup)=>s.seed??seeds[(s.session-1)%seeds.length]

type Stop=[id:string,place:string,rival?:true]
/** Two cards a row are the base hand. The third is held back until the row has three slots. */
type Day={venues:[Stop,Stop,Stop],diary:string[],crew:string[],issue:'local'|'media',tactic:number}
const N='Norlane'
const days:Record<number,Day>={
 7:{venues:[['market',N],['office','Newtown',true],['hall','Highton']],diary:['doors','forum','radio'],crew:['volunteers','research','drivers'],issue:'local',tactic:0},
 8:{venues:[['platform','South Geelong',true],['office','Bell Park'],['tv','Belmont']],diary:['radio','listen','photo'],crew:['media','phones','volunteers'],issue:'media',tactic:3},
 9:{venues:[['hall','Highton'],['tv','Corio',true],['office','Newcomb']],diary:['forum','night','listen'],crew:['volunteers','media','phones'],issue:'local',tactic:1},
 10:{venues:[['prepoll','Geelong North Pre-Poll'],['market','North Geelong',true],['office','Geelong West']],diary:['listen','doors','radio'],crew:['drivers','phones','volunteers'],issue:'media',tactic:2},
 11:{venues:[['platform','Geelong',true],['hall','Highton'],['prepoll','Geelong North Pre-Poll']],diary:['photo','forum','listen'],crew:['camera','volunteers','research'],issue:'media',tactic:0},
 12:{venues:[['prepoll','Geelong North Pre-Poll'],['tv','Belmont'],['market','Newcomb',true]],diary:['radio','listen','night'],crew:['research','volunteers','media'],issue:'local',tactic:3},
 13:{venues:[['hall','Highton',true],['prepoll','Geelong Central Pre-Poll'],['office','Bell Park']],diary:['forum','radio','doors'],crew:['volunteers','phones','camera'],issue:'media',tactic:1},
 // Day 14 is only ever a forecast on the debrief.
 14:{venues:[['market','North Geelong'],['tv','Geelong',true],['prepoll','Geelong North Pre-Poll']],diary:['listen','radio','doors'],crew:['volunteers','research','phones'],issue:'local',tactic:0}
}
/** The reversed script swaps Norlane with Geelong, and Belmont with Whittington. */
const mirror:Record<string,string>={Norlane:'Geelong',Geelong:'Norlane',Newtown:'Corio',Corio:'Newtown','South Geelong':'Bell Park','Bell Park':'South Geelong','North Geelong':'Geelong West','Geelong West':'North Geelong',
 'Geelong North Pre-Poll':'Geelong Central Pre-Poll','Geelong Central Pre-Poll':'Geelong North Pre-Poll',Highton:'Newcomb',Newcomb:'Highton',Belmont:'Whittington'}
// Lab cards. They are not printed, so no draw, gallery or collection can find them.
const labCards:Record<string,Card>={
 bus:{id:'bus',name:'Bus Crew',cost:3,next:0,text:'Sends the campaign bus to another stop tomorrow.',tag:'rest',reach:0},
 tour:{id:'tour',name:'Two-Town Tour',cost:4,next:0,text:'Two stops in one day.',tag:'local',reach:18},
 apology:{id:'apology',name:'Public Apology',cost:2,next:0,text:'Promises a hearing to win back what you lost.',tag:'local',reach:9}
}
const card=(id:string)=>labCards[id]??printed.flat().find(c=>c.id===id)!
/** Each experiment puts its card in a good hand and in a wrong one, in place of a comparable card. */
const swaps:Partial<Record<Extra,Record<number,Partial<Day>>>>={
 bus:{8:{crew:['media','bus','volunteers']},12:{crew:['research','bus','volunteers']}},
 apology:{9:{diary:['doors','night','listen']}},
 tour:{7:{diary:['doors','tour','radio']},12:{diary:['forum','tour','listen'],venues:[['prepoll','Geelong North Pre-Poll'],['tv','Lara'],['market','Bannockburn',true]]}}
}
const dayOf=(setup:Setup,day:number):Day=>({...days[day],...(setup.extra&&!(setup.extra==='apology'&&setup.script==='reversed')?swaps[setup.extra]?.[day]:{})})
/** In the bus test the rival says a day early whether they will follow you or stick to their plan. */
export const shadows=(setup:Setup,day:number)=>setup.extra==='bus'&&day===9
const areaCount=()=>areasOf(seat)!.areas.length
export const areaName=(index:number)=>areasOf(seat)!.areas[index].name

export type Loss={support:number,area:number,standing:number}
export type State={day:number,stamina:number,tracks:Attributes,standing:number[],built:boolean[],lastArea:number,teams:boolean[],planted:boolean[],
 /** The day a banked story runs out. */
 story:number,due:number,
 /** Yesterday's loss, while an apology can still answer it, and what a kept hearing would win back. */
 lost?:Loss,recover?:Loss,
 /** Where the bus went, and the last day the rival stays wise to it. */
 bus:number,wise:number,pressure:number,previous:Card[],carry:Carry,stake:Stake,start:number}
export function opening(setup:Setup,lean:Lean):State{
 const stake=begin(lean),n=areaCount(),flat=()=>Array.from({length:n},()=>false),at=(o:Record<string,number>)=>Array.from({length:n},(_,k)=>o[areaName(k)]??0)
 const base={day:FIRST,stamina:10,tracks:attributes('local',50,59),standing:at({Geelong:1,Norlane:1,Belmont:1,Whittington:1}),built:flat(),lastArea:-1,teams:flat(),planted:flat(),story:0,due:0,bus:-1,wise:0,pressure:4,previous:[] as Card[],carry:[] as Carry,stake,start:stake.s}
 // The apology test opens on the morning after a bad interview and an unanswered rival.
 if(setup.extra==='apology'&&setup.script==='reversed')return {...base,day:9,standing:at({Norlane:1,Belmont:1,Whittington:1}),lost:{support:0,area:areaOf(seat,'Geelong')!.index,standing:1}}
 if(setup.extra==='apology')return {...base,day:9,tracks:attributes('local',50,58),standing:at({Norlane:1,Belmont:1,Whittington:1}),lost:{support:10,area:areaOf(seat,'Geelong')!.index,standing:1}}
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
 const day=dayOf(setup,s.day),notes:string[]=[],place=(p:string)=>setup.script==='reversed'&&!setup.extra?mirror[p]??p:p
 const stops=day.venues.map(([id,where,rival])=>{
  const c=card(id);let name=place(where)
  // One polling stop goes to the area with a team, if it has a centre. Otherwise it stays where the script put it.
  if(c.poll){
   const team=s.teams.findIndex((t,k)=>t&&!!centreIn(k)),here=areaOf(seat,name)?.index
   if(team>=0&&here!==undefined&&!s.teams[here]&&s.day!==FINAL){name=centreIn(team)!;notes.push('Early Voting Centre moved to '+areaName(team))}
  }
  return {...c,name,...(rival?{contested:true}:{})}
 })
 if(shadows(setup,s.day)){
  // A shadowing rival turns up where you campaigned yesterday, or where the bus did.
  const area=s.bus>=0?s.bus:s.lastArea,slot=stops.findIndex(c=>c.contested)
  if(area>=0&&areaOf(seat,stops[slot].name)?.index!==area){
   const free=Object.keys(areasOf(seat)!.of).filter(n=>areasOf(seat)!.of[n]===area&&!/Pre-Poll/.test(n)&&areaOf(seat,n)&&!areaOf(seat,n)!.outside&&!stops.some(c=>c.name===n)&&towns.has(n))[0]
   if(free){stops[slot]={...stops[slot],name:free};notes.push('The rival followed '+(s.bus>=0?'the bus':'you')+' to '+areaName(area))}
  }
 }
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
/** Suburbs with a place on the map. */
const towns={has:(n:string)=>localSites(seat).includes(n)}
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
 const top=version==='B'?name==='Packed Hall'?strength.top.hall:name==='Front Page'?strength.top.front:0:0,lines:Note[]=[]
 if(links[0])lines.push([d.tag==='local'?'Local link, Venue to Diary':'Media link, Venue to Diary',2])
 if(links[1])lines.push([d.tag==='local'?'Local link, Diary to Crew':'Media link, Diary to Crew',2])
 if(top)lines.push([name,top])
 const hall=name==='Packed Hall',front=name==='Front Page'
 return {name,links,reach:lines.reduce((n,x)=>n+x[1],0),discount:Number(links[0]&&links[1]),lines,slots:[links[0]||hall,links[0]||links[1]||!!name,links[1]||front]}
}
export type Options={cash?:boolean,pledge?:boolean,/** Bus Crew: the unused stop the bus goes to. */decoy?:string,/** Two-Town Tour: the second stop. */second?:string,/** Public Apology: the fresh Diary card it replaces. */apology?:string}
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
 const reach:Note[]=([['Three cards',plan.reduce((n,x)=>n+x.reach,0)],['Smaller crowd at the second stop',o.second?-Math.round(Math.floor(d.reach/2)*(1-strength.second)):0],...p.lines,['Today’s Issue',deal.issue===d.tag?9:0],['Banked story',story?strength.story:0],['Team turns out the vote',cash?strength.team:0],['Repeated Diary card',repeat?-9:0],
  [area.name+(area.size==='large'?', a large area':', a small area'),sizeReach[area.size]],['Standing in '+area.name,held*(v.poll?3:2)],
  // B+ shows the rival's move on the map, so the hidden reach penalty goes.
  ['Rival’s '+tactics[deal.tactic][0].toLowerCase(),version==='B+'?0:tacticReach(deal.tactic,plan)]] as Note[]).filter(([,n],i)=>i===0||n)
 const drive=c.id==='drivers'&&!c.meeting,travel=area.near||drive?0:1,far=o.second?areaOf(seat,o.second)!:undefined,over=far&&!far.near&&!drive?1:0
 const price:Note[]=([['Three cards',plan.reduce((n,x)=>n+x.cost,0)],[p.discount&&version!=='A'?'Both links lit':p.name,-p.discount],['Travel',travel],['Second stop',far?2:0],['Travel to the second stop',over]] as Note[]).filter(([,n],i)=>i===0||n)
 const power=reach.reduce((n,x)=>n+x[1],0),cost=Math.max(0,price.reduce((n,x)=>n+x[1],0))
 const risk=(v.contested||v.tag==='contest'?29:0)+(d.tag==='media'?21:0),scrutiny=s.tracks.support<=30&&d.tag==='media'&&c.tag!=='media'?8:0
 const odds=risk?Math.min(95,100-risk-scrutiny+(c.tag==='media'?15:0)):100
 const pressure=s.pressure+(covered?32:40)+3,scale=Math.min(1,voteScale(s.day,v.poll))
 const swing=(ok:boolean)=>Math.round((power-pressure-(ok?0:46))*scale*.6)
 const tired=over?strength.road:0,fooled=s.bus>=0&&s.day===9
 return {pay:p,area,reach,price,power,cost,odds,pressure,covered,repeat,story,cash,swing,tired,next:Math.max(7,nextStamina(plan)-tired),/* A rival who chased an empty bus has lost the day, so their pressure lapses. */nextPressure:covered||fooled?0:Math.min(12,s.pressure+4)}
}
export type Receipt={mark:'gain'|'loss'|'held'|'note',source:string,text:string}
export const lossWords=(x:Loss)=>[x.support&&x.support+' Support',x.standing&&x.standing+' Standing in '+areaName(x.area)].filter(Boolean).join(' and ')
/** No open promise, a real loss yesterday, and the two days needed to answer it. */
export const canApologise=(setup:Setup,s:State)=>setup.extra==='apology'&&!!s.lost&&!s.due
export const busReady=(s:State)=>s.day>s.wise
/** One branch of the day. The forecast and the committed result both come from here. */
export function settle(setup:Setup,s:State,deal:ReturnType<typeof dealDay>,plan:Pick3,o:Options,success:boolean,carry:Carry=[]):{state:State,receipts:Receipt[],share:number}{
 const {version}=setup,plus=version==='B+',a=assess(version,s,deal,plan,o),[,d,c]=plan,receipts:Receipt[]=[],say=(mark:Receipt['mark'],source:string,text:string)=>{receipts.push({mark,source,text})}
 const standing=s.standing.slice(),teams=s.teams.slice(),planted=s.planted.slice(),built=s.built.slice(),here=a.area.index,rival=threatened(deal.hand)
 if(a.cash){teams[here]=false;say('note','Team in '+a.area.name,'Spent on the polling stop for +'+strength.team+' reach')}
 // The rival's move, settled in the live game's order: what they take first, then what today's visit builds.
 if(rival>=0){
  const there=areaName(rival)
  if(a.covered)say('held',there,standing[rival]?'You met the rival. No Standing lost'+(teams[rival]?' and the team stays':''):'You met the rival')
  else if(!standing[rival])say('note',there,'The rival had nothing to take')
  else if(plus&&teams[rival]){teams[rival]=false;say('held',there,'Your team stopped the loss and is spent')}
  else{const had=standing[rival];standing[rival]=Math.max(0,had-(shadows(setup,s.day)?strength.shadow:1));say('loss',there,'Rival unanswered. Standing '+had+' → '+standing[rival])}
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
 // The second stop earns one plain visit. It has no Crew, answers nobody and triggers no card.
 if(o.second){
  const k=areaOf(seat,o.second)!.index,was=standing[k]
  if(success){standing[k]=Math.min(3,was+1);say(standing[k]>was?'gain':'note',areaName(k),standing[k]>was?'Second stop. Standing '+was+' → '+standing[k]:'Second stop. Standing is already full')}
  else say('note',areaName(k),'Second stop. Nothing built on a backfire')
  if(a.tired)say('loss','Long drive','Tomorrow starts '+a.tired+' stamina lower')
 }
 let bus=-1,wise=s.wise
 if(d&&c.id==='bus'&&o.decoy){
  const there=areaOf(seat,o.decoy)!
  bus=there.index;wise=s.day+3
  if(shadows(setup,s.day+1))say('gain','Bus Crew','The rival follows the bus to '+there.name+' tomorrow'+(standing[bus]?', where '+Math.min(strength.shadow,standing[bus])+' Standing is at risk. Their pressure lapses':'. Their pressure lapses'))
  else say('loss','Bus Crew','The rival isn’t following you tomorrow, so the bus changes nothing')
 }
 let story=0
 if(a.story)say('gain','Banked story','Used on '+d.name+' for +'+strength.story+' reach')
 else if(plus&&s.story===s.day)say('loss','Banked story','Expired unused')
 if(plus&&success&&a.pay.name==='Front Page'){story=s.day+1;say('gain','Front Page','Story banked. Tomorrow’s Media Diary gains '+strength.story+' reach, then it expires')}
 // An apology opens the ordinary two-day promise. Keeping it returns the recorded loss, in place of the usual +10.
 const sorry=o.apology&&d.id==='apology'&&canApologise(setup,s)?s.lost:undefined,base=sorry?{next:s.day+2,note:'Apology made. Hold a hearing by day '+(s.day+2)+' to win back '+lossWords(sorry)}:hearing(s.day,s.due,d,o.pledge&&!s.due&&d.id==='forum')
 const back='support' in base&&base.support===10?s.recover:undefined,due:ReturnType<typeof hearing>=back?{...base,support:back.support}:base
 if(back?.standing){const was=standing[back.area];standing[back.area]=Math.min(3,was+back.standing);say('gain',areaName(back.area),'Apology kept. Standing '+was+' → '+standing[back.area])}
 const tracks=previewEffects(s.tracks,plan,s.previous,due)[success?'success':'backfire'].after
 if(due.note)say(due.support?due.support>0?'gain':'loss':'note','Hearing',due.note)
 const was=handSlots(s.tracks),now=handSlots(tracks)
 if(tracks.support!==s.tracks.support)say(tracks.support>s.tracks.support?'gain':'loss','Support',s.tracks.support+' → '+tracks.support+(now[0]!==was[0]?', so Diary goes '+was[0]+' → '+now[0]:''))
 if(tracks.unity!==s.tracks.unity)say(tracks.unity>s.tracks.unity?'gain':'loss','Unity',s.tracks.unity+' → '+tracks.unity+(now[1]!==was[1]?', so Crew goes '+was[1]+' → '+now[1]:''))
 // Only yesterday's real losses can be answered, and each only once.
 const fell=standing[rival]!==undefined&&!a.covered&&receipts.some(q=>/^Rival unanswered/.test(q.text)),missed=(due.support??0)<0?10:0
 const lost:Loss|undefined=missed||fell&&!success?{support:missed,area:rival,standing:fell&&!success?1:0}:undefined
 const stake={...s.stake};campaign(stake,a.swing(success),success)
 return {receipts,share:stake.s,state:{...s,day:s.day+1,stamina:a.next,tracks,standing,teams,planted,built,lastArea:here,story,due:due.next,lost,recover:due.next?sorry??s.recover:undefined,bus,wise,pressure:a.nextPressure,previous:[plan[0],d,c],carry,stake}}
}
export type Order={ids:string[],keep?:Keep,swap?:true,meeting?:true}&Options
export type Entry={day:number,before:State,plan:Pick3,order:Order,cost:number,odds:number,success:boolean,receipts:Receipt[],from:number,to:number,played:string,notes:string[],cash:boolean}
/** The hand as the player has arranged it: a hearing swap, then a Team Meeting when Unity has cost a Crew slot. */
export function arrange(s:State,hand:Hand,o:{swap?:boolean,meeting?:boolean,apology?:string}):Hand{
 let swapped=o.swap?applySwap(hand,true):hand
 if(o.apology){
  if(!s.lost||s.due||!swapped[1].some(c=>c.id===o.apology&&!c.carried))throw Error('No apology to make')
  swapped=[swapped[0],swapped[1].map(c=>c.id===o.apology?{...card('apology'),original:c.id}:c),swapped[2]]
 }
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
  if(order.apology&&!canApologise(setup,state))throw Error('No apology to make')
  check(state,plan,deal.hand,order)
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
/** The bus and the tour each need another stop from today's hand, in a different area. */
export const others=(hand:Hand,v:Card)=>hand[0].filter(c=>c!==v&&areaOf(seat,c.name)?.index!==areaOf(seat,v.name)?.index)
export function blocked(s:State,plan:Pick3,o:Options):string{
 if(plan[2].id==='bus'&&!plan[2].meeting)return !busReady(s)?'The rival is wise to the bus until day '+(s.wise+1):o.decoy?'':'Choose where the bus goes'
 return plan[1].id==='tour'&&!o.second?'Choose a second stop':''
}
function check(s:State,plan:Pick3,hand:Hand,o:Options){
 const names=others(hand,plan[0]).map(c=>c.name)
 if(blocked(s,plan,o)||o.decoy&&(plan[2].id!=='bus'||!names.includes(o.decoy))||o.second&&(plan[1].id!=='tour'||!names.includes(o.second)))throw Error('Invalid stop')
}
export type Move={plan:Pick3,o:Options,name:string}
/** Every legal plan with every choice that goes with it. */
export function moves(setup:Setup,s:State,deal:ReturnType<typeof dealDay>):Move[]{
 const out:Move[]=[],apologies=canApologise(setup,s)?deal.hand[1].filter(c=>!c.carried).map(c=>c.id):[]
 for(const apology of [undefined,...apologies])for(const plan of combinations(arrange(s,deal.hand,{apology}))){
  if(apology&&plan[1].id!=='apology')continue
  const base:Options=apology?{apology}:{},forks:Options[]=plan[2].id==='bus'?others(deal.hand,plan[0]).map(c=>({...base,decoy:c.name})):plan[1].id==='tour'?others(deal.hand,plan[0]).map(c=>({...base,second:c.name})):[base]
  for(const f of forks)for(const cash of canCash(setup.version,s,plan[0])?[false,true]:[false])for(const pledge of plan[1].id==='forum'&&!s.due?[false,true]:[false]){
   const o={...f,...(cash?{cash}:{}),...(pledge?{pledge}:{})},a=assess(setup.version,s,deal,plan,o)
   if(a.cost<=s.stamina&&!blocked(s,plan,o))out.push({plan,o,name:a.pay.name})
  }
 }
 return out
}
export {hearingSwap}
/** The known fact about tomorrow. Fixed by the script or calendar, never by a roll. */
export function tomorrow(setup:Setup,after:State[]):string{
 const day=after[0].day
 if(setup.extra==='bus'&&(day===9||day===13))return shadows(setup,day)?'The rival plans to follow you tomorrow':'The rival broadcasts from Belmont tomorrow, wherever you go'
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
