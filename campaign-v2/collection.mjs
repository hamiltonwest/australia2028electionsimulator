// Build-time bridge to the original binder. Never renumber a filtered selection.
import {legacy} from './legacy.mjs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const economy=require('../assets/js/campaign-economy.js')
require('../assets/js/tierlist-data.js')
require('../assets/js/campaign-vault.js')
const tiers=window.TIERLIST.leaders
const numbers=economy.cardNumberMap(legacy.leaders,tiers)
export const collection=Object.fromEntries(legacy.leaders.map(l=>{
 const art=window.CARD_ART[l.name]
 const grade=l.craftOnly?'V':tiers.find(x=>x.id===l.id)?.grade??'N'
 assert.ok(art?.src&&art.credit&&numbers[l.id],l.id)
 return [l.id,{name:l.name,party:l.party,number:numbers[l.id],total:legacy.leaders.length,
  grade,strength:l.plus[0],liability:l.minus[0],art}]
}))
assert.equal(Object.keys(collection).length,legacy.leaders.length)
assert.equal(new Set(Object.values(numbers)).size,legacy.leaders.length)
