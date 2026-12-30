import test from 'node:test'
import assert from 'node:assert/strict'
import {allLines,comments,crowd,tones} from './chatter.ts'

const moods=['ahead','close','behind','won','lost','hung']

test('every mood has every tone, with no gaps left in a line',()=>{
 for(const mood of moods)for(const tone of tones){
  const c=crowd('Marles','Corio',7),first=c.one(mood,tone)
  assert.ok(first.length>3,mood+tone);assert.doesNotMatch(first,/[{}]|undefined/)
  assert.notEqual(c.one(mood,tone),first)
 }
 assert.ok(allLines().length>100)
})

test('each game gets its own comments, one of each tone, most liked first',()=>{
 const sets=new Set()
 for(let seed=1;seed<=60;seed++){
  const list=comments('Marles','Corio','lost',seed)
  assert.equal(list.length,4);assert.equal(new Set(list.map(c=>c.who)).size,4)
  assert.deepEqual(list.map(c=>c.likes),list.map(c=>c.likes).toSorted((a,b)=>b-a))
  sets.add(list.map(c=>c.text).join('|'))
 }
 assert.ok(sets.size>45,String(sets.size))
 assert.deepEqual(comments('Marles','Corio','won',5),comments('Marles','Corio','won',5))
})

test('viewers use the first name half the time and never both in one line',()=>{
 let first=0,last=0
 for(let seed=1;seed<=40;seed++){
  const c=crowd('Richard Marles','Corio',seed)
  for(let i=0;i<40;i++){const l=c.one('behind'),f=l.includes('Richard'),s=l.includes('Marles');assert.ok(!(f&&s),l);first+=+f;last+=+s}
 }
 assert.ok(first>300&&Math.abs(first-last)<=40,first+' '+last)
})
