import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {manifest,nameKey} from './collection/generate.mjs'
import {cards,classic,byId,editions,pool} from './collection/catalogue.ts'
import careers from './collection/careers.json' with {type:'json'}
import {tierOf} from './service.ts'
import {newLeaders} from './newLeaders.ts'
import {createRequire} from 'node:module'
import data from './collection/catalogue.json' with {type:'json'}

createRequire(import.meta.url)('../assets/js/booths-2025.js')
test('P4 · the committed catalogue matches all source cards, traits, credits and new numbers',()=>{
 assert.deepEqual(data,JSON.parse(JSON.stringify(manifest)))
 assert.equal(byId.size,380)
 assert.equal(new Set(cards.map(c=>c.number)).size,380)
 assert.equal(classic.size,142)
 for(const card of cards){
  assert.ok(card.art.credit&&existsSync(new URL('../'+card.art.src,import.meta.url)),card.id)
  assert.ok(card.traits.length===4&&card.traits.every(Boolean),card.id)
 }
 assert.equal(cards.filter(c=>!c.adapted).length,0)
 assert.deepEqual(editions('bob_katter').map(c=>c.id),['leader:bob_katter','candidate:katter_kennedy'])
 assert.equal(cards.filter(c=>c.hidden).length,45);assert.ok(cards.every(c=>c.grade===tierOf(careers[nameKey(c.name)].years)||c.seat),'rarity is years served')
})
test('card numbers run by year first elected, then surname, and every career adds up',()=>{
 for(const [letter,list,year,from=1] of [['C',cards.filter(c=>c.seat),c=>c.federal??c.since],['L',cards.filter(c=>c.kind!=='candidate'&&!newLeaders[c.person]),c=>c.since],['L',cards.filter(c=>c.kind==='leader'&&newLeaders[c.person]),c=>c.since,117]]){
  const rows=list.map(c=>({n:c.number,c:careers[nameKey(c.name)]})).sort((a,b)=>a.n.localeCompare(b.n));assert.equal(rows[0].n,letter+'–'+String(from).padStart(3,'0'))
  for(let i=1;i<rows.length;i++){const [a,b]=[rows[i-1].c,rows[i].c],[x,y]=[year(a)||9999,year(b)||9999];assert.ok(x<y||x===y&&a.surname.localeCompare(b.surname,'en-AU')<=0,rows[i].n)}
 }
 for(const c of Object.values(careers)){
  assert.ok(c.career.length&&c.career.length<=5&&c.years>=0&&c.cabinet<=c.years,c.surname);assert.ok(c.career.every(([y,t],i)=>t.length<=40&&(!i||y>=c.career[i-1][0])),c.surname)
  for(const [y,m] of c.margins??[])assert.ok(y>=1919&&y<=2026&&(m===null||m>=0&&m<50),c.surname+y)
 }
 // Every senator's table is in order, and no ticket beat its state's six seats.
 for(const c of Object.values(careers).filter(c=>c.senate))assert.ok(c.senate.every(([y,p,v,n],i)=>(!i||y>c.senate[i-1][0])&&p>=1&&p<=6&&v>5&&v<50&&n>=1&&n<=6),c.surname)
 // The AEC booth counts the game already holds agree with each 2025 margin.
 const seats=cards.filter(c=>c.seat);let same=0
 for(const c of seats){const m=careers[nameKey(c.name)].margins.find(x=>x[0]===2025)?.[1],r=globalThis.window.BOOTHS2025?.[c.seat==="O'Donoghue"?'Grey':c.seat];if(m==null||!r)continue;let a=0,b=0;for(const p of Object.values(r.t)){a+=p[0];b+=p[1]};assert.ok(Math.abs(Math.max(a,b)/(a+b)*100-50-m)<1,c.name+' '+m);same++}
 assert.ok(same>140,'checked '+same)
})
test('P4 · every candidate and every leader in a pack belongs to one state',()=>{
 for(const [kind,sizes] of Object.entries({
  candidate:{NSW:65,VIC:53,QLD:45,WA:21,SA:17,TAS:8,ACT:4,NT:3},
  leader:{NSW:41,VIC:31,QLD:23,WA:9,SA:8,TAS:4,ACT:2,NT:1}
 }))for(const [key,size] of Object.entries(sizes))assert.equal(pool(kind,key).length,size,key)
})
