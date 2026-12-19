import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compare} from './compare.ts'
import {cost,combo,nextStamina} from './hand.ts'
test('a comparison finds an affordable crew swap after travel and the hall discount',()=>{
 const card=(id,cost,next=0)=>({id,cost,name:id,next})
 const selected=[card('hall',3),card('forum',4),card('press',4)]
 const hand=[[selected[0]],[selected[1]],[selected[2],card('drivers',1,1)]]
 const preview=p=>({spent:cost(p)+Number(p[2].id!=='drivers'),risk:p[2].id==='drivers'?14:6,next:nextStamina(p),combo:combo(p).name})
 const {base,fix}=compare(hand,selected,10,false,preview)
 assert.equal(base.spent,11)
 assert.equal(fix.alt.spent,7)
 assert.equal(fix.alt.combo,'Packed hall')
 assert.equal(fix.alt.risk,14)
 assert.equal(fix.alt.next,11)
 assert.equal(selected[2].id,'press')
 assert.ok(!compare(hand,selected,10,true,preview).fix.changes.includes('tomorrow'))
})
test('multi-card recommendations are distinct, affordable and identify lost holds',()=>{
 const hand=[0,1,2].map(k=>[0,1,2].map(j=>({id:k+'-'+j,name:k+'-'+j,cost:j+1})))
 const cards=hand.map(row=>row[0])
 const p=plan=>({context:'',spent:plan.reduce((n,c)=>n+c.cost,0),gain:plan[0].cost*10,risk:plan[1].cost,next:10,loss:-10,combo:'',block:plan[2].cost===3?'Invalid':''})
 const {plans,options}=compare(hand,cards,6,false,p,[-1,1,1])
 assert.equal(options.length,6)
 assert.ok(plans.length>0)
 assert.equal(new Set(plans.map(a=>a.name)).size,plans.length)
 for(const plan of plans){
  assert.ok(plan.moves.length>=2&&!plan.alt.block&&plan.alt.spent<=6)
  const result=[...cards]
  for(const {k,j} of plan.moves)result[k]=hand[k][j]
  assert.equal(p(result).gain,plan.alt.gain)
  if(plan.moves.some(({k,j})=>k>0&&j===1))assert.match(plan.alt.context,/Releases/)
 }
})
