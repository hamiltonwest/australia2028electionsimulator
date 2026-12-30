import test from 'node:test'
import assert from 'node:assert/strict'
import {wearBorder,buy,priceOf,profile,backup,restore,packsKey,favouritesKey} from './collection/profile.ts'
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
 assert.deepEqual([...profile(s).owned],['candidate:richard_marles','leader:anthony_albanese','leader:angus_taylor'])
 s.setItem(cards,JSON.stringify({dust:1120,dustCredited:1,bonusPacks:5,opened:3,owned:{bob_katter:1,richard_marles:1},foil:{richard_marles:2},finish:{bob_katter:'set:archive'}}))
 s.setItem(ach,JSON.stringify({[honours[0].id]:1,stray:1}))
 s.setItem(progressKey,JSON.stringify({members:['ali_france'],leaders:[]}))
 const p=profile(s)
 assert.equal(p.tokens,4)
 assert.equal(p.dust,1120)
 assert.equal(p.finishes.get('leader:richard_marles'),'f2')
 assert.equal(p.finishes.get('leader:bob_katter'),'set:archive')
 assert.ok(!p.owned.has('candidate:ali_france')&&!p.owned.has('candidate:katter_kennedy')&&p.owned.has('candidate:richard_marles'))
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
 assert.equal(p.owned.size,3)
 assert.ok(homeReady(p,'Corio')&&canUse(p,nationalId('ALP')))
 assert.ok(!homeReady(p,'Grayndler')&&!canUse(p,'leader:richard_marles')&&canUse(p,nationalId('COA')))
 s.setItem(packsKey,JSON.stringify(['candidate:anthony_albanese','candidate:angus_taylor','leader:richard_marles']))
 s.setItem(favouritesKey,JSON.stringify(['leader:richard_marles']))
 assert.ok(homeReady(profile(s),'Grayndler')&&homeReady(profile(s),'Hume'))
 s.setItem(cards,JSON.stringify({owned:{angus_taylor:1700000000000}}))
 assert.ok(homeReady(profile(s),'Hume')&&canUse(profile(s),nationalId('COA')))
 const copy=memory()
 restore(copy,backup(s))
 assert.equal(copy.getItem(favouritesKey),s.getItem(favouritesKey))
 assert.deepEqual(profile(copy),profile(s))
})

