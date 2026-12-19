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
