import {daily} from './days.ts'
import {leaders,type Leader} from './calendar.ts'
import {type Nominee} from './nominees.ts'

export const homes={Dickson:'ali_france',Grayndler:'anthony_albanese',Rankin:'jim_chalmers',Sydney:'tanya_plibersek',Corio:'richard_marles'} as const
export type SeatName=keyof typeof homes
/** Corio is only in the beta, with its own map and stops. */
export const seatNames=(Object.keys(homes) as SeatName[]).filter(s=>daily||s!=='Corio')
export const incumbent='anthony_albanese'
export const progressKey='campaign_v2_career_1'
type StoragePort=Pick<Storage,'getItem'|'setItem'>
type Progress={members:Nominee[],leaders:Leader[],vault:Leader[]}
function read(store:StoragePort,key:string){
 try{return JSON.parse(store.getItem(key)??'null')}catch{return null}
}
function list(value:unknown):string[]{return Array.isArray(value)?value.filter(x=>typeof x==='string'):[]}
export function progress(store:StoragePort):Progress{
 const saved=read(store,progressKey)
 const owned=read(store,'es2028_campaign_cards_v1')?.owned
 const history=read(store,'es2028_campaign_hof_v1')
 const wins=new Set(list(saved?.leaders))
 if(Array.isArray(history))for(const result of history){
  if(result?.gov===true&&!result.ab&&result.party==='ALP')wins.add(result.leader)
 }
 const ids=Object.keys(leaders) as Leader[]
 const unlocked=ids.filter(id=>leaders[id].grade!=='V'&&wins.has(id))
 const vault=ids.filter(id=>leaders[id].grade==='V'&&owned?.[id])
 const members=seatNames.map(s=>homes[s]).filter(id=>list(saved?.members).includes(id))
 // The original Hall of Fame rolls over after 60 games.
 if(unlocked.some(id=>!list(saved?.leaders).includes(id))){
  try{store.setItem(progressKey,JSON.stringify({members,leaders:unlocked}))}catch{/* use the imported results this session */}
 }
 return {members,leaders:unlocked,vault}
}
export function eligible(p:Progress,seat:SeatName,member:Nominee,leader:Leader){
 return (member===homes[seat]||p.members.includes(member)||p.vault.some(id=>id===member))&&
 (leader===incumbent||p.leaders.includes(leader)||p.vault.includes(leader))
}
export function recordSeat(store:StoragePort,seat:SeatName,member:Nominee,won:boolean){
 if(!won||homes[seat]!==member)return
 const {members,leaders}=progress(store)
 if(!members.includes(member))store.setItem(progressKey,JSON.stringify({members:[...members,member],leaders}))
}
