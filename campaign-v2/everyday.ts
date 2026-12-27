// N2: everyday cards built from effects the game already has. They live only in decks, so the standard game and older campaigns never draw one.
// Each card's numbers are here once. The forecast, the result, the receipts and the words on the card all read them.
import type {Rule} from './cardRules.ts'
import type {Card,Pick3} from './hand.ts'

type Effect={unity?:number,support?:number,/** Political Power, paid tonight. */power?:number}
export type Everyday={row:0|1|2,card:Card,/** Whatever happens. */always?:Effect,/** Only if the day works. */works?:Effect,/** In place of the above while Unity is 33% or less. */tired?:{always?:Effect,works?:Effect,reach?:number},line:string,rules:Rule[],/** The same for leaders, where Support is Confidence. */national?:Rule[]}
const card=(id:string,name:string,cost:number,text:string,tag:string,reach:number):Card=>({id,name,cost,next:0,text,tag,reach})
const gain=(when:string,text:string):Rule=>({kind:'gain',when,text}),loss=(when:string,text:string):Rule=>({kind:'cost',when,text})
export const TIRED=33
const list:Everyday[]=[
 {row:0,card:card('bar','',2,'Front Bar · lifts your team','local',5),works:{unity:5},tired:{works:{unity:10}},line:'A counter meal and the footy on.',
  rules:[gain('If it works','+5 Unity, doubled at 33% or less')]},
 {row:0,card:card('fete','',2,'School Fete · earns goodwill','local',7),works:{support:5},line:'Two dollars a go on the chocolate wheel.',
  rules:[gain('If it works','+5 Support')],national:[gain('If it works','+5 Confidence')]},
 {row:0,card:card('mine','',4,'Mine Site · big crowd, hard questions','contest',21),always:{support:-5},line:'Boots, vest, helmet, questions.',
  rules:[loss('Always','−5 Support')],national:[loss('Always','−5 Confidence')]},
 {row:1,card:card('budget','Budget Reply',5,'Answer the Budget, on the record.','media',21),works:{power:10,unity:5},line:'Half an hour, every line checked.',
  rules:[gain('If it works','+10 PP'),gain('If it works','+5 Unity')]},
 {row:1,card:card('lunch','Business Lunch',2,'Raise money. Expect questions.','media',7),always:{power:15,support:-5},line:'Three courses and one big ask.',
  rules:[gain('Tonight','+15 PP'),loss('Always','−5 Support')],national:[gain('Tonight','+15 PP'),loss('Always','−5 Confidence')]},
 {row:2,card:card('funds','Fundraisers',2,'Fill the war chest.','local',4),always:{power:15},line:'Raffle tickets, three for five dollars.',
  rules:[gain('Tonight','+15 PP')]},
 {row:2,card:card('youth','Youth Wing',2,'A big push from tired legs.','local',13),always:{unity:-5},tired:{always:{},reach:-3},line:'First to arrive, last to sleep.',
  rules:[loss('Unity above 33%','−5 Unity'),loss('Unity 33% or less','−3 reach')]}
]
export const everyday=new Map(list.map(e=>[e.card.id,e]))
/** New cards by row, for decks and the gallery. */
export const fresh:[Card[],Card[],Card[]]=[0,1,2].map(row=>list.filter(e=>e.row===row).map(e=>e.card)) as [Card[],Card[],Card[]]
export const nameOf=(id:string)=>{const e=everyday.get(id);return e&&(e.card.name||e.card.text.split(' · ')[0])}
const played=(cards:Pick3)=>cards.flatMap(c=>{const e=c.meeting?undefined:everyday.get(c.id);return e?[e]:[]})
/** What today's everyday cards do on one branch. `unity` is Unity as the day began. */
export const effectsOf=(cards:Pick3,unity:number,success:boolean)=>played(cards).map(e=>{
 const low=unity<=TIRED?e.tired:undefined,always=low?.always??e.always,works=low?.works??e.works
 const sum=(k:keyof Effect)=>(always?.[k]??0)+(success?works?.[k]??0:0)
 return {id:e.card.id,name:nameOf(e.card.id)!,unity:sum('unity'),support:sum('support'),power:sum('power'),missed:!success&&!!works}})
export const reachOf=(cards:Pick3,unity:number)=>played(cards).flatMap(e=>unity<=TIRED&&e.tired?.reach?[[nameOf(e.card.id)!+', worn out',e.tired.reach] as [string,number]]:[])
