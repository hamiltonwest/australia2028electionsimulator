import {byId,type Edition} from './catalogue.ts'
import {leadersOf,homes,type SeatName} from '../progress.ts'
import {leaders,type Leader} from '../calendar.ts'
import type {Profile} from './profile.ts'

export const nationalId=(party:'ALP'|'COA')=>party==='ALP'?'leader:anthony_albanese':'leader:angus_taylor'
export const leaderId=(id:Leader)=>(leaders[id].grade==='V'?'vault:':'leader:')+id
export function canUse(album:Profile|null,id:string){
 return id==='leader:campaign_manager'||!!(album?.owned.has(id)&&byId.get(id)?.adapted)
}
export function homeReady(album:Profile|null,seat:SeatName){
 return canUse(album,'candidate:'+homes[seat])&&leadersOf(seat).some(l=>canUse(album,leaderId(l)))
}
export function packName(c:Edition){
 return c.pool+' '+(c.kind==='candidate'?'Candidate':c.kind==='leader'?'Leadership':'Vault')+' Pack'
}
