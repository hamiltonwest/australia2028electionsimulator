// HQ2b: Campaign HQ inside full national campaigns on the new rules, for both leaders.
import './beta-env.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {few,inFull} from './quick.mjs'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const {leadership,terms}=await import('./leadership.ts')
const {itinerary,quiet}=await import('./tour.ts')
const {previewEffects,stateHearing}=await import('./campaignEffects.ts')
const {combinations,dealtId}=await import('./hand.ts')
const {settleStates}=await import('./newRulesNational.ts')
const {comboEffects}=await import('./newRules.ts')
const {tripCostNotes}=await import('./planNotes.ts')
const {act,buyBlock,officeOpen,refreshBlock,sellBlock,trial}=await import('./office.ts')
const {advantages,perks,catalogue,ruleOf}=await import('./officeStock.ts')
const E=await import('./officeEffects.ts')
const {depleted}=await import('./attributes.ts')
const {roll}=await import('./trail.ts')
const {DAYS}=await import('./days.ts')
const run=s=>leadership(s,data,engine.count),start=(party,seed,scenario='blues')=>({rules:'new',office:[],experiment:true,party,scenario,seed,orders:[]})
const send=(save,o,m)=>{const k=(o.day+1)/2-1,office=save.office.slice();office[k]=[...(office[k]??[]),act(o,m)];return {...save,office}}
const legal=s=>combinations(s.tour.hand).map(p=>itinerary(s.tour,s.result,s.desk,p)).filter(t=>t.spent<=s.tour.stamina)
const order=(save,t,extra={})=>({...save,use:undefined,borrow:undefined,peek:undefined,orders:[...save.orders,{seat:t.cards[0].name,action:t.action,play:{...extra,ids:t.cards.map(dealtId)}}]})
test('full national campaigns: the forecast is the result, trades settle once, and a reload changes nothing',()=>{
 const used={},owned={};let booked=0,shields=0,loans=0
 for(const party of ['ALP','COA'])for(let seed=party==='ALP'?0:500;seed<(party==='ALP'?few(20,2):few(520,502));seed++){
  // Half start with four perks in turn, so even the rarest are played for real.
  trial.perks=seed%2?[0,1,2,3].map(k=>perks[((seed>>1)*4+k)%perks.length].id):[]
  let save=start(party,seed),n=0;const r=k=>roll(seed,'hq-'+party+k,n++)
  while(true){
   let s=run(save);const again=run(JSON.parse(JSON.stringify(save)));assert.deepEqual([again.result.tally,again.tracks,again.pp,again.hq,again.tour?.hand],[s.result.tally,s.tracks,s.pp,s.hq,s.tour?.hand])
   if(s.officeDue){
    let o=s.officeDue;assert.equal(s.tour,null);assert.ok(officeOpen(o.day));const go=m=>{save=send(save,o,m);o=run(save).officeDue}
    for(let k=0;k<3;k++){const can=o.stock.flatMap((x,j)=>buyBlock(o,x)?[]:[j]);if(!can.length||r('b')<.2)break;const j=can[Math.floor(r('p')*can.length)],id=o.stock[j].id;go({type:'buy',slot:j});owned[id]=(owned[id]??0)+1}
    if(!refreshBlock(o)&&r('f')<.2)go({type:'refresh'})
    if(o.perks.length&&r('s')<.1&&!sellBlock(o,o.perks[0].uid))go({type:'sell',uid:o.perks[0].uid,discard:true})
    const want=o.booking?.id;save=send(save,o,{type:'next'});s=run(save);assert.ok(!s.officeDue&&s.tour)
    if(want){booked++;assert.equal(s.tour.hand.flat().filter(c=>c.id===want).length,1,want+' '+party+seed+' day '+o?.day)}
   }
   const turn=save.orders.length+1;if(turn>DAYS)break
   const h=s.hq,extra={}
   if(h.office.reserves.length&&r('u')<.7){
    const o=h.office.reserves[0],row=1+Math.floor(r('r')*2),c=s.tour.hand[row][0]
    if(!E.useBlock(h,o.id,{turn,hand:s.tour.hand,tracks:s.tracks,card:c,due:!!s.tour.due,low:depleted(s.tracks.support)})){extra.use={id:o.id,uid:o.uid,...(o.id==='lateChange'?{row,card:dealtId(c)}:{})};used[o.id]=(used[o.id]??0)+1}
   }
   if(E.loanLimit(h,s.tracks,turn)){extra.borrow=1;loans++}
   if(E.canPeek(h,turn))extra.peek=true
   const was=s;save={...save,...extra};s=run(save)
   if(!['lateChange','extraShift','internalPolling'].includes(extra.use?.id))assert.deepEqual(s.tour.hand.map(x=>x.map(c=>c.id)),was.tour.hand.map(x=>x.map(c=>c.id)))
   const plans=legal(s);assert.ok(plans.length,party+seed+' '+turn)
   const t=plans[Math.floor(r('plan')*plans.length)],seat=t.cards[0].name,state=s.result.rows.find(x=>x.name===seat).state,pledge=t.cards[1].id==='forum'&&!s.tour.hearing&&turn<=DAYS-2
   assert.equal(tripCostNotes(t).reduce((n,x)=>n+x[1],0),t.spent)
   const a=terms(party,s.desk,turn,{seat,action:t.action},t,s.standing[state]??0),follow=stateHearing(turn,s.tour.hearing,t.cards[1],seat,state,pledge)
   const ctx={place:state,national:true,turn,spent:t.spent,met:!!t.now.covered,kept:follow.support===10},told=ok=>[...settleStates(quiet(s.tour.fresh,s.tour.hq),t.cards,t.now,s.standing,state,ok,false).receipts,...E.officeReceipts(s.tour.hq,t.cards,ctx,t.office,ok,s.tour.stamina-t.spent,true)]
   const comboFx=t.now?comboEffects(t.cards,t.now.paid):undefined
   const comboArg=comboFx?{success:(comboFx.unity||comboFx.support)?{source:'combo',name:t.pair.name,unity:comboFx.unity,support:comboFx.support}:undefined,cushion:comboFx.cushion?t.pair.name:undefined}:undefined
   const fx=previewEffects(s.tracks,t.cards,s.trips.at(-1)?.cards??[],follow,undefined,s.desk.recent.includes(seat),false,settleStates(s.tour.fresh,t.cards,t.now,s.standing,state,true,false).unity,E.officeChanges(s.tour.hq,t.cards,ctx),undefined,comboArg),good=told(true),bad=told(false)
   save=order(save,t,{...extra,...(pledge?{pledge}:{})});const after=run(save),me=after.reports.at(-1)[party==='ALP'?'labor':'coalition']
   assert.deepEqual(after.receipts.at(-1),me.backfire?bad:good);assert.equal(me.effect,me.backfire?(a.loss?-a.loss:0):a.gain);assert.equal(me.risk,a.risk)
   if(!me.backfire||t.cards[0].id!=='church'&&t.cards[0].id!=='home')assert.deepEqual(after.effects.at(-1),fx[me.backfire?'backfire':'success'])
   if(me.backfire&&extra.use?.id==='crisis'){shields++;assert.equal(me.effect,0)}
  }
  const {pp,hq}=run(save);assert.equal(pp.entries.filter(e=>e.source==='income').length,20);assert.equal(pp.entries.reduce((t,e)=>t+e.change,0),pp.balance)
  assert.equal(new Set(pp.entries.map(e=>e.turn+e.source)).size,pp.entries.length);assert.ok(hq.office.perks.length<=5)
 }
 trial.perks=[]
 inFull(()=>{assert.ok(booked>25,String(booked));assert.ok(advantages.filter(x=>used[x.id]).length>=15,JSON.stringify(used))})
 inFull(()=>{assert.ok(perks.filter(x=>owned[x.id]).length>=10)})
})
test('the shield covers a leader’s Confidence, and leaders read their own words',()=>{
 const h={...E.newHQ({...run(start('ALP',1)).hq.office}),use:{id:'crisis',uid:1}},p=[{id:'tv',tag:'media'},{id:'radio',name:'Morning Radio',tag:'media'},{id:'off',tag:'rest'}],tracks={scope:'national',unity:50,support:50}
 const plain=previewEffects(tracks,p,[]).backfire.after.support,safe=previewEffects(tracks,p,[],undefined,undefined,false,false,0,E.officeChanges(h,p,{place:'x',national:true,turn:4,met:false,kept:false})).backfire.after.support
 assert.deepEqual([plain,safe],[40,50])
 for(const x of catalogue.values())assert.doesNotMatch(ruleOf(x,true),/Support|new area/)
})
test('the rival never gets an office, and forged choices are refused',()=>{
 const save=start('ALP',3),s=run(save);assert.ok(!s.opponentHistory.some(x=>x.trip.office))
 const day=order(save,legal(s)[0]);assert.ok(run(day).officeDue);assert.ok(!run(day).opponentHistory[0].trip.office)
 for(const bad of [{...save,borrow:1},{...save,peek:true},{...save,use:{id:'bus',uid:1}},{...save,office:[[{type:'next',at:0}]]},order(day,legal(s)[0]),order(save,legal(s)[0],{decision:'fundraiser'})])assert.throws(()=>run(bad))
 const {rules,...old}=save;assert.throws(()=>run(old))
})
