import './beta-env.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'

const {betaStories,betaStoryById}=await import('./betaNews.ts')
const {afterTurn}=await import('./events.ts')
const {initial}=await import('./trail.ts')
const {groups}=await import('./groups.ts')

test('30 beta news stories have valid photos, voter groups, and custom stakes',()=>{
 assert.equal(betaStories.length,30)
 const validGroups=new Set(groups.map(g=>g.id))
 for(const s of betaStories){
  assert.equal(s.opts.length,3)
  assert.equal(s.stories.length,3)
  assert.equal(s.fx.length,3)
  assert.equal(s.groups.length,4)
  assert.ok(s.rival.length>10)
  if(s.photo.src)assert.ok(existsSync('../'+s.photo.src),'missing photo '+s.photo.src)
  for(const sh of s.groups)for(const k of Object.keys(sh))assert.ok(validGroups.has(k))
 }
 // Beta schedule draws from all 36 stories while standard schedule stays on the original 6
 const seenBeta=new Set(),seenStd=new Set()
 for(let seed=1;seed<=40;seed++){
  const g={...initial(seed),orders:[{venue:'v',action:0},{venue:'v',action:0}]}
  const b=afterTurn(g,g.orders[1],'',[],undefined,undefined,false,true)
  const s=afterTurn(g,g.orders[1],'',[],undefined,undefined,false,false)
  if(b.pending)seenBeta.add(b.pending.id)
  if(s.pending)seenStd.add(s.pending.id)
 }
 assert.ok(seenBeta.size>10,'expected beta pool variety, got '+seenBeta.size)
 assert.ok(seenStd.size<=6)
 assert.ok([...seenBeta].some(id=>!!betaStoryById[id]))
})
