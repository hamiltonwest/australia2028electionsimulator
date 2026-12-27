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
import careers from './careers.json' with {type:'json'}
/** Card numbers run in the order people were first elected, then by surname. Leaders and Vault Legends share one series. */
export const nameKey=n=>n.toLowerCase().replaceAll('ö','o').replaceAll('à','a').replace(/['’]/g,'').replace(/[^a-z]+/g,'_')
function inOrder(list,letter,year){
 const of=c=>careers[nameKey(c.name)],when=c=>year(of(c))||9999
 list.sort((a,b)=>when(a)-when(b)||of(a).surname.localeCompare(of(b).surname,'en-AU')||a.name.localeCompare(b.name,'en-AU'))
 for(const [i,c] of list.entries())c.number=letter+'–'+pad(i+1)
 return list
}
const pad=n=>String(n).padStart(3,'0')
const originals=legacy.leaders.map(l=>{
 const c=collection[l.id],kind=l.craftOnly?'vault':'leader'
 const pool=economy.vaultPackOf(l)??(l.party==='LNP'?l.sb==='Nationals'?'NAT':'LIB':l.party)
 return {id:kind+':'+l.id,person:l.id,kind,pool,number:'',name:l.name,party:c.party,grade:c.grade,
  art:c.art,traits:[...l.plus,...l.minus],ticket:l.mates,adapted:Object.hasOwn(leaders,l.id)}
})
const candidates=Object.entries(homes).sort(([a],[b])=>a.localeCompare(b,'en-AU')).map(([seat,id])=>{
 const n=nominees[id],pool=window.SIM.DATA.seats.find(s=>s.n===seat).st
 return {id:'candidate:'+id,person:id==='katter_kennedy'?'bob_katter':id,kind:'candidate',pool,seat,
  number:'',name:n.name,party:partyOf(seat),grade:tierOf(memberService[seat][1]),
  art:n.art,traits:localTraits[id],ticket:[],adapted:true}
})
export const manifest={starters,honours,answers:legacy.LO.map(o=>o.lo),cards:[...inOrder(originals,'L',c=>c.since),...inOrder(candidates,'C',c=>c.federal??c.since)]}
if(process.argv[1]===new URL(import.meta.url).pathname)writeFileSync(new URL('catalogue.json',import.meta.url),JSON.stringify(manifest,null,1)+'\n')
