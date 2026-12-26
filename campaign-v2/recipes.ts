import {daily} from './days.ts'
import type {Card,Pick3} from './hand.ts'

/** N1.1: the one list of pairs. The rules, hints, pairs sheet and reports all read it. */
export type Recipe={name:string,boost:number,discount:number,
 /** The rows that take part: Venue, Diary, Crew. */
 slots:readonly [boolean,boolean,boolean],
 /** Signature pairs ask for printed cards, one part per row. Tag matches have no parts. */
 parts?:readonly Part[],test:(plan:Pick3)=>boolean}
type Part={row:number,needs:string,is:(c:Card)=>boolean}
const part=(row:number,needs:string,...ids:string[]):Part=>({row,needs,is:c=>ids.includes(c.id)})
const signature=(name:string,boost:number,discount:number,...parts:Part[]):Recipe=>({name,boost,discount,parts,
 slots:[0,1,2].map(k=>parts.some(p=>p.row===k)) as [boolean,boolean,boolean],test:plan=>parts.every(p=>p.is(plan[p.row]))})
const three=(name:string,boost:number,tag:string):Recipe=>({name,boost,discount:1,slots:[true,true,true],test:plan=>plan.every(c=>c.tag===tag)})
const two=(name:string,boost:number,ok:(tag:string)=>boolean):Recipe=>({name,boost,discount:0,slots:[false,true,true],test:([,d,c])=>d.tag===c.tag&&ok(d.tag)})
/** In order. Only the first recipe that fits is paid. There is no reward for matching just a Venue and a Diary. */
export const recipes:readonly Recipe[]=[
 signature('Taking the Fight to Them',12,0,{row:0,needs:'the rival’s stop',is:c=>c.id==='rival'||daily&&!!c.contested},part(1,'Community Forum','forum'),part(2,'Volunteers','volunteers')),
 signature('Morning Rush',9,1,part(0,'a Station','platform'),part(1,'Station Greetings','commute')),
 signature('Packed Hall',9,1,part(0,'a Town Hall','hall'),part(1,'Community Forum or Listening Session','forum','listen')),
 signature('National Audience',11,1,part(0,'a TV Studio','tv'),part(1,'TV Debate','night')),
 signature('Inbox Cleared',10,1,part(0,'an Office','office'),part(1,'Reply to Residents','letters')),
 signature('Front Page',10,1,part(1,'Photo Opportunity','photo'),part(2,'Camera Operator','camera')),
 three('Prime Time',10,'media'),three('Retail Politics',8,'local'),
 two('On Message',5,t=>t==='media'),two('Ground Game',5,t=>t!=='media'&&t!=='rest')
]
/** Every recipe these cards satisfy, the paid one first. A Team Meeting turns pairs off. */
export const qualifying=(plan:Pick3)=>plan[2].meeting?[]:recipes.filter(r=>r.test(plan))
export const paid=(plan:Pick3)=>plan[2].meeting?undefined:recipes.find(r=>r.test(plan))
/** Why one pair was paid over another. A signature pair replaces the tag matches and any pair below it. */
export function overlap(plan:Pick3):string{
 const [first,next]=qualifying(plan)
 // Two matching cards are always part of three, which needs no explaining.
 if(!first?.parts||!next)return ''
 return first.name+' pays. '+next.name+' also fits, but only one pair pays each turn'+(next.discount>first.discount?', so its −1 stamina is lost':'')+'.'
}
/** Card-width names, for ribbons that share a photo with the place. */
const brief:Record<string,string>={'Taking the Fight to Them':'The Fight','National Audience':'National','Inbox Cleared':'Inbox','Retail Politics':'Retail','Ground Game':'Ground'}
export const shortPair=(name:string)=>brief[name]??name
