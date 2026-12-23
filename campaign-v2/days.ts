// One place for the length of a campaign. The beta plays 21 days and the standard game keeps its 20 turns.
export const daily=typeof location!=='undefined'&&new URLSearchParams(location.search).get('effects')==='1'
export const DAYS=daily?21:20
/** The last four swings are smaller, because early votes are already cast. */
export const lateFrom=DAYS-3
export const runLength=daily?DAYS+' days':DAYS+' turns'
const firstDay=9
export const longDates=daily?Array.from({length:DAYS},(_,i)=>firstDay+i+' Apr'):
 ['27 Mar','29 Mar','31 Mar','1 Apr','3 Apr','5 Apr','7 Apr','8 Apr','10 Apr','12 Apr','14 Apr','15 Apr','17 Apr','19 Apr','21 Apr','22 Apr','24 Apr','26 Apr','27 Apr','28 Apr']
export const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] as const
/** "Wed 12 April". Day 1 is a Sunday, so the weekday follows from the turn. */
export const dayName=(turn:number)=>weekdays[(turn-1)%7]+' '+(firstDay+turn-1)+' April'
export const daysToGo=(turn:number)=>DAYS-turn
export const countdown=(turn:number)=>turn>=DAYS?'Election Day':daysToGo(turn)+(daysToGo(turn)===1?' Day':' Days')+' to Go'
/** How a deadline is written. The beta names the day, because its clock no longer shows turn numbers. */
export const when=(turn:number)=>daily?dayName(turn):'turn '+turn
export const earlyVoting=10
/** Days the player can read about in the calendar before they arrive. */
export const occasions:readonly {turn:number,name:string,mark:'holiday'|'vote'|'election'}[]=[
 {turn:6,name:'Good Friday',mark:'holiday'},{turn:8,name:'Easter Sunday',mark:'holiday'},{turn:9,name:'Easter Monday',mark:'holiday'},
 {turn:earlyVoting,name:'Early voting opens',mark:'vote'},{turn:17,name:'Anzac Day',mark:'holiday'},{turn:DAYS,name:'Election Day',mark:'election'}]
/** National events both leaders plan around. */
export const debateTurn=daily?15:14
export const milestones:ReadonlyMap<number,string>=new Map(daily?
 [[1,'Campaign launch'],[5,'Treasury costings'],[11,'National Press Club'],[debateTurn,'Leaders’ debate'],[20,'Election eve address'],[21,'Election Day']]:
 [[1,'Campaign launch'],[5,'Treasury costings'],[10,'National Press Club'],[debateTurn,'Leaders’ debate'],[20,'Election eve address']])
