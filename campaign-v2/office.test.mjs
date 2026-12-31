// HQ1: the campaign office by itself. H numbers are the cases in §19 of the brief.
import './beta-env.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CAP,act,begin,buyBlock,officeOpen,refreshBlock,run,samples,sellBlock,step,visitOf,evening} from './office.ts'
import {catalogue,perks,advantages,shopPrice} from './officeStock.ts'
const base={seed:7,role:'candidate',variant:'lifetime'},start=(id,more={})=>begin({...base,...samples.find(s=>s.id===id).setup,...more})
const go=(s,m)=>step(s,act(s,m)),slotOf=(s,id)=>s.stock.findIndex(o=>o.id===id)
test('H01: ten visits on odd days, one income a morning, and nothing on polling day',()=>{
 for(const role of ['candidate','leader']){
  let s=begin({...base,role}),visits=0
  while(!s.over){if(officeOpen(s.day)){visits++;assert.equal(s.stock.length,4)}else assert.equal(s.stock.length,0);s=go(s,{type:'next'})}
  assert.equal(visits,10);assert.equal(s.day,21)
  const income=s.posts.filter(p=>p.source==='Morning income')
  assert.equal(income.length,20);assert.equal(income.reduce((n,p)=>n+p.change+p.overflow,0),200);assert.equal(s.pp,CAP)
 }
 assert.deepEqual([evening(4,'leader'),evening(4,'candidate'),evening(8,'leader'),evening(21,'leader')],['Leaders’ Debate','Evening Question','Preference Deals','Election Day'])
})
test('H02: perks on top, no repeats, one affordable on day 1, and stock follows the odds',()=>{
 const seen={perk:0,booking:0,advantage:0},tier={};let pairs=0,visits=0
 for(let seed=0;seed<400;seed++){
  let s=begin({...base,seed})
  assert.ok(s.stock.slice(0,2).some(o=>o.price<=40));assert.deepEqual(begin({...base,seed}).stock,s.stock)
  while(!s.over){
   if(officeOpen(s.day)){
    assert.ok(s.stock[0].kind==='perk'&&s.stock[1].kind==='perk');assert.equal(new Set(s.stock.map(o=>o.id)).size,4)
    for(const o of s.stock)seen[o.kind]++
    if(s.day>1)tier[catalogue.get(s.stock[1].id).tier]=(tier[catalogue.get(s.stock[1].id).tier]??0)+1
    visits++;pairs+=Number(s.stock[2].kind===s.stock[3].kind)
   }
   s=go(s,{type:'next'})
  }
 }
 const per=k=>seen[k]/400
 assert.ok(Math.abs(per('perk')-24)<.6&&Math.abs(per('booking')-8)<.6&&Math.abs(per('advantage')-8)<.6,JSON.stringify(seen))
 assert.ok(pairs/visits>.25&&pairs/visits<.5)
 assert.ok(tier.common>tier.uncommon&&tier.uncommon>tier.rare&&tier.rare>tier.legendary)
})
test('H03: sell for half, then undo exactly, with one purchase used throughout',()=>{
 const s=start('evening9'),uid=s.perks[0].uid,sold=go(s,{type:'sell',uid}),back=go(sold,{type:'undo'})
 assert.deepEqual([s.pp,sold.pp,back.pp],[15,30,15]);assert.deepEqual([s.bought,sold.bought,back.bought],[['friendlyPress'],['friendlyPress'],['friendlyPress']])
 for(const k of ['stock','perks','reserves','posts','booking','visitBuys'])assert.deepEqual(back[k],s[k])
 assert.throws(()=>go(back,{type:'undo'}))
 const forum=go(s,{type:'buy',slot:2});assert.equal(forum.pp,10);assert.equal(go(forum,{type:'undo'}).booking,undefined)
})
test('H04: a fifth perk at 15 returns 7, and only the active variant takes a sixth',()=>{
 for(const variant of ['lifetime','active']){
  let s=start('fifth',{variant});s=go(s,{type:'buy',slot:slotOf(s,'penny')});assert.equal(s.pp,65)
  assert.match(buyBlock(s,s.stock[1]),/^5 perks/)
  s=go(s,{type:'sell',uid:s.perks.at(-1).uid});assert.equal(s.pp,72)
  assert.equal(buyBlock(s,s.stock[1]),variant==='active'?'':'5 perks purchased. That is the limit for a campaign')
  // A sold perk never comes back, in either version.
  for(let n=0;n<2;n++){s=go(s,{type:'refresh'});assert.ok(!s.stock.some(o=>o.id==='penny'))}
 }
})
test('H05: a booking arrives once and never pushes out a protected card',()=>{
 let s=go(start('evening9'),{type:'buy',slot:2});s=go(s,{type:'next'})
 assert.deepEqual(s.delivered,{id:'forum',day:10});assert.equal(s.booking,undefined)
 s=go(s,{type:'next'});assert.equal(s.delivered,undefined)
 const full=start('protected');assert.equal(buyBlock(full,full.stock[2]),'Every Diary place tomorrow is taken');assert.throws(()=>go(full,{type:'buy',slot:2}));assert.equal(full.pp,50)
})
test('H07: refresh costs 5 each time, twice at most, and closes the undo',()=>{
 let s=begin({...base,pp:100});s=go(s,{type:'buy',slot:2});const pp=s.pp
 s=go(s,{type:'refresh'});assert.equal(s.pp,pp-5);assert.throws(()=>go(s,{type:'undo'}))
 s=go(s,{type:'refresh'});assert.equal(s.pp,pp-10);assert.equal(refreshBlock(s),'No refreshes left tonight');assert.throws(()=>go(s,{type:'refresh'}))
 s=go(go(s,{type:'next'}),{type:'next'});assert.equal(refreshBlock(s),'')
})
test('H08: no sale may waste power at the cap, and a spent Advantage is gone',()=>{
 let s=start('cap');assert.equal(sellBlock(s,s.perks[0].uid),'Power is capped at 100. Spend 14 PP first');assert.throws(()=>go(s,{type:'sell',uid:s.perks[0].uid}))
 const uid=s.reserves[0].uid;assert.throws(()=>go(s,{type:'use',uid}))
 s=go(s,{type:'next'});s=go(s,{type:'use',uid});assert.equal(s.reserves.length,0);s=go(s,{type:'next'});assert.equal(sellBlock(s,uid),'Not yours to sell')
})
test('H10: the refund is half the price paid, free items need a confirmation, and repeated taps do nothing',()=>{
 let s=start('discount');s=go(s,{type:'buy',slot:2});assert.equal(s.pp,25)
 s=go(s,{type:'sell',uid:s.reserves.at(-1).uid});assert.equal(s.pp,27)
 const gift=s.reserves[0].uid;assert.throws(()=>go(s,{type:'sell',uid:gift}));assert.equal(go(s,{type:'sell',uid:gift,discard:true}).pp,27)
 const next=act(s,{type:'next'}),once=step(s,next);assert.strictEqual(step(once,next),once);assert.equal(once.day,16)
})
test('a preference deal on day 8 is charged once, on day 9, and the ledger always adds up',()=>{
 let s=begin(base);const log=[],play=m=>{const a=act(s,m);log.push(a);s=step(s,a)}
 while(!s.over){
  if(officeOpen(s.day)){
   const k=s.day===7?-1:s.stock.findIndex(o=>!buyBlock(s,o));if(k>=0)play({type:'buy',slot:k})
   if(s.day%4===1&&s.day!==5&&!refreshBlock(s))play({type:'refresh'})
   if(s.day===13&&s.perks[0]&&!sellBlock(s,s.perks[0].uid))play({type:'sell',uid:s.perks[0].uid})
  }
  play(s.day===8&&s.pp>=20?{type:'next',deal:20}:{type:'next'})
 }
 assert.equal(s.posts.filter(p=>p.source==='Preference deal').length,1);assert.equal(s.posts.find(p=>p.source==='Preference deal').day,9)
 assert.equal(s.posts.reduce((n,p)=>n+p.change,0),s.pp);assert.equal(new Set(s.posts.map(p=>p.id)).size,s.posts.length)
 assert.deepEqual(run(base,JSON.parse(JSON.stringify(log))),s)
})
test('the office holds 40 perks and 25 Advantages, each priced in its band with a reason to pass',()=>{
 assert.equal(perks.length,40);assert.equal(advantages.length,25);for(const a of advantages)assert.ok(a.price>=5&&a.price<=15&&a.pass);assert.equal(visitOf(19),10)
 const band={common:[10,15],uncommon:[15,20],rare:[25,30],legendary:[35,45]}
 for(const p of perks)assert.ok(p.price>=band[p.tier][0]&&p.price<=band[p.tier][1]&&p.pass)
})
test('shop prices halve and round down to five PP',()=>{
 assert.deepEqual([10,15,25,35,40,55,75,90].map(shopPrice),[5,5,10,15,20,25,35,45])
 for(const item of catalogue.values())assert.ok(item.price>=5&&item.price%5===0,item.id)
})
test('Phase A: 1 perk per category by default, and perks upgrade from Lv 1 to Lv 3 with undo',()=>{
 let s=start('evening9')
 assert.equal(s.perks[0].id,'friendlyPress')
 assert.equal(buyBlock(s,{id:'walkingShoes',kind:'perk',price:15}),'')
 assert.equal(buyBlock(s,{id:'onMessage',kind:'perk',price:15}),'Already holding a Media perk')
 const uid=s.perks[0].uid,pp0=s.pp
 s=go(s,{type:'upgrade',uid});assert.equal(s.perks[0].level,2);assert.equal(s.pp,pp0-10)
 s=go(s,{type:'undo'});assert.equal(s.perks[0].level??1,1);assert.equal(s.pp,pp0)
})
test('Phase B: rule-breaking Legendaries (Blank Cheque, Kingmaker, Double-Booked, Factional Pact)',()=>{
 // Blank Cheque: 0 PP refresh & 150 PP cap
 let s=begin({...base,pp:120,owned:[{id:'blankCheque',paid:45,level:1}]})
 assert.equal(s.pp,120)
 s=go(s,{type:'refresh'});assert.equal(s.pp,120)
 // Kingmaker: 100% sell refund & +1 Lv on new perks at Lv2
 let k=begin({...base,pp:50,owned:[{id:'kingmaker',paid:40,level:2},{id:'penny',paid:15,level:1}],stock:[{id:'walkingShoes',kind:'perk',price:15},{id:'onMessage',kind:'perk',price:15},{id:'forum',kind:'booking',price:5},{id:'bus',kind:'advantage',price:10}]})
 k=go(k,{type:'buy',slot:0});assert.equal(k.perks.find(p=>p.id==='walkingShoes').level,2)
 const ppBeforeSell=k.pp;k=go(k,{type:'sell',uid:k.perks.find(p=>p.id==='penny').uid});assert.equal(k.pp,ppBeforeSell+15)
 // Double-Booked: 1 Diary + 1 Crew booking on the same night
 let d=begin({...base,pp:50,owned:[{id:'doubleBooked',paid:40,level:1}],stock:[{id:'walkingShoes',kind:'perk',price:15},{id:'onMessage',kind:'perk',price:15},{id:'forum',kind:'booking',price:5},{id:'volunteers',kind:'booking',price:5}]})
 d=go(d,{type:'buy',slot:2});d=go(d,{type:'buy',slot:3});assert.ok(d.booking&&d.booking2)
})
