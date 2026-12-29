import test from 'node:test'
import assert from 'node:assert/strict'
import {backup,finishPack,packsKey,profile,restore,tear} from './collection/profile.ts'
import {alsoUnlocks,byId,known} from './collection/catalogue.ts'
import {allFound,ticketFor} from './collection/store.ts'
import {localLeaders} from './collection/access.ts'
import {stands} from './guests.ts'
import {GUARANTEE,legendId,legendKinds,legends,pieceOf,rollLegend} from './collection/legends.ts'
const key='es2028_campaign_cards_v1'
const generator=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function wallet(extra={}){
 const data=new Map([[key,JSON.stringify({dust:0,dustCredited:1,opened:0,bonusPacks:5000,owned:{},...extra})]])
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
test('There are 19 Vault Legends in four kinds, and everyone on one is hidden or already a leader',()=>{
 assert.equal(legends.length,19);assert.deepEqual(Object.keys(legendKinds).map(k=>legends.filter(l=>l.kind===k).length),[4,10,2,3])
 const who=legends.flatMap(l=>l.who);assert.equal(who.length,23);assert.equal(new Set(who).size,23)
 for(const id of who){assert.ok(byId.get('leader:'+id),id);assert.equal(!!alsoUnlocks(id),id!=='bob_katter',id)}
 for(const n of [1,75])for(const k of ['steps','palace'])assert.ok(pieceOf(k,n)>=0&&pieceOf(k,n)<9)
})
test('Each kind turns up at its printed odds',()=>{
 const random=generator(11),n=200000,got={}
 for(let i=0;i<n;i++){const l=rollLegend(new Set(),0,random);if(l)got[l.kind]=(got[l.kind]??0)+1}
 for(const [k,{odds}] of Object.entries(legendKinds))assert.ok(Math.abs(n/got[k]/odds-1)<.08,k+' 1 in '+n/got[k])
})
test('A pack never repeats a Vault Legend, the 25th always has one, and pulling it opens both cards',()=>{
 const s=wallet(),random=generator(3);let dry=0,longest=0,count=0,serial=0
 while(count<19){
  const before=profile(s),r=tear(s,['VIC','NT','QLD'][serial%3],serial,random),l=legends.find(x=>legendId(x)===r.items[3].id),after=profile(s)
  assert.equal(r.items.length,4);assert.ok(r.items.slice(0,3).every(i=>byId.get(i.id).kind==='candidate'))
  if(l){
   count++;longest=Math.max(longest,dry);dry=0
   assert.ok(!before.legends.has(l.key));const no=after.legends.get(l.key);assert.ok(no>=1&&no<=l.run)
   for(const id of l.who){
    // Katter still sits, so his candidate card is found on its own.
    assert.ok(after.owned.has('leader:'+id),id);if(id==='bob_katter')continue
    assert.ok(after.owned.has(alsoUnlocks(id)),id)
    const t=ticketFor(byId.get('leader:'+id),after);assert.ok(t&&localLeaders(t.seat).includes(t.leader)&&(!t.nominee||stands(t.seat,t.nominee)),id)
   }
  }else{dry++;assert.equal(byId.get(r.items[3].id).kind,'leader')}
  finishPack(s,++serial)
  assert.ok(dry<GUARANTEE)
 }
 const numbers=profile(s).legends;finishPack(s,serial)
 assert.deepEqual(profile(s).legends,numbers)
 while(!allFound(profile(s)))finishPack(s,tear(s,['VIC','NSW','QLD','WA','SA','TAS','ACT','NT'][serial%8],serial++,random).serial)
 assert.throws(()=>tear(s,'VIC',serial),/every card/)
})
test('A pulled Vault Legend keeps its number across backups, retries and failed writes',()=>{
 const s=wallet({legendDry:24}),before=backup(s)
 assert.throws(()=>tear({...s,setItem(){throw Error('full')}},'VIC',0),/full/);assert.equal(backup(s),before)
 const r=tear(s,'VIC',0,()=>.5),copy={m:new Map(),getItem(k){return this.m.get(k)??null},setItem(k,v){this.m.set(k,v)},removeItem(k){this.m.delete(k)}}
 assert.ok(r.items[3].id.startsWith('legend:'));restore(copy,backup(s))
 assert.deepEqual(tear(copy,'NSW',0),r);assert.deepEqual(profile(copy).legends,profile(s).legends)
 const bad=JSON.parse(backup(s));bad.records.cards.legendNo.curtin=999;assert.throws(()=>restore({...copy,m:new Map(),getItem(){return null},setItem(){},removeItem(){}},JSON.stringify(bad)),/print numbers/)
})
test('Hidden cards stay out of every list until found, and old Vault cards carry over',()=>{
 const names=known(profile(wallet()).owned).map(c=>c.id);assert.equal(names.length,335);assert.ok(!names.some(id=>/robert_menzies|tony_abbott|julia_gillard/.test(id)))
 const old=wallet({betaCards:['vault:bob_hawke'],betaOpening:{kind:'vault',key:'ALP',serial:1,items:[{id:'vault:bob_hawke',dust:0}],seal:0,total:0},betaSerial:1});old.setItem(packsKey,JSON.stringify(['vault:robert_menzies','vault:bob_katter']))
 const p=profile(old);for(const id of ['leader:bob_hawke','candidate:bob_hawke','leader:robert_menzies','candidate:robert_menzies','leader:bob_katter'])assert.ok(p.owned.has(id),id)
 assert.equal(known(p.owned).length,340);assert.ok(!p.owned.has('candidate:katter_kennedy'));assert.equal(p.opening,undefined);assert.equal(p.legends.size,0)
})
