import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import './beta-env.mjs'
const require=createRequire(import.meta.url);global.window={};require('../assets/js/sim-data.js');const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA),defaults=engine.htvDefault(data)
const {leadership}=await import('./leadership.ts'),{moved,nightStory,talkStory}=await import('./nationalNight.ts')
test('election night: gains less losses is the change in seats, and the states add to the House',()=>{
 const s=leadership(JSON.parse(readFileSync('nationalNight.fixture.json')),data,engine.count,defaults)
 for(const party of ['ALP','COA']){const m=moved(s.polls[0],s.result,party),d=s.result.tally[party]-s.polls[0].tally[party]
  assert.equal(m.gained.length-m.lost.length,d);assert.equal(m.states.reduce((n,x)=>n+x.now,0),s.result.tally[party]);assert.equal(m.states.reduce((n,x)=>n+x.of,0),150);assert.equal(m.close.length,5);assert(m.close.every((c,k)=>!k||c.margin>=m.close[k-1].margin))}
})
test('the headline follows 76 seats, for either side',()=>{
 assert.match(nightStory(76,60,'ALP').title,/^Labor Forms/);assert.match(nightStory(75,75,'COA').title,/Hung/);assert.match(nightStory(60,76,'ALP').title,/Coalition Forms/);assert.match(nightStory(60,76,'COA').title,/^Labor Forms/)
})

test('the article and the headline name the same government',()=>{
 const plan={g:0,total:76,partners:[{code:'GRN',seats:['Ryan','Griffith']}],minority:true}
 const s=talkStory(74,70,plan,{});assert.equal(s.title,'Labor Forms a Minority Government');assert.match(s.line,/the Greens, 76 votes/)
})
