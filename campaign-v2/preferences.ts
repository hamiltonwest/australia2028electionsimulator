// H3 · Preference Deals. On the evening of day 8, before early voting opens, the player sets their own
// how-to-vote card and may strike one preference deal. Deals change how other parties' cards treat Labor,
// in the home seat only, through the count engine's own how-to-vote support (D.htv, as the sandbox uses).
// Groups: 0 Labor, 1 Coalition, 2 Greens, 3 One Nation, 4 independent, 5 minor parties.
import {roll} from './trail.ts'

export const DEAL_DAY=8
export type Deal='open'|'greens'|'independent'|'onenation'|'labor'|'coalition'
/** Whose card it is and who they are fighting, as card groups. Left out for Labor, whose deals came first. */
export type Who={me:number,foe:number}
// `follow`: the H4 lift to how many voters follow your card and your partner's, set by your standing when the cards are printed.
export type Htv={o:number[],deal:Deal,follow?:number,who?:Who}
export type CardMix={o:number[],o0:number[],f:number,f0:number}
export type Overrides=Record<number,CardMix>
export type RivalDeal=Exclude<Deal,'open'>|null

/** Share of each group's voters who follow its card before any deal (the sandbox's starting estimates). */
export const F0:Record<number,number>={0:.30,1:.45,2:.20,3:.10,4:.05,5:.10}

export type Terms={name:string,partner?:number,cost?:number,unity?:number,primary?:number,blurb:string,price:string}
const laborDeals:Partial<Record<Deal,Terms>>={
 open:{name:'Open Ticket',blurb:'No deal. Every card stays at its 2025 order.',price:'Nothing'},
 greens:{name:'Greens Swap',partner:2,primary:-.3,blurb:'You number the Greens 2nd. Their card puts Labor 2nd, and their booth workers lift how many Greens voters follow it from 20% to 35%.',price:'Some centre voters dislike it: −0.3 primary'},
 independent:{name:'Independent Swap',partner:4,cost:15,blurb:'You number the independent 2nd. Their card ranks Labor above the Coalition, and their volunteers lift how many of their voters follow it from 5% to 25%.',price:'15 Power to seal'},
 onenation:{name:'One Nation Exchange',partner:3,unity:-15,blurb:'You rank One Nation above the Greens. One Nation’s card puts Labor ahead of the Coalition, but the Greens answer with an open card and stop recommending Labor.',price:'Unity −15 and a bad headline'}
}

// ── Deals for every other party ──
const ids:Exclude<Deal,'open'>[]=['labor','coalition','greens','onenation','independent']
const short=['Labor','Coalition','Greens','One Nation','Independent'],the=['Labor','the Coalition','the Greens','One Nation','the independent'],own=['Labor’s','the Coalition’s','the Greens’','One Nation’s','the independent’s']
const cap=(t:string)=>t[0].toUpperCase()+t.slice(1)
/** Who each group finds easiest to deal with, first to last. */
const affinity=[[2,4,3,1],[3,4,0,2],[0,4,1,3],[1,4,0,2],[0,2,1,3]]
/** The three groups a player can deal with. The main rival is never one: their card goes unread in a final two against you. */
export function partners({me,foe}:Who):{friend:number,neutral?:number,cross:number}{
 const [friend,neutral,cross]=affinity[me].filter(j=>j!==foe)
 // With only one party left that would take a call, there is no second swap to offer.
 return cold(me,neutral)?{friend,cross:neutral}:{friend,neutral,cross}
}
/** Labor and the Greens put One Nation last, and One Nation does the same to them. A deal between them is a scandal, never a swap. */
const cold=(a:number,b:number)=>a===3&&(b===0||b===2)||b===3&&(a===0||a===2)
/** How many of the partner's voters follow a scandalous deal. Between sworn opponents, half tear the card up. */
const crossFollow=(me:number,c:number)=>cold(me,c)?F0[c]/2:F0[c]+.02
const role=(who:Who,deal:Deal)=>{const p=partners(who),j=ids.indexOf(deal as Exclude<Deal,'open'>);return j===p.friend?'friend':j===p.neutral?'neutral':j===p.cross?'cross':undefined}
const pc=(x:number)=>Math.round(x*100)+'%'
/** The deals on the table, in order: an open ticket, a friend, a neutral party and a rival's friend. */
export function dealsFor(who?:Who):[Deal,Terms][]{
 if(!who)return (['open','greens','independent','onenation'] as const).map(k=>[k,laborDeals[k]!])
 const {friend:f,neutral:n,cross:c}=partners(who)
 return [['open',laborDeals.open!],
  [ids[f],{name:short[f]+' Swap',partner:f,primary:-.3,blurb:`You number ${the[f]} 2nd. ${cap(own[f])} card puts you 2nd, and their booth workers lift how many of their voters follow it from ${pc(F0[f])} to ${pc(F0[f]+.15)}.`,price:'Some centre voters dislike it: −0.3 primary'}],
  ...(n===undefined?[]:[[ids[n],{name:short[n]+' Swap',partner:n,cost:15,blurb:`You number ${the[n]} 2nd. ${cap(own[n])} card ranks you above ${the[who.foe]}, and their volunteers lift how many of their voters follow it from ${pc(F0[n])} to ${pc(F0[n]+.2)}.`,price:'15 Power to seal'}] as [Deal,Terms]]),
  [ids[c],{name:short[c]+' Exchange',partner:c,unity:-15,blurb:`You rank ${the[c]} above ${the[f]}. ${cap(own[c])} card puts you ahead of ${the[who.foe]}, but ${own[f]} card goes open and stops recommending you.${cold(who.me,c)?` Half of ${own[c]} usual followers tear it up.`:''}`,price:'Unity −15 and a bad headline'}]]
}
export const dealOf=(deal:Deal,who?:Who)=>dealsFor(who).find(([k])=>k===deal)?.[1]
/** Does this order of Labor's card meet the deal's terms? */
export function honours(deal:Deal,o:number[],who?:Who){
 if(who){const r=role(who,deal),p=partners(who);return deal==='open'||(r==='cross'?o.indexOf(p.cross)<o.indexOf(p.friend):!!r&&o[0]===ids.indexOf(deal as Exclude<Deal,'open'>))}
 if(deal==='greens')return o[0]===2
 if(deal==='independent')return o[0]===4
 if(deal==='onenation')return o.indexOf(3)<o.indexOf(2)
 return true
}
/** Move the partner into the place the deal needs, keeping everything else in order. */
export function honour(deal:Deal,o:number[],who?:Who){
 if(honours(deal,o,who))return o
 const partner=dealOf(deal,who)!.partner!
 if(who?role(who,deal)==='cross':deal==='onenation'){const r=o.filter(j=>j!==partner),g=r.indexOf(who?partners(who).friend:2);return [...r.slice(0,g),partner,...r.slice(g)]}
 return [partner,...o.filter(j=>j!==partner)]
}
const first=(j:number,o:number[])=>[j,...o.filter(x=>x!==j)]
/** With Labor at the top, then the rest in the card's own order. */
const laborFirst=(o:number[])=>[0,...o.filter(j=>j!==0)]
const coalitionFirst=(o:number[])=>[1,...o.filter(j=>j!==1)]

