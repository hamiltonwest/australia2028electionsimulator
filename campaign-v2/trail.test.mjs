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
