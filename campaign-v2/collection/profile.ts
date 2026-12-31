import '../../assets/js/campaign-economy.js'
import {advance,validCareer,type Careers} from './mastery.ts'
import {draw,drawLeader} from './draw.ts'
import {GUARANTEE,legendId,legendOf,legends as chase,rollLegend} from './legends.ts'
import {bordersFor,validBorders,type Worn} from './borders.ts'
import {runOf,numbered,seriesCards} from './series.ts'
import {PACK} from './rewards.ts'
import {alsoUnlocks,byId,cards as catalogue,classic,honours,starters,pool} from './catalogue.ts'
import {payout,type Result} from './rewards.ts'
import {progressKey} from '../progress.ts'

type Records=Record<string,unknown>
export type Opening={key:string,serial:number,items:{id:string,dust:number}[],seal:number,total:number}
export type Wallet={/** Borders bought for each card, and the one it wears. */betaBorders?:Worn,/** The print number of each leader series card, by its code. */seriesNo?:Record<string,number>,/** The print number of each Vault Legend, kept for good. */legendNo?:Record<string,number>,/** Packs since the last one. */legendDry?:number,allSeries?:boolean,secrets?:Records,betaMastery?:Careers,betaSerial?:number,betaCards?:string[],betaOpening?:Opening,owned:Records,dust:number,opened:number,bonusPacks:number,allPacks?:boolean,betaRewards?:Records,betaLegacy?:Records}
type Economy={
 CHEAT_DUST_VAULT:number
 CHEAT_MACHINE_DUST:number
 CHEAT_PACK_TOKENS:number
 mergeCardProfiles:(a:Wallet,b:Wallet)=>Wallet
 computePackDust:(ids:string[],owned:Records,rarity:(id:string)=>string)=>{perCard:Opening['items'],sealDust:number,totalDust:number}
 ensureCardState:(raw:unknown,starters:string[],history:Records[],count:number)=>{state:Wallet}
 isDemUnlocked:(raw:unknown,ach:Records,history:Records[])=>boolean
 finishOf:(state:Wallet,id:string)=>string
}
export const economy=(globalThis as unknown as {CAMPAIGN_ECON?:Economy}).CAMPAIGN_ECON??
 (window as unknown as {CAMPAIGN_ECON:Economy}).CAMPAIGN_ECON
