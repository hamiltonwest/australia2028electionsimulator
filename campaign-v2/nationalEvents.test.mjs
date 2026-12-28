import {few} from './quick.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import './beta-env.mjs'
const require=createRequire(import.meta.url);global.window={};require('../assets/js/sim-data.js');const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const Q=await import('./nationalEvents.ts'),bank=(await import('./nationalQuestions.json',{with:{type:'json'}})).default,{leadership}=await import('./leadership.ts'),{itinerary}=await import('./tour.ts'),{combinations,dealtId}=await import('./hand.ts'),{act}=await import('./office.ts'),{DAYS}=await import('./days.ts')
const run=s=>leadership(s,data,engine.count),names=Object.keys(Q.styles)
const worth={'Inner Metro':.29,'Outer Metro':.3,Provincial:.16,Rural:.25,NSW:.31,VIC:.25,QLD:.2,WA:.11,SA:.07,TAS:.03,ACT:.02,NT:.01}
test('the question bank: free photos, three plain answers, and none that another one beats on every count',()=>{
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length)
 for(const q of bank){
  assert.match(q.photo.credit,/CC BY|CC0|Public domain/i);assert.equal(q.options.length,3);assert(q.photo.alt)
  const v=q.options.map(o=>[(o.national??0)+Object.entries(o.swing).reduce((n,[k,x])=>{assert(k in worth,k);return n+x*worth[k]},0),o.unity??0,o.confidence??0,o.power??0])
  for(const a of v)for(const b of v)if(a!==b)assert(!b.every((x,k)=>x>=a[k]-1e-9),q.title)
  for(const o of q.options)for(const n of Object.values(o.swing))assert(Math.abs(n)<=.7)
 }
})
test('nine event evenings, never one that HQ or the how-to-vote card already has, and questions for your own side',()=>{
 assert(Q.eventDays.every(d=>d%2===0&&d!==8&&d<DAYS))
 for(let seed=0;seed<40;seed++)for(const p of ['ALP','COA']){const list=Q.questionsFor(seed,p);assert.equal(list.length,8);assert.equal(new Set(list.map(q=>q.id)).size,8);assert.equal(list.filter(q=>q.party===p).length,2);assert(list.every(q=>!q.party||q.party===p));assert.deepEqual(Q.eventDays.filter(d=>d!==4).map(d=>Q.questionOn(seed,d,p).id),list.map(q=>q.id))}
})
test('each debate style beats one and loses to one, and the word from the other camp is right about 7 times in 10',()=>{
 for(const a of names)assert.deepEqual(names.map(b=>Q.scoreRound(a,b)).sort(),[-1,0,1])
 let right=0,n=0;for(let seed=0;seed<1500;seed++)for(const r of Q.debate(seed)){n++;right+=r.hint===r.rival}assert(Math.abs(right/n-.7)<.03,right/n)
})
const start=(party,seed,more={})=>({rules:'new',office:[],deck:true,events:true,experiment:true,party,scenario:'blues',seed,orders:[],answers:[],...more})
const reply=(save,k,pick)=>{const answers=Array.from({length:k+1},(_,j)=>save.answers[j]??[]);answers[k]=[...answers[k],pick];return {...save,answers}}
function day(save,s){const t=combinations(s.tour.hand).map(p=>itinerary(s.tour,s.result,s.desk,p)).filter(t=>t.spent<=s.tour.stamina).sort((a,b)=>a.spent-b.spent)[0];return {...save,orders:[...save.orders,{seat:t.cards[0].name,action:t.action,play:{ids:t.cards.map(dealtId)}}]}}
test('whole campaigns: every question must be answered, counts once, and leaves the day it was asked on',()=>{
 for(const party of ['ALP','COA'])for(let seed=0;seed<few(3,1);seed++){
  let save=start(party,seed),seen=[]
  for(let guard=0;guard<120;guard++){
   const s=run(save)
   if(s.asking){
    const {turn}=s.asking,k=Q.eventAt(turn);assert.equal(turn,save.orders.length);assert.equal(s.tour,null);assert.equal(s.officeDue,undefined)
    // Going on without an answer, and answers that don't exist, are refused.
    assert.throws(()=>run({...save,orders:[...save.orders,save.orders.at(-1)]}));assert.throws(()=>run(reply(save,k,7)))
    if(s.asking.kind==='debate'){for(const [j,r] of s.asking.rounds.entries())assert.equal('rival' in r,j<s.asking.picks.length);save=reply(save,k,(seed+s.asking.picks.length)%3);continue}
    const pick=s.asking.question.options.findIndex(a=>!Q.answerBlock(a,s.asking.power)),after=run(reply(save,k,pick)),n=after.nights[turn-1],a=s.asking.question.options[pick]
    assert.equal(after.tracks.unity-s.tracks.unity,n.changed.unity);assert.equal(after.tracks.support-s.tracks.support,n.changed.confidence);assert.equal(n.answer,a.text);assert(after.tour)
    assert.throws(()=>run(reply(reply(save,k,pick),k,0)),'one answer a night');save=reply(save,k,pick);seen.push(turn);continue
   }
   if(s.officeDue){const o=s.officeDue,k=(o.day-1)/2,v=save.office.slice();v[k]=[...(v[k]??[]),act(o,o.exchange?{type:'exchange',pick:-1}:{type:'next'})];save={...save,office:v};continue}
   if(save.orders.length===DAYS){assert.equal(s.nights.filter(Boolean).length,9);assert.deepEqual(run(JSON.parse(JSON.stringify(save))).result.tally,s.result.tally);break}
   save=day(save,s)
  }
  assert.deepEqual(seen,[2,6,10,12,14,16,18,20])
 }
})
test('a better answer in Rural seats moves Rural seats, and only for the side that gave it',()=>{
 let hit=0
 for(let seed=0;seed<30&&hit<2;seed++){
  let save=start('ALP',seed),s=run(save);for(let g=0;g<9&&!s.asking;g++){if(s.officeDue){const o=s.officeDue;save={...save,office:[[act(o,{type:'next'})]]}}else save=day(save,s);s=run(save)}
  const list=s.asking.question.options,rural=list.findIndex(a=>(a.swing.Rural??0)>=.3&&!Q.answerBlock(a,s.asking.power)),none=list.findIndex(a=>!a.swing.Rural&&!a.national&&!Object.keys(a.swing).some(k=>k.length<4)&&!Q.answerBlock(a,s.asking.power));if(rural<0||none<0)continue;hit++
  // The same seats in both, so a seat that changes its final two can't tilt the sum.
  const rows=x=>new Map(run(reply(save,0,x)).result.rows.filter(r=>r.region==='Rural'&&(r.winner==='ALP'||r.runner==='ALP')).map(r=>[r.name,r.winner==='ALP'?r.margin:-r.margin])),a=rows(rural),b=rows(none),both=[...a.keys()].filter(n=>b.has(n));assert(both.length>5&&both.every(n=>a.get(n)>b.get(n)))
 }
 assert(hit)
})
test('events stay off unless a campaign asks for them, and need the new rules',()=>{
 assert.throws(()=>run({experiment:true,events:true,party:'ALP',scenario:'blues',seed:1,orders:[]}));assert.throws(()=>run({...start('ALP',1),events:undefined}));assert.throws(()=>run({...start('ALP',1),answers:[[0]]}))
})
