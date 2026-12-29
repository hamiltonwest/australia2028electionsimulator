import test from 'node:test'
import assert from 'node:assert/strict'
import {profile,backup,restore,packsKey,favouritesKey} from './collection/profile.ts'
import {progressKey} from './progress.ts'
import {honours} from './collection/catalogue.ts'
const cards='es2028_campaign_cards_v1',ach='es2028_campaign_achievements_v1',hof='es2028_campaign_hof_v1'
function memory(){
 const m=new Map()
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}
}
test('P4.1 · wallet is shared and survives changes of release without double credit',()=>{
 const s=memory()
 assert.equal(profile(s).tokens,1)
 assert.deepEqual([...profile(s).owned],['candidate:richard_marles','leader:anthony_albanese'])
 s.setItem(cards,JSON.stringify({dust:1120,dustCredited:1,bonusPacks:5,opened:3,owned:{bob_katter:1,richard_marles:1},foil:{richard_marles:2},finish:{bob_katter:'set:archive'}}))
 s.setItem(ach,JSON.stringify({[honours[0].id]:1,stray:1}))
 s.setItem(progressKey,JSON.stringify({members:['ali_france'],leaders:[]}))
 const p=profile(s)
 assert.equal(p.tokens,4)
 assert.equal(p.dust,1120)
 assert.equal(p.finishes.get('leader:richard_marles'),'f2')
 assert.equal(p.finishes.get('leader:bob_katter'),'set:archive')
 assert.ok(!p.owned.has('candidate:ali_france')&&p.owned.has('candidate:katter_kennedy')&&p.owned.has('candidate:richard_marles'))
 s.setItem('beta_new_campaign','{}')
 assert.deepEqual(profile(s),p)
 const copy=memory()
 restore(copy,backup(s))
 assert.deepEqual(profile(copy),p)
 assert.throws(()=>restore(copy,backup(s)))
 assert.equal(copy.getItem('beta_new_campaign'),null)
})
test('P4.1 · old Hall of Fame, secret honours and spent tokens match classic',()=>{
 const s=memory()
 s.setItem(hof,JSON.stringify([{leader:'richard_marles',gov:true}]))
 assert.equal(profile(s).dust,50)
 assert.ok(!profile(s).owned.has('leader:richard_marles'))
 assert.equal(s.getItem(cards),null)
 s.setItem(cards,JSON.stringify({allPacks:true,opened:1}))
 assert.equal(profile(s).tokens,honours.filter(h=>!h.secret).length)
 s.setItem(ach,JSON.stringify({KATTER_MAJORITY:1}))
 assert.equal(profile(s).tokens,honours.length)
})
test('P4.1 · malformed data and storage failures cannot overwrite progress',()=>{
 const s=memory()
 s.setItem(cards,'{')
 assert.throws(()=>profile(s))
 assert.equal(s.getItem(cards),'{')
 const empty=memory()
 assert.throws(()=>restore(empty,'{"format":"campaign-collection-1","records":{"cards":{"dust":-4}}}'))
 const src=memory()
 src.setItem(cards,'{}')
 src.setItem(hof,'[]')
 assert.throws(()=>restore({...empty,setItem(k,v){if(k===hof)throw Error('quota');empty.setItem(k,v)}},backup(src)))
 assert.equal(empty.getItem(cards),null)
})

import {homeReady,canUse,nationalId} from './collection/access.ts'
test('P4.3 · editions gate tickets independently, including Classic starter grants',()=>{
 const s=memory()
 s.setItem(cards,JSON.stringify({owned:{angus_taylor:1,matt_canavan:1,pauline_hanson:1,david_shoebridge:1}}))
 s.setItem(progressKey,JSON.stringify({members:['anthony_albanese'],leaders:['richard_marles']}))
 const p=profile(s)
 assert.equal(p.owned.size,2)
 assert.ok(homeReady(p,'Corio')&&canUse(p,nationalId('ALP')))
 assert.ok(!homeReady(p,'Grayndler')&&!canUse(p,'leader:richard_marles')&&!canUse(p,nationalId('COA')))
 s.setItem(packsKey,JSON.stringify(['candidate:anthony_albanese','candidate:angus_taylor','leader:richard_marles']))
 s.setItem(favouritesKey,JSON.stringify(['leader:richard_marles']))
 assert.ok(homeReady(profile(s),'Grayndler')&&!homeReady(profile(s),'Hume'))
 s.setItem(cards,JSON.stringify({owned:{angus_taylor:1700000000000}}))
 assert.ok(homeReady(profile(s),'Hume')&&canUse(profile(s),nationalId('COA')))
 const copy=memory()
 restore(copy,backup(s))
 assert.equal(copy.getItem(favouritesKey),s.getItem(favouritesKey))
 assert.deepEqual(profile(copy),profile(s))
})

