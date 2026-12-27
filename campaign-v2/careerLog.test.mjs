import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {careerLog,sideAt} from './collection/careerLog.ts'
const all=JSON.parse(readFileSync('collection/careers.json')),log=(id,party)=>careerLog(all[id],y=>sideAt(id,party,y))
test('Every win and every job is on the card once, in order',()=>{
 for(const [id,c] of Object.entries(all)){
  const rows=log(id,'ALP'),wins=c.margins??c.senate??[]
  assert.deepEqual(rows.map(r=>r.year),rows.map(r=>r.year).sort((a,b)=>a-b),id);assert.equal(rows.filter(r=>r.result).length,wins.length,id);assert(rows.length<=16,id)
  assert.equal(rows.filter(r=>r.job).length-(c.spans&&/^Left (Parl|the Sen)/.test(rows.at(-1).text)?1:0),c.career.length,id)
 }
})
test('Each win names the right side of the House',()=>{
 for(const [id,party,year,side] of [['jim_chalmers','ALP',2019,'Opp'],['jim_chalmers','ALP',2022,'Govt'],['bob_hawke','ALP',1980,'Opp'],['bob_hawke','ALP',1983,'Govt'],['john_curtin','ALP',1940,'Opp'],['john_curtin','ALP',1943,'Govt'],['john_gorton','LIB',1972,'Opp'],['mark_latham','ONP',2004,'Opp'],['barnaby_joyce','ON',2013,'Govt'],['andrew_gee','IND',2019,'Govt'],['andrew_gee','IND',2025,'Crossbench'],['malcolm_turnbull','IND',2016,'Govt'],['adam_bandt','GRN',2016,'Crossbench']])assert.equal(sideAt(id,party,year),side,id+year)
 assert.equal(log('jim_chalmers','ALP')[0].under,'Marginal seat · Opp');assert.equal(log('anthony_albanese','ALP')[0].under,undefined);assert.equal(log('penny_wong','ALP')[0].text,'Senator for SA')
})
