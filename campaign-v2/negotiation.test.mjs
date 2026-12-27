import test from 'node:test'
import assert from 'node:assert/strict'
import {budgetOf,talks} from './negotiation.ts'
import {formation} from './wikiStory.js'
const seats=counts=>counts.flatMap((n,i)=>Array.from({length:n},(_,k)=>({state:'NSW',winner:['ALP','COA','GRN','ON','IND','KAP','CSA'][i],name:i+'-'+k,primary:{ALP:30,COA:30}})))
const house=seats([70,68,2,4,4,1,1])
const step=(rows,seed,me,unity,moves)=>talks(rows,seed,me,unity,moves)
const options=t=>t.groups.filter(g=>!g.fate&&g.willing).flatMap(g=>[[g.key,true,g.price],...(g.half?[[g.key,false,g.half.price]]:[])]).filter(o=>o[2]<=t.left)
test('No talks when somebody has a majority or you can’t reach one',()=>{
 assert.equal(talks(seats([76,60,2,8,4]),1,'ALP',60),undefined);assert.equal(talks(seats([53,67,1,27,2]),1,'ALP',60),undefined)
 assert.throws(()=>talks(seats([76,60,2,8,4]),1,'ALP',60,[['GRN',true]]))
})
test('Talks always end, count each seat once and never sign a sworn opponent',()=>{
 for(const me of ['ALP','COA'])for(let seed=0;seed<60;seed++){
  let m=[],t=step(house,seed,me,30+seed)
  while(!t.plan){const o=options(t);assert(o.length);m=[...m,o[(seed+m.length)%o.length].slice(0,2)];const n=step(house,seed,me,30+seed,m);assert(n.left<=t.left&&n.left>=0);t=n}
  assert(m.length<=8);const names=t.plan.partners.flatMap(p=>p.seats),own=house.filter(r=>r.winner===(t.plan.g?'COA':'ALP')).length
  assert.equal(new Set(names).size,names.length);assert.equal(t.plan.total,own+names.length);assert.equal(!!t.plan.speaker,t.plan.total===75)
  assert(!t.plan.partners.some(p=>p.code===(t.plan.g?'GRN':'ON')));assert(t.you<76||t.rival<76)
  assert.deepEqual(step(house,seed,me,30+seed,m),t)
 }
})
test('Agreeing in full is certain, signing your rival’s target costs them the night, and a failed half offer is free',()=>{
 let failed=0,won=0
 for(let seed=0;seed<80;seed++){
  const t=talks(house,seed,'ALP',90),target=t.groups.find(g=>g.key===t.next)
  const full=t.groups.find(g=>g.willing),a=talks(house,seed,'ALP',90,[[full.key,true]]);assert.equal(a.groups.find(g=>g.key===full.key).fate,'you');assert.equal(a.budget-a.left,full.price)
  if(target?.willing)assert.equal(talks(house,seed,'ALP',90,[[target.key,true]]).nights[0].rival,undefined)
  const half=t.groups.find(g=>g.half);if(half){const h=talks(house,seed,'ALP',90,[[half.key,false]]);if(h.nights[0].won)won++;else{failed++;assert.equal(h.left,h.budget)}}
 }
 assert(failed>10&&won>10)
})
test('Unity buys room to concede, opposition hands over, and bad offers are refused',()=>{
 assert(budgetOf(90)>budgetOf(45));const t=talks(house,3,'ALP',60,[['',false]]);assert.equal(t.plan.g,1)
 for(const bad of [[['ON',true]],[['nobody',true]],[['',false],['GRN',true]],[['GRN',true],['GRN',true]]])assert.throws(()=>talks(house,3,'ALP',60,bad))
 assert(formation(house,50,3))
})
