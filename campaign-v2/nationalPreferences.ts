import type {Party} from './federalAI.ts'
import {DEAL_DAY,F0,honour,honours,type Deal,type Htv,type Overrides,type Terms} from './preferences.ts'
import {roll} from './trail.ts'

export type Defaults=Record<number,number[]>
export type NationalTicket=Pick<Htv,'deal'|'o'>
export type NationalPolicy={htv:Overrides,dLG:number,dCoa:number,shift:number}
export const leaderGroups=(party:Party)=>party==='ALP'?{me:0,foe:1}:{me:1,foe:0}
export const naturalDeal=(party:Party)=>party==='ALP'?'greens':'onenation'
const partnerName=(deal:Deal)=>deal==='greens'?'Greens':'One Nation'
export const strategyName=(deal:Deal)=>deal==='open'?'Open Ticket':partnerName(deal)+' Swap'
const partner=(deal:Deal)=>deal==='greens'?2:3
const follow=(deal:Deal,friendly:boolean)=>friendly?F0[partner(deal)]+.05:.03
const price=(friendly:boolean)=>friendly?.1:1.1

export function nationalDeals(party:Party):[Deal,Terms][]{
 const friend=naturalDeal(party),cross=friend==='greens'?'onenation':'greens'
 const offer=(deal:Deal):[Deal,Terms]=>{
  const friendly=deal===friend,name=partnerName(deal),id=partner(deal)
  const promise=friendly?'Number '+name+' second.':'Rank '+name+' above '+partnerName(friend)+'.'
  return [deal,{name:strategyName(deal),partner:id,blurb:promise+' They recommend you second. '+Math.round(100*follow(deal,friendly))+'% of their voters follow the deal.'+(friendly?'':' The agreement blocks your rival’s usual swap.'),
   price:'Voter backlash · −'+price(friendly).toFixed(1)+' national swing points'}]
 }
 return [['open',{name:'Open Ticket',blurb:'Set your own order without a pact. Other parties keep their usual recommendations until your rival responds.',price:'No backlash'}],offer(friend),offer(cross)]
}

// Keep only the player's order and deal in the save. Derive all rates, costs and the reply again on replay.
export function nationalPolicy(party:Party,ticket:NationalTicket,defaults:Defaults,seed?:number){
 const policy:NationalPolicy={htv:{},dLG:0,dCoa:0,shift:0}
 function apply(side:Party,{deal,o}:NationalTicket){
  const who=leaderGroups(side),me=who.me
  if(!['open','greens','onenation'].includes(deal)||!Array.isArray(o)||o.length!==defaults[me].length||
    new Set(o).size!==o.length||!o.every(j=>defaults[me].includes(j))||!honours(deal,o,who))throw Error('Invalid national preference card')
  if(o.join()!==defaults[me].join())policy.htv[me]={o,o0:defaults[me],f:F0[me],f0:F0[me]}
  if(deal==='open')return
  const j=partner(deal),friendly=deal===naturalDeal(side)
  policy.htv[j]={o:[me,...defaults[j].filter(k=>k!==me)],o0:defaults[j],f:follow(deal,friendly),f0:F0[j]}
  policy.shift+=price(friendly)*(me===0?-1:1)
  // In non-classic final pairs, shift the residual Labor/Green or Coalition flows towards the partner.
  if(me===0)policy.dLG=friendly?.01:-.01
  else policy.dCoa=friendly?.01:-.01
 }
 apply(party,ticket)
 const rival:Party=party==='ALP'?'COA':'ALP',other=naturalDeal(rival)
 const reply:Deal=seed!==undefined&&ticket.deal!==other&&roll(seed,'national-htv',DEAL_DAY)<(ticket.deal==='open'?.45:.6)?other:'open'
 if(reply!=='open'){
  const who=leaderGroups(rival)
  apply(rival,{deal:reply,o:honour(reply,defaults[who.me],who)})
 }
 return {policy,reply} as const
}
