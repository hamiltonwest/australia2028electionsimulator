import test from 'node:test'
import assert from 'node:assert/strict'
import './beta-env.mjs'
const {tiers,rarityOf,RARES}=await import('./rarity.ts'),D=await import('./deck.ts'),{fresh}=await import('./everyday.ts'),{printed}=await import('./hand.ts')
test('each row of fifty is 30 Common, 12 Uncommon, 6 Rare and 2 Legendary',()=>{
 for(const row of [0,1,2]){
  const ids=[...printed[row],...fresh[row]].map(c=>c.id),count=t=>ids.filter(id=>rarityOf(id)===t).length
  assert.deepEqual([count('common'),count('uncommon'),count('rare'),count('legendary')],[30,12,6,2])
  for(const list of Object.values(tiers))for(const id of list[row])assert.ok(ids.includes(id),id)
 }
})
test('a campaign has exactly one Legendary, few Rares, and a deck of Commons still holds everything the rules promise',()=>{
 const seen=new Set()
 for(let seed=0;seed<300;seed++){
  const rows=[0,1,2].map(r=>D.recipe(seed,r)),stars=rows.flat().filter(id=>rarityOf(id)==='legendary');assert.equal(stars.length,1);seen.add(stars[0])
  for(const r of rows){assert.equal(r.length,20);assert.ok(r.filter(id=>rarityOf(id)==='rare').length<=RARES)}
  // The weekly exchange never brings a second one.
  for(const s of D.exchangeOffers(D.newDeck(seed),seed,7,[]))assert.notEqual(rarityOf(s.into),'legendary')
 }
 assert.equal(seen.size,6)
 D.trialDeck.top='common'
 try{for(let seed=0;seed<40;seed++)for(const r of [0,1,2]){const ids=D.recipe(seed,r);assert.ok(ids.every(id=>rarityOf(id)==='common'));for(const c of D.core[r])assert.ok(ids.includes(c))}}finally{delete D.trialDeck.top}
})
