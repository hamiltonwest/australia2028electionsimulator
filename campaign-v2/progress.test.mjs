import {test} from 'node:test'
import assert from 'node:assert/strict'
import {progress,recordSeat,eligible,homes,incumbent} from './progress.ts'
import {collection} from './collection.mjs'
function memory(){
 const store=new Map()
 return {getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
}
test('new profiles only offer real home members and the current Labor leader',()=>{
 const p=progress(memory())
 for(const [seat,id] of Object.entries(homes)){
  assert.equal(window.SIM.DATA.seats.find(x=>x.n===seat).mem,collection[id]?.name??'Ali France')
  for(const other of Object.values(homes))assert.equal(eligible(p,seat,other,incumbent),id===other)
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
