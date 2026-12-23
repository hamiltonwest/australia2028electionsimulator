import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {available,commitDecision,income,openTurn,rewardPress,spendRedraw,treasury} from './politicalPower.ts'
import {attributes} from './attributes.ts'
import {begin,commit,play,reply} from './cardRun.ts'
import {combinations,cost} from './hand.ts'
import {news} from './game.ts'

test('reservation, undo, duplicate confirmation, leader bonus and overflow',()=>{
 const book=treasury('ALP'),choice={id:'summit',office:'ALP',turn:1,cost:35}
 assert.equal(available(book,choice),5)
 assert.throws(()=>available(book,{...choice,office:'COA'}))
 assert.throws(()=>spendRedraw(book,1,choice))
 assert.equal(available(book),40)
 commitDecision(book,choice)
 assert.throws(()=>commitDecision(book,choice))
 const high=attributes('national',75)
 assert.equal(income(treasury('COA'),high),11)
 openTurn(book,2,high)
 assert.equal(book.balance,17)
 assert.throws(()=>openTurn(book,2,high))
 for(let i=3;i<=9;i++)openTurn(book,i,high)
 assert.equal(book.entries.at(-1).overflow,1)
 assert.equal(rewardPress(book,9),0)
 assert.equal(book.balance,100)
})
test('local 20-turn PP replay charges each redraw, pays press and skips election night income',()=>{
 const sites=news.map(n=>n[1])
 let save={...begin(42,'anthony_albanese'),experiment:true}
 for(let i=0;i<20;i++){
  save={...save,redraw:true}
  const {current,stamina}=play(save,sites)
  save=commit(save,combinations(current).find(cards=>cost(cards)<=stamina))
  const state=play(save,sites)
  if(state.pending){
   assert.equal(state.pp.entries.at(-1).source,'redraw')
   save=reply(save,sites,2)
  }
 }
 const {pp,g}=play(save,sites)
 assert.equal(pp.balance,g.power)
 for(const [key,n] of [['income',19],['redraw',20]])assert.equal(pp.entries.filter(e=>e.source===key).length,n)
 assert.ok(pp.entries.some(e=>e.source==='press'&&e.change===20))
 assert.deepEqual(play(JSON.parse(JSON.stringify(save)),sites).pp,pp)
})
