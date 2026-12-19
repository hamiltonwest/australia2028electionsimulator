import {test} from 'node:test'
import assert from 'node:assert/strict'
import {attributes,band} from './attributes.ts'
import {begin,play} from './cardRun.ts'
import {news} from './game.ts'
test('whole percentages, limits and band boundaries',()=>{
 assert.deepEqual(attributes('local',-2,111),{scope:'local',unity:1,support:100})
 assert.equal(attributes('national',73.6).unity,74)
 assert.throws(()=>attributes('local',NaN))
 assert.deepEqual([1,30,31,74,75,100].map(band),['Low','Low','Steady','Steady','High','High'])
})
test('local reload derives attributes from orders independently of polling',()=>{
 const save=begin(47,'anthony_albanese'),sites=news.map(n=>n[1])
 const a=play(save,sites),b=play(JSON.parse(JSON.stringify({...save,tracks:{unity:2}})),sites)
 assert.deepEqual(a.g.tracks,attributes('local'))
 assert.equal(a.g.shift,0)
 assert.deepEqual(b,a)
})
