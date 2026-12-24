import {daily} from './days.ts'
import {leaders,originalLeaders,type Leader} from './calendar.ts'
import {type Nominee} from './nominees.ts'
import {memberSeats,otherSeats} from './members.ts'
import {sideOf} from './sides.ts'
import {partyOf} from './service.ts'

/** Every seat that can be played, with its sitting member or Labor candidate. A seat joins once check-seat.mjs passes it. */
export const homes={Dickson:'ali_france',Grayndler:'anthony_albanese',Rankin:'jim_chalmers',Sydney:'tanya_plibersek',Corio:'richard_marles',
 // Wave 1, 23 December 2026
 Lilley:'anika_wells',McMahon:'chris_bowen',Hunter:'dan_repacholi',Hotham:'clare_oneil',Bendigo:'lisa_chesters',
 Hindmarsh:'mark_butler',Brand:'madeleine_king',Lyons:'rebecca_white',Fenner:'andrew_leigh',Lingiari:'marion_scrymgour',
 ...memberSeats,...otherSeats} as const satisfies Record<string,Nominee>
export type SeatName=keyof typeof homes
/** The standard game keeps its four seats. */
const standardSeats=['Dickson','Grayndler','Rankin','Sydney']
export const seatNames=(Object.keys(homes) as SeatName[]).filter(s=>daily||standardSeats.includes(s))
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
 const ids=Object.keys(originalLeaders) as Leader[]
 const unlocked=ids.filter(id=>leaders[id].grade!=='V'&&wins.has(id))
 const vault=ids.filter(id=>leaders[id].grade==='V'&&owned?.[id])
 const members=seatNames.map(s=>homes[s]).filter(id=>list(saved?.members).includes(id))
 // The original Hall of Fame rolls over after 60 games.
 if(unlocked.some(id=>!list(saved?.leaders).includes(id))){
  try{store.setItem(progressKey,JSON.stringify({members,leaders:unlocked}))}catch{/* use the imported results this session */}
 }
 return {members,leaders:unlocked,vault}
}
/** The leaders any candidate of the seat's party can run under. A campaign without a party leader has a campaign manager. */
export function leadersOf(seat:string):Leader[]{
 const party=partyOf(seat)
 return party==='ALP'?[incumbent]:party==='LIB'?['angus_taylor']:party==='NAT'?['matt_canavan','angus_taylor']:party==='GRN'?['david_shoebridge']:party==='ON'?['pauline_hanson']:['campaign_manager']
}
/** The side a card's party belongs to. */
const sideOfCard=(party:string)=>['LNP','LIB','NAT','CLP'].includes(party)?'COA':party==='ONP'?'ON':party==='CA'?'XEN':party
export const suits=(seat:string,leader:Leader)=>sideOfCard(leaders[leader].party)===sideOf(seat)||leadersOf(seat).includes(leader)
export function eligible(p:Progress,seat:SeatName,member:Nominee,leader:Leader){
 const labor=sideOf(seat)==='ALP'
 return (member===homes[seat]||labor&&p.members.includes(member)||p.vault.some(id=>id===member)&&(labor||suits(seat,member as Leader)))&&
 (leadersOf(seat).includes(leader)||labor&&p.leaders.includes(leader)||p.vault.includes(leader)&&(labor||suits(seat,leader)))
}
export function recordSeat(store:StoragePort,seat:SeatName,member:Nominee,won:boolean){
 if(!won||homes[seat]!==member)return
 const {members,leaders}=progress(store)
 if(!members.includes(member))store.setItem(progressKey,JSON.stringify({members:[...members,member],leaders}))
}
