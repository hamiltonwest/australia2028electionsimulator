import test from 'node:test'
import assert from 'node:assert/strict'
import {formation,report} from './wikiStory.js'
for(const [counts,outcome] of [[[76,74,0,0],'la'],[[110,40,0,0],'la'],[[58,80,2,10],'ca'],[[71,66,5,8],'lg'],[[58,60,1,23],'co'],[[70,69,3,5],'pending']]){
 test('Government with '+counts.join('/'),()=>assert.equal(formation(counts),outcome))
}
test('Local elimination, alternative leader and a national majority against the TPP',()=>{
 const local={name:'Corio',state:'VIC',primary:{ALP:12},winner:'COA',runner:'ON',margin:2}
 const article=report({side:'ALP',member:'Richard Marles',result:{names:{},votes:{},tpp:49,rows:[local],local}},
  {outcome:'la',counts:[76,60,1,4],last:[94,43],labor:'Jim Chalmers',coalition:'Angus Taylor',tpp25:55.22,pm:''}).join(' ')
 for(const text of ['exactly the 76','Jim Chalmers','remained unresolved','less than half','Richard Marles was eliminated','52.00%'])assert.ok(article.includes(text))
 assert.doesNotMatch(article,/undefined|NaN/)
})
