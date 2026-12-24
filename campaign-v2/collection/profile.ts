import '../../assets/js/campaign-economy.js'
import {byId,classic,honours,starters} from './catalogue.ts'
import {payout,type Result} from './rewards.ts'
import {progressKey} from '../progress.ts'

type Records=Record<string,unknown>
type Wallet={owned:Records,dust:number,opened:number,bonusPacks:number,allPacks?:boolean,betaRewards?:Records,betaLegacy?:Records}
type Economy={
 ensureCardState:(raw:unknown,starters:string[],history:Records[],count:number)=>{state:Wallet}
 isDemUnlocked:(raw:unknown,ach:Records,history:Records[])=>boolean
 finishOf:(state:Wallet,id:string)=>string
}
const economy=(globalThis as unknown as {CAMPAIGN_ECON?:Economy}).CAMPAIGN_ECON??
 (window as unknown as {CAMPAIGN_ECON:Economy}).CAMPAIGN_ECON
export const packsKey='campaign_v2_pack_editions_1'
export const favouritesKey='campaign_v2_favourites_1'
const keys={packs:packsKey,favourites:favouritesKey,cards:'es2028_campaign_cards_v1',honours:'es2028_campaign_achievements_v1',history:'es2028_campaign_hof_v1',career:progressKey}
type Source=keyof typeof keys
const sources=Object.keys(keys) as Source[]
type Data=Partial<Record<Source,unknown>>
const object=(v:unknown):v is Records=>!!v&&typeof v==='object'&&!Array.isArray(v)
function validate(data:Data){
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
 for(const key of ['owned','finish','foil','secrets','crafted','setbuy','betaRewards','betaLegacy'])
  if(cards?.[key]!==undefined&&!object(cards[key]))throw Error('Invalid '+key+' record.')
 for(const key of ['opened','bonusPacks','dust'])
  if(cards?.[key]!==undefined&&(!Number.isSafeInteger(cards[key])||Number(cards[key])<0))throw Error('Invalid '+key+' balance.')
}
function read(store:Pick<Storage,'getItem'>){
 const data:Data={}
 for(const key of sources){
  const raw=store.getItem(keys[key])
  if(raw!==null)data[key]=JSON.parse(raw)
 }
 validate(data)
 return data
}
// The permanent classic records stay authoritative. Never mint a second balance or write on load.
function wallet(store:Pick<Storage,'getItem'>){
 const data=read(store),history=(data.history??[]) as Records[],ach=(data.honours??{}) as Records
 const dem=economy.isDemUnlocked(data.cards,ach,history)
 const visible=honours.filter(h=>!h.secret||dem)
 const earned=visible.filter(h=>Object.hasOwn(ach,h.id)).length
 const {state}=economy.ensureCardState(data.cards,starters,history,earned)
 const tokens=Math.max(0,1+(state.allPacks?visible.length:earned)+state.bonusPacks-state.opened)
 return {state,data,tokens}
}
export function profile(store:Pick<Storage,'getItem'>){
 const {state,data,tokens}=wallet(store)
 const owned=new Set<string>(['candidate:richard_marles','leader:anthony_albanese',...((data.packs??[]) as string[])]),finishes=new Map<string,string>()
 for(const [person,c] of classic)if((data.cards as Wallet|undefined)?.owned?.[person]){
  // Classic seeds incumbents with 1. Pack pulls carry timestamps.
  if(!owned.has(c.id)&&((starters.includes(person)&&state.owned[person]===1)||state.betaLegacy?.[person]===state.owned[person]))continue
  owned.add(c.id)
  finishes.set(c.id,economy.finishOf(state,person))
 }
 return {owned,finishes,tokens,dust:state.dust}
}
// Record the receipt and both currencies in one write. The same seed stays paid
// across result views, build changes and retries with a different final score.
export function credit(store:Pick<Storage,'getItem'|'setItem'>,id:string,result:Result){
 const {state,data,tokens}=wallet(store)
 if(Object.hasOwn(state.betaRewards??{},id))return null
 const award=payout(result)
 if(!data.cards){
  // Classic migrates old Hall of Fame leaders when it first creates the wallet.
  // Preserve that migration without turning historical runs into beta pack pulls.
  state.betaLegacy=Object.fromEntries(Object.entries(state.owned).filter(([key])=>!starters.includes(key)))
 }
 state.bonusPacks+=award.tokens
 state.dust+=award.dust
 if(!Number.isSafeInteger(state.dust)||!Number.isSafeInteger(state.bonusPacks))throw Error('Invalid balance')
 state.betaRewards={...state.betaRewards,[id]:award.dust}
 store.setItem(keys.cards,JSON.stringify(state))
 return {...award,totalTokens:tokens+award.tokens,totalDust:state.dust}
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
 const data:Data=parsed.records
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
