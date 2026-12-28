// Whole contests played by scripts, to check the counts. Slow, so they have files of their own and run side by side.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {act,blocked,capacity,contested,demandOf,estimate,intent,jobsGiven,open,pledges,preview,rivalTargets,run,settle,sideOf,tally,target,timings,yearOf} from './partyRoom.ts'
import {castOf,roomOf} from './partyRoster.ts'
import {events} from './partyRoomEvents.ts'
import {mods,progress,taskPay,withMods} from './partyRoomMods.ts'
import {challengers,profileOf} from './nationalLeaders.ts'
import {play,players} from './partyRoomPlayers.ts'
const pitch={message:'marginals',policies:['health','housing'],style:'pragmatist'}
const fresh=(more={},seed=3)=>open({seed,scenario:'blues',pitch,...more})
const labor={room:'ALP',who:'jim_chalmers'},liberal={room:'LIB',who:'andrew_hastie'}
const clear=r=>{r.event=undefined;r.talk=undefined}
test('Ties, thresholds and both parties’ real rules',()=>{
 assert.equal(target(fresh({...labor,rules:'authentic'})).votes,93);assert.equal(target(fresh(labor)).votes,63);assert.equal(target(fresh({...liberal,rules:'authentic'})).votes,26)
 for(let seed=0;seed<40;seed++){const o=play(seed,'blues','marginal',{room:'test'}).room.over;assert.equal(o.kind==='won',o.yes>=19);if(o.yes===o.no)assert.match(o.why,/tie/)}
 let petition=0;for(let seed=0;seed<25;seed++){const o=play(seed,'blues','adaptive',{...labor,rules:'authentic'}).room.over;assert.equal(o.steps[0].name,'Petition');if(o.kind==='won')assert(o.steps.some(s=>s.name==='Members’ Vote'));petition++}
 assert.equal(petition,25)
})
test('What the ballot costs is explained line by line, stays in range and gives no impossible promise',()=>{
 for(let seed=0;seed<16;seed++)for(const [who,more] of [['adaptive',labor],['leaks',liberal],['adaptive',{...labor,timing:'early'}]]){
  const {room}=play(seed,'blues',who,{...more,pitch:{...pitch,state:'QLD'}},true);if(room.over.kind!=='won')continue
  const s=settle(room),o=s.opening;assert(o.unity>=25&&o.unity<=75&&o.support<=80&&Math.abs(o.swing)<=3&&o.power>=20);assert(s.changes.every(c=>c.why));assert(o.tasks.length<=3&&o.mods.length<=7&&o.mods.every(m=>mods[m.id]))
  for(const t of o.tasks)assert(t.by>=t.need*2&&t.by<=13)
  if(room.timing==='early'){assert.equal(room.year.length,4);assert(s.label);assert.equal(o.fade,undefined)}
 }
 const r=fresh();r.over={kind:'won',yes:19,no:17,why:'',steps:[]};const narrow=settle(r).opening.unity;r.over.yes=30;assert(settle(r).opening.unity>narrow+15)
})
test('New contests follow the real spills, and old saves keep their old rules',()=>{
 for(const more of [labor,liberal]){
  const r=fresh({...more,era:2});assert.equal(r.core.length,Math.round(r.cast.members.length*.34));assert(!fresh(more).core.length)
  const old=fresh(more),m=r.cast.byId.get(r.core[0]);assert(intent(r,m)<intent(old,m))
 }
 const ends=[labor,liberal].flatMap(more=>Array.from({length:24},(_,k)=>play(k*31+5,'blues','adaptive',more).room)),won=ends.filter(r=>r.over.kind==='won')
 assert(won.length>=12&&won.length<=36,'wins '+won.length);assert(won.filter(r=>r.over.unopposed).length<=5)
 const shares=won.map(r=>r.over.yes/r.cast.voters).sort((a,b)=>a-b);assert(shares[shares.length>>1]<.66,'middle '+shares[shares.length>>1])
})
