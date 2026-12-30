// WIKI-5: what the article may say about the campaign. Everything here was recorded while it was played.
import {debate,type EventReport} from './nationalEvents.ts'
type Move={seat:string,state:string,backfire?:boolean}
type Day={date:string,title:string,focus:string,points:number,labor:Move,coalition:Move}
type Poll={tpp:number,tally:Record<string,number>}
export type Coverage={
 /** Each day's national headline. `won` is the party that took it. */days:{date:string,title:string,won:'ALP'|'COA',labor:Move,coalition:Move}[],
 /** Weekly forecasts, national campaigns only. */polls?:{date:string,tpp:number,labor:number,coalition:number}[],
 /** The evening debate, for the player's side. */debate?:{date:string,topics:string[],won:number,lost:number},
 answers?:{date:string,title:string,answer:string,rival?:string}[]
}
const move=(m:Move):Move=>({seat:m.seat,state:m.state,...(m.backfire?{backfire:true}:{})})
const full=(date:string)=>date.replace('Apr','April')
export function coverageOf({reports,polls,nights,seed}:{reports:readonly Day[],polls?:readonly Poll[],nights?:readonly (EventReport|null|undefined)[],seed:number}):Coverage{
 const on=(turn:number)=>full(reports[turn-1]?.date??''),held=(nights??[]).filter((n):n is EventReport=>!!n&&!!reports[n.turn-1]),clash=held.find(n=>n.kind==='debate')
 return {days:reports.map(r=>({date:full(r.date),title:r.title,won:r.points>0?'ALP':'COA',labor:move(r.labor),coalition:move(r.coalition)})),
  ...(polls&&polls.length>reports.length?{polls:[0,7,14,20].filter(i=>i<reports.length).map(i=>({date:on(i+1),tpp:polls[i].tpp,labor:polls[i].tally.ALP??0,coalition:polls[i].tally.COA??0}))}:{}),
  ...(clash?.rounds?{debate:{date:on(clash.turn),topics:debate(seed).map(r=>r.topic),won:clash.rounds.filter(r=>r[2]>0).length,lost:clash.rounds.filter(r=>r[2]<0).length}}:{}),
  ...(held.some(n=>n.kind==='question')?{answers:held.filter(n=>n.kind==='question').map(n=>({date:on(n.turn),title:n.title,answer:n.answer,...(n.rival?{rival:n.rival}:{})}))}:{})}
}
