// N1.2: the seven-day lab. It must match the live sums, end on day 13, and never invent, lose or double a reward.
import './beta-env.mjs'
import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const {house,onlySeat,shareTable}=await import('./house.ts')
const lab=await import('./lab.ts')
const live=await import('./cardRun.ts')
const {combinations,dealtId,cost}=await import('./hand.ts')
const {initial,briefing,roll}=await import('./trail.ts')
const {tactic}=await import('./rival.ts')
const {localSites}=await import('./places.ts')
const {areaOf}=await import('./areas.ts')
const {attributes}=await import('./attributes.ts')
const {FIRST,FINAL,assess,arrange,canCash,dealDay,legal,opening,pay,pollsExpected,run,scripts,seedOf,seeds,settle,threatened,tomorrow,versions}=lab
const lo=-30,lean=(()=>{const shares=shareTable(Array.from({length:61},(_,k)=>house(onlySeat(data,'Corio'),engine.count,'Corio',lo+k,undefined,'blues',undefined,undefined,'ALP').local),'ALP');return {c:shares[30],lo,shares}})()
const setups=versions.flatMap(version=>Object.keys(scripts).flatMap(script=>[1,2,3,4,5].map(session=>({version,script,session}))))
const S=(version='B+',script='main',session=1)=>({version,script,session})
const pickOf=(hand,...ids)=>hand.map((row,k)=>row.find(c=>c.id===ids[k])??assert.fail(ids[k]+' not in '+row.map(c=>c.id)))
const area=n=>areaOf('Corio',n).index
/** Force a branch, so a test does not depend on a roll. */
const force=(setup,s,ids,ok=true,o={})=>{const deal=dealDay(setup,s);return settle(setup,s,deal,pickOf(deal.hand,...ids),o,ok)}

