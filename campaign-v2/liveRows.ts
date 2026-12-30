// The night's seats, with the party rooms, holder and sitting member the coverage needs.
import {seats} from './data'
import {seatParty} from './partyColours'
import {ballotParty} from './sides'
import type {LiveRow} from './broadcast'
import type {House} from './house'
/** The ballot files Centre Alliance under another code than the count does. */
const same:Record<string,string>={CA:'XEN'}
export function liveRowsOf(rows:House['rows']):LiveRow[]{
 const room=(code:string,r:{name:string,state:string})=>code==='COA'?seatParty('COA',r,seats):code,mem=new Map(seats.map(s=>[s.n,s.mem]))
 return rows.map(r=>({name:r.name,state:r.state,winner:room(r.winner,r),runner:room(r.runner,r),margin:r.margin,held:same[ballotParty(r.name)]??ballotParty(r.name),mem:mem.get(r.name)??'',tpp:r.tpp,formal:r.formal,primary:r.primary}))
}
