import {byId,type Edition} from './catalogue.ts'
import {leadersOf,homes,type SeatName} from '../progress.ts'
import {isLegend} from '../vault.ts'
import {holds} from '../guests.ts'
import {leaders,type Leader} from '../calendar.ts'
import {partyOf} from '../service.ts'
import {foundIn,seriesOf} from './series.ts'
import type {Profile} from './profile.ts'

export const nationalId=(party:'ALP'|'COA')=>party==='ALP'?'leader:anthony_albanese':'leader:angus_taylor'
export const leaderId=(id:Leader)=>'leader:'+id
export function canUse(album:Profile|null,id:string){
 return id==='leader:campaign_manager'||!!(album?.owned.has(id)&&byId.get(id)?.adapted)
}
// Default leaders stay first. A Nationals candidate can also use the Coalition leader.
// Independents may use an adviser from their own pool or the free campaign manager.
const roster=Object.keys(leaders) as Leader[]
const byParty=new Map<string,Leader[]>()
export function localLeaders(seat:string):Leader[]{
 const party=partyOf(seat),cached=byParty.get(party)
 if(cached)return cached
 // Former Coalition leaders can lead either Coalition party. Democrats, who hold no seat, can lead an independent.
 const options=roster.filter(id=>isLegend(id)?holds(seat,leaders[id].party==='LNP'?'LIB':leaders[id].party):leaders[id].party===party&&id!=='campaign_manager')
 const result=[...new Set([...leadersOf(seat),...options])]
 byParty.set(party,result)
 return result
}
export function homeReady(album:Profile|null,seat:SeatName){
 return canUse(album,'candidate:'+homes[seat])&&localLeaders(seat).some(l=>canUse(album,leaderId(l)))
}
export function packName(c:Edition){
 const series=seriesOf(c.id),any=series&&foundIn(series)
 return c.hidden?'Vault Legend':any?'Any Pack':(c.state??c.pool)+' Pack'
}