test('version A is the live game with traits left out',()=>{
 const sites=localSites('Corio');let n=0
 for(let seed=0;seed<40;seed++)for(const turn of [7,8,10,12]){
  const g={...initial(seed),tracks:attributes('local',50,59),experiment:true,sites,standing:[1,2,0,1,3,0,0],rivalPressure:4,diaryTags:[],leader:'campaign_manager',revision:1,orders:Array.from({length:turn-1},()=>({venue:'x',action:1,team:1}))}
  const {issue,target}=briefing(g),t=tactic(g).index
  for(const v of ['hall','tv','prepoll','office'])for(const d of ['forum','radio','photo','doors'])for(const c of ['volunteers','camera','drivers']){
   const hand=dealDay(S('A'),{...opening(S('A'),lean),day:7}).hand,contested=(seed+n)%2===0
   const find=id=>combos[id],plan=[{...find(v),name:contested?target:target==='Lara'?'Little River':'Lara',contested},find(d),find(c)]
   const s={...opening(S('A'),lean),day:turn,standing:g.standing}
   const mine=assess('A',s,{issue:issue===0?'local':'media',tactic:t,hand},plan),theirs=live.assess(g,plan,[])
   assert.equal(mine.power,theirs.power-theirs.trait.reach);assert.equal(mine.cost,theirs.cost);assert.equal(mine.pressure,theirs.pressure+1);assert.equal(mine.nextPressure,theirs.nextPressure);assert.equal(mine.next,theirs.next)
   if(!theirs.trait.odds)assert.equal(mine.odds,theirs.odds)
   n++
  }
 }
 assert.ok(n>5000)
})
import {printed} from './hand.ts'
const combos=Object.fromEntries(printed.flat().map(c=>[c.id,c]))
test('S01 and S02 in the proposal: the hall costs 8 with or without the rival, and a tag never changes',()=>{
 const plan=['hall','forum','volunteers'].map(id=>combos[id]),rival=[{...plan[0],contested:true},plan[1],plan[2]]
 for(const p of [plan,rival])for(const v of ['B','B+'])assert.deepEqual([pay(v,p).name,cost(p.map(c=>({...c,id:'x',tag:'rest'})))-pay(v,p).discount],['Packed Hall',8])
 assert.equal(pay('B+',plan).reach,4);assert.equal(pay('B',plan).reach,9)
 const tv=['tv','night','media'].map(id=>combos[id]);assert.deepEqual([pay('B+',tv).reach,pay('B+',tv).discount,pay('B+',tv).name],[4,1,''])
 const mixed=['tv','forum','volunteers'].map(id=>combos[id]);assert.deepEqual([pay('B+',mixed).reach,pay('B+',mixed).discount],[2,0])
 const meeting=[plan[0],plan[1],{...plan[2],meeting:true,tag:'rest'}];assert.deepEqual([pay('B+',meeting).name,pay('B+',meeting).links,pay('B+',meeting).discount],['Packed Hall',[true,false],0])
 // No version pays an old and a new award together.
 assert.equal(pay('A',plan).reach,9);assert.equal(pay('A',tv).reach,11)
})
test('every version plays exactly days 7 to 13 with a legal plan every day, and replays the same',()=>{
 for(const setup of setups)for(let policy=0;policy<6;policy++){
  const orders=[];let r=run(setup,orders,lean)
  while(r.state.day<=FINAL){
   const deal=dealDay(setup,r.state),plans=legal(setup,r.state,deal)
   assert.ok(plans.length>=(r.state.tracks.unity<=33||r.state.tracks.support<=33?1:3),JSON.stringify(setup)+r.state.day)
   assert.equal(deal.hand[0].filter(c=>c.contested).length,1);assert.equal(deal.hand[0].filter(c=>c.poll).length,r.state.day>=10?1:0)
   assert.equal(pollsExpected(setup,r.state.day),r.state.day>=10?1:0)
   assert.equal(new Set(deal.hand.flat().map(c=>c.id+c.name)).size,deal.hand.flat().length)
   const plan=plans[Math.floor(roll(policy,'lab',r.state.day)*plans.length)],day=r.state.day
   const keepable=day<FINAL?deal.hand.map((row,k)=>{const j=row.findIndex(c=>c!==plan[k]&&!c.carried&&!c.contested);return policy%2&&k===1&&j>=0?{slot:j,id:row[j].id,name:row[j].name}:null}):undefined
   orders.push({ids:plan.map(dealtId),keep:keepable,cash:policy%3===0&&canCash(setup.version,r.state,plan[0])||undefined,pledge:plan[1].id==='forum'&&!r.state.due&&policy>2||undefined})
   r=run(setup,orders,lean)
   const s=r.state
   assert.ok(s.standing.every(n=>n>=0&&n<=3)&&s.teams.filter(Boolean).length<=3)
   if(setup.version!=='B+')assert.ok(!s.teams.some(Boolean)&&!s.story)
  }
  assert.equal(orders.length,setup.script==='hearing'?5:7);assert.equal(r.state.day,14)
  assert.deepEqual(run(setup,orders,lean),r)
  assert.throws(()=>run(setup,[...orders,orders[0]],lean),/ended/)
 }
})
test('all versions deal the same opening hand, and share one roll a day',()=>{
 for(const script of Object.keys(scripts))for(const session of [1,2,3,4,5]){
  const [a,b,c]=versions.map(version=>{const x={version,script,session};return dealDay(x,{...opening(x,lean),teams:[],planted:[]}).hand})
  assert.deepEqual(a,b);assert.deepEqual(b,c)
 }
 assert.equal(new Set(seeds).size,5)
})
test('a team is placed once, stops one loss, and is spent exactly when it does',()=>{
 const setup=S(),s=opening(setup,lean),{state:a}=force(setup,s,['market','doors','volunteers']),home=area('Norlane')
 assert.ok(a.teams[home])
 assert.ok(!force(setup,s,['market','doors','volunteers'],false).state.teams[home])
 // Day 9: the rival works Norlane. Leaving it to the team spends the team and keeps the Standing.
 const nine={...a,day:9,previous:[]},left=force(setup,nine,['hall','forum','volunteers'])
 assert.equal(left.state.standing[home],nine.standing[home]);assert.ok(!left.state.teams[home]);assert.ok(left.receipts.some(r=>r.text==='Your team stopped the loss and is spent'))
 // Meeting the rival keeps both, even on a backfire.
 for(const ok of [true,false]){const met=force(setup,nine,['tv','forum','volunteers'],ok);assert.ok(met.state.teams[home]);assert.ok(met.state.standing[home]>=nine.standing[home])}
 // With no team the Standing goes.
 assert.equal(force(setup,{...nine,teams:nine.teams.map(()=>false)},['hall','forum','volunteers']).state.standing[home],nine.standing[home]-1)
 // The area never gets a second team.
 assert.ok(!force(setup,{...left.state,day:10,previous:[]},['market','doors','drivers']).state.teams[home])
})
test('S08: spending a team on votes leaves the area open that night, and a failed roll does not return it',()=>{
 const setup=S(),home=area('Norlane'),teams=opening(setup,lean).teams.slice();teams[home]=true
 const s={...opening(setup,lean),day:10,teams,planted:teams},deal=dealDay(setup,s),plan=pickOf(deal.hand,'prepoll','listen','phones')
 assert.equal(threatened(deal.hand),home);assert.ok(canCash('B+',s,plan[0]))
 const keep=assess('B+',s,deal,plan),cash=assess('B+',s,deal,plan,{cash:true});assert.equal(cash.power-keep.power,12)
 const spent=settle(setup,s,deal,plan,{cash:true},true),held=settle(setup,s,deal,plan,{},true)
 assert.ok(!spent.state.teams[home]);assert.ok(spent.receipts.some(r=>r.mark==='loss'));assert.ok(held.receipts.some(r=>/stopped the loss/.test(r.text)))
 assert.ok(!settle(setup,s,deal,plan,{cash:true},false).state.teams[home])
 assert.throws(()=>run(S('B'),[{ids:['market','doors','volunteers'],cash:true}],lean),/No team/)
})
test('S09: Front Page banks one story, pays once, and expires the next day',()=>{
 const setup=S(),s={...opening(setup,lean),day:11},go=force(setup,s,['hall','photo','camera'])
 assert.equal(go.state.story,12);assert.equal(force(setup,s,['hall','photo','camera'],false).state.story,0)
 const use=force(setup,go.state,['prepoll','radio','research']);assert.equal(use.state.story,0)
 assert.ok(use.receipts.some(r=>/\+8 reach/.test(r.text)))
 const lapse=force(setup,go.state,['prepoll','listen','volunteers']);assert.equal(lapse.state.story,0);assert.ok(lapse.receipts.some(r=>r.text==='Expired unused'))
 assert.equal(tomorrow(setup,[go.state]),'Morning Radio is in tomorrow’s Diary')
})
test('S07: Packed Hall adds one Standing on success, never past three, and says so',()=>{
 const setup=S(),s=opening(setup,lean),b=area('Highton')
 assert.equal(force(setup,s,['hall','forum','volunteers']).state.standing[b],3)
 assert.equal(force(S('B'),s,['hall','forum','volunteers']).state.standing[b],2)
 const near={...s,standing:s.standing.map((n,k)=>k===b?2:n)},r=force(setup,near,['hall','forum','volunteers'])
 assert.equal(r.state.standing[b],3);assert.ok(r.receipts.some(x=>/Standing is full/.test(x.text)));assert.ok(!r.receipts.some(x=>/1 from Packed Hall/.test(x.text)))
})
test('S04: the hearing checkpoint opens or closes the third Diary',()=>{
 const setup=S('B+','hearing'),s=opening(setup,lean);assert.deepEqual([s.day,s.due,s.tracks.support],[9,9,59])
 const kept=force(setup,s,['office','forum','volunteers']).state,missed=force(setup,s,['office','night','volunteers']).state
 assert.equal(kept.tracks.support,69);assert.equal(dealDay(setup,kept).hand[1].length,3);assert.equal(missed.tracks.support,49);assert.equal(dealDay(setup,missed).hand[1].length,2)
})
test('the recovery script starts at one Diary and one Crew and can climb out in two days',()=>{
 const setup=S('B+','recovery'),s=opening(setup,lean),deal=dealDay(setup,s);assert.deepEqual(deal.hand.map(r=>r.length),[3,1,1])
 assert.equal(deal.hand[1][0].id,'listen');assert.ok(deal.notes.some(n=>/Listening Session replaced/.test(n)))
 const hand=arrange(s,deal.hand,{meeting:true}),plan=[hand[0][1],hand[1][0],hand[2][0]],r=settle(setup,s,deal,plan,{},true)
 assert.deepEqual(dealDay(setup,r.state).hand.map(x=>x.length),[3,2,2])
 assert.throws(()=>arrange({...s,tracks:attributes('local',34,33)},deal.hand,{meeting:true}))
})
test('a pin survives, fills the last slot, and a pinned lone Diary can still be swapped for a hearing',()=>{
 const setup=S(),first=dealDay(setup,opening(setup,lean)).hand,ids=['market','doors','volunteers'],keep=[null,{slot:1,id:'forum',name:first[1][1].name},null]
 const {state}=run(setup,[{ids,keep}],lean),next=dealDay(setup,state).hand[1];assert.equal(next.at(-1).id,'forum');assert.ok(next.at(-1).carried)
 const low={...state,tracks:attributes('local',50,33),due:8,carry:[null,{slot:0,card:combos.doors},null]},one=dealDay(setup,low).hand
 assert.deepEqual(one[1].map(c=>c.id),['doors']);assert.equal(arrange(low,one,{swap:true})[1][0].id,'listen')
})
test('the forecast is the result: both shown branches are the ones the day settles on',()=>{
 for(const setup of setups){const s=opening(setup,lean),deal=dealDay(setup,s)
  for(const plan of legal(setup,s,deal)){const order={ids:plan.map(dealtId)},r=run(setup,[order],lean),shown=settle(setup,s,deal,plan,{},r.history[0].success)
   assert.deepEqual(r.state,shown.state);assert.deepEqual(r.history[0].receipts,shown.receipts)
   const a=assess(setup.version,s,deal,plan);assert.equal(a.reach.reduce((n,x)=>n+x[1],0),a.power);assert.equal(a.price.reduce((n,x)=>n+x[1],0),a.cost)}}
})
test('S24: the lab has no route to a save, a reward, a result or the network',()=>{
 for(const f of ['lab.ts','Lab.tsx']){const src=readFileSync(new URL('./'+f,import.meta.url),'utf8')
  assert.ok(!/setItem|removeItem|sessionStorage|indexedDB|fetch\(|sendBeacon/.test(src),f)
  assert.ok(!/from '[^']*(rewards|progress|mastery|profile|store|achievement|access)/i.test(src),f)}
})

