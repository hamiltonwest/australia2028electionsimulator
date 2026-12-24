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
 assert.equal(p.finishes.get('vault:bob_katter'),'set:archive')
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
