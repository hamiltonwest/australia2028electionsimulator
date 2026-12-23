import test from 'node:test'
import assert from 'node:assert/strict'
import {formation,report,successor,agreement} from './wikiStory.js'

const seats=(counts,lean=0)=>counts.flatMap((n,i)=>Array.from({length:n},(_,k)=>({
 winner:['ALP','COA','GRN','ON','IND','KAP','CSA'][i],name:i+'-'+k,primary:{ALP:30+lean,COA:30-lean}
})))
for(const [counts,g] of [[[76,74],0],[[110,40],0],[[58,80,2,10],1],[[71,66,5,8],0],[[58,60,1,23,8],1]]){
 test('Government with '+counts.join('/'),()=>assert.equal(formation(seats(counts),50,1).g,g))
}
test('Independent seats can decide government either way on local votes',()=>{
 const counts=[72,72,2,2,4]
 for(const lean of [-15,15]){
  const rows=seats(counts,lean),plan=formation(rows,50,1)
  assert.equal(plan.g,lean>0?0:1)
  assert.deepEqual(plan,formation(rows.reverse(),50,1))
  assert.match(agreement(plan,{}),/independent member/)
 }
})
test('Every full House has a feasible agreement and each seat is counted once',()=>{
 for(let a=45;a<=75;a++)for(let c=45;c<=75;c++){
  const n=150-a-c,g=Math.floor(n/4),o=Math.floor(n/2)
  const rows=seats([a,c,g,o,n-g-o])
  const plan=formation(rows,48,a*c)
  const names=plan.partners.flatMap(p=>p.seats)
  assert.equal(new Set(names).size,names.length)
  assert.equal(plan.total,(plan.g?c:a)+names.length)
  assert.ok(plan.total>=76||plan.total===75&&plan.speaker)
  assert.ok(!plan.partners.some(p=>p.code===(plan.g?'GRN':'ON')))
 }
})
test('Minority successor must hold a seat and belong to the governing party',()=>{
 const keep=[['Richard Marles',0],['Jim Chalmers',0],['Andrew Hastie',1]]
 assert.equal(successor({g:0,keep,lost:['Richard Marles']})[0],'Jim Chalmers')
})
test('Local elimination, alternative leader and a national majority against the TPP',()=>{
 const local={name:'Corio',state:'VIC',primary:{ALP:12},winner:'COA',runner:'ON',margin:2}
 const article=report({side:'ALP',member:'Richard Marles',result:{names:{},votes:{},tpp:49,rows:[local],local}},
  {plan:{g:0,partners:[]},counts:[76,60,1,4],last:[94,43],labor:'Jim Chalmers',coalition:'Angus Taylor',tpp25:55.22,pm:''}).join(' ')
 for(const text of ['exactly the 76','Jim Chalmers','remained unresolved','less than half','Richard Marles was eliminated','52.00%'])assert.ok(article.includes(text))
 assert.doesNotMatch(article,/undefined|NaN/)
})

test('A sufficient support bloc does not recruit extra MPs',()=>{
 const plan=formation(seats([58,60,2,23,4,1,2]),47,123)
 assert.equal(plan.total,83)
 assert.deepEqual(plan.partners.map(x=>x.code),['ON'])
})
test('A dead heat is resolved by the speakership without inventing a seat',()=>{
 const plan=formation(seats([75,75]),51,1)
 assert.equal(plan.speaker,true)
 assert.equal(plan.total,75)
 assert.equal(plan.partners.length,0)
})