const X=(extra,script='main')=>({version:'B+',script,session:1,extra})
const {canApologise,moves}=lab
test('S11: an apology answers a real loss once, wins back no more than was lost, and never stacks with the usual reward',()=>{
 const setup=X('apology'),s=opening(setup,lean),deal=dealDay(setup,s);assert.deepEqual(s.lost,{support:10,area:area('Geelong'),standing:1})
 const o={apology:'doors'},hand=arrange(s,deal.hand,o),plan=[hand[0].find(c=>c.id==='hall'),hand[1].find(c=>c.id==='apology'),hand[2][0]]
 const said=settle(setup,s,deal,plan,o,true).state;assert.equal(said.due,11);assert.equal(said.tracks.support,s.tracks.support);assert.deepEqual(said.recover,s.lost);assert.ok(!canApologise(setup,said))
 const kept=force(setup,said,['prepoll','listen','drivers']);assert.equal(kept.state.tracks.support,s.tracks.support+10);assert.equal(kept.state.recover,undefined)
 assert.equal(kept.receipts.filter(r=>/Apology kept/.test(r.text)).length,1)
 // Missing it is an ordinary broken promise.
 const late={...said,day:11,previous:[]},missed=force(setup,late,['hall','photo','camera']);assert.equal(missed.state.tracks.support,s.tracks.support-10);assert.equal(missed.state.recover,undefined)
 // No loss, an open promise, or another test: no offer.
 for(const [x,y] of [[setup,{...s,lost:undefined}],[setup,{...s,due:10}],[S(),s]])assert.ok(!canApologise(x,y))
 assert.throws(()=>arrange({...s,due:10},deal.hand,o),/No apology/)
 const r=run(setup,[{ids:['hall','doors','volunteers'],apology:'doors'}],lean);assert.equal(r.state.due,11);assert.throws(()=>run(S('B+','hearing'),[{ids:['hall','forum','volunteers'],apology:'forum'}],lean),/No apology/)
})
test('S10: the bus moves only a rival who said they would follow, once, and they stay wise for three days',()=>{
 const setup=X('bus'),s={...opening(setup,lean),day:8,standing:[1,2,2,1,0,0,0]},decoy=dealDay(setup,s).hand[0].find(c=>c.id==='platform').name
 const sent=force(setup,s,['tv','listen','media']),go=(()=>{const d=dealDay(setup,s);return settle(setup,s,d,pickOf(d.hand,'tv','radio','bus'),{decoy},true)})()
 assert.equal(threatened(dealDay(setup,sent.state).hand),area('Belmont'));assert.equal(threatened(dealDay(setup,go.state).hand),area('Geelong'));assert.equal(go.state.wise,11)
 const late={...s,day:12},fork=bus=>threatened(dealDay(setup,{...late,day:13,bus}).hand);assert.equal(fork(-1),fork(area('Geelong')))
 assert.throws(()=>run(setup,[{ids:['market','doors','volunteers'],decoy:'Highton'}],lean),/Invalid stop/)
})
test('S12: a tour pays one Crew, one roll and one plain second visit, and prices both trips',()=>{
 const setup=X('tour'),s=opening(setup,lean),deal=dealDay(setup,s),plan=pickOf(deal.hand,'market','tour','volunteers'),one=assess('B+',s,deal,plan),two=assess('B+',s,deal,plan,{second:'Highton'})
 assert.equal(two.cost-one.cost,2);assert.equal(two.odds,one.odds);assert.ok(two.power<one.power)
 const r=settle(setup,s,deal,plan,{second:'Highton'},true).state;assert.equal(r.standing[area('Highton')],2);assert.equal(r.standing[area('Norlane')],2);assert.ok(!r.teams.some(Boolean))
 const d={...s,day:12},far=dealDay(setup,d),p=pickOf(far.hand,'prepoll','tour','research');assert.equal(assess('B+',d,far,p,{second:'Lara'}).cost-assess('B+',d,far,p).cost,3)
 assert.throws(()=>run(setup,[{ids:['market','tour','volunteers']}],lean),/Invalid stop/)
})
test('every move the simulated players can make is one the lab accepts',()=>{
 for(const extra of [undefined,'bus','apology','tour']){const x=X(extra);let s=opening(x,lean);const list=moves(x,s,dealDay(x,s));assert.ok(list.length)
  for(const m of list)run(x,[{ids:m.plan.map(dealtId),...m.o}],lean)}
})
