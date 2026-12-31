import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {applyCheat,cheats,profileCode,loadProfile} from './collection/transfer.ts'
import {profile,keys,tear,credit,finishPack,economy,dealStarter,backup,restore} from './collection/profile.ts'
import {cards,honours,byId} from './collection/catalogue.ts'
import {localLeaders,homeReady,canUse} from './collection/access.ts'
import {homes} from './progress.ts'
import {legends} from './collection/legends.ts'
import {seriesCards} from './collection/series.ts'
import {challengers} from './nationalLeaders.ts'
function memory(){
 const m=new Map()
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size},m}
}
function classic(localStorage){
 const window={addEventListener(){},CAMPAIGN_ECON:economy}
 runInNewContext(readFileSync('../assets/js/campaign-board.js','utf8'),{localStorage,window,document:{documentElement:{classList:{toggle(){}}}},setTimeout(){},btoa,atob})
 return window.CampaignBoard
}
test('Classic code and text file interoperability, merging existing records and best daily scores',()=>{
 const s=memory(),t=memory(),day='es2028_campaign_daily_v1'
 s.setItem(keys.history,JSON.stringify([{at:5,leader:'bob_hawke',label:'Café 🗳️'}]))
 s.setItem(keys.cards,JSON.stringify({owned:{bob_hawke:100},dust:500,dustCredited:1,bonusPacks:10}))
 s.setItem(day,JSON.stringify({a:{score:22},b:{score:1}}))
 t.setItem(day,JSON.stringify({a:{score:20},b:{score:3}}))
 t.setItem(keys.favourites,JSON.stringify(['leader:anthony_albanese']))
 credit(t,'x',{won:true,goal:true},['candidate:richard_marles'])
 const code=classic(s).code()
 loadProfile(t,'Australia 2028 Election Simulator: campaign profile\n\n'+code)
 assert.ok(profile(t).owned.has('leader:bob_hawke'))
 assert.equal(profile(t).dust,500)
 assert.equal(profile(t).tokens,11)
 assert.equal(profile(t).mastery['candidate:richard_marles'].runs,1)
 assert.deepEqual(JSON.parse(t.getItem(day)),{a:{score:22},b:{score:3}})
 const snapshot=classic(s).parse(profileCode(t))
 assert.equal(snapshot.hof[0].label,'Café 🗳️')
 assert.equal(snapshot.cards.owned.bob_hawke,100)
 assert.equal(snapshot.beta.favourites[0],'leader:anthony_albanese')
 loadProfile(t,code)
 assert.equal(profile(t).dust,500)
 assert.equal(JSON.parse(t.getItem(keys.history)).length,1)
})
test('Transfer retains unfinished reveals and reward history, failed imports leave progress intact',()=>{
 const s=memory(),t=memory()
 credit(s,'y',{won:true,goal:false},['leader:anthony_albanese'])
 const r=tear(s,'VIC',0,()=>.3)
 const code=profileCode(s)
 assert.throws(()=>loadProfile(t,code+'X'))
 assert.equal(t.length,0)
 assert.throws(()=>loadProfile({...t,setItem(k,v){if(k===keys.cards)throw Error('full');t.setItem(k,v)}},code))
 assert.equal(t.length,0)
 loadProfile(t,code)
 assert.deepEqual(profile(t),profile(s))
 assert.equal(credit(t,'y',{won:true,goal:true}),null)
 finishPack(t,r.serial)
 loadProfile(t,code)
 assert.equal(profile(t).opening,undefined)
})
test('Beta cheats cover packs, all playable leaders and a scoped reset',()=>{
 const s=memory()
 applyCheat(s,'PackRippers');applyCheat(s,'PackRippers')
 assert.equal(profile(s).tokens,501)
 applyCheat(s,'DustVault')
 assert.equal(profile(s).dust,100000)
 assert.equal(Object.hasOwn(cheats,'PackAddict'),false)
 const first=tear(s,'NT',0,()=>.4)
 finishPack(s,1)
 applyCheat(s,'CheatMachine')
 const full=profile(s)
 assert.equal(full.dust,105000+first.total)
 assert.equal(full.legends.size,19)
 assert.equal(full.owned.size,cards.length)
 for(const card of [...legends,...seriesCards]){
  for(const id of card.who)assert.ok(canUse(full,'leader:'+id),id)
 }
 for(const card of seriesCards)assert.ok(full.series.has(card.code),card.code)
 const restored=memory()
 loadProfile(restored,profileCode(s))
 const earned=JSON.parse(restored.getItem('campaign_v2_achievements'))
 for(const id of Object.keys(challengers))assert.ok(earned['room:led:'+id],id)
 assert.equal(Object.keys(JSON.parse(s.getItem(keys.honours))).length,honours.length)
 assert.equal(Object.keys(JSON.parse(s.getItem('es2028_campaign_lo_v1'))).length,235)
 for(const seat of Object.keys(homes))assert.ok(homeReady(full,seat),seat)
 assert.ok(localLeaders('Bowman').includes('andrew_hastie'))
 s.setItem('beta_123_campaign_v2_7_blues_Corio','x')
 s.setItem('beta_456_campaign_national_1_ALP_blues','x')
 s.setItem('es2028_campaign_daily_v1','{}')
 s.setItem(keys.history,'[]')
 s.setItem('unrelated','stay')
 applyCheat(s,'ResetProfile')
 assert.deepEqual([...s.m.keys()].sort(),['es2028_campaign_daily_v1',keys.history,'unrelated'].sort())
 assert.equal(profile(s).owned.size,3)
})

test('a blank beta profile keeps its two leader cards and two random candidate cards',()=>{
 const s=memory()
 dealStarter(s,()=>.25)
 const fixed=['leader:anthony_albanese','leader:angus_taylor']
 const first=profile(s).owned
 assert.equal(first.size,4)
 for(const id of fixed)assert.ok(first.has(id),id)
 for(const person of ['richard_marles','anthony_albanese','angus_taylor'])assert.ok(!first.has('candidate:'+person),person)
 const random=[...first].filter(id=>!fixed.includes(id)).map(id=>byId.get(id))
 assert.deepEqual(random.map(c=>c.party).sort(),['ALP','LIB'])
 assert.ok(random.every(c=>c.kind==='candidate'&&c.seat&&c.adapted))
 dealStarter(s,()=>{throw Error('Starter cards should already be saved')})
 const copy=memory()
 loadProfile(copy,profileCode(s))
 assert.deepEqual(profile(copy).owned,first)
 const other=memory()
 dealStarter(other,()=>.9)
 restore(other,backup(s))
 assert.deepEqual(profile(other).owned,first)
 applyCheat(s,'ResetProfile')
 assert.equal(s.getItem(keys.starter),null)
})

test('existing collections keep their original starters and balances',()=>{
 const old=memory()
 applyCheat(old,'DustVault')
 dealStarter(old,()=>{throw Error('An existing collection should not redraw')})
 assert.ok(profile(old).owned.has('candidate:richard_marles'))
 assert.equal(profile(old).dust,100000)
})
