import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {house,neutral} from './house.ts'
import {leadership} from './leadership.ts'
import {leaderGroups,nationalPolicy,naturalDeal} from './nationalPreferences.ts'
import {honour,DEAL_DAY} from './preferences.ts'

const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const defaults=engine.htvDefault(data)
const run=s=>leadership(s,data,engine.count,defaults)
const card=(party,deal)=>{
 const who=leaderGroups(party)
 return {deal,o:honour(deal,defaults[who.me],who)}
}

for(const party of ['ALP','COA']){
 const save={experiment:true,seed:5,party,scenario:'blues',orders:Array.from({length:DEAL_DAY},()=>({seat:'Hume',action:0}))}
 test(party+' · national print deadline preserves the day 8 report and replays from day 9',()=>{
  const before=run(save),ticket=card(party,naturalDeal(party))
  assert.deepEqual(before.previewTicket(card(party,'open')),before.result)
  assert.notDeepEqual(before.previewTicket(ticket).rows,before.result.rows)
  const printed=run({...save,ticket})
  assert.deepEqual(printed.polls,before.polls)
  assert.deepEqual(printed.morning,printed.result)
  const next={...save,ticket,orders:[...save.orders,{seat:'Sydney',action:0}]}
  assert.deepEqual(run(next).morning,printed.morning)
  assert.deepEqual(run(JSON.parse(JSON.stringify(next))).result,run(next).result)
  assert.throws(()=>run({...save,experiment:undefined,ticket}))
  assert.throws(()=>run({...save,orders:save.orders.slice(1),ticket}))
  for(const invalid of [{...ticket,o:[1,1,1,1,1]},{...ticket,o:ticket.o.slice().reverse()},{...ticket,deal:'independent'}])
   assert.throws(()=>run({...save,ticket:invalid}))
 })
 test(party+' · an exclusive deal blocks the rival and local orders take precedence',()=>{
  const other=party==='ALP'?'COA':'ALP'
  const {policy,reply}=nationalPolicy(party,card(party,naturalDeal(other)),defaults,0)
  assert.equal(reply,'open')
  const partner=party==='ALP'?3:2
  const local={...policy.htv[partner],o:defaults[partner].slice().reverse()}
  let seats=0
  house(data,(p,lead,k,d,flow,split,lc,trace)=>{
   seats++
   assert.equal(d.htv[partner],trace?local:policy.htv[partner])
   assert.equal(flow.coaON,data.coaON)
   assert.ok(flow.dCoa||flow.dLG)
   return engine.count(p,lead,k,d,flow,split,lc,trace)
  },'Hume',0,neutral(),'blues',{[partner]:local},undefined,'ALP',policy)
  assert.equal(seats,150)
  const answers=new Set(Array.from({length:20},(_,seed)=>nationalPolicy(party,card(party,'open'),defaults,seed).reply))
  assert.deepEqual(answers,new Set(['open',naturalDeal(other)]))
 })
}
