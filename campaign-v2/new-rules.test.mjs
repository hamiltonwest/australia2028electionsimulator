// N1.4: the new card rules over full local campaigns. The current rules are guarded by n1.test.mjs and the replay baseline.
import './beta-env.mjs'
import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const {assess,begin,commit,leaves,play,reply}=await import('./cardRun.ts')
const {combinations,printed}=await import('./hand.ts')
const {canCash,intentOf,jobs,newState,numbers,order,pay,rewards,settle,terms}=await import('./newRules.ts')
const {areaOf,areasOf}=await import('./areas.ts')
const {attributes}=await import('./attributes.ts')
const {cardRules,shortRule}=await import('./cardRules.ts')
const {ledger}=await import('./ledger.ts')
const {costNotes,reachNotes}=await import('./planNotes.ts')
const {localSites}=await import('./places.ts')
const {homes,leadersOf}=await import('./progress.ts')
const {roll}=await import('./trail.ts')
const {DAYS}=await import('./days.ts')
const card=id=>({...printed.flat().find(c=>c.id===id)}),trio=(...ids)=>ids.map(card)
const seat='Corio',sites=localSites(seat),n=k=>areasOf(seat).areas.findIndex(a=>a.name===k)
const game=(o={})=>({...newState(),seed:1,orders:[],standing:areasOf(seat).areas.map(()=>1),sites,tracks:attributes('local'),lastArea:-1,built:[],...o})
const at=(p,place)=>[{...p[0],name:place},p[1],p[2]]
const canvass=(area,target='x')=>({kind:'canvass',target,area}),attack={kind:'attack',target:'x',area:-1}
const day=(g,p,{covered=false,intent=attack,turn=5,ok=true,cash=false,convert=false}={})=>{const t=terms(g,p,{covered,issue:'local',turn,intent,area:areaOf(seat,p[0].name)},{cash});return settle(g,p,{covered,turn,intent,...t},ok,{convert})}

