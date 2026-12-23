import {test} from 'node:test'
import assert from 'node:assert/strict'
import {nominees} from './nominees.ts'
import {leadersOf,progress,recordSeat,eligible,homes,incumbent} from './progress.ts'
import {sideOf} from './sides.ts'
import {collection} from './collection.mjs'
function memory(){
 const store=new Map()
 return {getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
}
test('new profiles only offer real home members and their own party leader',()=>{
 const p=progress(memory())
 for(const [seat,id] of Object.entries(homes)){
  assert.equal(window.SIM.DATA.seats.find(x=>x.n===seat).mem.replace('Anne Maree','Anne').replace('Luke John','Luke'),nominees[id].name)
  for(const other of Object.values(homes))assert.equal(eligible(p,seat,other,leadersOf(seat)[0]),id===other,seat+' '+other)
  assert.ok(!eligible(p,seat,id,'jim_chalmers'))
 }
})
test('seat and government wins are independent, permanent and idempotent',()=>{
 const store=memory(),jim='jim_chalmers'
 store.setItem('es2028_campaign_cards_v1',JSON.stringify({owned:{jim_chalmers:1}}))
 recordSeat(store,'Rankin',jim,false)
 assert.ok(!eligible(progress(store),'Sydney',jim,incumbent))
 recordSeat(store,'Rankin',jim,true)
 recordSeat(store,'Rankin',jim,true)
 assert.deepEqual(progress(store).members,[jim])
 assert.ok(eligible(progress(store),'Sydney',jim,incumbent))
 assert.ok(!eligible(progress(store),'Rankin',jim,jim))
 const win={leader:jim,party:'ALP',gov:true}
 const key='es2028_campaign_hof_v1'
 store.setItem(key,JSON.stringify([{...win,ab:true},{...win,gov:false}]))
 assert.ok(!eligible(progress(store),'Rankin',jim,jim))
 store.setItem(key,JSON.stringify([win]))
 assert.ok(eligible(progress(store),'Rankin',jim,jim))
 store.setItem(key,'[]')
 assert.ok(eligible(progress(store),'Dickson','ali_france',jim))
})
test('only owned Vault cards bypass both gates, independent of normal ownership',()=>{
 const store=memory()
 const vault=Object.keys(collection).filter(id=>collection[id].grade==='V')
 for(const id of vault){
  store.setItem('es2028_campaign_cards_v1',JSON.stringify({owned:{[id]:123,jim_chalmers:1}}))
  const p=progress(store)
  assert.deepEqual(p.vault,[id])
  assert.ok(eligible(p,'Dickson',id,id))
  assert.ok(!eligible(p,'Sydney','jim_chalmers',id))
 }
})
test('a classic Labor win unlocks leadership across seats without granting local eligibility',()=>{
 const store=memory()
 store.setItem('es2028_campaign_hof_v1',JSON.stringify([{party:'ALP',leader:'penny_wong',gov:true}]))
 for(const [seat,member] of Object.entries(homes)){
  assert.equal(eligible(progress(store),seat,member,'penny_wong'),sideOf(seat)==='ALP',seat)
  assert.ok(!eligible(progress(store),seat,'penny_wong',incumbent))
 }
})
test('the standard game keeps its four seats',async()=>{
 const {seatNames}=await import('./progress.ts')
 assert.deepEqual(seatNames,['Dickson','Grayndler','Rankin','Sydney'])
 const store=memory();store.setItem('campaign_v2_career_1',JSON.stringify({members:['richard_marles'],leaders:[]}))
 assert.deepEqual(progress(store).members,[])
})
