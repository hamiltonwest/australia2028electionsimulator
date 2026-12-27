// N2: everyday cards built from effects the game already has. They live only in decks, so the standard game and older campaigns never draw one.
// Each card's numbers are here once. The forecast, the result, the receipts and the words on the card all read them.
import type {Rule} from './cardRules.ts'
import type {Card,Pick3} from './hand.ts'
import {bends} from './bend.ts'
import {history,pledgeDue} from './history.ts'

/** Post: Reply to Residents or a Phone Bank comes back. Crew: your best used Crew card does. Cheap: a cheap Diary is next. Order: the stronger of the next two Crew is next. Shuffle: every used card goes back in. */
export type DeckWork='post'|'crew'|'cheap'|'order'|'shuffle'
type Effect={unity?:number,support?:number,/** Political Power, paid tonight. */power?:number}
/** The day as it began. `leader` plays on the national scale, where risks are smaller. */
export type State={unity:number,support:number,leader?:boolean,/** Power as the day began, and today's issue. A leader has no issue, so a Local Diary stands in. */purse?:number,issue?:'local'|'media',/** N3: finished days, today's number and where the plan goes. */log?:readonly Past[],turn?:number,place?:string,/** N4: today's Diary cards, and whether the stop costs travel. */spare?:readonly Card[],far?:boolean}
/** One finished day, as the history cards remember it. */
export type Past={turn:number,ids:[string,string,string],tags:[string,string,string],place?:string,ok:boolean,/** A stop costing 2 or less. */cheap:boolean,/** The Diary's printed reach. */reach:number,met:boolean,struck?:boolean,/** Yesterday's Crew reach, and the reach its links paid. */crew?:number,links?:number}
export type Everyday={/** N4. The card also links as Local. */also?:'local',/** What it does to the piles tonight. */deck?:DeckWork,/** A backfire costs no votes. */shields?:(cards:Pick3)=>boolean,/** Half the gain also lands in one more place. */tours?:true,/** Banks its story whatever happens. */sure?:true,/** Which release it came in. */batch:number,row:0|1|2,card:Card,/** The plan it needs before `works` pays. */needs?:(cards:Pick3)=>boolean,/** Only if the day backfires. */fails?:Effect,
 /** Stamina off the plan. */saves?:(cards:Pick3,s?:State)=>number,/** Risk points added, or taken off below zero. */risk?:(cards:Pick3,s:State)=>number,/** Extra reach, only if the day works. */wins?:number,/** Its own rows replace the usual Media risk. */ownRisk?:true,
 /** N3: what the plan earns once history is counted. */gives?:(cards:Pick3,s:State,ok:boolean)=>Effect,/** Gifts to tomorrow that hang on history. */gift?:(cards:Pick3,s:State)=>{coupon?:0|2,guards?:true,next?:number,/** Free travel tomorrow, and Volunteers in tomorrow's hand. */fly?:true,reserve?:true},/** What the card is waiting for, in words. */proof?:(s:State)=>[boolean,string],/** A good day banks a story. */story?:true,
 /** Reach the plan adds or costs. */adds?:(cards:Pick3,s:State)=>number,/** Rival pressure steps it clears if the day works. Half a pitch each for a leader. */calms?:number,/** Halves rival pressure tonight. */hush?:true,/** A cheaper first stop or Crew card tomorrow. */coupon?:0|2,/** Tomorrow's Media Diary is safer. */prep?:true,/** At the rival's stop, a good day protects tomorrow's Standing. */guards?:true,/** Power it needs in hand. Without it, nothing is bought. */pays?:number,/** Voters it speaks to, and the plan it needs. */courts?:[group:string,when:(cards:Pick3,s:State)=>boolean],/** The Diary it must be played with before a backfire is softened. */saver?:(cards:Pick3)=>boolean,
 /** Whatever happens. */always?:Effect,/** Only if the day works. */works?:Effect,/** In place of the above while Unity is 33% or less. */tired?:{always?:Effect,works?:Effect,reach?:number},line:string,rules:Rule[],/** The same for leaders, where Support is Confidence. */national?:Rule[]}
