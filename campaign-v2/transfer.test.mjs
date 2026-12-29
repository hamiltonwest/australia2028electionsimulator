import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {applyCheat,profileCode,loadProfile} from './collection/transfer.ts'
import {profile,keys,tear,credit,finishPack,economy,vaultStatus} from './collection/profile.ts'
import {cards,honours} from './collection/catalogue.ts'
import {localLeaders,homeReady} from './collection/access.ts'
import {homes} from './progress.ts'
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
 const r=tear(s,'candidate','VIC',0,()=>.3)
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
test('All five Classic phrases cover beta packs, all tickets and a scoped reset',()=>{
 const s=memory()
 applyCheat(s,'PackRippers');applyCheat(s,'PackRippers')
 assert.equal(profile(s).tokens,501)
 applyCheat(s,'DustVault')
 assert.equal(profile(s).dust,100000)
 assert.throws(()=>tear(s,'vault','DEM',0),/locked/)
 applyCheat(s,'PackAddict')
 const a=profile(s)
 assert.ok(vaultStatus(a.owned,a.allSeries).DEM.unlocked)
 tear(s,'vault','DEM',0)
 assert.equal(profile(s).owned.size,4)
 assert.ok(!profile(s).owned.has('leader:bob_katter'))
 finishPack(s,1)
 applyCheat(s,'CheatMachine')
 const full=profile(s)
 assert.equal(full.dust,104000)
 assert.equal(full.owned.size,cards.length)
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
 assert.equal(profile(s).owned.size,2)
})
