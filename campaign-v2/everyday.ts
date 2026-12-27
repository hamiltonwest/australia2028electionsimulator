// N2: everyday cards built from effects the game already has. They live only in decks, so the standard game and older campaigns never draw one.
// Each card's numbers are here once. The forecast, the result, the receipts and the words on the card all read them.
import type {Rule} from './cardRules.ts'
import type {Card,Pick3} from './hand.ts'

type Effect={unity?:number,support?:number,/** Political Power, paid tonight. */power?:number}
/** The day as it began. `leader` plays on the national scale, where risks are smaller. */
export type State={unity:number,support:number,leader?:boolean}
export type Everyday={/** Which release it came in. */batch:number,row:0|1|2,card:Card,/** The plan it needs before `works` pays. */needs?:(cards:Pick3)=>boolean,/** Only if the day backfires. */fails?:Effect,
 /** Stamina off the plan. */saves?:(cards:Pick3)=>number,/** Risk points added, or taken off below zero. */risk?:(cards:Pick3,s:State)=>number,/** Extra reach, only if the day works. */wins?:number,/** Its own rows replace the usual Media risk. */ownRisk?:true,
 /** Whatever happens. */always?:Effect,/** Only if the day works. */works?:Effect,/** In place of the above while Unity is 33% or less. */tired?:{always?:Effect,works?:Effect,reach?:number},line:string,rules:Rule[],/** The same for leaders, where Support is Confidence. */national?:Rule[]}