const hidden=catalogue.filter(c=>c.kind==='leader'&&c.hidden)
export const packsKey='campaign_v2_pack_editions_1'
export const favouritesKey='campaign_v2_favourites_1'
export const keys={starter:'campaign_v2_starter_editions_1',packs:packsKey,favourites:favouritesKey,cards:'es2028_campaign_cards_v1',honours:'es2028_campaign_achievements_v1',history:'es2028_campaign_hof_v1',career:progressKey}
type Source=keyof typeof keys
const sources=Object.keys(keys) as Source[]
export type Data=Partial<Record<Source,unknown>>
const object=(v:unknown):v is Records=>!!v&&typeof v==='object'&&!Array.isArray(v)
export function validate(data:Data){
 if(!object(data)||!Object.keys(data).every(k=>Object.hasOwn(keys,k)))throw Error('Unknown collection format.')
 for(const key of sources){
  const v=data[key]
  if(v===undefined)continue
  if(key==='packs'||key==='favourites'||key==='starter'){
   if(!Array.isArray(v)||!v.every(id=>typeof id==='string'&&byId.has(id)))throw Error('Invalid edition list.')
   continue
  }
  if(key==='history'?!(Array.isArray(v)&&v.every(object)):!object(v))throw Error('Unreadable '+key+' record.')
 }
 const cards=data.cards as Records|undefined
 for(const key of ['owned','finish','foil','secrets','crafted','vaultPacks','setbuy','betaRewards','betaLegacy'])
  if(cards?.[key]!==undefined&&!object(cards[key]))throw Error('Invalid '+key+' record.')
 if(cards?.betaCards!==undefined&&(!Array.isArray(cards.betaCards)||!cards.betaCards.every(id=>byId.has(id)||legendOf.has(id))))throw Error('Invalid beta cards.')
 const history=cards?.betaMastery
 if(history!==undefined&&(!object(history)||Object.entries(history).some(([id,c])=>!byId.has(id)||!validCareer(c))))throw Error('Invalid card careers.')
 const opening=cards?.betaOpening as Opening|undefined
 if(opening!==undefined&&(!opening||!Array.isArray(opening.items)||opening.items.length!==4||
  !opening.items.every((i,k)=>(byId.has(i.id)||k===3&&legendOf.has(i.id))&&Number.isSafeInteger(i.dust))||!pool('candidate',opening.key).length||
  opening.serial!==cards?.betaSerial||!Number.isSafeInteger(opening.total)||!Number.isSafeInteger(opening.seal)))throw Error('Invalid opening.')
 const numbers=cards?.legendNo
 if(numbers!==undefined&&(!object(numbers)||Object.entries(numbers).some(([k,n])=>{const l=legendOf.get('legend:'+k);return !l||!Number.isInteger(n)||Number(n)<1||Number(n)>l.run})))throw Error('Invalid print numbers.')
 if(cards?.betaBorders!==undefined&&!validBorders(cards.betaBorders))throw Error('Invalid borders.')
 const prints=cards?.seriesNo
 if(prints!==undefined&&(!object(prints)||Object.entries(prints).some(([k,n])=>{const c=seriesCards.find(c=>c.code===k);return !c||!Number.isInteger(n)||Number(n)<1||Number(n)>runOf(c)})))throw Error('Invalid print numbers.')
 for(const key of ['betaSerial','opened','bonusPacks','dust','legendDry'])
  if(cards?.[key]!==undefined&&(!Number.isSafeInteger(cards[key])||Number(cards[key])<0))throw Error('Invalid '+key+' balance.')
}
/** Vault Legends used to be cards of their own kind. Their owners keep them as leaders. A leader or Vault pack left half open is already paid out. */
export function renamed<T>(v:T):T{
 if(v===undefined)return v
 const next=JSON.parse(JSON.stringify(v).replaceAll('"vault:','"leader:'))
 if(object(next)&&object(next.betaOpening)&&Array.isArray(next.betaOpening.items)&&next.betaOpening.items.length<4)delete next.betaOpening
 // A card whose print run got smaller is numbered again with the next pack.
 if(object(next)&&object(next.seriesNo)){const prints=next.seriesNo;for(const c of seriesCards)if(Number(prints[c.code])>runOf(c)&&Number(prints[c.code])<=1000)delete prints[c.code]}
 return next
}
export function read(store:Pick<Storage,'getItem'>){
 const data:Data={}
 for(const key of sources){
  const raw=store.getItem(keys[key])
  if(raw!==null)data[key]=renamed(JSON.parse(raw))
 }
 validate(data)
 return data
}
/** Deal the beta starters once, before a new collection is shown. */
export function dealStarter(store:Store,random=Math.random){
 const data=read(store)
 if(data.starter||data.cards||(data.packs as string[]|undefined)?.length||
    Object.keys(data.honours??{}).length||(data.history as Records[]|undefined)?.length||
    Object.keys(data.career??{}).length)return
 const fixed=['leader:anthony_albanese','leader:angus_taylor']
 const excludedCandidates=new Set(['anthony_albanese','angus_taylor','richard_marles'])
 const candidates=['LIB','ALP'].map(party=>{
  const eligible=catalogue.filter(c=>c.kind==='candidate'&&c.party===party&&c.seat&&c.adapted&&!c.hidden&&
   !excludedCandidates.has(c.person))
  return eligible[Math.floor(random()*eligible.length)].id
 })
 store.setItem(keys.starter,JSON.stringify([...fixed,...candidates]))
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
 const owned=new Set<string>([...((data.starter as string[]|undefined)??['candidate:richard_marles','leader:anthony_albanese','leader:angus_taylor']),...(state.betaCards??[]),...((data.packs??[]) as string[])]),finishes=new Map<string,string>()
 for(const [person,c] of classic)if((data.cards as Wallet|undefined)?.owned?.[person]){
  // Classic seeds incumbents with 1. Pack pulls carry timestamps.
  if(!owned.has(c.id)&&((starters.includes(person)&&state.owned[person]===1)||state.betaLegacy?.[person]===state.owned[person]))continue
  owned.add(c.id)
  finishes.set(c.id,economy.finishOf(state,person))
 }
 const bring=(person:string)=>{const id=alsoUnlocks(person);if(id)owned.add(id)}
 // A hidden leader brings the same person's candidate card.
 for(const c of hidden)if(owned.has(c.id))bring(c.person)
 // The original game's foils carry over to the leader card they were bought for.
 const borders=new Map<string,Set<string>>()
 for(const [person,tier] of Object.entries((state as unknown as {foil?:Record<string,number>}).foil??{})){const id=classic.get(person)?.id;if(id&&Number(tier)>0)borders.set(id,new Set(Number(tier)>1?['f1','f2']:['f1']))}
 for(const key of Object.keys((state as unknown as {setbuy?:Records}).setbuy??{})){const [person,k]=key.split('|'),id=classic.get(person)?.id;if(id)borders.set(id,(borders.get(id)??new Set()).add('set:'+k))}
 for(const [id,b] of Object.entries(state.betaBorders??{})){const own=borders.get(id)??new Set<string>();b.own.forEach(k=>own.add(k));borders.set(id,own);if(b.use==='std'||own.has(b.use))finishes.set(id,b.use)}
 // A Vault Legend opens the leader card of everyone on it, and the candidate card of anyone who no longer sits.
 const found=new Map<string,number>()
 for(const l of chase)if(owned.delete(legendId(l))){
  found.set(l.key,state.legendNo?.[l.key]??1)
  for(const id of l.who){owned.add('leader:'+id);bring(id)}
 }
 return {owned,finishes,borders,legends:found,series:new Map(seriesCards.filter(c=>c.who.some(p=>owned.has('leader:'+p))).map(c=>[c.code,state.seriesNo?.[c.code]] as const)),mastery:state.betaMastery??{},tokens,dust:state.dust,opening:state.betaOpening,serial:state.betaSerial??0}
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
export function tear(store:Store,key:string,serial:number,random=Math.random){
 const {state,tokens}=wallet(store)
 if(state.betaOpening)return state.betaOpening
 if(serial!==(state.betaSerial??0))throw Error('Collection changed. Reopen your collection.')
 if(tokens<PACK)throw Error('Not enough Pack Tokens.')
 const {owned,legends:found}=profile(store)
 const have=new Set([...owned,...[...found.keys()].map(k=>'legend:'+k)])
 if(catalogue.every(c=>owned.has(c.id))&&found.size===chase.length)throw Error('You have every card there is.')
 const three=draw(key,owned,random).map(c=>c.id)
 const legend=rollLegend(have,state.legendDry??0,random)
 const ids=legend?three:[...three,drawLeader(key,owned,random).id]
 const dust=dustFor(ids,owned)
 if(legend){
  state.legendNo={...state.legendNo,[legend.key]:1+Math.floor(random()*legend.run)}
  dust.perCard.push({id:legendId(legend),dust:0})
 }
 // Leaders found before the series cards existed get their number with the next pack.
 const now=new Set([...owned,...ids])
 for(const c of seriesCards)if(numbered(c)&&!state.seriesNo?.[c.code]&&c.who.some(p=>now.has('leader:'+p)))state.seriesNo={...state.seriesNo,[c.code]:1+Math.floor(random()*runOf(c))}
 state.legendDry=legend?0:Math.min(GUARANTEE,(state.legendDry??0)+1)
 state.betaCards=[...new Set([...(state.betaCards??[]),...dust.perCard.map(c=>c.id)])]
 for(const id of ids)if(id.startsWith('leader:')&&!owned.has(id))state.owned[byId.get(id)!.person]=Date.now()
 state.opened+=PACK
 state.dust+=dust.totalDust
 if(!Number.isSafeInteger(state.dust))throw Error('Invalid balance.')
 state.betaSerial=serial+1
 state.betaOpening={key,serial:state.betaSerial,items:dust.perCard,seal:dust.sealDust,total:dust.totalDust}
 store.setItem(keys.cards,JSON.stringify(state))
 return state.betaOpening
}
/** What each border costs in Dust when a candidate is bought outright. Dear on purpose: packs are the way to play. */
export const dustPrice:Record<string,number>={E:1000,D:1500,C:2500,B:4000,A:6500,P:10000}
export const priceOf=(id:string)=>{const c=byId.get(id);return c?.kind==='candidate'&&!c.hidden?dustPrice[c.grade]??dustPrice.E:undefined}
/** Buy one candidate card. The card and the Dust change in one write. */
export function buy(store:Store,id:string){
 const price=priceOf(id)
 if(!price)throw Error('Only candidate cards can be bought.')
 const {state}=wallet(store)
 if(profile(store).owned.has(id))return
 if(state.dust<price)throw Error('Not enough Dust.')
 state.dust-=price
 state.betaCards=[...new Set([...(state.betaCards??[]),id])]
 store.setItem(keys.cards,JSON.stringify(state))
}
/** Puts a border on a card, buying it first if it isn't owned. Everything changes in one write. */
export function wearBorder(store:Store,id:string,key:string){
 const {state}=wallet(store),{owned,borders}=profile(store),option=bordersFor(id,owned).find(b=>b.key===key)
 if(!owned.has(id)||!option)throw Error('That border doesn’t fit this card.')
 const mine=borders.get(id)??new Set<string>(),price=key==='std'||mine.has(key)?0:option.price??0
 if(price&&option.of!==undefined&&option.have!<option.of)throw Error('Find the whole set first.')
 if(state.dust<price)throw Error('Not enough Dust.')
 state.dust-=price
 const old=state.betaBorders?.[id]?.own??[]
 state.betaBorders={...state.betaBorders,[id]:{own:key==='std'?old:[...new Set([...old,key])],use:key}}
 store.setItem(keys.cards,JSON.stringify(state))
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
 if(sources.some(key=>key!=='starter'&&store.getItem(keys[key])!==null))throw Error('This browser already has progress. Restore in an empty profile.')
 const starter=store.getItem(keys.starter)
 const added:string[]=[]
 try{
  if(data.starter===undefined)store.removeItem(keys.starter)
  for(const key of sources)if(data[key]!==undefined){
   store.setItem(keys[key],JSON.stringify(data[key]))
   added.push(keys[key])
  }
 }catch(error){
  for(const key of added)store.removeItem(key)
  if(starter!==null)store.setItem(keys.starter,starter)
  throw error
 }
}
