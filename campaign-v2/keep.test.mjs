import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {atRival,checkKeeps,combo,combinations,cost,deal,holdBlock,isForum} from './hand.ts'
import {begin,play,commit,reply,assess} from './cardRun.ts'
import {news} from './game.ts'
const sites=news.map(n=>n[1])
function pin(row,slot){
 const {id,name}=row[slot]
 return {id,name,slot}
}
test('0–3 holds survive redraw and preserve affordable hearings at minimum stamina',()=>{
 for(let seed=0;seed<500;seed++){
  const hand=deal(seed,0,sites,sites[0],10,[],false,0,20)
  const played=combinations(hand).find(p=>cost(p)<=10)
  const keep=hand.map((row,k)=>seed&(1<<k)?pin(row,row.findIndex(c=>!holdBlock(c,0)&&c!==played[k])):null)
  const carry=checkKeeps(hand,played,keep,0)
  for(const redraw of [0,1]){
   const next=deal(seed,1,sites,sites[1],7,played,true,redraw,20,carry)
   assert.equal(next.flat().filter(c=>c.carried).length,keep.filter(Boolean).length)
   assert.equal(next[0].filter(atRival).length,1)
   next.forEach((row,k)=>{
    assert.equal(new Set(row.map(c=>c.name)).size,3)
    if(keep[k])assert.equal(row.find(c=>c.carried)?.name,keep[k].name)
   })
   const legal=combinations(next).filter(p=>cost(p)<=7)
   assert.ok(legal.length>=3&&legal.some(p=>isForum(p[1])))
  }
 }
})
test('rival arriving at a held hall preserves combos and applies one contest risk',()=>{
 const g=play(begin(0,'anthony_albanese'),sites).g
 const hall={id:'hall',tag:'local',name:sites[0],reach:12,cost:3,next:0}
 const next=deal(0,1,sites,hall.name,7,[],false,0,20,[{slot:2,card:hall},null,null])
 const venue=next[0][0]
 assert.equal(venue.cost,3)
 assert.ok(venue.contested&&venue.carried)
 const plan=[venue,{id:'forum',tag:'local',cost:4,reach:18},{id:'off',tag:'rest',cost:0,reach:0}]
 assert.equal(combo(plan).name,'Packed Hall')
 assert.equal(assess(g,plan,[]).odds,71)
})
test('reject rival, played cards, altered references, carry chains and late recovery',()=>{
 const s=begin(20,'jim_chalmers','jim_chalmers')
 const h=play(s,sites).current
 const plan=combinations(h).find(p=>cost(p)<=10)
 const idx=h[1].indexOf(plan[1]),ref=pin(h[1],(idx+1)%3)
 for(const invalid of [[pin(h[0],0),null,null],[null,pin(h[1],idx),null],[null,{...ref,name:'invalid'},null],[]]){
  assert.throws(()=>play(commit(s,plan,invalid),sites),/Invalid keep/)
 }
 const save=commit(s,plan,[null,ref,null])
 const r=play(save,sites)
 const played=combinations(r.current).find(p=>cost(p)<=10&&!p[1].carried)
 assert.throws(()=>play(commit(save,played,[null,ref,null]),sites),/Invalid keep/)
 assert.ok(holdBlock({next:2},18))
 assert.ok(holdBlock({next:0},19))
})
test('keeps never change the committed score and replay across all press replies',()=>{
 let s=begin(8,'tanya_plibersek','ali_france')
 for(let t=0;t<20;t++){
  const {current:h,stamina}=play(s,sites)
  const plan=combinations(h).find(p=>cost(p)<=stamina)
  const keep=h.map((r,k)=>{
   const j=r.findIndex(c=>c!==plan[k]&&!holdBlock(c,t))
   return j<0?null:pin(r,j)
  })
  const baseline=play(commit(s,plan),sites)
  s=commit(s,plan,keep)
  const r=play(s,sites)
  assert.deepEqual(r.g,baseline.g)
  assert.equal(r.stamina,baseline.stamina)
  if(r.pending)s=reply(s,sites,t%3)
  assert.deepEqual(play(s,sites),play(JSON.parse(JSON.stringify(s)),sites))
 }
})
