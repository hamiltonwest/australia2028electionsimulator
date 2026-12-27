import test from 'node:test'
import assert from 'node:assert/strict'
import {act,blocked,byId,capacity,intent,MAJORITY,open,preview,rivalTargets,run,settle,sideOf,tally,VOTERS,ROUNDS} from './partyRoom.ts'
import {colleagues,networks,posts} from './partyRoomFixture.ts'
import {play,players} from './partyRoomPlayers.ts'
const pitch={message:'marginals',policies:['health','housing'],style:'pragmatist'}
const fresh=(seed=3,scenario='blues',p=pitch)=>open({seed,scenario,pitch:p})
const force=(r,id,n=300)=>{r.minds[id].warm+=n;r.credibility=100}
test('The test room has 36 votes, three networks and no strangers',()=>{
 assert.equal(VOTERS,36);assert.equal(MAJORITY,19);assert.equal(new Set(colleagues.map(c=>c.id)).size,colleagues.length)
 for(const n of networks){assert.equal(byId.get(n.organiser).link,'organiser');assert.equal(colleagues.filter(c=>c.network===n.id&&c.link==='ally').length,3)}
 assert.equal(posts.length,12)
})
test('Everyone is counted once, whatever the overlaps',()=>{
 for(let seed=0;seed<20;seed++){const {room}=play(seed,'blues','adaptive');const t=tally(room);assert.equal(t.confirmed+t.leaning+t.open+t.rival,VOTERS);assert.equal(room.over.yes+room.over.no||VOTERS,VOTERS)}
})
test('A replay of the same actions gives the same result, part way or at the end',()=>{
 const {save,room}=play(11,'blues','adaptive')
 assert.deepEqual(run(save),room);assert.deepEqual(run(JSON.parse(JSON.stringify(save))),room)
 const half={...save,acts:save.acts.slice(0,9)};assert.deepEqual(run(half),run(half))
})
test('An organiser brings only allies you don’t already have, and the preview says so',()=>{
 const r=fresh(),boss='trish_hollis',ally='bec_tolhurst'
 r.minds[ally].said='yes'
 const p=preview(r,{type:'call',to:boss,say:'case'});assert.equal(p.gain.length,3);assert(!p.gain.includes(ally))
 const before=tally(r).confirmed;r.minds[boss].warm=25;r.minds[boss].push=15;r.credibility=100;r.minds[boss].shown=true
 r.given.push({kind:'post',post:'defence',for:boss,to:boss,round:1})
 act(r,{type:'call',to:boss,say:'case'});assert.equal(r.minds[boss].said,'yes');assert.equal(tally(r).confirmed,before+3)
})
test('An ally with a firm deal elsewhere doesn’t follow',()=>{
 const r=fresh();r.minds.wayne_kerrigan.counter=-24
 assert(!preview(r,{type:'call',to:'trish_hollis',say:'case'}).gain.includes('wayne_kerrigan'))
})
test('A job can’t be promised twice by accident',()=>{
 const r=fresh();r.given.push({kind:'post',post:'treasury',for:'nina_sorrell',to:'nina_sorrell',round:1})
 const a={type:'call',to:'toby_lindqvist',say:'case',offer:[{kind:'post',post:'treasury',for:'toby_lindqvist'}]}
 assert.match(blocked(r,a),/already promised/);assert.equal(blocked(r,{...a,double:true}),'')
 assert.equal(capacity(r).length,11)
})
test('A refused offer goes back, and time and capital are always paid',()=>{
 const r=fresh(5);const id='neil_cavanagh';r.minds[id].warm=-25;r.minds[id].counter=-30
 act(r,{type:'call',to:id,say:'case',offer:[{kind:'post',post:'foreign',for:id}]})
 assert.equal(r.given.length,0);assert.equal(r.time,5)
 assert.match(blocked({...r,capital:4},{type:'count'}),/Political Capital/)
})
test('A party heading for defeat listens to the seats argument more',()=>{
 const moved=s=>preview(fresh(3,s),{type:'call',to:'wayne_kerrigan',say:'seats'}).moved.find(m=>m.k==='seats')?.by??0
 assert(moved('blues')>moved('recovers'))
 const wins=s=>Array.from({length:40},(_,k)=>play(k*13+1,s,'adaptive').room.over.kind==='won').filter(Boolean).length
 assert(wins('blues')>wins('recovers')+8)
})
test('The leader acts on reports, not on private loyalties',()=>{
 const r=fresh(8);r.seen=['trish_hollis','rosa_pellegrino','toby_lindqvist','helen_marchetti']
 const before=rivalTargets(r).map(m=>m.id)
 for(const m of colleagues){r.minds[m.id].warm+=20;r.minds[m.id].said='yes'}
 assert.deepEqual(rivalTargets(r).map(m=>m.id),before)
 assert(before.every(id=>r.seen.includes(id)))
})
test('A tie keeps the leader, and one vote more wins',()=>{
 for(let seed=0;seed<300;seed++){const {room}=play(seed,'blues','marginal'),o=room.over;assert.equal(o.kind==='won',o.yes>=MAJORITY);if(o.yes===o.no)assert.match(o.why,/tie/)}
})
test('The sixth round ends in a ballot, and you can withdraw first',()=>{
 const r=fresh();for(let k=0;k<ROUNDS;k++)act(r,{type:'round'});assert(r.over);assert.match(blocked(r,{type:'poll'}),/over/)
 const w=fresh();act(w,{type:'withdraw'});assert.equal(w.over.kind,'withdrew')
})
test('Three routes can win and careful play beats random play',()=>{
 const wins=Object.fromEntries(players.map(p=>[p,Array.from({length:60},(_,k)=>play(k*17+3,'blues',p).room.over.kind==='won').filter(Boolean).length]))
 assert(wins.random<=9);assert(wins.adaptive>=36)
 assert(Object.entries(wins).filter(([p,n])=>!['random','adaptive'].includes(p)&&n>=6).length>=3,JSON.stringify(wins))
 // No organiser is compulsory.
 assert(Array.from({length:120},(_,k)=>play(k,'blues','marginal').room).some(r=>r.over.kind==='won'&&!r.endorsed.length))
})
test('What the ballot costs is explained line by line and stays in range',()=>{
 for(let seed=0;seed<80;seed++)for(const who of ['adaptive','leaks']){
  const {room}=play(seed,'blues',who);if(room.over.kind!=='won')continue
  const s=settle(room),o=s.opening
  assert(o.unity>=25&&o.unity<=75&&o.support<=80&&Math.abs(o.swing)<=3);assert(s.changes.every(c=>c.why))
 }
 const r=fresh();r.over={kind:'won',yes:19,no:17,why:''};const narrow=settle(r).opening.unity;r.over.yes=30;assert(settle(r).opening.unity>narrow+15)
})
test('What you believe is never exact until checked',()=>{
 const r=fresh(21);assert(colleagues.some(m=>Math.abs(r.minds[m.id].est-intent(r,m))>6));assert(colleagues.every(m=>['confirmed','leaning','open','rival'].includes(sideOf(r,m.id))))
})
