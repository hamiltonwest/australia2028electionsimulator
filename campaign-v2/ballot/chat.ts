// What your own staff text each other while the votes are counted. They're invented. Colleagues are never quoted.
import type {Room} from '../partyRoom'
import {last} from '../partyRoomParts'
import {staffOf} from '../spill/names'
import {roll} from '../trail'
export type From='mel'|'dan'|'kaz'|'dia'|'me'
export type Text={/** How far through the count it arrives, from 0 to 1. Above 1 is after the doors open. */p:number,from:From,t:string,/** Reactions. */r?:string}
export type Tally={yes:number,no:number,left:number}
/** The numbers on air at each point. They come from people texting out of the room, so they can be one or two out until the doors open. */
export function leaks(r:Room){
 const {yes,no}=r.over!,n=yes+no,order:boolean[]=[];let y=yes,x=no
 // A fixed shuffle that keeps it close for as long as it can.
 while(y+x){const want=y/(y+x)>=.5,flip=(order.length*7+r.seed)%5<2,v=!!y&&(!x||(flip?!want:want));order.push(v);if(v)y--;else x--}
 return [0,.12,.24,.36,.49,.62,.75,.87].map((p,i):Tally=>{const k=Math.round(p*n),a=order.slice(0,k).filter(Boolean).length,w=i&&i<7?Math.round(roll(r.seed,'leak-air',i)*4-2):0,q=Math.max(0,Math.min(k,a+w));return {yes:q,no:k-q,left:n-k}})
}
export function texts(r:Room,hour:string):Text[]{
 const o=r.over!,air=leaks(r),n=r.cast.voters,l=last(r.cast.leader.name),me=last(r.cast.challenger.name),won=o.kind==='won',kaz=staffOf(r).kaz.first,dan=staffOf(r).dan.first,one=(k:string,...a:string[])=>a[Math.floor(roll(r.seed,'text-'+k,0)*a.length)],say=(t:Tally)=>t.yes===t.no?t.yes+' each':t.yes>t.no?t.yes+' to '+t.no+'. us first':t.no+' to '+t.yes+'. not us first'
 if(o.unopposed)return [{p:0,from:'mel',t:'Doors are shut. That was quick'},{p:.1,from:'dan',t:'nobody else has put their hand up??'},{p:.3,from:'mel',t:l+' has pulled out. There’s nobody to vote against'},{p:1.1,from:'mel',t:'Unopposed. UNOPPOSED',r:'♥ 4'},{p:1.2,from:'kaz',t:'can i tell people. i’ve told people'},{p:1.3,from:'me',t:one('un','I’m going out there','give me a second, then I’m going out')}]
 return [
  {p:0,from:'dia',t:one('a','I’ve told your '+hour+' you’re “in with the dentist”','I’ve moved your whole day. If this goes badly you have a very free day','Car’s out the front in case. Also in case not'),r:'Ha 3'},
  {p:0,from:'me',t:one('b','did everyone turn up','how many went in','are the doors shut')},
  {p:0,from:'mel',t:one('c',(n-2)+'. Then '+n+'. Two of them were in the wrong room','All '+n+'. One’s got a sandwich','All '+n+'. I counted twice because the first time I got '+(n+1))},
  {p:.05,from:'dan',t:one('d','Nine cameras. One bloke’s brought a ladder','Nine reporters, nine different numbers','A reporter just asked if I’m nervous. I said I’m a professional. I’m sitting on the floor')},
  {p:.12,from:'mel',t:one('e','One of them kept a phone. First pile’s in','Someone’s texting out of there. First pile’s in','I’ve got a source. The source is in the toilets')},
  {p:.13,from:'mel',t:say(air[1])},
  {p:.24,from:'kaz',t:one('f','the whole electorate office is standing up. nobody knows why. we just are','mrs tran from the bakery is here. she’s brought a tray. she won’t say what for','we’ve got it on the big telly. someone’s crying already and nothing’s happened'),r:'!! 4'},
  {p:.36,from:'mel',t:say(air[3])},
  {p:.37,from:'dan',t:one('g','the telly has it different','telly’s two out. don’t look at the telly','the networks are all wrong in different directions')},
  {p:.49,from:'dia',t:one('h','I’ve stopped breathing through my nose','I’ve reorganised the stationery cupboard','Is it normal to hear your own ears')},
  {p:.5,from:'me',t:one('i','what are they saying in there','can you hear anything','is that good')},
  {p:.62,from:'mel',t:say(air[5])+'. '+air[5].left+' to go'},
  {p:.75,from:'dan',t:one('j','DOOR HANDLE MOVED','THE DOOR MOVED','somebody just came out!!')},
  {p:.76,from:'dan',t:one('k','false alarm. someone wanted the loo','false alarm. cleaner','it was me. I leaned on it'),r:'Ha 4'},
  {p:.87,from:'mel',t:one('m','They’ve gone very quiet','That’s the last pile. They’re checking it','They’re counting it again')},
  {p:.88,from:'kaz',t:'quiet good or quiet bad'},
  {p:1.1,from:'mel',t:String(o.yes),r:won?'♥ 4':undefined},
  won?{p:1.12,from:'mel',t:one('w',o.yes+'. That’s '+o.yes,'we did it','I need to sit down. I am sitting down')}:{p:1.12,from:'mel',t:one('w2',(o.no)+' for '+l+'. I’m so sorry','it’s not enough. '+o.no+' for '+l)},
  won?{p:1.2,from:'kaz',t:'WHAT DOES THAT MEAN IS THAT GOOD'}:{p:1.2,from:'kaz',t:'mrs tran says you did well. she’s wrapping the tray back up'},
  won?{p:1.3,from:'dia',t:one('x','It means I’m cancelling the dentist','It means your diary just got worse','It means you’re the leader, '+kaz)}:{p:1.3,from:'dia',t:one('y','I’ll bring the car round the back','Your afternoon’s clear. All of it','I’ve kept your seat on the early flight')},
  {p:1.4,from:'me',t:won?one('z','I’m coming out. straighten your tie '+dan,'okay. okay. I’m going out there','tell nobody I had to sit down'):one('z2','thank you. all of you. go home','I’m fine. is there any of that tray left','front door please. not the back')}]
}
export const cast=(r:Room):Record<Exclude<From,'me'>,[name:string,mark:string,colour:string]>=>{const s=staffOf(r),f=(k:'mel'|'dan'|'kaz'|'dia',c:string):[string,string,string]=>[s[k].first,s[k].first[0]+s[k].last[0],c];return {mel:f('mel','#2f6f5b'),dan:f('dan','#8a4b2a'),kaz:f('kaz','#7a6a22'),dia:f('dia','#8a3f5c')}}