import {credit} from './collection/profile.ts'
import {payout} from './collection/rewards.ts'
import {draw} from './collection/draw.ts'
import {cards as editions} from './collection/catalogue.ts'
test('P4.4 · completion pays even on a loss and seat goals are independent of majorities',()=>{
 for(const [won,goal,tokens,dust] of [[false,false,2,60],[true,false,2,100],[true,true,4,150],[false,true,4,110]])
  assert.deepEqual(payout({won,goal}),{tokens,dust})
})
test('P4.4 · one atomic credit per campaign across reloads, backups and changed outcomes',()=>{
 const s=memory(),id='seat/Corio/blues/91',win={won:true,goal:true}
 s.setItem(cards,JSON.stringify({owned:{bob_hawke:1},bonusPacks:2,opened:2,dust:110,dustCredited:1,other:'intact'}))
 assert.deepEqual(credit(s,id,win),{tokens:4,dust:150,totalTokens:5,totalDust:260})
 const raw=JSON.parse(s.getItem(cards))
 assert.equal(raw.other,'intact')
 assert.equal(raw.bonusPacks,6)
 assert.equal(credit(s,id,{won:false,goal:false}),null)
 const copy=memory()
 restore(copy,backup(s))
 assert.equal(credit(copy,id,win),null)
 credit(copy,'national/ALP/blues/91',{won:false,goal:false})
 assert.equal(profile(copy).tokens,7)
 assert.equal(profile(copy).dust,320)
 assert.deepEqual(profile(copy).owned,profile(s).owned)
})
test('P4.4 · retry a storage failure and preserve Classic migration without minting beta cards',()=>{
 const s=memory(),win={won:true,goal:true}
 s.setItem(hof,JSON.stringify([{leader:'richard_marles',gov:true}]))
 const before=profile(s)
 assert.throws(()=>credit({...s,setItem(){throw Error('quota')}},'a',win))
 assert.equal(s.getItem(cards),null)
 credit(s,'a',win)
 assert.deepEqual(profile(s).owned,before.owned)
 assert.equal(profile(s).dust,200)
 credit(s,'b',win)
 assert.equal(profile(s).dust,350)
})
test('P4.4 · every opening candidate pack gives a second ready seat and all regular packs guarantee missing editions',()=>{
 for(const kind of ['candidate','leader']){
  for(const key of new Set(editions.filter(c=>c.kind===kind&&!c.hidden).map(c=>c.pool))){
   for(const n of [0,.5,.99999]){
    const p=profile(memory())
    const group=editions.filter(c=>c.kind===kind&&!c.hidden&&c.pool===key)
    for(let i=0;i<group.length;i++){
     const draw3=draw(kind,key,p.owned,()=>n)
     assert.equal(new Set(draw3.map(c=>c.id)).size,3)
     assert.equal(draw3.filter(c=>c.pool===key).length,({TAS:2,ACT:1,NT:1})[key]??3)
     if(group.some(c=>!p.owned.has(c.id)))assert.ok(draw3.some(c=>c.pool===key&&!p.owned.has(c.id)))
     for(const c of draw3)p.owned.add(c.id)
     if(!i&&kind==='candidate')assert.ok(draw3.some(c=>c.seat!=='Corio'&&homeReady(p,c.seat)),key)
    }
   }
  }
 }
})

import {tear,finishPack,dustFor} from './collection/profile.ts'
test('P4.5 · a tear saves cost, cards and Dust together, survives backup and cannot reroll',()=>{
 const s=memory()
 assert.throws(()=>tear(s,'leader','ALP',0))
 assert.throws(()=>tear(s,'candidate','bad',0))
 assert.throws(()=>tear({...s,setItem(){throw Error('quota')}},'candidate','VIC',0))
 assert.equal(s.getItem(cards),null)
 const pack=tear(s,'candidate','VIC',0,()=>0)
 assert.equal(pack.seal,40)
 const p=profile(s)
 assert.equal(p.tokens,0)
 assert.equal(p.dust,pack.total)
 assert.equal(pack.items.length,3)
 assert.ok(pack.items.every(c=>p.owned.has(c.id)))
 assert.ok(pack.items.some(c=>editions.find(e=>e.id===c.id).seat!=='Corio'&&homeReady(p,editions.find(e=>e.id===c.id).seat)))
 const copy=memory()
 restore(copy,backup(s))
 assert.deepEqual(tear(copy,'candidate','WA',0,()=>.5),pack)
 assert.deepEqual(profile(copy),p)
 finishPack(copy,2)
 assert.deepEqual(profile(copy).opening,pack)
 finishPack(copy,1)
 credit(copy,'test',{won:false,goal:false})
 assert.throws(()=>tear(copy,'candidate','VIC',0))
 const leader=tear(copy,'leader','LIB',1,()=>0)
 assert.equal(profile(copy).tokens,0)
 assert.equal(profile(copy).dust,pack.total+60+leader.total)
 assert.ok(leader.items.every(c=>JSON.parse(copy.getItem(cards)).owned[c.id.slice(7)]))
})
test('P4.5 · double seal and rarity Dust, no spend on a complete pack',()=>{
 const ids=['A','E','B'].map(g=>editions.find(c=>c.grade===g).id)
 const dust=dustFor(ids,new Set(ids.slice(0,2)))
 assert.deepEqual(dust.perCard.map(c=>c.dust),[360,50,0])
 assert.equal(dust.totalDust,450)
 const s=memory()
 s.setItem(packsKey,JSON.stringify(editions.filter(e=>e.pool==='NT').map(c=>c.id)))
 assert.throws(()=>tear(s,'candidate','NT',0))
 assert.equal(profile(s).tokens,1)
})

