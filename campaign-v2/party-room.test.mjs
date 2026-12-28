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
test('The rooms hold who they should, once each',()=>{
 for(const who of Object.keys(challengers)){
  const c=castOf(roomOf(who),who,'blues');assert.equal(c.voters,c.id==='ALP'?124:49);assert.equal(c.members.length,c.voters-2);assert.equal(c.byId.size,c.members.length)
  assert(!c.byId.has(c.challenger.id)&&!c.byId.has(c.leader.id));assert(c.members.every(m=>m.network&&m.face&&existsSync('../assets/img/members/'+m.face+'.jpg')||m.name==='Sarah Courtney'))
  for(const n of c.networks){assert.equal(c.byId.get(n.organiser).link,'organiser');assert(c.members.filter(m=>m.network===n.id&&m.link==='organiser').length===1)}
  assert(c.members.filter(m=>m.seat).every(m=>Number.isFinite(m.margin)))
 }
 assert.equal(castOf('ALP','jim_chalmers','blues').majority,63);assert.equal(castOf('LIB','andrew_hastie','blues').majority,25)
 assert(!castOf('LIB','andrew_hastie','blues').members.some(m=>/Littleproud|Canavan|Boyce/.test(m.name)),'Nationals have their own room')
})
test('Everyone is counted once and a replay gives the same result',()=>{
 for(const more of [{room:'test'},labor,liberal])for(const who of ['adaptive','random']){
  const {save,room}=play(11,'blues',who,more,true),t=tally(room);assert.equal(t.confirmed+t.leaning+t.open+t.rival,room.cast.voters)
  assert.deepEqual(run(JSON.parse(JSON.stringify(save))),room)
 }
})
test('An organiser brings only allies you don’t already have, and the preview says so',()=>{
 const r=fresh(),boss='trish_hollis';r.minds.bec_tolhurst.said='yes'
 assert.equal(preview(r,{type:'call',to:boss,say:'case'}).gain.length,3)
 const before=tally(r).confirmed,x=r.minds[boss];x.warm=60;x.push=15;r.credibility=100
 act(r,{type:'call',to:boss,say:'case'});assert.equal(x.said,'yes');assert.equal(tally(r).confirmed,before+3)
 const s=fresh();s.minds.wayne_kerrigan.counter=-24;assert(!preview(s,{type:'call',to:boss,say:'case'}).gain.includes('wayne_kerrigan'))
})
test('A job can’t be promised twice by accident, and time is always paid',()=>{
 const r=fresh();r.given.push({kind:'post',post:'treasury',for:'nina_sorrell',to:'nina_sorrell',round:1})
 const a={type:'call',to:'toby_lindqvist',say:'case',offer:[{kind:'post',post:'treasury',for:'toby_lindqvist'}]}
 assert.match(blocked(r,a),/already promised/);assert.equal(blocked(r,{...a,double:true}),'');assert.equal(capacity(r).length,11)
 const s=fresh({},5);s.minds.neil_cavanagh.warm=-25;s.minds.neil_cavanagh.counter=-30
 act(s,{type:'call',to:'neil_cavanagh',say:'case',offer:[{kind:'post',post:'foreign',for:'neil_cavanagh'}]});assert.equal(s.given.length,0);assert.equal(s.time,5)
})
test('Someone who is nearly there asks for something, and every answer works',()=>{
 for(const how of ['agree','half','later','refuse']){
  let done=0
  for(let seed=1;seed<60&&!done;seed++){
   const r=fresh(labor,seed)
   for(const m of r.cast.members){if(m.link==='organiser'||r.time<1||r.talk)continue;const n=intent(r,m);if(n>-2&&n<14)act(r,{type:'call',to:m.id,say:'case'})}
   if(!r.talk||blocked(r,{type:'reply',how}))continue
   const {who,demand}=r.talk,p=pledges(r)+jobsGiven(r);assert.match(blocked(r,{type:'round'}),/Finish your call/)
   act(r,{type:'reply',how});assert.equal(r.talk,undefined);done=1
   if(how==='agree'&&demand.kind!=='numbers')assert.equal(r.minds[who].said,'yes');if(how==='agree'&&['policy','campaign','post'].includes(demand.kind))assert.equal(pledges(r)+jobsGiven(r),p+1)
   if(how==='later'){assert.equal(r.minds[who].callback,r.round+1);act(r,{type:'round'});clear(r);const t=r.time;if(!r.over&&!r.minds[who].said&&r.minds[who].callback===r.round){act(r,{type:'call',to:who,say:'personal'});assert.equal(r.time,t)}}
  }
  assert(done,how)
 }
})
test('A conditional supporter joins by themselves once you have the numbers',()=>{
 const r=fresh();const m=r.cast.byId.get('graham_styles');r.minds[m.id].when=3;r.minds[m.id].warm=30;for(const id of ['nina_sorrell','gus_petrakis'])r.minds[id].said='yes'
 act(r,{type:'round'});assert.equal(r.minds[m.id].said,'yes')
})
test('There are 100 events, every choice does something legal, and names are filled in',()=>{
 assert.equal(events.length,100);assert.equal(new Set(events.map(e=>e.id)).size,100)
 for(const e of events){assert(e.choices.length>=2,e.id);for(let k=0;k<e.choices.length;k++){const r=fresh(labor);const who=e.who?r.cast.members[k+3].id:undefined;r.event={event:e,who};act(r,{type:'event',pick:k});assert.equal(r.event,undefined);assert(!/[{}]/.test(r.news.at(-1).text),e.id);assert(r.capital>=0&&r.time>=0&&r.credibility<=100)}}
})
test('Better polls protect a leader, on both sides',()=>{
 const wins=(s,more)=>Array.from({length:14},(_,k)=>play(k*13+1,s,'adaptive',more).room.over.kind==='won').filter(Boolean).length
 assert(wins('blues',labor)>wins('recovers',labor));
 // Every Liberal challenger, because fourteen contests with one of them can fall either way by luck.
 const all=s=>['andrew_hastie','tim_wilson','dan_tehan','ted_obrien','julian_leeser'].reduce((n,who)=>n+wins(s,{room:'LIB',who}),0),bad=all('recovers'),good=all('rebirth');assert(bad>good,bad+' and '+good)
})
test('The leader acts on reports, not on private loyalties',()=>{
 const r=fresh(labor,8);r.seen=r.cast.members.slice(0,9).map(m=>m.id)
 const before=rivalTargets(r).map(m=>m.id);for(const m of r.cast.members)r.minds[m.id].warm+=20
 assert.deepEqual(rivalTargets(r).map(m=>m.id),before);assert(before.every(id=>r.seen.includes(id)))
 assert(new Set(Array.from({length:80},(_,k)=>fresh({},k).rivalStyle)).size>=6)
})
test('Ties, thresholds and both parties’ real rules',()=>{
 assert.equal(target(fresh({...labor,rules:'authentic'})).votes,93);assert.equal(target(fresh(labor)).votes,63);assert.equal(target(fresh({...liberal,rules:'authentic'})).votes,26)
 for(let seed=0;seed<40;seed++){const o=play(seed,'blues','marginal',{room:'test'}).room.over;assert.equal(o.kind==='won',o.yes>=19);if(o.yes===o.no)assert.match(o.why,/tie/)}
 let petition=0;for(let seed=0;seed<25;seed++){const o=play(seed,'blues','adaptive',{...labor,rules:'authentic'}).room.over;assert.equal(o.steps[0].name,'Petition');if(o.kind==='won')assert(o.steps.some(s=>s.name==='Members’ Vote'));petition++}
 assert.equal(petition,25)
})
test('The last round ends in a ballot, and you can withdraw first',()=>{
 for(const timing of ['now','early']){const r=fresh({timing});for(let k=0;k<timings[timing].rounds&&!r.over;k++){act(r,{type:'round'});if(r.event)act(r,{type:'event',pick:0})}assert(r.over);assert.match(blocked(r,{type:'poll'}),/over/)}
 const w=fresh();act(w,{type:'withdraw'});assert.equal(w.over.kind,'withdrew')
})
test('Difficulty changes how the leader behaves and what you can see',()=>{
 const a=fresh({...labor,level:'backbencher'}),b=fresh({...labor,level:'kingmaker'});assert(a.time>b.time&&a.rivalCapital<b.rivalCapital);const err=r=>r.cast.members.reduce((n,m)=>n+r.minds[m.id].err,0);assert(err(a)<err(b))
 assert(estimate(a)>=0)
})
test('Several routes can win the caucus, random play can’t, and no organiser is compulsory',()=>{
 const wins=Object.fromEntries(players.map(p=>[p,Array.from({length:24},(_,k)=>play(k*17+3,'blues',p,labor).room.over.kind==='won').filter(Boolean).length]))
 assert(wins.random<=3);assert(wins.adaptive>=6&&wins.adaptive<=18,'adaptive '+wins.adaptive);assert(Object.entries(wins).filter(([p,n])=>!['random','adaptive'].includes(p)&&n>=2).length>=3,JSON.stringify(wins))
 assert(Array.from({length:60},(_,k)=>play(k,'blues','marginal',{room:'test'}).room).some(r=>r.over.kind==='won'&&!r.endorsed.length))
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
test('Breaking your word about the old leader costs more than keeping it',()=>{
 const r=fresh();r.over={kind:'won',yes:22,no:14,why:'',steps:[]};r.respect=1
 assert(settle({...r,ministry:{keep:true,focus:[],give:{}}}).opening.unity>settle({...r,ministry:{keep:false,focus:[],give:{}}}).opening.unity+8)
 assert.equal(contested(r).length,0);assert.equal(yearOf(r).length,4);assert(demandOf(r,r.cast.members[0]).kind)
})
test('A promise is kept or broken once, on the right day',()=>{
 const t={id:'state',kind:'state',state:'QLD',name:'',about:'',need:2,by:4},v=(seat,state='QLD',backfire=false,action=1)=>({seat,state,backfire,action})
 assert.equal(progress([t],[v('A'),v('A'),v('B')])[0].done,3);assert.equal(progress([t],[v('A'),v('A'),v('A'),v('A'),v('B')])[0].missed,4);assert.equal(progress([t],[v('A')])[0].missed,undefined)
 const p={...t,kind:'policy',need:1};assert.equal(progress([p],[v('A','NSW',true),v('A','NSW',false,0),v('A','NSW')])[0].done,3)
 assert(taskPay(t,true).unity>0&&taskPay(t,false).unity<0)
})
test('What you carry in applies only where and while it should',()=>{
 const me=profileOf({party:'ALP',leader:'jim_chalmers'}),q={state:'QLD',margin:5},n={state:'NSW',margin:1}
 assert.equal(withMods(me,[{id:'state',state:'QLD'}],3,q).fx.gain,1.2);assert.equal(withMods(me,[{id:'state',state:'QLD'}],3,n).fx.gain,undefined)
 assert.equal(withMods(me,[{id:'fresh'}],5,q).fx.gain,1.15);assert.equal(withMods(me,[{id:'fresh'}],6,q),me)
 assert.equal(withMods(me,[{id:'saviour'}],9,n).fx.gain,1.15);assert.equal(withMods(me,[{id:'saviour'}],9,q),me)
 assert(sideOf(fresh(),'nina_sorrell'))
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
test('Every job is a real one, held by somebody in the room, and only offered to somebody who can do it',async()=>{
 const {jobs}=await import('./partyJobs.ts'),{canHold,suits,worth,act,blocked}=await import('./partyRoom.ts')
 for(const [room,who] of [['ALP','jim_chalmers'],['LIB','andrew_hastie'],['ALP','tony_burke'],['LIB','tim_wilson']]){
  const c=castOf(room,who,'blues');assert.equal(new Set(c.posts.map(p=>p.id)).size,c.posts.length);assert.equal(new Set(c.posts.map(p=>p.name)).size,c.posts.length)
  for(const p of c.posts){assert(p.yours||c.byId.has(p.holder),p.name);assert(!/^(Outer|Assistant Ministry|Shadow Assistant$)/.test(p.name),p.name);if(p.holder&&p.house)assert(canHold(p,c.byId.get(p.holder)),p.name)}
  assert(!c.members.some(m=>/^(Assistant minister|Special envoy|Outer shadow ministry|Shadow assistant minister)$/.test(m.job)))
 }
 const r=open({era:3,seed:4,scenario:'blues',room:'ALP',who:'jim_chalmers',pitch:{message:'marginals',policies:['health','housing'],style:'pragmatist'}}),post=id=>r.cast.posts.find(p=>p.id===id),khalil=r.cast.byId.get('peter_khalil'),wong=r.cast.byId.get('penny_wong')
 assert(suits(post('defindustry'),khalil)&&worth(post('defindustry'),khalil)===6&&!suits(post('early'),khalil))
 assert(!canHold(post('speaker'),wong)&&canHold(post('president'),wong)&&!canHold(post('senate'),khalil))
 assert.match(blocked(r,{type:'call',to:'penny_wong',say:'case',offer:[{kind:'post',post:'speaker',for:'penny_wong'}]}),/sits in the Senate/)
 // The Senate whip came later, so a contest begun before that doesn't have the job.
 const now=castOf('LIB','andrew_hastie','blues');assert.equal(now.posts.find(p=>p.id==='whips').holder,'maria_kovacic');assert.equal(castOf('LIB','andrew_hastie','blues',true,false).posts.length,now.posts.length-1)
 // Contests already begun keep the room and the jobs they started with.
 const old=castOf('LIB','andrew_hastie','blues',false);assert.equal(old.voters,50);assert(old.posts.some(p=>p.id==='outer1')&&old.members.some(m=>m.name==='Jonathon Duniam'))
})