/** H4 · Booth coverage. Each area's standing (0–3) puts volunteers at its booths: standing 0 costs 4 points of follow, standing 3 adds 6.
 Averaged over the seat's areas, rounded to whole points. */
export function followFrom(standing:number[],areas:number){
 if(!areas)return 0
 let sum=0
 for(let k=0;k<areas;k++)sum+=-.04+(standing[k]??0)*(.1/3)
 return Math.round(sum/areas*100)/100
}
/** The rival answers the morning after. Seeded, so a replay sees the same reply. */
export function rivalReply(seed:number,deal:Deal,who?:Who):RivalDeal{
 const r=roll(seed,'htv-rival',0)
 if(who){
  // The main rival turns to the friendliest group you have not signed.
  const left=affinity[who.foe].filter(j=>j!==who.me&&ids[j]!==deal&&!cold(who.foe,j))
  return left.length&&r<(deal==='open'?.45:.6)?ids[left[0]]:null
 }
 if(deal==='onenation')return r<.6?'independent':null
 return r<(deal==='open'?.45:.6)?'onenation':null
}

/** The cards in the home seat once the deals are done. `defaults` is engine.htvDefault(data); `follow` lifts the player's and partner's follow rates (H4). */
export function overrides(htv:Htv,defaults:Record<number,number[]>,rival:RivalDeal):Overrides{
 const follow=htv.follow??0
 const out:Overrides={}
 const set=(e:number,o:number[],f:number)=>{out[e]={o,o0:defaults[e],f:Math.max(0,Math.min(1,f)),f0:F0[e]}}
 if(htv.who){
  const {me,foe}=htv.who,p=partners(htv.who),r=role(htv.who,htv.deal),j=ids.indexOf(htv.deal as Exclude<Deal,'open'>)
  set(me,htv.o,F0[me]+follow)
  if(r==='friend')set(j,first(me,defaults[j]),F0[j]+.15+follow)
  if(r==='neutral')set(j,first(me,defaults[j]),F0[j]+.2+follow)
  if(r==='cross'){set(j,first(me,defaults[j]),crossFollow(me,j)+follow);set(p.friend,defaults[p.friend],0)}
  if(rival){const k=ids.indexOf(rival as Exclude<Deal,'open'>);set(k,first(foe,defaults[k]),F0[k]+.2)}
  return out
 }
 set(0,htv.o,F0[0]+follow)
 if(htv.deal==='greens')set(2,laborFirst(defaults[2]),.35+follow)
 if(htv.deal==='independent')set(4,laborFirst(defaults[4]),.25+follow)
 if(htv.deal==='onenation'){set(3,laborFirst(defaults[3]),.12+follow);set(2,defaults[2],0)}
 if(rival==='onenation')set(3,coalitionFirst(defaults[3]),.3)
 if(rival==='independent')set(4,coalitionFirst(defaults[4]),.25)
 return out
}
/** The morning's news of the rival's deal. */
export function rivalNewsOf(rival:Exclude<RivalDeal,null>,who?:Who){
 if(!who)return laborNews[rival]!
 const j=ids.indexOf(rival as Exclude<Deal,'open'>)
 return {line:`${cap(the[who.foe])} and ${the[j]} swap preferences`,text:`${cap(own[j])} card now puts ${the[who.foe]} above you, and their volunteers will push it at every booth.`}
}
/** How a group is named mid-sentence. */
export const groupName=(j:number)=>the[j]
const laborNews:Partial<Record<Deal,{line:string,text:string}>>={
 onenation:{line:'Coalition and One Nation swap preferences',text:'One Nation’s card now puts the Coalition 2nd and its volunteers will push it at every booth.'},
 independent:{line:'Coalition strikes a deal with the independent',text:'The independent’s card now ranks the Coalition above Labor.'}
}
