// node collection/generate.mjs — snapshot the original collection without shipping the classic game.
import {writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {legacy} from '../legacy.mjs'
import {collection} from '../collection.mjs'
import {homes} from '../progress.ts'
import {nominees,localTraits} from '../nominees.ts'
import {leaders} from '../calendar.ts'
import {partyOf,memberService,tierOf} from '../service.ts'
const require=createRequire(import.meta.url)
require('../../assets/js/campaign-achievements.js')
const economy=require('../../assets/js/campaign-economy.js')
const standard=economy.packEligibleLeaders(legacy.leaders)
const starters=Object.keys(legacy.PARTIES).filter(p=>p!=='IND').map(p=>
 standard.find(l=>l.party===p&&l.inc&&!l.more&&!l.cb&&l.sb!=='Nationals')??standard.find(l=>l.party===p)
).filter(Boolean).map(l=>l.id)
if(!starters.includes('matt_canavan'))starters.push('matt_canavan')
const honours=window.CAMPAIGN_ACH.list.map(a=>({id:a.id,secret:!!a.hiddenUntil}))
const pad=n=>String(n).padStart(3,'0')
const originals=legacy.leaders.map(l=>{
 const c=collection[l.id],kind=l.craftOnly?'vault':'leader'
 const pool=economy.vaultPackOf(l)??(l.party==='LNP'?l.sb==='Nationals'?'NAT':'LIB':l.party)
 return {id:kind+':'+l.id,person:l.id,kind,pool,number:pad(c.number),name:l.name,party:c.party,grade:c.grade,
  art:c.art,traits:[...l.plus,...l.minus],ticket:l.mates,adapted:Object.hasOwn(leaders,l.id)}
}).sort((a,b)=>a.number.localeCompare(b.number))
const counts={}
const candidates=Object.entries(homes).sort(([a],[b])=>a.localeCompare(b,'en-AU')).map(([seat,id])=>{
 const n=nominees[id],pool=window.SIM.DATA.seats.find(s=>s.n===seat).st
 counts[pool]=(counts[pool]??0)+1
 return {id:'candidate:'+id,person:id==='katter_kennedy'?'bob_katter':id,kind:'candidate',pool,seat,
  number:pool+'–'+pad(counts[pool]),name:n.name,party:partyOf(seat),grade:tierOf(memberService[seat][1]),
  art:n.art,traits:localTraits[id],ticket:[],adapted:true}
})
export const manifest={starters,honours,answers:legacy.LO.map(o=>o.lo),cards:[...originals,...candidates]}
if(process.argv[1]===new URL(import.meta.url).pathname)writeFileSync(new URL('catalogue.json',import.meta.url),JSON.stringify(manifest,null,1)+'\n')
