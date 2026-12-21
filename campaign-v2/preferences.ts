// H3 · Preference Deals. On the evening of day 8, before early voting opens, the player sets their own
// how-to-vote card and may strike one preference deal. Deals change how other parties' cards treat Labor,
// in the home seat only, through the count engine's own how-to-vote support (D.htv, as the sandbox uses).
// Groups: 0 Labor, 1 Coalition, 2 Greens, 3 One Nation, 4 independent, 5 minor parties.
import {roll} from './trail.ts'

export const DEAL_DAY=8
export type Deal='open'|'greens'|'independent'|'onenation'
// `follow`: the H4 lift to how many voters follow your card and your partner's, set by your standing when the cards are printed.
export type Htv={o:number[],deal:Deal,follow?:number}
export type CardMix={o:number[],o0:number[],f:number,f0:number}
export type Overrides=Record<number,CardMix>
export type RivalDeal='onenation'|'independent'|null

/** Share of each group's voters who follow its card before any deal (the sandbox's starting estimates). */
export const F0:Record<number,number>={0:.30,1:.45,2:.20,3:.10,4:.05,5:.10}

export const deals:Record<Deal,{name:string,partner?:number,cost?:number,unity?:number,primary?:number,blurb:string,price:string}>={
 open:{name:'Open Ticket',blurb:'No deal. Every card stays at its 2025 order.',price:'Nothing'},
 greens:{name:'Greens Swap',partner:2,primary:-.3,blurb:'You number the Greens 2nd. Their card puts Labor 2nd, and their booth workers lift how many Greens voters follow it from 20% to 35%.',price:'Some centre voters dislike it: −0.3 primary'},
 independent:{name:'Independent Swap',partner:4,cost:15,blurb:'You number the independent 2nd. Their card ranks Labor above the Coalition, and their volunteers lift how many of their voters follow it from 5% to 25%.',price:'15 Power to seal'},
 onenation:{name:'One Nation Exchange',partner:3,unity:-15,blurb:'You rank One Nation above the Greens. One Nation’s card puts Labor ahead of the Coalition, but the Greens answer with an open card and stop recommending Labor.',price:'Unity −15 and a bad headline'}
}

/** Does this order of Labor's card meet the deal's terms? */
export function honours(deal:Deal,o:number[]){
 if(deal==='greens')return o[0]===2
 if(deal==='independent')return o[0]===4
 if(deal==='onenation')return o.indexOf(3)<o.indexOf(2)
 return true
}
/** Move the partner into the place the deal needs, keeping everything else in order. */
export function honour(deal:Deal,o:number[]){
 if(honours(deal,o))return o
 const partner=deals[deal].partner!
 if(deal==='onenation'){const r=o.filter(j=>j!==3),g=r.indexOf(2);return [...r.slice(0,g),3,...r.slice(g)]}
 return [partner,...o.filter(j=>j!==partner)]
}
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
/** The Coalition answers the morning after. Seeded, so a replay sees the same reply. */
export function rivalReply(seed:number,deal:Deal):RivalDeal{
 const r=roll(seed,'htv-rival',0)
 if(deal==='onenation')return r<.6?'independent':null
 return r<(deal==='open'?.45:.6)?'onenation':null
}

/** The cards in the home seat once the deals are done. `defaults` is engine.htvDefault(data); `follow` lifts the player's and partner's follow rates (H4). */
export function overrides(htv:Htv,defaults:Record<number,number[]>,rival:RivalDeal):Overrides{
 const follow=htv.follow??0
 const out:Overrides={}
 const set=(e:number,o:number[],f:number)=>{out[e]={o,o0:defaults[e],f:Math.max(0,Math.min(1,f)),f0:F0[e]}}
 set(0,htv.o,F0[0]+follow)
 if(htv.deal==='greens')set(2,laborFirst(defaults[2]),.35+follow)
 if(htv.deal==='independent')set(4,laborFirst(defaults[4]),.25+follow)
 if(htv.deal==='onenation'){set(3,laborFirst(defaults[3]),.12+follow);set(2,defaults[2],0)}
 if(rival==='onenation')set(3,coalitionFirst(defaults[3]),.3)
 if(rival==='independent')set(4,coalitionFirst(defaults[4]),.25)
 return out
}
export const rivalNews:Record<Exclude<RivalDeal,null>,{line:string,text:string}>={
 onenation:{line:'Coalition and One Nation swap preferences',text:'One Nation’s card now puts the Coalition 2nd and its volunteers will push it at every booth.'},
 independent:{line:'Coalition strikes a deal with the independent',text:'The independent’s card now ranks the Coalition above Labor.'}
}
