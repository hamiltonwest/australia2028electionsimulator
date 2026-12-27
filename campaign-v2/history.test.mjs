import test from 'node:test'
import assert from 'node:assert/strict'
import './beta-env.mjs'
const {history,pledgeDue}=await import('./history.ts'),{cardArt}=await import('./cardArt.ts').catch(()=>({}))
const by=id=>history.find(h=>h.card.id===id),c=(id,tag='local',cost=2,more={})=>({id,name:id,cost,next:0,text:'',tag,reach:8,...more})
const day=(turn,more={})=>({turn,ok:true,place:'A',ids:['home','walk','phones'],tags:['local','local','local'],reach:8,met:true,cheap:false,...more})
const at=(log,more={})=>({log,turn:(log.at(-1)?.turn??0)+1,place:'B',unity:50,...more})
const paid=(id,s,plan,ok=true)=>{const h=by(id);return JSON.stringify([h.adds?.(plan,s)??0,h.saves?.(plan,s)??0,h.risk?.(plan,s)??0,h.gives?.(plan,s,ok)??{},h.gift?.(plan,s)??{}])}
const plan=(row,h)=>{const p=[c('home'),c('walk'),c('phones')];p[row]=h.card;return p}
const none=JSON.stringify([0,0,0,{},{}])
// The day that wakes each card, and one that doesn't.
const bad=day(1,{ok:false}),air=day(1,{ids:['tv','radio','media'],tags:['media','media','media'],reach:15}),hearing=day(1,{ids:['hall','forum','phones']})
const cases={footy:[[day(1)],[bad]],hospital:[[hearing],[day(1)]],garden:[[1,2,3].map(n=>day(n)),[day(1),day(2)]],park:[[bad],[day(1)]],goodnews:[[day(1),day(2)],[day(1)]],bingo:[[day(1,{cheap:true}),day(2,{cheap:true})],[day(1,{cheap:true})]],
 sorry:[[day(1,{struck:true})],[day(1)]],legal:[[day(1,{struck:true})],[day(1)]],factsheet:[[air],[day(1)]],clip:[[air],[day(1,{reach:5})]],school:[[day(1),day(2)],[air]],notes:[[day(1)],[air]],captains:[[day(1,{ids:['home','doors','phones']})],[day(1)]],
 canvassers:[[day(1)],[bad]],rooftop:[[air],[day(1)]],whistle:[[day(1)],[day(1,{place:'B'})]],planners:[[day(1,{place:'B'})],[day(1)]],signs:[[day(1,{place:'B'})],[day(1)]],petition:[[day(1),day(2,{place:'C'})],[day(1)]],press_club:[[air],[day(1)]]}
test('Cards that remember pay on the right day and not on the wrong one, and their proof agrees',()=>{
 for(const [id,[yes,no]] of Object.entries(cases)){
  const h=by(id),p=plan(h.row,h)
  assert.notEqual(paid(id,at(yes),p),none,id+' pays');assert.equal(paid(id,at(no),p).replace(/"power":0/,''),none.replace(/"power":0/,''),id+' waits')
  if(h.proof){assert.equal(h.proof(at(yes))[0],true,id);assert.equal(h.proof(at(no))[0],false,id)}
 }
})
test('Day one has no history: nothing remembers a day that never happened',()=>{
 for(const h of history){const s=at([]);if(h.proof&&!['policyunit','school'].includes(h.card.id))assert.equal(h.proof(s)[0],false,h.card.id);h.adds?.(plan(h.row,h),s);h.gives?.(plan(h.row,h),s,true)}
 assert.equal(by('sorry').gives([],at([]),true).support,undefined)
})
test('A Cost-of-Living Pledge comes due only on air, only the next day',()=>{
 const s=at([day(1,{ids:['home','pledge','phones']})])
 assert(pledgeDue([c('home'),c('radio','media'),c('phones')],s));assert(!pledgeDue([c('home'),c('walk'),c('phones')],s));assert(!pledgeDue([c('home'),c('radio','media'),c('phones')],at([day(1,{ids:['home','pledge','phones']}),day(2)])))
})
test('Thirty-five history cards, each its own',()=>{
 assert.equal(history.length,35);assert.equal(new Set(history.map(h=>h.card.id)).size,35);assert.equal(new Set(history.map(h=>h.line)).size,35)
})
