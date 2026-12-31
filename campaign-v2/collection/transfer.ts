import {runOf,numbered,seriesCards} from './series.ts'
import {economy,keys,read,renamed,validate,wallet,type Data,type Wallet} from './profile.ts'
import {cards,honours,classic} from './catalogue.ts'
import manifest from './catalogue.json' with {type:'json'}
import {achievements} from '../night.ts'
import {challengers} from '../nationalLeaders.ts'
import {legendId,legends} from './legends.ts'

const prefix='ES28-PROFILE-1:'
const daily='es2028_campaign_daily_v1',lo='es2028_campaign_lo_v1',awards='campaign_v2_achievements'
type Fields=Record<string,unknown>
function fields(value:unknown):Fields{
 if(value===undefined)return {}
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid profile record.')
 return value as Fields
}
const get=(s:Storage,key:string)=>fields(JSON.parse(s.getItem(key)??'{}'))
const union=(a:unknown,b:unknown)=>{
 const list=(v:unknown):string[]=>{
  if(v===undefined)return []
  if(!Array.isArray(v)||v.some(x=>typeof x!=='string'))throw Error('Invalid profile list.')
  return v
 }
 return [...new Set([...list(a),...list(b)])]
}
// Classic uses UTF-8, Base64 and a checksum of the encoded text.
function checksum(text:string){
 let h=2166136261
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)
 return (h>>>0).toString(36)
}
export function profileCode(s:Storage){
 const {honours:ach={},history:hof=[],cards=null,...extra}=read(s)
 const data={v:1,at:Date.now(),ach,hof,daily:get(s,daily),lo:get(s,lo),cards,beta:{...extra,awards:get(s,awards)}}
 const bytes=new TextEncoder().encode(JSON.stringify(data))
 let raw=''
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
 const body=btoa(raw)
 return prefix+body+'.'+checksum(body)
}
function decode(input:string){
 const text=input.replace(/\s/g,''),start=text.indexOf(prefix),end=text.lastIndexOf('.')
 if(start<0||end<=start+prefix.length)throw Error('Paste a complete ES28-PROFILE-1 code or open its .txt file.')
 const body=text.slice(start+prefix.length,end)
 if(checksum(body)!==text.slice(end+1))throw Error('Incomplete or damaged profile code.')
 const json=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(body),x=>x.charCodeAt(0)))
 const p=JSON.parse(json,(k,v)=>{
  if(['__proto__','constructor','prototype'].includes(k)||/[<>]/.test(k)||typeof v==='string'&&/[<>]/.test(v))throw Error('Invalid profile data.')
  return v
 })
 if(p?.v!==1||!Array.isArray(p.hof))throw Error('Unsupported profile version.')
 const beta=fields(p.beta)
 const data:Data={honours:fields(p.ach),history:p.hof,cards:renamed(p.cards??undefined),career:beta.career,starter:beta.starter,packs:renamed(beta.packs),favourites:renamed(beta.favourites)}
 validate(data)
 return {data,daily:fields(p.daily),lo:fields(p.lo),awards:fields(beta.awards)}
}