import {credit} from './collection/profile.ts'
import {payout} from './collection/rewards.ts'
import {draw,drawLeader} from './collection/draw.ts'
import {byId,pool,cards as editions} from './collection/catalogue.ts'
import {legendId,legends} from './collection/legends.ts'
test('P4.4 · completion pays even on a loss and seat goals are independent of majorities',()=>{
 for(const [won,goal,tokens,dust] of [[false,false,5,60],[true,false,7,100],[true,true,9,150],[false,true,7,110]])
  assert.deepEqual(payout({won,goal}),{tokens,dust})
})
test('P4.4 · one atomic credit per campaign across reloads, backups and changed outcomes',()=>{
 const s=memory(),id='seat/Corio/blues/91',win={won:true,goal:true}
 s.setItem(cards,JSON.stringify({owned:{bob_hawke:1},bonusPacks:2,opened:2,dust:110,dustCredited:1,other:'intact'}))
 assert.deepEqual(credit(s,id,win),{tokens:9,dust:150,totalTokens:10,totalDust:260})
 const raw=JSON.parse(s.getItem(cards))
 assert.equal(raw.other,'intact')
 assert.equal(raw.bonusPacks,11)
 assert.equal(credit(s,id,{won:false,goal:false}),null)
 const copy=memory()
 restore(copy,backup(s))
 assert.equal(credit(copy,id,win),null)
 credit(copy,'national/ALP/blues/91',{won:false,goal:false})
 assert.equal(profile(copy).tokens,15)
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
test('Every state pack holds three candidates and a leader, gives a second ready seat first, and always helps while something is missing',()=>{
 for(const key of shelves)for(const n of [0,.5,.99999]){
  const p=profile(memory()),group=pool('candidate',key)
  for(let i=0;i<group.length;i++){
   const three=draw(key,p.owned,()=>n)
   assert.equal(new Set(three.map(c=>c.id)).size,3);assert.ok(three.every(c=>c.kind==='candidate'&&!c.hidden))
   assert.equal(three.filter(c=>c.pool===key).length,({TAS:2,ACT:1,NT:1})[key]??3)
   if(group.some(c=>!p.owned.has(c.id)))assert.ok(three.some(c=>c.pool===key&&!p.owned.has(c.id)))
   for(const c of three)p.owned.add(c.id)
   if(!i)assert.ok(three.some(c=>c.seat!=='Corio'&&homeReady(p,c.seat)),key)
  }
 }
 let seed=7;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),owned=new Set(['leader:anthony_albanese']),got={}
 for(let i=0;i<4000;i++){const l=drawLeader('QLD',owned,random);assert.ok(l.kind==='leader'&&!l.hidden);got[l.state]=(got[l.state]??0)+1}
 assert.ok(got.QLD/4000>.38&&got.QLD/4000<.62,'home share '+got.QLD/4000)
 // Once you have every leader from the state, the slot looks everywhere.
 for(const l of pool('leader','NT'))owned.add(l.id)
 assert.ok(Array.from({length:300},()=>drawLeader('NT',owned,random)).some(l=>l.state!=='NT'))
})

import {tear,finishPack,dustFor} from './collection/profile.ts'
test('P4.5 · a tear saves cost, cards and Dust together, survives backup and cannot reroll',()=>{
 const s=memory()
 assert.throws(()=>tear(s,'bad',0))
 assert.throws(()=>tear({...s,setItem(){throw Error('quota')}},'VIC',0))
 assert.equal(s.getItem(cards),null)
 const pack=tear(s,'VIC',0,()=>.4)
 assert.equal(pack.seal,40)
 const p=profile(s)
 assert.equal(p.tokens,0)
 assert.equal(p.dust,pack.total)
 assert.equal(pack.items.length,4);assert.ok(pack.items[3].id.startsWith('leader:'))
 assert.ok(pack.items.every(c=>p.owned.has(c.id)))
 assert.ok(pack.items.some(c=>editions.find(e=>e.id===c.id).seat&&editions.find(e=>e.id===c.id).seat!=='Corio'&&homeReady(p,editions.find(e=>e.id===c.id).seat)))
 const copy=memory()
 restore(copy,backup(s))
 assert.deepEqual(tear(copy,'WA',0,()=>.5),pack)
 assert.deepEqual(profile(copy),p)
 finishPack(copy,2)
 assert.deepEqual(profile(copy).opening,pack)
 finishPack(copy,1)
 credit(copy,'test',{won:false,goal:false})
 assert.throws(()=>tear(copy,'VIC',0))
 const second=tear(copy,'NSW',1,()=>.4)
 assert.equal(profile(copy).tokens,4)
 assert.equal(profile(copy).dust,pack.total+60+second.total)
 assert.ok(JSON.parse(copy.getItem(cards)).owned[second.items[3].id.slice(7)])
})
test('P4.5 · double seal and rarity Dust, no spend on a complete pack',()=>{
 const ids=['A','E','B'].map(g=>editions.find(c=>c.grade===g).id)
 const dust=dustFor(ids,new Set(ids.slice(0,2)))
 assert.deepEqual(dust.perCard.map(c=>c.dust),[360,50,0])
 assert.equal(dust.totalDust,450)
 const s=memory()
 s.setItem(cards,JSON.stringify({owned:{},opened:0,dust:0,dustCredited:1,bonusPacks:0,betaCards:[...editions.map(c=>c.id),...legends.map(legendId)]}))
 assert.throws(()=>tear(s,'NT',0),/every card/)
 assert.equal(profile(s).tokens,1)
})

import {shelves,stock,ticketFor} from './collection/store.ts'
test('P4.6 · all editions are listed once and playable previews honour role locks',()=>{
 const p=profile(memory())
 const inventory=shelves.map(key=>stock(key,p)),ids=inventory.flatMap(g=>g.editions.map(c=>c.id))
 assert.equal(inventory.length,8);assert.equal(ids.length,335);assert.equal(new Set(ids).size,335)
 assert.equal(inventory.reduce((n,g)=>n+g.missing.length,0),332)
 assert.deepEqual(ticketFor(byId.get('candidate:anthony_albanese'),p),{seat:'Grayndler',leader:'anthony_albanese'})
 assert.deepEqual(ticketFor(byId.get('leader:richard_marles'),p),{seat:'Corio',leader:'richard_marles'})
 assert.deepEqual(ticketFor(byId.get('leader:angus_taylor'),p),{party:'COA'})
 assert.deepEqual(ticketFor(byId.get('candidate:angus_taylor'),p),{seat:'Hume',leader:'angus_taylor'})
})

import {progress} from './collection/mastery.ts'
test('P4.9 · mastery follows played editions once, separately from ownership and payment',()=>{
 const s=memory(),v='leader:bob_katter',c='candidate:katter_kennedy',l='leader:anthony_albanese'
 s.setItem(packsKey,JSON.stringify([v,c]))
 const win={won:true,goal:true}
 const first=credit(s,'one',win,[v,v,'leader:campaign_manager','leader:sussan_ley'])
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

test('buying a candidate with Dust pays its border price once, and leaders are never for sale',()=>{
 const m=new Map([['es2028_campaign_cards_v1',JSON.stringify({owned:{},dust:12000,dustCredited:1})]]),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}
 const id='candidate:anthony_albanese',before=profile(s).dust,price=priceOf(id)
 buy(s,id);assert.equal(profile(s).dust,before-price);assert.ok(profile(s).owned.has(id))
 buy(s,id);assert.equal(profile(s).dust,before-price)
 assert.throws(()=>buy(s,'candidate:tanya_plibersek'),/Not enough Dust/)
 assert.throws(()=>buy(s,'leader:peter_dutton'),/Only candidate/)
 assert.equal(priceOf('candidate:gough_whitlam'),undefined)
})
test('borders are bought once with Dust, swapped freely, and set frames wait for the whole set',()=>{
 const s=memory()
 const id='leader:larissa_waters',set='bob_brown christine_milne richard_di_natale adam_bandt larissa_waters david_shoebridge'.split(' ')
 const put=v=>s.setItem(cards,JSON.stringify({dust:0,owned:{},opened:0,...v}))
 put({dust:3900,dustCredited:1,betaCards:[id,'candidate:anthony_albanese']})
 const dust=()=>JSON.parse(s.getItem(cards)).dust,on=c=>profile(s).finishes.get(c)
 wearBorder(s,id,'f1');assert.equal(dust(),3400);assert.equal(on(id),'f1')
 wearBorder(s,'candidate:anthony_albanese','f1');assert.notEqual(on('leader:anthony_albanese'),'f1','candidate and leader cards are separate')
 wearBorder(s,id,'std');wearBorder(s,id,'f1');assert.equal(dust(),2900,'swapping is free')
 wearBorder(s,id,'f2');assert.equal(dust(),1400)
 assert.throws(()=>wearBorder(s,id,'set:greens'),/whole set/)
 assert.throws(()=>wearBorder(s,id,'set:nats'),/fit/)
 assert.throws(()=>wearBorder(s,'leader:bob_brown','f1'),/fit/)
 const w=JSON.parse(s.getItem(cards));w.betaCards=[...w.betaCards,...set.map(p=>'leader:'+p)];put(w)
 wearBorder(s,id,'set:greens');assert.equal(dust(),400);assert.equal(on(id),'set:greens')
 const before=s.getItem(cards);assert.throws(()=>wearBorder(s,'leader:bob_brown','f1'),/Dust/);assert.equal(s.getItem(cards),before)
})
