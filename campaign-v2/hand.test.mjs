import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {deal,combinations,cost,nextStamina,isForum} from './hand.ts'
import {news} from './game.ts'
const sites=news.map(n=>n[1])
test('stamina resets, does not bank unused points, and caps adjustments',()=>{
 const cards=(...x)=>x.map(next=>({next}))
 assert.equal(nextStamina(cards(0,0,0)),10)
 assert.equal(nextStamina(cards(2,3,2)),15)
 assert.equal(nextStamina(cards(0,-2,-2)),7)
 assert.equal(nextStamina(cards(2,-2,2)),12)
})
test('all sampled hands retain the rival, three legal plays and an affordable promise',()=>{
 for(let seed=0;seed<200;seed++){
  let previous=[]
  for(let turn=0;turn<10;turn++){
   const h=deal(seed,turn,sites,sites[0],7,previous,true)
   assert.equal(h[0][0].name,sites[0])
   for(const row of h)assert.equal(new Set(row.map(c=>c.name)).size,3)
   const legal=combinations(h).filter(p=>cost(p)<=7)
   assert.ok(legal.length>=3&&legal.some(p=>isForum(p[1])))
   assert.ok(!h.flat().some(c=>turn===9&&c.next>0))
   assert.ok(!h.flat().some(c=>c.next&&previous.some(last=>last.id===c.id)))
   previous=legal[0]
  }
 }
})
import {begin,play,commit,reply} from './cardRun.ts'
test('stamina, redraw, event and promise are replayable through election day',()=>{
 for(let seed=0;seed<50;seed++){
  let save=begin(seed),expected=10
  for(let i=0;i<10;i++){
   const first=play(save,sites)
   assert.equal(first.stamina,expected)
   save.redraw=i===3
   const run=play(save,sites)
   if(save.redraw)assert.equal(run.g.power,first.g.power-1)
   const picks=combinations(run.current)
   const invalid=picks.find(p=>cost(p)>run.stamina)
   if(invalid)assert.throws(()=>play(commit(save,invalid),sites),/Over budget/)
   const choice=picks.find(p=>cost(p)<=run.stamina&&(!run.promise||isForum(p[1])))
   expected=nextStamina(choice)
   save=commit(save,choice)
   const next=play(save,sites)
   assert.deepEqual(next,play(JSON.parse(JSON.stringify(save)),sites))
   if(next.pending){
    assert.equal(next.current,null)
    save=reply(save,sites,0)
    assert.throws(()=>reply(save,sites,1))
   }
  }
  const end=play(save,sites)
  assert.equal(end.current,null)
  assert.ok(end.journal.some(l=>l.includes('Forum delivered')))
 }
})
test('pre-tuning card saves retain the earlier pressure rules',()=>{
 const save=begin(291)
 const hand=play(save,sites).current
 const safe=combinations(hand).find(([v,d,c])=>v.tag!=='contest'&&d.tag==='local'&&cost([v,d,c])<=10)
 const order=commit(save,safe)
 const old={...order,revision:undefined}
 assert.equal(play(old,sites).g.shift,play(order,sites).g.shift+2)
 assert.throws(()=>play({...save,revision:999},sites))
})
import {leaders,calendar} from './calendar.ts'
import {leaderEffect,effects,leaderWords} from './cardRun.ts'
import {briefing} from './trail.ts'
test('20-turn campaigns keep their chosen leader, final turn and hearing deadlines',()=>{
 for(const leader of Object.keys(leaders)){
  let save=begin(33,leader)
  const seen=new Set()
  for(let i=0;i<20;i++){
   const {current,g,promise,stamina}=play(save,sites)
   assert.equal(g.leader,leader)
   seen.add(briefing(g).headline)
   if(i===19)assert.ok(current.flat().every(c=>c.next<=0))
   const valid=combinations(current).filter(p=>cost(p)<=stamina&&(!promise||isForum(p[1])))
   save=commit(save,valid[0])
   if(play(save,sites).pending)save=reply(save,sites,0)
  }
  const r=play(JSON.parse(JSON.stringify(save)),sites)
  assert.equal(seen.size,20)
  assert.equal(r.current,null)
  assert.equal(r.promise,'')
  assert.equal(r.g.log.length,20)
  assert.ok(r.journal.length>=10)
  assert.equal(calendar(save).at(-1),'28 Apr')
 }
 assert.equal(calendar(begin(1)).length,10)
})
test('leader bonuses and liabilities are applied independently',()=>{
 const set=[{id:'rival',tag:'contest'},{id:'forum',tag:'local'},{id:'volunteers'}]
 assert.equal(leaderEffect('anthony_albanese',set,true).discount,1)
 assert.equal(leaderEffect('anthony_albanese',set,true).reach,-6)
 assert.equal(leaderEffect('jim_chalmers',set,false).odds,-8)
 assert.equal(leaderEffect('tanya_plibersek',set,false).reach,1)
 assert.equal(leaderEffect(undefined,set,true).note,'')
 // One person holding both cards: the leader card keeps its strength and drops its weakness.
 assert.equal(leaderEffect('anthony_albanese',set,true,true).reach,0);assert.equal(leaderEffect('anthony_albanese',set,true,true).discount,1)
 for(const id of Object.keys(effects))for(const repeat of [true,false]){const x=leaderEffect(id,set,repeat,true);assert(x.reach>=0&&x.odds>=0,id)}
 assert.match(leaderWords('anthony_albanese','anthony_albanese')[1],/Already counted/)
})
import {tactic,impact} from './rival.ts'
test('rival responds to repeated strategies and holds its tactic on redraw',()=>{
 const g=play(begin(19,'jim_chalmers'),sites).g
 const all=new Set()
 let counters=0
 for(let seed=0;seed<100;seed++){
  const state={...g,seed,orders:[{},{}],diaryTags:['media','media']}
  const t=tactic(state)
  assert.deepEqual(tactic({...state,redraw:true}),t)
  if(t.counter){
   counters++
   assert.equal(t.index,0)
   assert.equal(tactic({...state,diaryTags:['local','local']}).index,1)
  }
  all.add(t.index)
  assert.ok(!tactic({...state,diaryTags:['local','media']}).counter)
 }
 assert.ok(counters>50&&counters<90)
 assert.equal(all.size,4)
 const plan=[{id:'rival'},{tag:'local'}]
 assert.deepEqual([0,1,2,3].map(n=>impact(n,plan)),[3,-8,9,-8])
 assert.equal(impact(2,[{id:'rival'},{tag:'rest'}]),-5)
})
import {combo} from './hand.ts'
test('expanded hands cover all 39 cards and special pairs replace normal combinations',()=>{
 const seen=new Set()
 for(let seed=0;seed<500;seed++){
  const hand=deal(seed,seed%20,sites,sites[0],7,[],false,0,20)
  for(const c of hand.flat())seen.add(c.id)
  assert.ok(combinations(hand).filter(p=>cost(p)<=7).length>=3)
  if(seed%20===19)assert.ok(hand.flat().every(c=>c.next<=0))
 }
 assert.equal(seen.size,39)
 for(const [v,d,c] of [['platform','commute'],['hall','listen'],['tv','night'],['office','letters'],['home','photo','camera']]){
  const pair=combo([v,d,c].map(id=>({id,tag:'local'})))
  assert.ok(pair.boost>8)
  assert.equal(pair.discount,1)
 }
})
import {nominees} from './nominees.ts'
import {assess} from './cardRun.ts'
test('only the nominee contributes local effects and only the leader contributes party effects',()=>{
 const hand=deal(1,0,sites,sites[0],10)
 const cards=[hand[0][0],{...hand[1][0],tag:'media',id:'radio'},{...hand[2][0],tag:'local',id:'volunteers'}]
 for(const nominee of ['ali_france','anthony_albanese','jim_chalmers','tanya_plibersek'])
 for(const leader of ['anthony_albanese','jim_chalmers','tanya_plibersek']){
  const save=begin(42,leader,nominee)
  const {g,current}=play(save,sites)
  const a=assess(g,cards,[])
  assert.equal(a.odds,50+(leader==='jim_chalmers'?2:0)-(nominee==='ali_france'?10:0))
  assert.equal(a.trait.discount,Number(leader==='anthony_albanese'))
  assert.equal(a.local.reach,nominee==='jim_chalmers'?4:nominee==='tanya_plibersek'?2:0)
  const order=commit(save,combinations(current).find(p=>cost(p)<=10))
  assert.equal(play(JSON.parse(JSON.stringify(order)),sites).g.nominee,nominee)
 }
 assert.throws(()=>play(begin(1,'jim_chalmers','unknown'),sites),/nominee/)
})
import {localEffect} from './nominees.ts'
test('candidate benefits and costs depend on diary, crew and repetition',()=>{
 const forum=[{}, {id:'forum',tag:'local'}, {tag:'media'}]
 assert.equal(localEffect('ali_france',forum,false).reach,5)
 assert.equal(localEffect('anthony_albanese',forum,true).reach,-5)
 assert.equal(localEffect('jim_chalmers',forum,false).reach,-2)
 assert.equal(localEffect('tanya_plibersek',forum,false).reach,-3)
})
test('turn results survive reload and account for every point of reach',()=>{
 let save=begin(73,'anthony_albanese','ali_france')
 for(let i=0;i<20;i++){
  const {g,current,stamina}=play(save,sites)
  const plan=combinations(current).find(p=>cost(p)<=stamina)
  save={...commit(save,plan),review:'turn'}
  const turn=play(save,sites)
  const r=turn.history.at(-1),a=r.assessment
  assert.equal(r.start,g.shift)
  assert.equal(r.delta,Math.round((a.power-a.pressure-(r.success?0:a.riskCost))*(i>=16?.6:1)*.6))
  assert.equal(r.finish,turn.g.shift)
  assert.equal(r.finish-r.start-r.delta,r.commitment?(isForum(plan[1])?9:-28):0)
  assert.deepEqual(turn,play(JSON.parse(JSON.stringify(save)),sites))
  save={...save,review:undefined}
  assert.deepEqual(turn,play(save,sites))
  if(turn.pending)save=reply(save,sites,0)
 }
})
test('press reports separate the original turn from each possible reply',()=>{
 let save=begin(32,'anthony_albanese','ali_france')
 for(let n=0;n<2;n++){
  const {current,stamina}=play(save,sites)
  save=commit(save,combinations(current).find(p=>cost(p)<=stamina))
 }
 const before=play(save,sites)
 for(const option of [0,1,2]){
  const answered={...reply(save,sites,option),review:'press'}
  const after=play(answered,sites)
  const {response,finish}=after.history.at(-1)
  assert.equal(finish,before.g.shift)
  assert.equal(response.effect,after.g.shift-before.g.shift)
  assert.equal(response.power,after.g.power-before.g.power)
  assert.equal(response.option,option)
  assert.equal(!!after.promise,option===0)
  assert.deepEqual(after,play(JSON.parse(JSON.stringify(answered)),sites))
 }
})
import {VERDICTS,classifyTurn,dispatchLines,fullDate,seatStatus} from './verdict.ts'
test('seven verdict tiers, 2028 weekday dates and itemised dispatch lines cover every modifier',()=>{
 assert.equal(fullDate('27 Mar'),'Monday 27 March 2028')
 assert.equal(fullDate('5 Apr'),'Wednesday 5 April 2028')
 assert.equal(fullDate('28 Apr'),'Friday 28 April 2028')
 assert.equal(VERDICTS.length,7)
 let save=begin(11,'tanya_plibersek','ali_france')
 const seenTiers=new Set()
 for(let seed=1;seed<=40;seed++){
  let s=begin(seed,'jim_chalmers','ali_france')
  for(let i=0;i<20;i++){
   const {current,stamina}=play(s,sites)
   const picks=combinations(current).filter(p=>cost(p)<=stamina)
   const pick=picks[(seed+i)%picks.length]
   s=commit(s,pick)
   const run=play(s,sites)
   const entry=run.history.at(-1)
   const v=classifyTurn(entry)
   seenTiers.add(v.tier)
   const lines=dispatchLines(entry,'ali_france','jim_chalmers')
   assert.ok(lines.some(l=>l.key==='rival'))
   if(s===save)assert.ok(lines.length>=2)
   if(run.pending)s=reply(s,sites,(seed+i)%3)
  }
 }
 assert.equal(seenTiers.size,7)
 const flipIn=seatStatus(
  {local:{name:'Dickson',winner:'COA',margin:.1},names:{ALP:'Labor',COA:'Coalition'}},
  {local:{name:'Dickson',winner:'ALP',margin:.21},names:{ALP:'Labor',COA:'Coalition'}}
 )
 assert.equal(flipIn.flipped,true)
 assert.equal(flipIn.text,'SEAT MOVES INTO LABOR COLUMN')
 const hold=seatStatus(
  {local:{name:'Dickson',winner:'ALP',margin:.1},names:{ALP:'Labor',COA:'Coalition'}},
  {local:{name:'Dickson',winner:'ALP',margin:.35},names:{ALP:'Labor',COA:'Coalition'}}
 )
 assert.equal(hold.flipped,false)
 assert.ok(hold.text.includes('LABOR HOLDS LEAD IN DICKSON'))
})
import {abilityShowcases,buildScoringTimeline,comboSlots,netReach} from './verdict.ts'
test('sequential scoring timeline reconciles exact net reach across all nine phases and illuminates combos and trading cards',()=>{
 assert.deepEqual(comboSlots([{id:'platform',tag:'local'},{id:'commute',tag:'local'},{id:'off',tag:'rest'}]),[true,true,false])
 assert.deepEqual(comboSlots([{id:'home',tag:'local'},{id:'photo',tag:'media'},{id:'camera',tag:'media'}]),[false,true,true])
 assert.deepEqual(comboSlots([{id:'rival',tag:'contest'},{id:'forum',tag:'local'},{id:'volunteers',tag:'local'}]),[true,true,true])
 assert.deepEqual(comboSlots([{id:'hq',tag:'rest'},{id:'prep',tag:'rest'},{id:'off',tag:'rest'}]),[false,false,false])
 let sawCandidateCard=false,sawLeaderCard=false
 for(let seed=1;seed<=25;seed++){
  let s=begin(seed,'tanya_plibersek','ali_france')
  for(let i=0;i<20;i++){
   const {current,stamina}=play(s,sites)
   const picks=combinations(current).filter(p=>cost(p)<=stamina)
   s=commit(s,picks[(seed+i)%picks.length])
   const run=play(s,sites)
   const entry=run.history.at(-1)
   const tl=buildScoringTimeline(entry,'ali_france','tanya_plibersek',false)
   assert.equal(tl.steps[0].phase,1)
   assert.equal(tl.steps.at(-1).phase,9)
   assert.equal(tl.steps.at(-1).reach,netReach(entry))
   for(let j=1;j<tl.steps.length;j++){
    assert.ok(tl.steps[j].atMs>tl.steps[j-1].atMs)
    assert.ok(tl.steps[j].phase>=tl.steps[j-1].phase)
   }
   assert.ok(tl.totalMs>=2200&&tl.totalMs<=5200)
   const big=buildScoringTimeline(entry,'ali_france','tanya_plibersek',true)
   assert.ok(tl.significant?big.totalMs===tl.totalMs:big.totalMs>tl.totalMs)
   const cards=abilityShowcases(entry,'ali_france','tanya_plibersek')
   if(cards.some(c=>c.key==='candidate'&&c.art.src.includes('ali-france')))sawCandidateCard=true
   if(cards.some(c=>c.key==='leader'&&c.number>0))sawLeaderCard=true
   if(run.pending)s=reply(s,sites,0)
  }
 }
 assert.ok(sawCandidateCard&&sawLeaderCard)
})
import {pressConsequence,surnameOf,turnStory} from './headlines.ts'
test('authored headlines, six illustrated scenes and event consequences cover combos, backfires and commitments',()=>{
 assert.equal(surnameOf('Ali France'),'France')
 assert.equal(surnameOf('Natasha Stott Despoja'),'Stott Despoja')
 assert.equal(surnameOf('Joh Bjelke-Petersen'),'Bjelke-Petersen')
 const scenes=new Set()
 const headlines=new Set()
 for(let seed=1;seed<=30;seed++){
  let s=begin(seed,'anthony_albanese','ali_france')
  for(let i=0;i<20;i++){
   const {current,stamina}=play(s,sites)
   const picks=combinations(current).filter(p=>cost(p)<=stamina)
   s=commit(s,picks[(seed*3+i)%picks.length])
   const run=play(s,sites)
   const entry=run.history.at(-1)
   const story=turnStory(entry,'Dickson','ali_france','anthony_albanese')
   assert.ok(story.headline.length>12&&story.subhead.length>25)
   assert.ok(!/['"]/.test(story.headline+story.subhead))
   scenes.add(story.scene)
   headlines.add(story.headline)
   if(run.pending){
    for(const opt of [0,1,2]){
     const answered=play(reply(s,sites,opt),sites).history.at(-1)
     const pc=pressConsequence(answered.response,'Dickson')
     assert.ok(pc.headline.length>10&&pc.summary.length>25)
     assert.ok(!/['"]/.test(pc.headline+pc.summary+(pc.commitmentNote??'')))
     assert.equal(Boolean(pc.commitmentNote),opt===0)
     assert.equal(pc.deltas.length,[3,1,2][opt])
     assert.ok(pc.deltas.every(d=>d.value))
    }
    s=reply(s,sites,seed%3)
   }
  }
 }
 assert.equal(scenes.size,6)
 assert.ok(headlines.size>=25)
})



test('unopposed stops build capped pressure until an active challenge, including on replay',()=>{
 let save=begin(38,'anthony_albanese','ali_france')
 for(const expected of [0,4,8,12,12,0]){
  const {g,current,previous,stamina}=play(JSON.parse(JSON.stringify(save)),sites)
  assert.equal(g.rivalPressure,expected)
  const contest=g.orders.length===4
  const cards=combinations(current).find(p=>{
   const a=assess(g,p,previous)
   return a.covered===contest&&a.cost<=stamina
  })
  assert.ok(cards)
  const a=assess(g,cards,previous)
  assert.equal(a.pressure,expected+(contest?35:43))
  assert.equal(assess({...g,leader:undefined},cards,previous).nextPressure,0)
  save=commit(save,cards)
  if(play(save,sites).pending)save=reply(save,sites,1)
 }
})
