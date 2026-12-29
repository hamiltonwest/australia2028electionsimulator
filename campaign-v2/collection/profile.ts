import '../../assets/js/campaign-economy.js'
import {advance,validCareer,type Careers} from './mastery.ts'
import {draw} from './draw.ts'
import {costs} from './rewards.ts'
import {alsoUnlocks,byId,cards as catalogue,classic,honours,starters,pool} from './catalogue.ts'
import {payout,type Result} from './rewards.ts'
import {progressKey} from '../progress.ts'

type Records=Record<string,unknown>
export type PackKind='candidate'|'leader'|'vault'
export type Opening={kind:PackKind,key:string,serial:number,items:{id:string,dust:number}[],seal:number,total:number}
export type Wallet={allSeries?:boolean,secrets?:Records,betaMastery?:Careers,betaSerial?:number,betaCards?:string[],betaOpening?:Opening,owned:Records,dust:number,opened:number,bonusPacks:number,allPacks?:boolean,betaRewards?:Records,betaLegacy?:Records}
type VaultCard={id:string,craftOnly:true,party:string,sb:string}
type VaultStatus={unlocked:boolean,gate?:string[],done:boolean,left:number}
type Economy={
 CHEAT_DUST_VAULT:number
 CHEAT_MACHINE_DUST:number
 CHEAT_PACK_TOKENS:number
 mergeCardProfiles:(a:Wallet,b:Wallet)=>Wallet
 VAULT_PACK_COST:number
 vaultPackStatus:(state:{owned:Records},cards:VaultCard[])=>Record<string,VaultStatus>
 applyVaultPack:(state:Wallet,cards:VaultCard[],key:string,rnd:()=>number)=>{ok:true,state:Wallet,id:string}|{ok:false,reason:string}
 computePackDust:(ids:string[],owned:Records,rarity:(id:string)=>string)=>{perCard:Opening['items'],sealDust:number,totalDust:number}
 ensureCardState:(raw:unknown,starters:string[],history:Records[],count:number)=>{state:Wallet}
 isDemUnlocked:(raw:unknown,ach:Records,history:Records[])=>boolean
 finishOf:(state:Wallet,id:string)=>string
}
export const economy=(globalThis as unknown as {CAMPAIGN_ECON?:Economy}).CAMPAIGN_ECON??
 (window as unknown as {CAMPAIGN_ECON:Economy}).CAMPAIGN_ECON
