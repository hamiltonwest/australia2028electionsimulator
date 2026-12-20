// The beta campaign lasts 21 days. The standard length is covered by every other test file.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
globalThis.location={search:'?effects=1'}
const {DAYS,longDates,dayName,countdown,occasions,milestones,when,lateFrom}=await import('./days.ts')
const {begin,play,commit,reply,assess}=await import('./cardRun.ts')
const {combinations,holdBlock}=await import('./hand.ts')
const {briefing}=await import('./trail.ts')
const {federalAgenda}=await import('./national.ts')
const {leadership}=await import('./leadership.ts')
const {itinerary}=await import('./tour.ts')
const {fullDate}=await import('./verdict.ts')
const require=createRequire(import.meta.url)
globalThis.window={}
require('../assets/js/sim-data.js')
require('../assets/js/booths-2025.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const sites=window.BOOTHS2025.Dickson.b.filter(b=>b[4]===1&&b[0]!=null&&!b[5].includes('Brisbane City')).map(b=>b[5]).sort()

test('each day matches the 2028 calendar and counts down to Saturday 29 April',()=>{
 assert.equal(DAYS,21)
 assert.equal(longDates.length,21)
 for(let turn=1;turn<=21;turn++){
  const date=new Date(Date.UTC(2028,3,8+turn)),weekday=date.toLocaleDateString('en-AU',{weekday:'long',timeZone:'UTC'})
  assert.equal(longDates[turn-1],date.getUTCDate()+' Apr')
  assert.equal(dayName(turn),weekday.slice(0,3)+' '+date.getUTCDate()+' April')
  assert.equal(fullDate(longDates[turn-1]),weekday+' '+date.getUTCDate()+' April 2028')
 }
 assert.equal(fullDate(longDates[20]),'Saturday 29 April 2028')
 assert.deepEqual([1,20,21].map(countdown),['20 days to go','1 day to go','Election day'])
 assert.equal(when(5),'Thu 13 April')
 // Gregorian Easter for 2028 is 16 April, so Good Friday is the 14th and Monday the 17th.
 assert.deepEqual(occasions.map(o=>longDates[o.turn-1]),['14 Apr','16 Apr','17 Apr','18 Apr','25 Apr','29 Apr'])
})
test('a local campaign plays 21 days, then counts, at every seed',()=>{
 for(let seed=0;seed<60;seed++){
  let save={...begin(seed,'anthony_albanese','ali_france'),experiment:true}
  const heard=new Set()
  for(let i=0;i<21;i++){
   const state=play(save,sites),b=briefing(state.g)
   if([7,9,16,20].includes(i))assert.match(b.headline,[,,,,,,,/Easter Sunday/,,/Early voting opens/,,,,,,,/Anzac/,,,,/Polling places/][i])
   assert(!heard.has(b.headline),'repeated headline '+b.headline);heard.add(b.headline)
   const legal=combinations(state.current).filter(p=>assess(state.g,p,state.previous).cost<=state.stamina)
   assert(legal.length,'no plan on day '+(i+1))
   if(i===20)assert(state.current.flat().every(c=>c.next<=0&&holdBlock(c,i)==='Final turn'))
   const cards=legal[(seed+i)%legal.length]
   const a=assess(state.g,cards,state.previous)
   assert.equal(a.early,i+1>=lateFrom)
   save=commit(save,cards)
   if(play(save,sites).pending)save=reply(save,sites,(seed+i)%3)
   // A reload replays the same campaign.
   assert.deepEqual(play(JSON.parse(JSON.stringify(save)),sites).g,play(save,sites).g)
  }
  const end=play(save,sites)
  assert.equal(end.current,null);assert.equal(end.history.length,21);assert.equal(end.history.at(-1).date,'29 Apr')
  assert.equal(end.pp.entries.filter(e=>e.source==='income').length,20)
  assert.throws(()=>play({...save,orders:[...save.orders,save.orders[0]]},sites))
 }
})
test('both leaders play 21 national days with the events on their dates',()=>{
 const agenda=federalAgenda(6)
 assert.equal(agenda.length,21)
 for(const [turn,name] of milestones)assert.equal(agenda[turn-1].title,name)
 assert.equal(new Set(agenda.map(a=>a.title)).size,21)
 for(const party of ['ALP','COA']){
  let save={experiment:true,seed:6,party,scenario:'tight',orders:[]}
  for(let turn=1;turn<=21;turn++){
   const s=leadership(save,data,engine.count)
   assert.equal(s.issue.date,longDates[turn-1])
   const poll=s.result,trips=combinations(s.tour.hand).map(p=>itinerary(s.tour,poll,s.desk,p)).filter(t=>t.spent<=s.tour.stamina)
   assert(trips.length,party+' has no plan on day '+turn)
   const trip=trips[turn%trips.length]
   save={...save,orders:[...save.orders,{seat:trip.cards[0].name,action:trip.action,play:{ids:trip.cards.map(c=>c.id),keep:[null,null,null]}}]}
  }
  const end=leadership(save,data,engine.count)
  assert.equal(end.rival,null);assert.equal(end.tour,null);assert.equal(end.reports.length,21);assert.equal(end.opponentHistory.length,21)
  assert.throws(()=>leadership({...save,orders:[...save.orders,save.orders[0]]},data,engine.count))
 }
})
