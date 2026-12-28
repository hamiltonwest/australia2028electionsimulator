// What you've achieved in the party room. Kept with the other achievements, so a profile transfer carries it.
import type {Challenger} from './nationalLeaders.ts'
import {tally,jobsGiven,type Room} from './partyRoom.ts'
const KEY='campaign_v2_achievements'
type Store=Record<string,{seed:number,seat:string,when:string}>
const read=():Store=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}}
export const seals:Record<string,{name:string,detail:string}>={
 spill:{name:'New Leader',detail:'Win a leadership ballot'},comeback:{name:'Back from Nowhere',detail:'Win after trailing at the end of round three'},mandate:{name:'Overwhelming Mandate',detail:'Win with two thirds of the room'},
 quiet:{name:'Not a Whisper',detail:'Win without a leak'},clean:{name:'No Favours',detail:'Win without promising a job'},outsider:{name:'From the Outside',detail:'Win from outside the leader’s faction'},authentic:{name:'By the Book',detail:'Win under the party’s real rules'},country:{name:'Win the Country',detail:'Win the party, then the election'}}
export function award(ids:string[],seed:number,seat:string){
 const s=read(),fresh=ids.filter(id=>!s['room:'+id]);for(const id of fresh)s['room:'+id]={seed,seat,when:new Date().toISOString().slice(0,10)}
 try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}
 return fresh
}
export const owned=(id:string)=>!!read()['room:'+id]
/** Winning an election as this leader lets you start as them from then on. */
export const canLead=(id:Challenger)=>owned('led:'+id)
export function earned(r:Room,behindAtThree:boolean){
 if(r.over?.kind!=='won'||r.cast.id==='test')return []
 const out=['spill'];if(behindAtThree)out.push('comeback');if(r.over.yes/r.cast.voters>=(r.era!==undefined?2/3:.75))out.push('mandate');if(!r.leaked.length)out.push('quiet');if(!jobsGiven(r))out.push('clean');if(r.cast.challenger.faction!==r.cast.leader.faction)out.push('outsider');if(r.rules==='authentic')out.push('authentic')
 return out
}
export const trailing=(r:Room)=>{const t=tally(r);return t.yours<t.rival}
