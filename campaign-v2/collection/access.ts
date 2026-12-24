import {byId,type Edition} from './catalogue.ts'
import {leadersOf,suits,homes,type SeatName} from '../progress.ts'
import {leaders,type Leader} from '../calendar.ts'
import {partyOf} from '../service.ts'
import type {Profile} from './profile.ts'

export const nationalId=(party:'ALP'|'COA')=>party==='ALP'?'leader:anthony_albanese':'leader:angus_taylor'
export const leaderId=(id:Leader)=>(leaders[id].grade==='V'?'vault:':'leader:')+id
export function canUse(album:Profile|null,id:string){
 return id==='leader:campaign_manager'||!!(album?.owned.has(id)&&byId.get(id)?.adapted)
}
// Default leaders stay first. A Nationals candidate can also use the Coalition leader.
// Independents may use an adviser from their own pool or the free campaign manager.
const roster=Object.keys(leaders) as Leader[]
const byParty=new Map<string,Leader[]>()
export function localLeaders(seat:string,guest?:string):Leader[]{
 const party=partyOf(seat)
 const group=party==='ALP'&&guest?guest:party
 const key=party+'/'+group
 const cached=byParty.get(key)
 if(cached)return cached
 const defaults=group===party?leadersOf(seat):[]
 const options=roster.filter(id=>leaders[id].grade==='V'
  ?party==='ALP'?leaders[id].party===group:suits(seat,id)
  :leaders[id].party===group&&id!=='campaign_manager')
 const result=[...new Set([...defaults,...options])]
 byParty.set(key,result)
 return result
}
export function homeReady(album:Profile|null,seat:SeatName){
 return canUse(album,'candidate:'+homes[seat])&&localLeaders(seat).some(l=>canUse(album,leaderId(l)))
}
export function packName(c:Edition){
 return c.pool+' '+(c.kind==='candidate'?'Candidate':c.kind==='leader'?'Leadership':'Vault')+' Pack'
}
