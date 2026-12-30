import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {marginGoal,achievementLog,callAt,earnedTonight,nightBooths,rating,ticks} from './night.ts'

const seats=['Dickson','Corio','Rankin','Grayndler','Sydney']
test('booths add back to the real count and report in a fixed order',()=>{
 for(const seat of seats)for(const seed of [0,6,99]){
  const b=nightBooths(seat,seed,53.4,[1,-1,0,2])
  assert.ok(Math.abs(ticks(b).at(-1).tpp-53.4)<1e-6,seat)
  assert.equal(b.at(-1).kind,'postal')
  assert.deepEqual(b.map(x=>x.name),nightBooths(seat,seed,53.4,[1,-1,0,2]).map(x=>x.name))
  assert.ok(b.every(x=>x.v>=0&&x.v<=100))
 }
})
test('the call never comes before the lead settles',()=>{
 for(const seed of [1,2,3,4,5]){
  const t=ticks(nightBooths('Corio',seed,50.6)),at=callAt(t),win=t.at(-1).tpp>=50
  assert.ok(t.slice(at).every(x=>(x.tpp>=50)===win))
 }
})
test('rating grades against par and ranks against every campaign',()=>{
 assert.equal(rating('Corio',57,true).grade,'S')
 assert.equal(rating('Corio',52.6,true).grade,'B')
 assert.equal(rating('Corio',44,false).grade,'F')
 assert.ok(rating('Corio',57,true).better>rating('Corio',50,false).better)
})
test('achievements only on a win, and logged once',()=>{
 const b=nightBooths('Corio',5,54.32),t=ticks(b)
 assert.equal(earnedTonight({share:45,won:false,booths:b,t,primary:{},diff:-5}).size,0)
 const ids=earnedTonight({share:54.32,won:true,booths:b,t,primary:{ALP:33,COA:34},rival:'COA',diff:1.7})
 assert.ok(ids.has('held')&&ids.has('prefs')&&ids.has('par'))
 const mem=new Map(),store={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
 assert.equal(achievementLog(store,5,'Corio',ids).fresh.size,ids.size)
 assert.equal(achievementLog(store,5,'Corio',ids).fresh.size,ids.size,'the same night stays new on reload')
 assert.equal(achievementLog(store,6,'Corio',ids).fresh.size,0)
})
test('safe seats have a margin goal above par, close seats do not',()=>{
 assert.equal(marginGoal('Dickson','blues'),undefined)
 const goal=marginGoal('Grayndler','blues');assert.ok(goal>=rating('Grayndler',60,true).par+1.2)
 const b=nightBooths('Grayndler',1,goal),base={won:true,booths:b,t:ticks(b),primary:{},diff:2,goal}
 assert.ok(earnedTonight({...base,share:goal}).has('mandate'));assert.ok(!earnedTonight({...base,share:goal-1}).has('mandate'))
})

test('The coverage keeps to a real night: clocks run forward and early voting centres wait until 9:30',async()=>{
 const {clock,nationClock,zone,change}=await import('./broadcast.ts'),min=t=>{const [,h,m]=t.match(/(\d+):(\d+) pm/);return +h*60+ +m}
 for(const seat of ['Corio','Dickson','Grayndler']){
  const b=nightBooths(seat,5,52),at=b.map((_,i)=>min(clock(i,b)))
  assert.ok(at.every((t,i)=>!i||t>=at[i-1]),seat);assert.ok(at[0]>=6*60+40&&at.at(-1)<=11*60+45)
  b.forEach((x,i)=>{if(x.kind!=='booth')assert.ok(at[i]>=9*60+30,seat+' '+x.name)})
 }
 assert.ok(min(nationClock(135))>=8*60,'WA is only called after its polls close');assert.deepEqual(['WA','NT','VIC'].map(zone),['AWST','ACST','AEST'])
 assert.deepEqual([change('COA','LNP'),change('ALP','ON'),change('IND','IND')],['Hold','Gain','Hold'])
})