// Classic groups Coalition Legends using the Nationals subdivision.
const legends:VaultCard[]=catalogue.filter(c=>c.kind==='leader'&&c.hidden).map(c=>({
 id:c.person,craftOnly:true,party:c.party,sb:c.pool==='NAT'?'Nationals':''
}))
const vaultOwned=(owned:Set<string>)=>Object.fromEntries(legends.filter(c=>owned.has('leader:'+c.id)).map(c=>[c.id,1]))
export function vaultStatus(owned:Set<string>,allSeries=false){
 const groups=economy.vaultPackStatus({owned:vaultOwned(owned)},legends)
 if(allSeries)for(const g of Object.values(groups))g.unlocked=true
 return groups
}
export const packsKey='campaign_v2_pack_editions_1'
export const favouritesKey='campaign_v2_favourites_1'
export const keys={packs:packsKey,favourites:favouritesKey,cards:'es2028_campaign_cards_v1',honours:'es2028_campaign_achievements_v1',history:'es2028_campaign_hof_v1',career:progressKey}
type Source=keyof typeof keys
const sources=Object.keys(keys) as Source[]
export type Data=Partial<Record<Source,unknown>>
const object=(v:unknown):v is Records=>!!v&&typeof v==='object'&&!Array.isArray(v)
export function validate(data:Data){
 if(!object(data)||!Object.keys(data).every(k=>Object.hasOwn(keys,k)))throw Error('Unknown collection format.')
 for(const key of sources){
  const v=data[key]
  if(v===undefined)continue
  if(key==='packs'||key==='favourites'){
   if(!Array.isArray(v)||!v.every(id=>typeof id==='string'&&byId.has(id)))throw Error('Invalid edition list.')
   continue
  }
  if(key==='history'?!(Array.isArray(v)&&v.every(object)):!object(v))throw Error('Unreadable '+key+' record.')
 }
 const cards=data.cards as Records|undefined
 for(const key of ['owned','finish','foil','secrets','crafted','vaultPacks','setbuy','betaRewards','betaLegacy'])
  if(cards?.[key]!==undefined&&!object(cards[key]))throw Error('Invalid '+key+' record.')
 if(cards?.betaCards!==undefined&&(!Array.isArray(cards.betaCards)||!cards.betaCards.every(id=>byId.has(id))))throw Error('Invalid beta cards.')
 const history=cards?.betaMastery
 if(history!==undefined&&(!object(history)||Object.entries(history).some(([id,c])=>!byId.has(id)||!validCareer(c))))throw Error('Invalid card careers.')
 const opening=cards?.betaOpening as Opening|undefined
 if(opening!==undefined&&(!opening||!Array.isArray(opening.items)||opening.items.length!==(opening.kind==='vault'?1:3)||
  !opening.items.every(i=>byId.has(i.id)&&Number.isSafeInteger(i.dust))||
  (opening.kind==='vault'&&(opening.seal!==0||opening.total!==0||opening.items[0].dust!==0||
   !pool('vault',opening.key).some(c=>c.id===opening.items[0].id)))||
  !['candidate','leader','vault'].includes(opening.kind)||!pool(opening.kind,opening.key).length||
  opening.serial!==cards?.betaSerial||!Number.isSafeInteger(opening.total)||!Number.isSafeInteger(opening.seal)))throw Error('Invalid opening.')
 for(const key of ['betaSerial','opened','bonusPacks','dust'])
  if(cards?.[key]!==undefined&&(!Number.isSafeInteger(cards[key])||Number(cards[key])<0))throw Error('Invalid '+key+' balance.')
}
/** Vault Legends used to be cards of their own kind. Their owners keep them as leaders. */
export const renamed=<T,>(v:T):T=>v===undefined?v:JSON.parse(JSON.stringify(v).replaceAll('"vault:','"leader:'))
export function read(store:Pick<Storage,'getItem'>){
 const data:Data={}
 for(const key of sources){
  const raw=store.getItem(keys[key])
  if(raw!==null)data[key]=renamed(JSON.parse(raw))
 }
 validate(data)
 return data
}
// The permanent classic records stay authoritative. Never mint a second balance or write on load.
export function wallet(store:Pick<Storage,'getItem'>){
 const data=read(store),history=(data.history??[]) as Records[],ach=(data.honours??{}) as Records
 const dem=economy.isDemUnlocked(data.cards,ach,history)
 const visible=honours.filter(h=>!h.secret||dem)
 const earned=visible.filter(h=>Object.hasOwn(ach,h.id)).length
 const {state}=economy.ensureCardState(data.cards,starters,history,earned)
 const tokens=Math.max(0,1+(state.allPacks?visible.length:earned)+state.bonusPacks-state.opened)
 if(!data.cards){
  // Classic migrates old Hall of Fame leaders when it first creates the wallet.
  // Preserve that migration without turning historical runs into beta pack pulls.
  state.betaLegacy=Object.fromEntries(Object.entries(state.owned).filter(([key])=>!starters.includes(key)))
 }
 return {state,data,tokens}
}
export function profile(store:Pick<Storage,'getItem'>){
 return album(wallet(store))
}
function album({state,data,tokens}:ReturnType<typeof wallet>){
 const owned=new Set<string>(['candidate:richard_marles','leader:anthony_albanese',...(state.betaCards??[]),...((data.packs??[]) as string[])]),finishes=new Map<string,string>()
 for(const [person,c] of classic)if((data.cards as Wallet|undefined)?.owned?.[person]){
  // Classic seeds incumbents with 1. Pack pulls carry timestamps.
  if(!owned.has(c.id)&&((starters.includes(person)&&state.owned[person]===1)||state.betaLegacy?.[person]===state.owned[person]))continue
  owned.add(c.id)
  finishes.set(c.id,economy.finishOf(state,person))
 }
 // A hidden leader brings the same person's candidate card.
 for(const l of legends)if(owned.has('leader:'+l.id))owned.add(alsoUnlocks(l.id))
 return {owned,finishes,allSeries:state.allSeries===true,mastery:state.betaMastery??{},tokens,dust:state.dust,opening:state.betaOpening,serial:state.betaSerial??0}
}
// Record the receipt and both currencies in one write. The same seed stays paid
// across result views, build changes and retries with a different final score.
export function credit(store:Pick<Storage,'getItem'|'setItem'>,id:string,result:Result,editions:string[]=[]){
 const {state,data,tokens}=wallet(store)
 if(Object.hasOwn(state.betaRewards??{},id))return null
 const award=payout(result)
 state.bonusPacks+=award.tokens
 state.dust+=award.dust
 if(!Number.isSafeInteger(state.dust)||!Number.isSafeInteger(state.bonusPacks))throw Error('Invalid balance')
 const {owned}=album({state,data,tokens})
 const played=editions.filter(e=>owned.has(e))
 const mastery=played.length?advance(state.betaMastery??={},played,result):undefined
 state.betaRewards={...state.betaRewards,[id]:award.dust}
 store.setItem(keys.cards,JSON.stringify(state))
 return {...award,...(mastery?{mastery}:{}),totalTokens:tokens+award.tokens,totalDust:state.dust}
}
export function dustFor(ids:string[],owned:Set<string>){
 const classicDust=economy.computePackDust(ids,Object.fromEntries(ids.filter(id=>owned.has(id)).map(id=>[id,true])),id=>{
  const grade=byId.get(id)!.grade
  return grade==='P'?'A':grade
 })
 return {sealDust:classicDust.sealDust*2,totalDust:classicDust.totalDust*2,
  perCard:classicDust.perCard.map(({id,dust})=>({id,dust:dust*2}))}
}
type Store=Pick<Storage,'getItem'|'setItem'>
// The cards, cost, Dust and resumable reveal share one atomic wallet write.
export function tear(store:Store,kind:PackKind,key:string,serial:number,random=Math.random){
 const {state,tokens}=wallet(store)
 if(state.betaOpening)return state.betaOpening
 if(serial!==(state.betaSerial??0))throw Error('Collection changed. Reopen your collection.')
 const {owned}=profile(store)
 if(kind==='vault'){
  if(costs.vault!==economy.VAULT_PACK_COST)throw Error('Vault price changed. Refresh the store.')
  // Classic waives prerequisites outside the supplied catalogue. PackAddict
  // exposes the selected group alone without granting any prerequisite cards.
  const eligible=state.allSeries===true?legends.filter(l=>classic.get(l.id)?.pool===key):legends
  const result=economy.applyVaultPack({...state,owned:vaultOwned(owned)},eligible,key,random)
  if(!result.ok){
   if(result.reason==='insufficient')throw Error('Not enough Dust.')
   if(result.reason==='locked')throw Error('This Vault pack is locked.')
   throw Error('This Vault pack is complete or unavailable.')
  }
  const id='leader:'+result.id
  const next=result.state
  next.owned={...next.owned,...state.owned,[result.id]:next.owned[result.id]}
  next.betaCards=[...new Set([...(state.betaCards??[]),id])]
  next.betaSerial=serial+1
  next.betaOpening={kind,key,serial:next.betaSerial,items:[{id,dust:0}],seal:0,total:0}
  store.setItem(keys.cards,JSON.stringify(next))
  return next.betaOpening
 }
 if(tokens<costs[kind])throw Error('Not enough Pack Tokens.')
 if(!pool(kind,key).some(c=>!owned.has(c.id)))throw Error('This pack is complete.')
 const ids=draw(kind,key,owned,random).map(c=>c.id)
 const dust=dustFor(ids,owned)
 state.betaCards=[...new Set([...(state.betaCards??[]),...ids])]
 if(kind==='leader')for(const id of ids)if(!owned.has(id))state.owned[byId.get(id)!.person]=Date.now()
 state.opened+=costs[kind]
 state.dust+=dust.totalDust
 if(!Number.isSafeInteger(state.dust))throw Error('Invalid balance.')
 state.betaSerial=serial+1
 state.betaOpening={kind,key,serial:state.betaSerial,items:dust.perCard,seal:dust.sealDust,total:dust.totalDust}
 store.setItem(keys.cards,JSON.stringify(state))
 return state.betaOpening
}
export function finishPack(store:Store,serial:number){
 const {state}=wallet(store)
 if(state.betaOpening?.serial!==serial)return
 delete state.betaOpening
 store.setItem(keys.cards,JSON.stringify(state))
}
export type Profile=ReturnType<typeof profile>
export function backup(store:Storage){
 return JSON.stringify({format:'campaign-collection-1',records:read(store)})
}
// Restore only to an empty collection. Never merge spendable balances or replace an active profile.
export function restore(store:Storage,text:string){
 const parsed=JSON.parse(text,(key,v)=>{
  if(['__proto__','constructor','prototype'].includes(key)||/[<>]/.test(key)||typeof v==='string'&&/[<>]/.test(v))throw Error('Invalid backup data.')
  return v
 })
 if(parsed?.format!=='campaign-collection-1')throw Error('Choose a Campaign ’28 collection backup.')
 const data:Data=renamed(parsed.records)
 validate(data)
 if(sources.some(key=>store.getItem(keys[key])!==null))throw Error('This browser already has progress. Restore in an empty profile.')
 const added:string[]=[]
 try{
  for(const key of sources)if(data[key]!==undefined){
   store.setItem(keys[key],JSON.stringify(data[key]))
   added.push(keys[key])
  }
 }catch(error){
  for(const key of added)store.removeItem(key)
  throw error
 }
}
