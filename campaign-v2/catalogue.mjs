// Read the real deck after all five packs have applied their overrides.
// Never ship the classic campaign runtime or its national modifiers in V2.
import {legacy} from './legacy.mjs'
import {writeFileSync, readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const local = ['CAMP_ECON_02','CAMP_HOUS_02','CAMP_HLTH_01','CAMP_CRIS_01','CAMP_IR_01','CAMP_B2_01']
const index = new Map(legacy.cards.map(c=>[c.id,c]))
assert.equal(index.size,legacy.cards.length,'Duplicate classic ID')
const questions=Object.fromEntries(local.map(id=>{
  const {t:title,q:question}=index.get(id)
  assert.ok(title && question && !question.includes('{'),id)
  const c=index.get(id)
  const {cards,tags}=window.CAMPAIGN_PHOTOS
  const photo=cards[c.photo||id]||tags[c.photo]||tags[c.tag]||tags.ON_THE_TRAIL
  assert.ok(photo.src && photo.alt && photo.credit,id)
  return [id,{title,question,photo}]
}))
const output=JSON.stringify(questions,null,2)+'\n'
if(process.argv.includes('--write')) writeFileSync('questions.json',output)
else assert.equal(readFileSync('questions.json','utf8'),output,'Review changed questions before regenerating')
if(process.argv.includes('--list')){
  for(const c of legacy.cards){
    const route=local.includes(c.id)?'local adaptation':c.mile?'leader milestone':c.only?'character review':c.party?'party review':'role review'
    console.log([c.id,route,c.tag,c.t].join('\t'))
  }
}
console.error(index.size,'classic cards,',local.length,'local adaptations,',legacy.LO.length,'special replies retained in classic')

// Load the Vault only after checking the local question deck.
const {collection}=await import('./collection.mjs')
const leaders=Object.keys(collection).filter(id=>collection[id].party==='ALP'&&collection[id].grade!=='V')
const roster=Object.fromEntries(leaders.map(id=>{
 assert.equal(collection[id].party,'ALP')
 return [id,collection[id]]
}))
const cardsJSON=JSON.stringify(roster,null,2)+'\n'
if(process.argv.includes('--write'))writeFileSync('leaders.json',cardsJSON)
else assert.equal(readFileSync('leaders.json','utf8'),cardsJSON,'Review leader changes')
const vault=Object.fromEntries(Object.entries(collection).filter(([,p])=>p.grade==='V'))
const vaultJSON=JSON.stringify(vault,null,2)+'\n'
if(process.argv.includes('--write'))writeFileSync('vault.json',vaultJSON)
else assert.equal(readFileSync('vault.json','utf8'),vaultJSON,'Review Vault changes')
