// Extensions, who to ring next, and what a phone call sounds like. Colleagues are described and never quoted.
import {gainOf,type Room} from '../partyRoom'
import type {Colleague} from '../partyRoster'
import {hearing} from '../partyRoomWords'
/** Everyone has their own four digits. */
export const extOf=(r:Room,id:string)=>String(4100+(r.cast.members.findIndex(m=>m.id===id)*37)%900)
export const byExt=(r:Room,ext:string)=>r.cast.members.find(m=>extOf(r,m.id)===ext)
/** Who is worth a call: organisers with people to bring, those waiting for you, and those close to deciding. */
export function suggested(r:Room){
 const x=(m:Colleague)=>r.minds[m.id]
 return r.cast.members.filter(m=>!x(m).said&&x(m).est>-45).map(m=>({m,n:(m.link==='organiser'?gainOf(r,m).length*4:0)+x(m).est*.6+(x(m).callback===r.round?40:0)+(x(m).wavered?18:0)-x(m).used.length*6})).sort((a,b)=>b.n-a.n).map(z=>z.m)
}
const last=(m:Colleague)=>m.name.split(' ').at(-1)!
const pickup=['picks up on the second ring.','lets it ring five times before picking up.','answers without saying hello.','answers in a whisper. There’s a meeting going on.','is walking somewhere fast. You can hear shoes on marble.','picks up, then shuts a door.','has the television on in the background, and turns it down.','answers from a car. Someone else is driving.','is eating a late meal and doesn’t hide it.','picks up before the phone has rung your end.','has you on speaker, then doesn’t.','sounds like they were expecting somebody else.','is between votes, and says there are two minutes.','says it’s fine, in the voice people use when it isn’t.','has a printer running behind them.','says to hold on. A kettle clicks off.']
const again=['picks up again. It’s a shorter hello this time.','says you’re persistent.','has been thinking since last time.']
const hash=(s:string)=>{let h=7;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
export function hello(r:Room,m:Colleague){
 const x=r.minds[m.id],n=last(m),list=x.used.length?again:pickup
 if(x.callback===r.round)return n+' was waiting for you to ring back, and '+(x.est>=8?'sounds glad you did.':'says so.')
 return n+' '+list[hash(m.id+r.round)%list.length]+' '+n+' '+(x.said?x.wavered?'said yes, and isn’t so sure now.':'is with you, and wants to know how it’s going.':hearing(m.traits[0],x.est))
}
const yes=['There’s a long breath out.','The line goes quiet. Then a pen clicks.','A door shuts at the other end.','A short laugh, and not an unkind one.','There’s a pause long enough to check if the line dropped.']
const no=['There’s a silence, and it isn’t the good kind.','The voice at the other end cools.','You can hear them choosing their words.','Somebody else has walked into the room, or so you’re told.']
const maybe=['They hear you out.','They ask you to say one part again.','They don’t say yes. They don’t hang up either.','You hear them writing something down.']
/** A line for how they took it, ahead of what the rules say happened. */
export const reaction=(key:string,kind:'yes'|'no'|'maybe')=>{const l={yes,no,maybe}[kind];return l[hash(key)%l.length]}