const card=(id:string,name:string,cost:number,text:string,tag:string,reach:number):Card=>({id,name,cost,next:0,text,tag,reach})
const gain=(when:string,text:string):Rule=>({kind:'gain',when,text}),loss=(when:string,text:string):Rule=>({kind:'cost',when,text})
export const TIRED=33
/** Support that lets you face a camera without fear. */
export const TRUSTED=67
const quiet=(cards:Pick3)=>!cards.some(c=>c.tag==='media'),bigCrew=(c:Card)=>!c.meeting&&c.tag==='local'&&c.cost>=3
const list:Everyday[]=[
 {batch:1,row:0,card:card('bar','',2,'Front Bar · lifts your team','local',5),works:{unity:5},tired:{works:{unity:10}},line:'A counter meal and the footy on.',
  rules:[gain('If it works','+5 Unity, doubled at 33% or less')]},
 {batch:1,row:0,card:card('fete','',2,'School Fete · earns goodwill','local',7),works:{support:5},line:'Two dollars a go on the chocolate wheel.',
  rules:[gain('If it works','+5 Support')],national:[gain('If it works','+5 Confidence')]},
 {batch:1,row:0,card:card('mine','',4,'Mine Site · big crowd, hard questions','contest',21),always:{support:-5},line:'Boots, vest, helmet, questions.',
  rules:[loss('Always','−5 Support')],national:[loss('Always','−5 Confidence')]},
 {batch:1,row:1,card:card('budget','Budget Reply',5,'Answer the Budget, on the record.','media',21),works:{power:10,unity:5},line:'Half an hour, every line checked.',
  rules:[gain('If it works','+10 PP'),gain('If it works','+5 Unity')]},
 {batch:1,row:1,card:card('lunch','Business Lunch',2,'Raise money. Expect questions.','media',7),always:{power:15,support:-5},line:'Three courses and one big ask.',
  rules:[gain('Tonight','+15 PP'),loss('Always','−5 Support')],national:[gain('Tonight','+15 PP'),loss('Always','−5 Confidence')]},
 {batch:1,row:2,card:card('funds','Fundraisers',2,'Fill the war chest.','local',4),always:{power:15},line:'Raffle tickets, three for five dollars.',
  rules:[gain('Tonight','+15 PP')]},
 {batch:1,row:2,card:card('youth','Youth Wing',2,'A big push from tired legs.','local',13),always:{unity:-5},tired:{always:{},reach:-3},line:'First to arrive, last to sleep.',
  rules:[loss('Unity above 33%','−5 Unity'),loss('Unity 33% or less','−3 reach')]},
 {batch:2,row:0,card:card('wharf','',3,'Wharf Gates · rallies your own side','local',14),always:{unity:5,support:-5},line:'Shift change, thermos in hand.',
  rules:[gain('Always','+5 Unity'),loss('Always','−5 Support')],national:[gain('Always','+5 Unity'),loss('Always','−5 Confidence')]},
 {batch:2,row:0,card:card('trade','',2,'Trade School · room for a big crew','local',8),saves:([,,c])=>Number(bigCrew(c)),line:'Mind the wet concrete.',
  rules:[gain('With a Local Crew costing 3 or more','−1 stamina')]},
 {batch:2,row:0,card:card('storm','',3,'Storm Clean-Up · help first, cameras later','local',9),needs:quiet,works:{support:10},line:'Gumboots on, sleeves up.',
  rules:[gain('With no Media cards','+10 Support if it works'),{...loss('With no Media cards','No special pair'),quiet:true}],national:[gain('With no Media cards','+10 Confidence if it works'),{...loss('With no Media cards','No special pair'),quiet:true}]},
 {batch:2,row:1,card:card('stunt','Viral Stunt',3,'It might fly. It might flop.','media',10),risk:(_,s)=>s.leader?3:9,wins:10,ownRisk:true,line:'Somebody hold the phone steady.',
  rules:[gain('If it works','+10 reach'),loss('Risk','+30 points')],national:[gain('If it works','+10 reach'),loss('Risk','+9 points'),loss('If it backfires','−10 Confidence')]},
 {batch:2,row:1,card:card('cross','Live Cross',4,'No second take.','media',20),risk:(_,s)=>s.support>=TRUSTED?s.leader?-6:-21:s.leader?2:4,ownRisk:true,line:'Can you hear us in the studio?',
  rules:[gain('Support 67% or more','No Diary risk'),loss('Support under 67%','+25 risk')],national:[gain('Confidence 67% or more','No Diary risk'),loss('Confidence under 67%','+8 risk'),loss('If it backfires','−10 Confidence')]},
 {batch:2,row:2,card:card('guest','Celebrity Guest',5,'A big name draws a big crowd.','media',27),fails:{support:-10},line:'One selfie each, please.',
  rules:[loss('If it backfires','−10 Support')],national:[loss('If it backfires','−10 Confidence')]},
 {batch:2,row:2,card:card('marshals','Safety Marshals',2,'Keep a tense stop calm.','local',6),risk:([v,d],s)=>(v.contested||v.tag==='contest')&&!(v.id==='queue'&&d.cost<=2)?s.leader?-6:-15:0,line:'Hi-vis, radios, sunscreen.',
  rules:[gain('At a rival or Contest stop','Halves the stop’s risk')]}
]
export const everyday=new Map(list.map(e=>[e.card.id,e]))
/** New cards by row, for decks and the gallery. */
export const fresh:[Card[],Card[],Card[]]=[0,1,2].map(row=>list.filter(e=>e.row===row).map(e=>e.card)) as [Card[],Card[],Card[]]
export const nameOf=(id:string)=>{const e=everyday.get(id);return e&&(e.card.name||e.card.text.split(' · ')[0])}
const played=(cards:Pick3)=>cards.flatMap(c=>{const e=c.meeting?undefined:everyday.get(c.id);return e?[e]:[]})
/** What today's everyday cards do on one branch. */
export const effectsOf=(cards:Pick3,{unity}:State,success:boolean)=>played(cards).map(e=>{
 const low=unity<=TIRED?e.tired:undefined,always=low?.always??e.always,works=e.needs&&!e.needs(cards)?undefined:low?.works??e.works
 const sum=(k:keyof Effect)=>(always?.[k]??0)+(success?works?.[k]??0:e.fails?.[k]??0)
 return {id:e.card.id,name:nameOf(e.card.id)!,unity:sum('unity'),support:sum('support'),power:sum('power'),missed:!success&&!!works}})
type Line=[string,number]
/** Prices, reach and risk the cards change before the roll. `wins` only counts if the day works. */
export function termsOf(cards:Pick3,s:State){
 const reach:Line[]=[],cost:Line[]=[];let risk=0,wins=0
 for(const e of played(cards)){
  const name=nameOf(e.card.id)!,saved=e.saves?.(cards)??0
  if(s.unity<=TIRED&&e.tired?.reach)reach.push([name+', worn out',e.tired.reach])
  if(saved)cost.push([name,-saved])
  risk+=e.risk?.(cards,s)??0;wins+=e.wins??0
 }
 return {reach,cost,risk,wins}
}
