import {cards,pool,type Edition} from './catalogue.ts'
import {canUse,leaderId,nationalId,localLeaders} from './access.ts'
import type {Nominee} from '../nominees.ts'
import {partyOf} from '../service.ts'
import {type SeatName} from '../progress.ts'
import type {Leader} from '../calendar.ts'
import type {Profile} from './profile.ts'

export const shelves={
 candidate:['VIC','NSW','QLD','WA','SA','TAS','ACT','NT'],
 leader:['ALP','LIB','NAT','GRN','ONP','IND'],
 vault:['ALP','LIB','NAT','GRN','KAP','DEM']
}
export const titles:Record<string,string>={VIC:'Victoria',NSW:'New South Wales',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',TAS:'Tasmania',ACT:'Australian Capital Territory',NT:'Northern Territory',ALP:'Labor',LIB:'Liberal',NAT:'Nationals',GRN:'Greens',ONP:'One Nation',IND:'Independents',KAP:'Katter’s Australian Party',DEM:'Australian Democrats'}
export type Ticket={party:'ALP'|'COA'}|{seat:SeatName,leader:Leader,nominee?:Nominee}
const locals=cards.filter(c=>c.kind==='candidate')
export function ticketFor(c:Edition,album:Profile):Ticket|undefined{
 if(!c.adapted)return
 if(c.kind==='vault'){
  const leader=c.person as Leader
  const matches=locals.filter(x=>x.seat&&partyOf(x.seat)===c.pool&&localLeaders(x.seat).includes(leader))
  const home=matches.find(x=>album.owned.has(x.id))
  if(home)return {seat:home.seat as SeatName,leader}
  // A Legend can fill both roles. The existing guest rule supports parties without a current MP.
  const seat=(matches[0]?.seat??'Corio') as SeatName
  if(localLeaders(seat,c.party).includes(leader))return {seat,leader,nominee:c.person as Nominee}
  return
 }
 if(c.seat){
  const leader=localLeaders(c.seat).find(id=>canUse(album,leaderId(id)))
  if(leader)return {seat:c.seat as SeatName,leader}
  return
 }
 for(const party of ['ALP','COA'] as const)if(c.id===nationalId(party))return {party}
 const leader=c.person as Leader
 const seat=locals.find(x=>x.seat&&album.owned.has(x.id)&&
  localLeaders(x.seat).includes(leader))?.seat
 if(seat)return {seat:seat as SeatName,leader}
}
export function stock(kind:keyof typeof shelves,key:string,album:Profile){
 const editions=pool(kind,key)
 const missing=editions.filter(c=>!album.owned.has(c.id))
 const playable=missing.filter(c=>ticketFor(c,album))
 const archival=missing.filter(c=>!c.adapted)
 return {kind,key,editions,missing,playable,archival}
}