import {shelves,stock,ticketFor} from './collection/store.ts'
import {byId} from './collection/catalogue.ts'
test('P4.6 · all editions are listed once and playable previews honour role locks',()=>{
 const p=profile(memory())
 const inventory=Object.entries(shelves).flatMap(([kind,keys])=>keys.map(key=>stock(kind,key,p)))
 assert.equal(inventory.length,20)
 const ids=inventory.flatMap(g=>g.editions.map(c=>c.id))
 assert.equal(ids.length,266)
 assert.equal(new Set(ids).size,266)
 assert.equal(inventory.reduce((n,g)=>n+g.archival.length,0),0)
 assert.equal(inventory.reduce((n,g)=>n+g.missing.length,0),264)
 assert.deepEqual(ticketFor(byId.get('candidate:anthony_albanese'),p),{seat:'Grayndler',leader:'anthony_albanese'})
 assert.deepEqual(ticketFor(byId.get('leader:richard_marles'),p),{seat:'Corio',leader:'richard_marles'})
 assert.deepEqual(ticketFor(byId.get('leader:angus_taylor'),p),{party:'COA'})
 assert.equal(ticketFor(byId.get('candidate:angus_taylor'),p),undefined)
 assert.equal(stock('leader','LIB',p).playable.length,1)
 assert.equal(stock('leader','LIB',p).archival.length,0)
 assert.equal(stock('leader','IND',p).playable.length,0)
 p.owned.add('leader:angus_taylor')
 assert.deepEqual(ticketFor(byId.get('candidate:angus_taylor'),p),{seat:'Hume',leader:'angus_taylor'})
 assert.equal(stock('leader','LIB',p).playable.length,0)
})

import {progress} from './collection/mastery.ts'
test('P4.9 · mastery follows played editions once, separately from ownership and payment',()=>{
 const s=memory(),v='leader:bob_katter',c='candidate:katter_kennedy',l='leader:anthony_albanese'
 s.setItem(packsKey,JSON.stringify([v,c]))
 const win={won:true,goal:true}
 const first=credit(s,'one',win,[v,v,'leader:campaign_manager','leader:angus_taylor'])
 assert.equal(first.mastery.length,1)
 assert.deepEqual(first.mastery[0],{id:v,stars:2,points:3,next:6,gained:3,promoted:true})
 assert.equal(credit(s,'one',win,[c,l]),null)
 assert.equal(profile(s).mastery[c],undefined)
 credit(s,'two',{won:false,goal:true},[c,l])
 assert.deepEqual(profile(s).mastery[l],{runs:1,wins:0,goals:1})
 assert.deepEqual(profile(s).mastery[c],profile(s).mastery[l])
 for(let i=0;i<5;i++)credit(s,'repeat'+i,win,[v])
 const copy=memory()
 restore(copy,backup(s))
 assert.equal(credit(copy,'one',win,[v]),null)
 assert.deepEqual(progress(profile(copy).mastery[v]),{points:18,stars:5,next:undefined})
 assert.deepEqual(profile(copy),profile(s))
})
test('P4.9 · malformed counters cannot be restored, failed writes leave both rewards and mastery unpaid',()=>{
 const s=memory(),id='candidate:richard_marles',loss={won:false,goal:false}
 assert.throws(()=>credit({...s,setItem(){throw Error('full')}},'game',loss,[id]))
 assert.equal(profile(s).mastery[id],undefined)
 assert.equal(credit(s,'game',loss,[id]).mastery[0].stars,1)
 const snapshot=JSON.parse(backup(s))
 snapshot.records.cards.betaMastery[id].wins=2
 assert.throws(()=>restore(memory(),JSON.stringify(snapshot)),/careers/)
})
