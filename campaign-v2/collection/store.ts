import {alsoUnlocks,byId,cards,pool,type Edition} from './catalogue.ts'
import {canUse,leaderId,nationalId,localLeaders} from './access.ts'
import type {Nominee} from '../nominees.ts'
import {legends} from './legends.ts'
import {stands} from '../guests.ts'
import {type SeatName} from '../progress.ts'
import type {Leader} from '../calendar.ts'
import type {Profile} from './profile.ts'

export const shelves=['VIC','NSW','QLD','WA','SA','TAS','ACT','NT']
export const titles:Record<string,string>={VIC:'Victoria',NSW:'New South Wales',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',TAS:'Tasmania',ACT:'Australian Capital Territory',NT:'Northern Territory',ALP:'Labor',LIB:'Liberal',NAT:'Nationals',GRN:'Greens',ONP:'One Nation',IND:'Independents',KAP:'Katter’s Australian Party',DEM:'Australian Democrats'}
export type Ticket={party:'ALP'|'COA'}|{seat:SeatName,leader:Leader,nominee?:Nominee}
const locals=cards.filter(c=>c.kind==='candidate'&&!c.hidden)
export function ticketFor(c:Edition,album:Profile):Ticket|undefined{
 if(!c.adapted)return
 if(c.home){
  // A former member stands in one of their party's seats, led by someone you have.
  for(const x of locals)if(stands(x.seat!,c.person)){
   const leader=localLeaders(x.seat!).find(id=>canUse(album,leaderId(id)))
   if(leader)return {seat:x.seat as SeatName,leader,nominee:c.person as Nominee}
  }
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
 // The same person can also stand, so a Legend is always playable.
 const also=byId.get(alsoUnlocks(c.person)??'')
 if(c.hidden&&also?.home&&album.owned.has(also.id))for(const x of locals)if(stands(x.seat!,c.person)&&localLeaders(x.seat!).includes(leader))return {seat:x.seat as SeatName,leader,nominee:c.person as Nominee}
}
/** What a state's pack can hold from that state. The other slots draw from the whole country. */
export function stock(key:string,album:Profile){
 const editions=[...pool('candidate',key),...pool('leader',key)]
 const missing=editions.filter(c=>!album.owned.has(c.id))
 return {key,editions,missing,playable:missing.filter(c=>ticketFor(c,album))}
}
/** Nothing left to find in any pack. */
export const allFound=(album:Profile)=>cards.every(c=>album.owned.has(c.id))&&legends.every(l=>album.legends.has(l.key))
