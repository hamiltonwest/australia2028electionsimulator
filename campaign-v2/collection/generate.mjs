// node collection/generate.mjs — snapshot the original collection without shipping the classic game.
import {writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {legacy} from '../legacy.mjs'
import {collection} from '../collection.mjs'
import {homes} from '../progress.ts'
import {nominees,localTraits} from '../nominees.ts'
import {leaders} from '../calendar.ts'
import {imageOf} from '../data.ts'
import {commons,guests,others} from '../guests.ts'
import {newLeaders} from '../newLeaders.ts'
import {leaderTraits,words} from '../leaderTraits.ts'
import {candidateWords,ownCandidate} from '../candidateTraits.ts'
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
function inOrder(list,letter,year,from=0){
 const of=c=>careers[nameKey(c.name)],when=c=>year(of(c))||9999
 list.sort((a,b)=>when(a)-when(b)||of(a).surname.localeCompare(of(b).surname,'en-AU')||a.name.localeCompare(b.name,'en-AU'))
 for(const [i,c] of list.entries())c.number=letter+'–'+pad(from+i+1)
 return list
}
const directory='Parliamentary portrait from the simulator member directory.'
const pad=n=>String(n).padStart(3,'0')
const originals=legacy.leaders.map(l=>{
 const c=collection[l.id],kind='leader'
 const pool=economy.vaultPackOf(l)??(l.party==='LNP'?l.sb==='Nationals'?'NAT':'LIB':l.party)
 return {id:kind+':'+l.id,person:l.id,kind,pool,number:'',name:l.name,party:c.party,grade:tierOf(careers[l.id].years),
  art:c.art,traits:[...l.plus,...l.minus],ticket:l.mates,adapted:Object.hasOwn(leaders,l.id),...(l.craftOnly||Object.hasOwn(guests,l.id)?{hidden:true}:{})}
})
const candidates=Object.entries(homes).sort(([a],[b])=>a.localeCompare(b,'en-AU')).map(([seat,id])=>{
 const n=nominees[id],pool=window.SIM.DATA.seats.find(s=>s.n===seat).st
 return {id:'candidate:'+id,person:id==='katter_kennedy'?'bob_katter':id,kind:'candidate',pool,seat,
  number:'',name:n.name,party:partyOf(seat),grade:tierOf(memberService[seat][1]),
  art:{src:imageOf(n.name).slice(3),pos:'50% 15%',credit:directory},traits:ownCandidate(id)?candidateWords(id):localTraits[id],ticket:[],adapted:true}
})
// The board photo is a close crop of the leader card's own picture, or the portrait from the member directory.
const cropped=new Set('john_mcewen john_gorton malcolm_fraser doug_anthony tim_fischer'.split(' '))
// Supplied by the owner from the pages named here.
const supplied={joh_bjelke_petersen:'Photo: Australian Information Service, 1983 · Source: National Library of Australia, nla.obj-137173016 · Edit: cropped',
 don_chipp:'Official portrait, 1974 · Source: Wikipedia, Don Chipp · Author and licence to be confirmed · Edit: cropped',
 natasha_stott_despoja:'Parliamentary portrait · Source: Parliament of Australia, former senator page · Licence to be confirmed',
 bob_brown:'Parliamentary portrait · Source: Parliament of Australia, former senator page · Licence to be confirmed'}
const board=id=>({src:'assets/img/members/'+id.replaceAll('_','-')+'.jpg',pos:'50% 15%',credit:supplied[id]??(commons[nominees[id].name]?'Portrait: Wikimedia Commons, File:'+commons[nominees[id].name]+' · Author and licence on the file page · Offline: '+(id==='harold_holt'?'supplied archival photograph, source to be confirmed':cropped.has(id)?nominees[id].art.credit:directory):cropped.has(id)?nominees[id].art.credit:directory)})
// Printed numbers don't move. Former members follow on from the last one.
const former=Object.entries(guests).map(([id,[party,pool,home]])=>({id:'candidate:'+id,person:id,kind:'candidate',pool,home,number:'',name:nominees[id].name,party,
 grade:tierOf(careers[id].years),art:board(id),traits:candidateWords(id),ticket:[],adapted:true,hidden:true}))
// The state whose packs favour each leader: the one they sat for.
const states=Object.fromEntries(Object.entries({VIC:'peter_costello stephen_conroy julia_gillard bill_shorten adam_bandt richard_di_natale josh_frydenberg bridget_mckenzie cathy_mcgowan jane_hume james_paterson steph_hodgins_may simon_holmes_a_court',NSW:'john_anderson mark_vaile tony_abbott mark_latham sussan_ley malcolm_turnbull scott_morrison david_shoebridge mehreen_faruqi kerryn_phelps perin_davey',QLD:'warren_truss wayne_swan pauline_hanson kevin_rudd peter_dutton murray_watt larissa_waters matt_canavan keith_pitt malcolm_roberts penny_allman_payne max_chandler_mather',SA:'christopher_pyne penny_wong cory_bernardi sarah_hanson_young',WA:'stephen_smith julie_bishop michaelia_cash',TAS:'nick_mckim christine_milne',ACT:'katy_gallagher',NT:'jacinta_nampijinpa_price'}).flatMap(([s,list])=>list.split(' ').map(id=>[id,s])))
// Series leaders without a House seat, found on their own. The portrait is the member directory's, or a close crop of their leader card.
const close=new Set('christine_milne richard_di_natale max_chandler_mather dugald_saunders keith_pitt john_anderson mark_vaile perin_davey'.split(' '))
const seatless=Object.entries(others).map(([id,[party,pool,home,standing]])=>({id:'candidate:'+id,person:id,kind:'candidate',pool,home,standing,number:'',name:nominees[id].name,party,
 grade:tierOf(careers[id].years),art:{src:imageOf(nominees[id].name).slice(3),pos:'50% 15%',credit:close.has(id)?originals.find(c=>c.person===id).art.credit+' · Edit: cropped':directory},traits:candidateWords(id),ticket:[],adapted:true}))
for(const l of originals)if(!l.hidden){l.state=careers[l.person].state??candidates.find(c=>c.person===l.person)?.pool??states[l.person];if(!l.state)throw Error('No state for '+l.person)}
// Leaders made for the beta. Their numbers follow on from the last original one, so nobody's card changes.
const added=Object.entries(newLeaders).map(([id,[name,party,state]])=>({id:'leader:'+id,person:id,kind:'leader',pool:party,number:'',name,party:party==='LIB'?'LNP':party,grade:tierOf(careers[id].years),
 art:{src:imageOf(name).slice(3),pos:'50% 15%',credit:directory},traits:leaderTraits[id].flatMap(h=>[h[0],words(h)]),ticket:[],adapted:true,state}))
export const manifest={starters,honours,answers:legacy.LO.map(o=>o.lo),cards:[...inOrder(originals,'L',c=>c.since),...inOrder(added,'L',c=>c.since,originals.length),...inOrder(candidates,'C',c=>c.federal??c.since),...inOrder(former,'C',c=>c.federal??c.since,candidates.length),...inOrder(seatless.filter(c=>!newLeaders[c.person]),'C',c=>c.since||2019,candidates.length+former.length),...inOrder(seatless.filter(c=>newLeaders[c.person]),'C',c=>c.since,candidates.length+former.length+seatless.filter(c=>!newLeaders[c.person]).length)]}
if(process.argv[1]===new URL(import.meta.url).pathname)writeFileSync(new URL('catalogue.json',import.meta.url),JSON.stringify(manifest,null,1)+'\n')
