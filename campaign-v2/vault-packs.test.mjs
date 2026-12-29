import test from 'node:test'
import assert from 'node:assert/strict'
import {profile,tear,finishPack,backup,restore,vaultStatus,packsKey} from './collection/profile.ts'
import {alsoUnlocks,byId,known,pool} from './collection/catalogue.ts'
import {ticketFor,shelves} from './collection/store.ts'
import {localLeaders} from './collection/access.ts'
import {stands} from './guests.ts'
import {costs} from './collection/rewards.ts'
const key='es2028_campaign_cards_v1'
function wallet(dust,owned={}){
 const data=new Map()
 if(dust!==undefined)data.set(key,JSON.stringify({dust,dustCredited:1,opened:1,bonusPacks:4,owned}))
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
test('P4.8 · Classic gates, exact Dust price, all 18 unique Legends and playable local tickets',()=>{
 const s=wallet(18000,{andrew_hastie:4521})
 assert.equal(costs.vault,globalThis.CAMPAIGN_ECON.VAULT_PACK_COST)
 let count=0
 for(const group of shelves.vault){
  assert.ok(vaultStatus(profile(s).owned)[group].unlocked)
  for(const c of pool('vault',group)){
   const before=profile(s)
   if(count<15)assert.throws(()=>tear(s,'vault','KAP',count),/locked/)
   if(count<16)assert.throws(()=>tear(s,'vault','DEM',count),/locked/)
   const receipt=tear(s,'vault',group,count++,()=>0)
   assert.equal(receipt.items.length,1)
   assert.equal(receipt.total,0)
   const card=byId.get(receipt.items[0].id)
   assert.equal(card.pool,group)
   assert.ok(!before.owned.has(card.id))
   const after=profile(s),raw=JSON.parse(s.getItem(key))
   assert.equal(after.dust,18000-count*1000)
   assert.equal(after.tokens,4)
   assert.equal(raw.owned.andrew_hastie,4521)
   assert.ok(raw.owned[card.person]&&after.owned.has(card.id))
   const t=ticketFor(card,after)
   assert.equal(t.leader,card.person)
   assert.ok(localLeaders(t.seat).includes(t.leader)&&(!t.nominee||stands(t.seat,t.nominee)))
   assert.ok(after.owned.has(alsoUnlocks(card.person))&&!before.owned.has(alsoUnlocks(card.person)))
   finishPack(s,count)
  }
  assert.throws(()=>tear(s,'vault',group,count),/complete/)
 }
 assert.equal(count,18)
})
test('P4.8 · no double spend across interruptions, backups, retries or failed writes',()=>{
 const s=wallet(1000,{bob_hawke:789})
 s.setItem(packsKey,JSON.stringify(['leader:john_curtin']))
 const before=backup(s)
 assert.throws(()=>tear({...s,setItem(){throw Error('full')}},'vault','ALP',0),/full/)
 assert.equal(backup(s),before)
 const r=tear(s,'vault','ALP',0,()=>0)
 assert.ok(!['leader:bob_hawke','leader:john_curtin'].includes(r.items[0].id))
 const copy=wallet()
 restore(copy,backup(s))
 assert.deepEqual(tear(copy,'vault','LIB',0),r)
 assert.equal(profile(copy).dust,0)
 finishPack(copy,r.serial)
 assert.throws(()=>tear(copy,'vault','ALP',0),/changed/)
 assert.throws(()=>tear(copy,'vault','ALP',1),/Dust/)
 assert.throws(()=>tear(wallet(999),'vault','ALP',0),/Dust/)
 assert.throws(()=>tear(wallet(1000),'vault','VIC',0),/unavailable/)
})
test('Hidden cards stay out of every list until found, and old Vault cards carry over',()=>{
 const fresh=profile(wallet(0)),names=known(fresh.owned).map(c=>c.id);assert.equal(names.length,248);assert.ok(!names.some(id=>/robert_menzies|tony_abbott$/.test(id)&&id!=='leader:tony_abbott'))
 const old=wallet(0);old.setItem(packsKey,JSON.stringify(['vault:robert_menzies','vault:bob_katter']))
 const p=profile(old);for(const id of ['leader:robert_menzies','candidate:robert_menzies','leader:bob_katter','candidate:katter_kennedy'])assert.ok(p.owned.has(id),id)
 assert.equal(known(p.owned).length,251)
})
