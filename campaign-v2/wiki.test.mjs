import test from 'node:test'
import assert from 'node:assert/strict'
import {formation,report,successor,agreement,campaignStory,terms,compare,leadDetails,electionNight,gallagherIndex,endorsementsFor,aftermathDetails,coalitionBreakdown,preferenceFlows,pollingNote,endorsementSummary} from './wikiStory.js'
import {coverageOf} from './wikiCoverage.ts'
import {keep,pastElections} from './wikiArchive.ts'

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

test('The campaign section says only what was recorded, for either side',()=>{
 const reports=Array.from({length:21},(_,i)=>({date:9+i+' Apr',title:i===14?'Leaders’ debate':'Topic '+i,focus:'',points:i%3?5:-5,labor:{seat:'A'+i%4,state:'NSW'},coalition:{seat:'A'+i%5,state:i%2?'VIC':'QLD'}}))
 const polls=Array.from({length:22},(_,i)=>({tpp:50+i/10,tally:{ALP:70+i,COA:60-i}}))
 const nights=[null,{turn:2,kind:'question',title:'Rents',answer:'Cap them.',rival:'No.'},null,{turn:4,kind:'debate',rounds:[['plan','attack',1],['plan','attack',1],['plan','line',-1],['plan','plan',0]]}]
 const full=coverageOf({reports,polls,nights,seed:4})
 assert.deepEqual(full.polls.map(p=>p.date),['9 April','16 April','23 April','29 April'])
 for(const side of ['ALP','COA']){
  const text=campaignStory(full,{labor:'Lee',coalition:'Kim',side}).flat().join(' ')
  assert.match(text,new RegExp((side==='ALP'?'Lee':'Kim')+' was judged the winner, taking two of the four topics to one'))
  assert.match(text,/three weeks.*9 April to 29 April/);assert.match(text,/Labor led the national news on 14/)
  assert.doesNotMatch(text,/undefined|NaN/)
 }
 const local=coverageOf({reports,seed:4});assert.ok(!local.polls&&!local.debate&&!local.answers)
 assert.match(campaignStory(local,{labor:'Lee',coalition:'Kim',side:'ALP'}).flat().join(' '),/The leaders debated on 23 April/)
 assert.deepEqual(campaignStory({},{}),[])
 assert.equal(terms(undefined),'')
})
test('Finished campaigns are kept once, newest first, and survive a full store',()=>{
 const make=seed=>({seed,scenario:'blues',side:'ALP',result:{rows:seats([60,60,2,20,8]).map(r=>({...r,state:'NSW',region:'x',runner:'COA',margin:1.23456789,trace:[1]})),local:{name:'x',state:'NSW',winner:'ALP',runner:'COA',margin:1,primary:{ALP:40},trace:[1]},tally:{ALP:60},names:{},votes:{ALP:30},tpp:49}})
 let data='',room=Infinity
 const store={getItem:()=>data||null,setItem:(_,v)=>{if(v.length>room)throw Error('full');data=v}}
 const first=keep(store,make(1));assert.deepEqual(keep(store,make(1)),JSON.parse(JSON.stringify(first)))
 for(let i=2;i<30;i++)keep(store,make(i))
 const list=pastElections(store);assert.equal(list.length,20);assert.equal(list[0].election.seed,29)
 assert.ok(list[0].election.plan&&!data.includes('trace'))
 room=data.length/3;keep(store,make(99));assert.equal(pastElections(store)[0].election.seed,99)
 data='{broken';assert.deepEqual(pastElections(store),[])
 assert.equal(compare(make(1).result,{rows:make(1).result.rows.map((r,i)=>i?r:{...r,winner:'ON'})}).length,1)
})
test('Lead details, election night, Gallagher index, endorsements and aftermath handle varied outcomes',()=>{
 const rows=[
  {name:'Dickson',state:'QLD',winner:'ALP',runner:'COA',margin:1.2},
  {name:'Corio',state:'VIC',winner:'ALP',runner:'COA',margin:8.4},
  {name:'Curtin',state:'WA',winner:'COA',runner:'IND',margin:0.4}
 ]
 const election={result:{votes:{ALP:36,COA:30,GRN:14,ON:8},tpp:55.5,rows,names:{}}}
 const record={
  plan:{g:0,minority:false,partners:[]},
  counts:[96,38,8,2],
  senate:[28,30,12,4,2],
  labor:'Anthony Albanese',
  coalition:'Peter Dutton',
  leaderLosses:[{name:'Peter Dutton',role:'Leader of the Opposition',seat:'Dickson',winner:'ALP',winnerName:'Ali France'}]
 }
 const lead=leadDetails(election,record).join(' ')
 assert.match(lead,/surpassed its 2025 result of 94 seats/)
 assert.match(lead,/lowest seat total since the Liberal Party/)
 assert.match(lead,/below the 2022 low of 68\.3%/)
 assert.match(lead,/Peter Dutton \(Leader of the Opposition\) lost the seat of Dickson/)
 assert.match(lead,/needing 11 votes from the 18-member crossbench/)
 assert.match(electionNight(election,record),/projected a Labor victory within hours/)
 assert.ok(Number(gallagherIndex(election.result.votes,record.counts,150))>0)
 assert.equal(endorsementsFor(election).length,10)
 assert.match(endorsementSummary(election),/Major metropolitan|Editorial/)
 assert.match(coalitionBreakdown([{state:'QLD',winner:'COA'},{state:'NT',winner:'COA'},{state:'NSW',winner:'COA'}]),/Liberal National Party in Queensland.*Country Liberal Party/)
 assert.match(preferenceFlows({ALP:36,COA:30},55.5),/flowed to Labor/)
 assert.match(pollingNote([{tpp:51.5}],55.5),/underestimated Labor/)
 const after=aftermathDetails(election,record,[{name:'Peter Dutton',seat:'Dickson',winner:'ALP',from:1}])
 assert.equal(after.leaderSection[0].heading,'Defeat of Peter Dutton')
 assert.match(after.leaderSection[0].text,/second time in federal history/)
 assert.match(after.reaction,/immediate pressure/)
 assert.match(after.reaction,/Internationally, leaders/)
})
