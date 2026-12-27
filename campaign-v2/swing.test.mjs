// National campaigns in the beta swing with how well they are run. Figures and sources are in BALANCE-B2.
import './beta-env.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {decisive,resisted,rivalForm,swings} from './voting.ts'
import {resolveFederal} from './national.ts'
import {seatVerdict} from './seatVerdict.ts'
const move=(party,pitch)=>({party,pitch,seat:'Corio',state:'VIC',effect:0})
const day=(labor,coalition,led)=>resolveFederal(3,2,{states:{},regions:{},seats:{},national:0},'Wages','',move('ALP',labor),move('COA',coalition),led).points
test('a headline is worth more the more decisively it is won, up to a cap, and the same for both parties',()=>{
 assert.ok(day(5,4.5,true)<day(6,4,true)&&day(6,4,true)<day(9,4,true))
 assert.equal(day(20,0,true),day(9,0,true))
 assert.equal(day(6,4,true),-day(4,6,true))
 assert.equal(day(5,4.5,false),day(9,4,false))
 assert.ok(decisive(0)>0&&decisive(99)===swings.most)
 assert.ok(resisted(3,1,swings.room)<resisted(1,1,swings.room)&&resisted(3,-1,swings.room)===-1)
})
test('rival form stays within its range and the verdict matches the seats',()=>{
 for(const x of [0,.3,1])assert.ok(rivalForm(x)>=swings.loose&&rivalForm(x)<=swings.sharp)
 assert.equal(seatVerdict(68,83),'A brilliant campaign: you gained 15 seats from where you started.')
 assert.equal(seatVerdict(68,67),'An ordinary campaign: you lost 1 seat from where you started.')
 assert.equal(seatVerdict(68,68),'An ordinary campaign: you finished where you started.')
 assert.match(seatVerdict(68,50),/^A disastrous campaign/)
})
