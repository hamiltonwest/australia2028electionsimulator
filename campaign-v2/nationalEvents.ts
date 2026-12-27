// Phase E: a national question on eight evenings and a leaders' debate on the fourth. New rules, national campaigns only.
// Campaign HQ keeps the odd evenings and the how-to-vote card keeps day 8, so no evening has two jobs.
import bank from './nationalQuestions.json' with {type:'json'}
import {roll,shuffled} from './trail.ts'

export type Party='ALP'|'COA'
export type Answer={text:string,swing:Record<string,number>,national?:number,unity?:number,confidence?:number,power?:number}
export type Question={id:string,party?:string,title:string,question:string,photo:{src:string,alt:string,pos:string,credit:string},options:Answer[]}
export const DEBATE=4,ROUNDS=4
export const eventDays=[2,DEBATE,6,10,12,14,16,18,20] as const
export const eventAt=(turn:number)=>(eventDays as readonly number[]).indexOf(turn)
/** This campaign's eight questions, two of them for your own side only. */
export function questionsFor(seed:number,party:Party):Question[]{
 const all=bank as Question[],own=shuffled(seed,'national-own',all.filter(q=>q.party===party)).slice(0,2),open=shuffled(seed,'national-questions',all.filter(q=>!q.party)).slice(0,6)
 return [open[0],open[1],own[0],open[2],open[3],own[1],open[4],open[5]]
}
export const questionOn=(seed:number,turn:number,party:Party)=>questionsFor(seed,party)[eventAt(turn)-Number(turn>DEBATE)]

/* The debate: four topics, three styles. Each style beats one other. */
export type Style='attack'|'plan'|'line'
export const styles:Record<Style,{name:string,beats:Style,text:(topic:string)=>string}>={
 attack:{name:'Attack',beats:'line',text:t=>'Go after your rival’s record on '+t+'.'},
 plan:{name:'Plan',beats:'attack',text:t=>'Lay out your plan on '+t+', calmly and in detail.'},
 line:{name:'One-Liner',beats:'plan',text:t=>'Land a line on '+t+' that will run all night.'}
}
const order=['attack','plan','line'] as const
const topics=['the cost of living','housing','energy prices','the economy','trust in government','health','national security']
const tells:Record<Style,string>={attack:'Your rival has been rehearsing attack lines.',plan:'Your rival has brought a thick folder of costings.',line:'Your rival has a zinger ready.'}
/** How often the word from the other camp is right. */
export const TRUTH=.7
export type Round={topic:string,tell:string,hint:Style,/** Kept back until you answer. */rival:Style}
export function debate(seed:number):Round[]{
 const list=shuffled(seed,'debate-topics',topics)
 return Array.from({length:ROUNDS},(_,k)=>{
  const rival=order[Math.floor(roll(seed,'debate-style',k)*3)],honest=roll(seed,'debate-tell',k)<TRUTH
  const hint=honest?rival:order[(order.indexOf(rival)+1+Math.floor(roll(seed,'debate-lie',k)*2))%3]
  return {topic:list[k],tell:tells[hint],hint,rival}
 })
}
export const scoreRound=(mine:Style,rival:Style)=>mine===rival?0:styles[mine].beats===rival?1:-1
export type Outcome={swing:Record<string,number>,national:number,unity:number,confidence:number,power:number}
export const debateOutcome=(score:number):Outcome=>({swing:{},national:Math.round(score*12)/100,unity:0,confidence:score>0?10:score<0?-5:0,power:0})
export const answerOutcome=(a:Answer):Outcome=>({swing:a.swing,national:a.national??0,unity:a.unity??0,confidence:a.confidence??0,power:a.power??0})
/** Why an answer can't be given tonight. */
export const answerBlock=(a:Answer,power:number)=>(a.power??0)<0&&power<-a.power!?'Needs '+-a.power!+' PP':''
/** The other leader gets a question of their own. They take one of its three answers. */
export function rivalAnswer(seed:number,turn:number,rival:Party):{question:Question,answer:Answer}{
 const question=questionsFor(seed^0x51ed,rival)[eventAt(turn)-Number(turn>DEBATE)]
 return {question,answer:question.options[Math.floor(roll(seed,'national-rival',turn)*3)]}
}
export type EventReport={turn:number,kind:'question'|'debate',title:string,/** What you said. */answer:string,outcome:Outcome,score?:number,/** The debate, round by round: your style, theirs and the result. */rounds?:[Style,Style,number][],rival?:string,/** After the late fade and the limits on each track. */changed:{unity:number,confidence:number,power:number}}