// Keep the original values until every write succeeds, including on storage quota failures.
function write(s:Storage,changes:Fields){
 const undo=new Map<string,string|null>()
 try{
  for(const [key,value] of Object.entries(changes)){
   const old=s.getItem(key)
   if(value===null)s.removeItem(key)
   else s.setItem(key,JSON.stringify(value))
   undo.set(key,old)
  }
 }catch(e){
  for(const [k,v] of [...undo].reverse())if(v===null)s.removeItem(k);else s.setItem(k,v)
  throw e
 }
}
function mergedWallet(local:Wallet,incoming:Wallet):Wallet{
 const merged={...incoming,...local,...economy.mergeCardProfiles(local,incoming)}
 merged.betaCards=union(local.betaCards,incoming.betaCards)
 merged.betaRewards={...incoming.betaRewards,...local.betaRewards}
 merged.betaLegacy={...incoming.betaLegacy,...local.betaLegacy}
 merged.seriesNo={...incoming.seriesNo,...local.seriesNo}
 merged.legendNo={...incoming.legendNo,...local.legendNo}
 merged.legendDry=Math.max(local.legendDry??0,incoming.legendDry??0)
 merged.betaBorders=Object.fromEntries([...new Set([...Object.keys(incoming.betaBorders??{}),...Object.keys(local.betaBorders??{})])].map(id=>{const a=local.betaBorders?.[id],b=incoming.betaBorders?.[id];return [id,{own:union(a?.own,b?.own),use:(a??b)!.use}]}))
 merged.betaMastery={...local.betaMastery}
 for(const [id,c] of Object.entries(incoming.betaMastery??{})){
  const old=merged.betaMastery[id]
  merged.betaMastery[id]=old?{runs:Math.max(old.runs,c.runs),wins:Math.max(old.wins,c.wins),goals:Math.max(old.goals,c.goals)}:c
 }
 merged.betaSerial=Math.max(local.betaSerial??0,incoming.betaSerial??0)
 // Preserve an unfinished local reveal. Never reopen a previously acknowledged pull.
 const pending=local.betaOpening??((incoming.betaSerial??0)>(local.betaSerial??0)?incoming.betaOpening:undefined)
 if(pending)merged.betaOpening={...pending,serial:merged.betaSerial}
 else delete merged.betaOpening
 for(const [id,t] of Object.entries(incoming.owned??{})){
  if(local.owned[id]===1&&Number(t)>1)merged.owned[id]=t
 }
 return merged
}
export function loadProfile(s:Storage,text:string){
 const input=decode(text),local=read(s),remote=input.data
 const game=fields(local.career),other=fields(remote.career)
 const seen=new Set<string>()
 const history=[...((local.history??[]) as Fields[]),...(remote.history as Fields[])].filter(r=>{
  const id=JSON.stringify([r.at,r.leader])
  if(seen.has(id))return false
  seen.add(id);return true
 }).sort((a,b)=>Number(b.at)-Number(a.at)).slice(0,60)
 const days=get(s,daily)
 for(const [k,v] of Object.entries(input.daily)){
  const score=Number(fields(v).score??0)
  if(!Object.hasOwn(days,k)||score>Number(fields(days[k]).score??0))days[k]=v
 }
 const next:Data={
  history,honours:{...fields(remote.honours),...fields(local.honours)},
  packs:union(local.packs,remote.packs),favourites:union(local.favourites,remote.favourites),
  career:{...other,...game,members:union(game.members,other.members),leaders:union(game.leaders,other.leaders)}
 }
 if(local.starter||remote.starter){
  next.starter=union(local.starter,remote.starter)
  if(!local.starter&&local.cards)next.packs=union(next.packs,['candidate:richard_marles'])
 }
 if(remote.cards){
  const c=remote.cards as Wallet
  next.cards=local.cards?mergedWallet(wallet(s).state,c):c
 }
 validate(next)
 const changes:Fields={[daily]:days,[lo]:{...input.lo,...get(s,lo)},[awards]:{...input.awards,...get(s,awards)}}
 for(const key of Object.keys(next) as (keyof Data)[])changes[keys[key]]=next[key]
 write(s,changes)
}

export const cheats={
 PackRippers:'Add 250 Pack Tokens',
 DustVault:'Add 100,000 Dust',
 CheatMachine:'Unlock all editions, playable leaders, honours and Classic answers. Add 5,000 Dust.',
 ResetProfile:'Clear the collection, rewards, mastery, honours and saved campaigns. Keep the Hall of Fame and daily results.'
}
export type Cheat=keyof typeof cheats
export function applyCheat(s:Storage,code:Cheat){
 if(!Object.hasOwn(cheats,code))throw Error('Unknown code.')
 if(code==='ResetProfile'){
  const remove=[keys.starter,keys.cards,keys.honours,keys.career,keys.packs,keys.favourites,lo,awards,'es2028_campaign_run_v2']
  for(let i=0;i<s.length;i++){
   const k=s.key(i)
   if(k&&/^beta_(?:\d+|dev)_campaign_(national_1|v2_7)_/.test(k))remove.push(k)
  }
  write(s,Object.fromEntries(remove.map(k=>[k,null])))
  return
 }
 const {state,data}=wallet(s)
 const changes:Fields={[keys.cards]:state}
 if(code==='PackRippers')state.bonusPacks+=economy.CHEAT_PACK_TOKENS
 if(code==='DustVault')state.dust+=economy.CHEAT_DUST_VAULT
 if(code==='CheatMachine'){
  const now=Date.now(),date=new Date(now).toISOString()
  const got=fields(data.honours),tried=get(s,lo),earned=get(s,awards)
  for(const h of honours)got[h.id]??={at:date,by:'cheat',w:'Unlocked with CheatMachine'}
  for(const id of manifest.answers)tried[id]??=now
  const cheatUnlock={when:date.slice(0,10),seat:'CheatMachine',seed:-1}
  for(const h of achievements)earned[h.id]??=cheatUnlock
  for(const id of Object.keys(challengers))earned['room:led:'+id]??=cheatUnlock
  for(const id of classic.keys())state.owned[id]??=now
  state.betaCards=[...cards.map(c=>c.id),...legends.map(legendId)]
  state.legendNo={...Object.fromEntries(legends.map(l=>[l.key,1+Math.floor(Math.random()*l.run)])),...state.legendNo}
  state.seriesNo={...Object.fromEntries(seriesCards.filter(numbered).map(c=>[c.code,1+Math.floor(Math.random()*runOf(c))])),...state.seriesNo}
  state.secrets={...state.secrets,dem:now}
  state.dust+=economy.CHEAT_MACHINE_DUST
  changes[keys.honours]=got;changes[lo]=tried;changes[awards]=earned
 }
 validate({...data,cards:state})
 write(s,changes)
}