const card=(id:string,name:string,cost:number,text:string,tag:string,reach:number):Card=>({id,name,cost,next:0,text,tag,reach})
const gain=(when:string,text:string):Rule=>({kind:'gain',when,text}),loss=(when:string,text:string):Rule=>({kind:'cost',when,text})
export const TIRED=33
/** Support that lets you face a camera without fear. */
export const TRUSTED=67
const quiet=(cards:Pick3)=>!cards.some(c=>c.tag==='media'),bigCrew=(c:Card)=>!c.meeting&&c.tag==='local'&&c.cost>=3
const local=(c:Card)=>!c.meeting&&c.tag==='local'
/** The Diary fits today's issue. Leaders have no daily issue, so a Local Diary counts. */
const fits=([,d]:Pick3,s:State)=>d.tag===(s.issue??'local')
const total=(cards:Pick3)=>cards.reduce((n,c)=>n+c.cost,0)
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
  rules:[gain('At a rival or Contest stop','Halves the stop’s risk')]},
 {batch:3,row:0,card:card('surf','',2,'Surf Club · time for a second chat','local',7),adds:c=>total(c)<=6?6:0,line:'Sand in the clipboard again.',
  rules:[gain('With cards costing 6 or less in all','+6 reach')]},
 {batch:3,row:0,card:card('growers','',3,'Growers’ Market · meets the farm gate','local',11),courts:['rural',([,d])=>local(d)],line:'Three dollars a bunch, love.',
  rules:[gain('With a Local Diary','Wins rural voters if it works')],national:[gain('With a Local Diary','+5 Confidence if it works')]},
 {batch:3,row:0,card:card('campus','',3,'University Campus · where renters are','media',12),courts:['renters',([,,c])=>!c.meeting&&c.tag==='media'],line:'Lecture at ten, protest at noon.',
  rules:[gain('With a Media Crew','Wins renters if it works')],national:[gain('With a Media Crew','+5 Confidence if it works')]},
 {batch:3,row:0,card:card('fire','',2,'Fire Station · steady people on a bad day','local',8),fails:{unity:5,support:5},line:'Kettle’s on. Mind the pole.',
  rules:[gain('If it backfires','+5 Unity, +5 Support')],national:[gain('If it backfires','+5 Unity, +5 Confidence')]},
 {batch:3,row:0,card:card('childcare','',3,'Childcare Centre · listens before it talks','local',11),adds:(c,s)=>fits(c,s)?s.leader?-5:-9:0,courts:['families',fits],line:'Tiny chairs, big opinions.',
  rules:[gain('Today’s Issue','+5 Support and families, not +9 reach')],national:[gain('With a Local Diary','+5 Confidence for −5 reach')]},
 {batch:3,row:0,card:card('memorial','',2,'Memorial Hall · quietens the contest','local',7),hush:true,line:'Names in gold along the wall.',
  rules:[gain('Pressure','Halves rival pressure')],national:[gain('If it works','+0.5 pitch')]},
 {batch:3,row:0,card:card('wind','',3,'Wind Farm · turns the issue into Power','media',14),adds:(c,s)=>fits(c,s)?s.leader?-5:-9:0,line:'Hold on to your hard hat.',
  rules:[gain('Today’s Issue','+10 PP, not +9 reach')],national:[gain('With a Local Diary','+10 PP for −5 reach')]},
 {batch:4,row:1,card:card('doorstop','Doorstop Interview',2,'Two questions, then the car.','media',12),risk:(_,s)=>s.leader?4:14,calms:1,ownRisk:true,line:'One more question! One more!',
  rules:[gain('If it works','Calms rival pressure'),loss('Risk','+35 points')],national:[gain('If it works','+0.5 pitch'),loss('Risk','+10 points'),loss('If it fails','−10 Confidence')]},
 {batch:4,row:1,card:card('charity','Charity Run',2,'Good legs today, easier start tomorrow.','local',6),coupon:0,line:'Numbers on, laces doubled.',
  rules:[gain('Tomorrow','Your stop costs 1 less')]},
 {batch:4,row:1,card:card('attack','Attack Ad',3,'It works. Nobody likes it.','media',13),always:{support:-5},calms:2,line:'Black and white, slow piano.',
  rules:[gain('If it works','Calms rival pressure twice'),loss('Always','−5 Support')],national:[gain('If it works','+1 pitch'),loss('Always','−5 Confidence')]},
 {batch:4,row:1,card:card('column','Newspaper Column',2,'Your words, nobody’s questions.','media',11),risk:(_,s)=>s.leader?-6:-21,ownRisk:true,line:'Eight hundred words, no more.',
  rules:[gain('Risk','No Diary risk'),loss('Always','No links')]},
 {batch:4,row:1,card:card('bbq','Community Barbecue',3,'Everyone turns the snags.','local',10),needs:c=>c.every(local),works:{unity:10},line:'Onions first. Always onions first.',
  rules:[gain('With all Local cards','+10 Unity if it works'),{...loss('With all Local cards','No discount'),quiet:true}]},
 {batch:4,row:1,card:card('mock','Debate Prep',1,'A quiet day against a mock rival.','rest',4),prep:true,line:'Your chief of staff plays the villain.',
  rules:[gain('Tomorrow','Media Diary 20 points safer')],national:[gain('Tomorrow','Media Diary 6 points safer')]},
 {batch:4,row:1,card:card('feature','Front-page Feature',3,'Buy the whole front page.','media',21),pays:15,always:{power:-15},adds:(_,s)=>(s.purse??0)<15?-10:0,line:'Hold the presses. Then pay them.',
  rules:[loss('Tonight','−15 PP'),loss('With under 15 PP','−10 reach')]},
 {batch:5,row:2,card:card('facts','Fact Checkers',2,'A bad answer costs less.','media',6),fails:{support:5},saver:([,d])=>d.tag==='media',line:'Source? Source? Source?',
  rules:[gain('If a Media Diary backfires','+5 Support')],national:[gain('If a Media Diary backfires','+5 Confidence')]},
 {batch:5,row:2,card:card('pollster','Pollster',2,'Find the biggest danger and shrink it.','media',6),risk:([v,d],s)=>{const quiet=v.id==='queue'&&d.cost<=2;return (v.contested||v.tag==='contest')&&!quiet?s.leader?-4:-10:d.tag==='media'?s.leader?-2:-7:0},line:'Plus or minus three, as always.',
  rules:[gain('Risk','Biggest risk cut by a third')]},
 {batch:5,row:2,card:card('interns','Interns',0,'Keen, free and a bit lost.','local',4),risk:(_,s)=>s.leader?2:5,coupon:2,line:'They found the wrong Kingston.',
  rules:[gain('Tomorrow','Your Crew costs 1 less'),loss('Risk','+5 points')],national:[gain('Tomorrow','Your Crew costs 1 less'),loss('Risk','+2 points')]},
 {batch:5,row:2,card:card('watchers','Rival Watchers',2,'See the next move coming.','local',7),guards:true,line:'White van, long lens, cold chips.',
  rules:[gain('At the rival’s stop','No Standing lost tomorrow')]},
 {batch:5,row:2,card:card('whip','Whip’s Office',1,'Favours called, party calmed.','local',3),pays:10,always:{power:-10,unity:10},line:'The numbers are the numbers.',
  rules:[gain('With 10 PP or more','+10 Unity'),loss('Tonight','−10 PP')]},
 {batch:5,row:2,card:card('band','Local Band',2,'A big stage needs a big sound.','local',7),adds:([v])=>v.cost>=4?6:0,line:'They only know four songs.',
  rules:[gain('At a stop costing 4 or more','+6 reach')]}
]
list.push(...history,...bends)
export const everyday=new Map(list.map(e=>[e.card.id,e]))
/** New cards by row, for decks and the gallery. */
export const fresh:[Card[],Card[],Card[]]=[0,1,2].map(row=>list.filter(e=>e.row===row).map(e=>e.card)) as [Card[],Card[],Card[]]
export const nameOf=(id:string)=>{const e=everyday.get(id);return e&&(e.card.name||e.card.text.split(' · ')[0])}
const played=(cards:Pick3)=>cards.flatMap(c=>{const e=c.meeting?undefined:everyday.get(c.id);return e?[e]:[]})
/** Power, Support and Unity that hang on today's issue or a leader's audience. */
const extra=(e:Everyday,cards:Pick3,s:State,success:boolean):Effect=>{
 if(e.gives){const g=e.gives(cards,s,success);if(Object.keys(g).length)return g}
 if(!success)return {}
 if(e.card.id==='wind')return fits(cards,s)?{power:10}:{}
 if(e.card.id==='childcare')return fits(cards,s)?{support:5}:{}
 // Leaders have no voter groups to court. The same visit earns Confidence.
 return s.leader&&e.courts?.[1](cards,s)?{support:5}:{}
}
/** The bill for yesterday's pledge. */
export const owed=(cards:Pick3,s:State)=>pledgeDue(cards,s)?-10:0
/** Voter groups today's stops speak to, if the day works. */
export const courted=(cards:Pick3,s:State)=>played(cards).flatMap(e=>e.courts?.[1](cards,s)?[e.courts[0]]:[])
/** What today's everyday cards do on one branch. */
export const effectsOf=(cards:Pick3,s:State,success:boolean)=>played(cards).map(e=>{
 const {unity}=s,broke=(s.purse??0)<(e.pays??0),more=extra(e,cards,s,success)
 const low=unity<=TIRED?e.tired:undefined,always=broke?undefined:low?.always??e.always,works=e.needs&&!e.needs(cards)?undefined:low?.works??e.works
 const sum=(k:keyof Effect)=>(always?.[k]??0)+(more[k]??0)+(success?works?.[k]??0:e.saver&&!e.saver(cards)?0:e.fails?.[k]??0)
 return {id:e.card.id,name:nameOf(e.card.id)!,unity:sum('unity'),support:sum('support'),power:sum('power'),missed:!success&&(!!works||!!Object.keys(extra(e,cards,s,true)).length)}})
