import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,preview,briefing,advance} from './trail.ts'
test('seeded replay ignores inspections and separate runs differ',()=>{
 const tracks=new Set()
 for(let seed=0;seed<40;seed++){
  let g=initial(seed)
  const titles=[]
  for(let i=0;i<10;i++){
   const b=briefing(g)
   titles.push(b.headline)
   const p={action:b.issue,team:1,venue:b.target}
   const saved=JSON.parse(JSON.stringify(g))
   preview(g,p);preview(g,p)
   g=advance(g,p)
   assert.deepEqual(g,advance(saved,p))
  }
  assert.equal(new Set(titles).size,10)
  tracks.add(titles.join())
 }
 assert.ok(tracks.size>35)
})
test('fatigue, crew limits and rival response',()=>{
 const a=initial(11),p={action:2,team:2,venue:'Warner'}
 const b=advance(a,p)
 assert.ok(preview(b,p).donation<preview(a,p).donation)
 assert.throws(()=>advance({...a,volunteers:3},p))
 assert.throws(()=>advance({...a,power:0},{...p,action:0}))
 const location=briefing(b).target
 const reroute=advance(a,{...p,venue:location,action:0})
 assert.notEqual(briefing(reroute).target,location)
})
import {fresh,replay,answer} from './events.ts'
test('all six prompts are reachable, pending answers persist and have exactly one effect',()=>{
 const seen=new Set()
 for(let seed=0;seed<120;seed++){
  let save=fresh(seed)
  const venues=['Warner']
  for(let i=0;i<10;i++){
   const p={action:2,team:1,venue:'Warner'}
   save.orders.push(p)
   const run=replay(save,venues)
   if(!run.pending)continue
   seen.add(run.pending.id)
   assert.deepEqual(replay(JSON.parse(JSON.stringify(save)),venues),run)
   assert.throws(()=>replay({...save,orders:[...save.orders,p]},venues))
   const next=answer(save,venues,2)
   assert.equal(replay(next,venues).g.power,run.g.power+2)
   assert.throws(()=>answer(next,venues,2))
   save=answer(save,venues,0)
  }
  const result=replay(save,venues)
  assert.ok(result.journal.length===6||result.journal.length===8)
  assert.equal(result.promise,'')
 }
 assert.equal(seen.size,6)
})
test('a hearing commitment affects only the next turn and survives a reload',()=>{
 const venues=['Warner']
 const order={action:2,team:1,venue:'Warner'}
 const save=answer({...fresh(7),orders:[order,order]},venues,0)
 const run=replay(JSON.parse(JSON.stringify(save)),venues)
 assert.ok(run.promise)
 for(const action of [0,1,2]){
  const next={...order,action}
  const after=replay({...save,orders:[...save.orders,next]},venues)
  assert.equal(after.promise,'')
  assert.equal(after.g.shift-advance(run.g,next).shift,action===0?9:-28)
 }
})