test('neighbours pay, both links save a stamina, and one named play is chosen',()=>{
 assert.deepEqual([pay(trio('hall','forum','volunteers')).name,pay(trio('hall','forum','volunteers')).boost,pay(trio('hall','forum','volunteers')).discount],['Packed Hall',6,1])
 assert.deepEqual([pay(trio('tv','forum','volunteers')).name,pay(trio('tv','forum','volunteers')).boost],['One Link',3]);assert.equal(pay(trio('hq','prep','off')).name,'')
 const rival=trio('market','forum','volunteers');rival[0].contested=true;assert.equal(pay(rival).name,'Taking the Fight to Them')
 const both=trio('hall','forum','volunteers');both[0].contested=true;assert.equal(pay(both).name,'Packed Hall')
 const meeting=trio('hall','forum','volunteers');meeting[2]={...meeting[2],meeting:true,tag:'rest'};assert.deepEqual([pay(meeting).name,pay(meeting).discount],['Packed Hall',0])
 assert.deepEqual(Object.keys(rewards).sort(),[...order].sort())
})
test('full campaigns replay exactly, keep their limits, and every number has a source',()=>{
 let teams=0,spent=0,stories=0,attacks=0
 for(const place of ['Corio','Dickson','Bradfield','Indi'])for(let seed=0;seed<6;seed++){
  const where=localSites(place);let save={...begin(seed,leadersOf(place)[0],homes[place]),experiment:true,rules:'new'};const kinds=[]
  for(let i=0;i<DAYS;i++){
   const {g,current,previous,stamina}=play(save,where),legal=combinations(current).filter(p=>assess(g,p,previous).cost<=stamina)
   assert.ok(legal.length,place+seed+' '+i)
   const p=legal[Math.floor(roll(seed,'new',i)*legal.length)],cash=canCash({...g,...g.fresh},p[0]),a=assess(g,p,previous,undefined,false,cash)
   assert.equal(reachNotes(a,p,{candidate:'c',leader:'l'}).reduce((t,x)=>t+x[1],0),a.power);assert.equal(costNotes(a,p,'l').reduce((t,x)=>t+x[1],0),a.cost)
   kinds.push(a.intent.kind);if(a.intent.kind==='canvass')assert.ok(g.standing[a.intent.area]>0);else attacks++
   save=commit(save,p,undefined,undefined,undefined,cash)
   const after=play(save,where),h=after.history.at(-1)
   // The forecast is the result.
   assert.deepEqual(h.receipts,leaves(g,p,a,h.success).receipts);assert.deepEqual(after.g.standing,leaves(g,p,a,h.success).standing);ledger(h,homes[place],leadersOf(place)[0])
   assert.ok(after.g.standing.every(x=>x>=0&&x<=3)&&after.g.fresh.teams.filter(Boolean).length<=numbers.teams)
   teams+=h.receipts.filter(r=>/^Team placed/.test(r.text)).length;spent+=Number(cash);stories+=h.receipts.filter(r=>/^Story banked/.test(r.text)).length
   if(after.pending)save=reply(save,where,1)
  }
  assert.doesNotMatch(kinds.join(),/canvass,canvass,canvass/)
  assert.deepEqual(play(save,where),play(structuredClone(save),where));assert.equal(play(save,where).current,null)
 }
 assert.ok(teams>20&&spent>2&&attacks>50,[teams,spent,stories,attacks].join())
})
test('the rival’s canvass has five answers, and each one works even on a backfire',()=>{
 const t=n('Belmont'),g=game(),open=day(g,at(trio('market','radio','media'),'Norlane'),{intent:canvass(t)});assert.equal(open.standing[t],0);assert.ok(open.lostIn[t])
 for(const [x,p,o] of [['met',at(trio('market','radio','media'),'Highton'),{covered:true}],['phones',at(trio('market','radio','phones'),'Norlane'),{}],['inbox',at(trio('office','letters','media'),'Norlane'),{}]])
  for(const ok of [true,false])assert.ok(day(g,p,{intent:canvass(t),ok,...o}).standing[t]>=1,x)
 const teams=[];teams[t]=true;const held=day(game({teams}),at(trio('market','radio','media'),'Norlane'),{intent:canvass(t)});assert.equal(held.standing[t],1);assert.ok(!held.teams[t])
})
test('named plays change the map on success only',()=>{
 const g=game(),b=n('Belmont'),hall=at(trio('hall','forum','volunteers'),'Highton')
 assert.equal(day(g,hall).standing[b],3);assert.equal(day(g,hall,{ok:false}).standing[b],1);assert.equal(day(g,hall,{convert:true}).standing[b],2)
 const tv=day(g,at(trio('tv','night','media'),'Highton'));assert.equal(tv.standing.reduce((x,y)=>x+y),g.standing.length+2)
 assert.equal(day(g,at(trio('market','photo','camera'),'Highton')).story,6);assert.equal(day(g,at(trio('market','photo','camera'),'Highton'),{ok:false}).story,0);assert.equal(day(g,at(trio('market','photo','camera'),'Highton'),{turn:21}).story,0)
 assert.equal(terms(g,trio('platform','commute','off'),{covered:false,issue:'local',turn:3,intent:attack}).next,1)
})
test('a story pays once and a team is placed once in each area',()=>{
 const g=game({story:6}),radio=at(trio('market','radio','digital'),'Highton'),t=terms(g,radio,{covered:false,issue:'media',turn:6,intent:attack});assert.equal(t.extra,numbers.story+numbers.amplify);assert.equal(day(g,radio,{turn:6}).story,0)
 assert.equal(terms(g,at(trio('market','doors','digital'),'Highton'),{covered:false,issue:'local',turn:6,intent:attack}).extra,0);assert.ok(day(g,at(trio('market','doors','off'),'Highton'),{turn:6}).receipts.some(r=>/Expired/.test(r.text)))
 const doors=at(trio('market','doors','off'),'Highton'),one=day(game(),doors);assert.ok(one.teams[n('Belmont')]);assert.ok(!day(game({planted:one.planted}),doors).teams[n('Belmont')])
})
test('each redesigned card does its own job',()=>{
 const T=(p,g=game(),o={})=>terms(g,p,{covered:false,issue:'local',turn:12,intent:attack,...o})
 assert.equal(T(trio('market','radio','research')).cost,23);assert.equal(T(trio('market','forum','research')).cost,46);assert.equal(T(trio('market','radio','media')).cost,46)
 assert.equal(T(trio('market','radio','union')).extra,-6);assert.equal(T(trio('market','forum','union')).extra,0);assert.equal(T(trio('market','radio','press')).extra,5)
 assert.equal(T(trio('market','radio','media')).risk,numbers.attack);assert.equal(T(trio('market','callin','media')).risk,0);assert.equal(T(trio('market','radio','media'),game(),{covered:true}).risk,0)
 assert.ok(!T(trio('road','radio','media')).travels&&!T(trio('mobile','radio','media')).travels&&T(trio('market','radio','media')).travels)
 assert.equal(T(trio('sausage','forum','off'),game({kept:1})).extra,8);assert.equal(T(trio('sausage','forum','off')).extra,0);assert.equal(T(trio('church','forum','off'),game({tracks:attributes('local',43)})).extra,0);assert.equal(T(trio('church','forum','off')).extra,8)
 const home=day(game(),at(trio('home','forum','off'),'Highton'));assert.equal(home.unity,8);assert.equal(home.standing[n('Belmont')],1)
 const lostIn=[];lostIn[n('Belmont')]=true;assert.equal(day(game({lostIn}),at(trio('swing','doors','off'),'Highton')).standing[n('Belmont')],3)
 // Every changed job is printed, short enough for the card, and in the reader.
 for(const [id,rules] of Object.entries(jobs)){const row=printed.findIndex(r=>r.some(c=>c.id===id)),said=cardRules({fresh:true,card:card(id),row,national:false,travel:true});for(const r of rules){assert.ok(said.some(x=>x.text===r.text),id);assert.ok(shortRule(r).length<=18,id+' '+shortRule(r))}}
 for(const id of ['research','press','digital'])assert.ok(!cardRules({fresh:true,card:card(id),row:2,national:false}).some(r=>r.when==='Risk'))
 assert.throws(()=>play({...begin(1,'anthony_albanese','richard_marles'),rules:'new'},sites),/Invalid rules/)
})
test('the rival never threatens an empty area and mixes their moves',()=>{
 const count={canvass:0,attack:0}
 for(let seed=0;seed<400;seed++)count[intentOf(game({seed}),'Highton').kind]++
 assert.ok(count.canvass>200&&count.attack>100);assert.equal(intentOf(game({standing:[]}),'Highton').kind,'attack')
 assert.equal(intentOf(game({intents:['attack','attack'],seed:3}),'Highton').kind,'canvass')
})