type Line=[string,number]
/** Prices, reach and risk the cards change before the roll. `wins` only counts if the day works. */
export function termsOf(cards:Pick3,s:State){
 const reach:Line[]=[],cost:Line[]=[];let risk=0,wins=0,calm=0,hush=false,prep=false,guards=false,next=0,coupon:0|2|undefined,fly=false,reserve=false,shield=false,tours=false
 const from:{next?:string,coupon?:string,guards?:string,fly?:string,reserve?:string,shield?:string,tours?:string}={}
 for(const e of played(cards)){
  const name=nameOf(e.card.id)!,saved=Math.min(e.card.cost,e.saves?.(cards,s)??0)
  if(s.unity<=TIRED&&e.tired?.reach)reach.push([name+', worn out',e.tired.reach])
  if(saved)cost.push([name,-saved])
  risk+=e.risk?.(cards,s)??0;wins+=e.wins??0;calm+=e.calms??0;hush||=!!e.hush;prep||=!!e.prep;guards||=!!e.guards&&(!!cards[0].contested||cards[0].id==='rival');coupon=e.coupon??coupon;const g=e.gift?.(cards,s);if(g){coupon=g.coupon??coupon;guards||=!!g.guards;next+=g.next??0;fly||=!!g.fly;reserve||=!!g.reserve}
  if(e.coupon!==undefined||g?.coupon!==undefined)from.coupon=name
  if(g?.next)from.next=name
  if(e.guards||g?.guards)from.guards=name
  if(g?.fly)from.fly=name
  if(g?.reserve)from.reserve=name
  if(e.shields?.(cards)){shield=true;from.shield=name}
  if(e.tours){tours=true;from.tours=name}
  const n=e.adds?.(cards,s);if(n)reach.push([name,n])
 }
 return {reach,cost,risk,wins,calm,hush,prep,guards,coupon,next,fly,reserve,shield,tours,from}
}
/** N4: what tonight's cards do to the piles. */
export const deckWork=(cards:Pick3)=>played(cards).flatMap(e=>e.deck?[e.deck]:[])
