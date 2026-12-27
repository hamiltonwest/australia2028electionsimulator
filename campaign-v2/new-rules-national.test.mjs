// N1.4: the new card rules over full national campaigns, for both parties. The current rules are guarded by the replay baseline.
import './beta-env.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const {leadership,terms}=await import('./leadership.ts')
const {itinerary}=await import('./tour.ts')
const {combinations,dealtId,printed}=await import('./hand.ts')
const {national,newGround,reaches,secondSeat,settleStates,stateIntent,tripTerms}=await import('./newRulesNational.ts')
const {numbers}=await import('./newRules.ts')
const {cardRules,shortRule}=await import('./cardRules.ts')
const {attributes}=await import('./attributes.ts')
const {roll}=await import('./trail.ts')
const {DAYS}=await import('./days.ts')
const run=s=>leadership(s,data,engine.count)
const trio=(...ids)=>ids.map(id=>({...printed.flat().find(c=>c.id===id)}))
const fresh=(o={},rest={})=>({ground:{...newGround(),...o},turn:5,tracks:attributes('national'),...rest})
const day=(f,p,standing,state,ok=true,cash=false)=>settleStates(f,p,tripTerms(f,p),standing,state,ok,cash)
test('full national campaigns replay exactly, and the forecast is the result, for both leaders',()=>{
 let teams=0,spent=0
 for(const party of ['ALP','COA'])for(let seed=0;seed<4;seed++){
  const save={rules:'new',experiment:true,party,scenario:'blues',seed,orders:[]},kinds=[];let state=run(save)
  for(let i=0;i<DAYS;i++){
   const {tour,result,desk,standing}=state,intent=tour.fresh.intent;kinds.push(intent.kind);if(intent.kind==='canvass')assert.ok(standing[intent.state]>0)
   const legal=combinations(tour.hand).map(p=>itinerary(tour,result,desk,p)).filter(t=>t.spent<=tour.stamina);assert.ok(legal.length)
   // Doorknocking first, so teams are placed and then spent.
   const trip=legal.find(t=>t.cards[1].id==='doors')??legal[Math.floor(roll(seed,'nat',i)*legal.length)],at=result.rows.find(r=>r.name===trip.cards[0].name).state
   const cash=!!tour.fresh.ground.teams[at]&&!!secondSeat(result,party,trip.cards[0].name,at),before={...standing}
   const good=settleStates(tour.fresh,trip.cards,trip.now,before,at,true,cash),bad=settleStates(tour.fresh,trip.cards,trip.now,before,at,false,cash)
   assert.equal(trip.reach,trip.cards.reduce((n,c)=>n+c.reach,0)+trip.pair.boost+trip.now.notes.reduce((n,x)=>n+x[1],0))
   save.orders.push({seat:trip.cards[0].name,action:trip.action,play:{...(cash?{cash:true}:{}),ids:trip.cards.map(dealtId)}});state=run(save)
   const mine=state.reports[i][party==='ALP'?'labor':'coalition'],want=mine.backfire?bad:good
   assert.deepEqual(state.receipts[i],want.receipts);assert.deepEqual(state.standing,want.standing)
   if(mine.backfire)assert.ok(!mine.reaches);else if(cash){assert.equal(mine.reaches[0].seat,secondSeat(result,party,mine.seat,at));spent++}
   for(const s of [state.standing,state.rivalStanding])assert.ok(Object.values(s).every(n=>n>0&&n<=3))
   for(const g of [state.ground,state.rivalGround])assert.ok(Object.keys(g.teams).length<=numbers.teams)
   teams+=Object.keys(state.rivalGround.teams).length
  }
  assert.doesNotMatch(kinds.join(),/canvass,canvass,canvass/);assert.deepEqual(run(structuredClone(save)).polls.at(-1).tally,state.polls.at(-1).tally)
 }
 assert.ok(spent>3&&teams>5,spent+' '+teams)
})
test('state standing, teams and the canvass follow the seat rules',()=>{
 const intent={kind:'canvass',state:'QLD',seat:'x'},f=fresh({},{intent}),plain=trio('market','radio','media')
 assert.deepEqual(day(f,plain,{QLD:1},'NSW').standing,{NSW:1})
 for(const p of [trio('market','radio','phones'),trio('office','letters','media')])for(const ok of [true,false])assert.equal(day(f,p,{QLD:1},'NSW',ok).standing.QLD,1)
 const met=trio('market','radio','media');met[0].contested=true;assert.equal(day(f,met,{QLD:1},'QLD',false).standing.QLD,1)
 const held=day(fresh({teams:{QLD:true}},{intent}),plain,{QLD:2},'NSW');assert.equal(held.standing.QLD,2);assert.ok(!held.ground.teams.QLD)
 assert.equal(day(fresh(),trio('hall','forum','off'),{},'NSW').standing.NSW,2);assert.equal(day(fresh(),trio('swing','walk','off'),{},'NSW').standing.NSW,1);assert.equal(day(fresh({lostIn:{NSW:true}}),trio('swing','walk','off'),{},'NSW').standing.NSW,2)
 const home=day(fresh(),trio('home','forum','off'),{},'NSW');assert.ok(!home.standing.NSW);assert.equal(home.unity,8)
 const placed=day(fresh(),trio('market','doors','off'),{},'NSW');assert.ok(placed.ground.teams.NSW);assert.ok(!day(fresh({planted:{NSW:true}}),trio('market','doors','off'),{},'NSW').ground.teams.NSW)
})
test('a team and a debate reach the seat that was shown, and a team is needed to spend one',()=>{
 const poll=run({rules:'new',experiment:true,party:'ALP',scenario:'blues',seed:1,orders:[]}).result,seat=poll.rows.find(r=>r.state==='NSW'&&r.winner==='ALP').name,second=secondSeat(poll,'ALP',seat,'NSW')
 assert.ok(second&&second!==seat);const list=reaches(fresh({teams:{NSW:true}}),trio('tv','night','media'),poll,'ALP',seat,'NSW',90,true)
 assert.deepEqual(list.map(x=>[x.seat,x.effect]),[[second,45],[second,30]]);assert.deepEqual(reaches(fresh(),trio('tv','radio','media'),poll,'ALP',seat,'NSW',90,true),[])
 const save={rules:'new',experiment:true,party:'ALP',scenario:'blues',seed:1,orders:[]},{tour,result,desk}=run(save),t=combinations(tour.hand).map(p=>itinerary(tour,result,desk,p)).find(t=>t.spent<=tour.stamina)
 assert.throws(()=>run({...save,orders:[{seat:t.cards[0].name,action:t.action,play:{cash:true,ids:t.cards.map(dealtId)}}]}),/No team/)
 assert.throws(()=>run({rules:'new',party:'ALP',scenario:'blues',seed:1,orders:[]}),/Invalid rules/)
})
test('cards change risk, loss, travel and pitch as printed',()=>{
 const f=fresh({},{intent:{kind:'attack',state:'QLD',seat:'x'}}),T=(...ids)=>tripTerms(f,trio(...ids))
 assert.equal(T('market','radio','media').risk,national.attack);assert.equal(T('market','callin','media').risk,0);assert.equal(T('market','forum','media').risk,0)
 assert.equal(T('market','radio','research').lossScale,.5);assert.equal(T('market','forum','research').lossScale,1);assert.ok(!T('road','radio','media').travels)
 assert.equal(tripTerms(fresh({story:5}),trio('market','radio','digital')).extra,12);assert.equal(T('platform','commute','off').next,1)
 const said=id=>{const row=printed.findIndex(r=>r.some(c=>c.id===id));return cardRules({fresh:true,card:trio(id)[0],row,national:true})}
 assert.ok(!said('prepollshop').some(r=>/issue/.test(r.text)));assert.ok(said('tv').some(r=>/second seat/.test(r.text)));assert.ok(!said('research').some(r=>r.when==='Risk'))
 for(const id of ['research','showground','doors','callin'])for(const r of said(id))if(r.kind!=='pair')assert.ok(shortRule(r).length<=18,shortRule(r))
})
