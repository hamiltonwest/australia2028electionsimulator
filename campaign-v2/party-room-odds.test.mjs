// Whole contests played by scripts, to check the odds. Slow, so they have files of their own and run side by side.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {act,blocked,capacity,contested,demandOf,estimate,intent,jobsGiven,open,pledges,preview,rivalTargets,run,settle,sideOf,tally,target,timings,yearOf} from './partyRoom.ts'
import {castOf,roomOf} from './partyRoster.ts'
import {events} from './partyRoomEvents.ts'
import {mods,progress,taskPay,withMods} from './partyRoomMods.ts'
import {challengers,profileOf} from './nationalLeaders.ts'
import {play,players} from './partyRoomPlayers.ts'
const pitch={message:'marginals',policies:['health','housing'],style:'pragmatist'}
const fresh=(more={},seed=3)=>open({seed,scenario:'blues',pitch,...more})
const labor={room:'ALP',who:'jim_chalmers'},liberal={room:'LIB',who:'andrew_hastie'}
const clear=r=>{r.event=undefined;r.talk=undefined}
test('Better polls protect a leader, on both sides',()=>{
 const wins=(s,more)=>Array.from({length:14},(_,k)=>play(k*13+1,s,'adaptive',more).room.over.kind==='won').filter(Boolean).length
 assert(wins('blues',labor)>wins('recovers',labor));
 // Every Liberal challenger, because fourteen contests with one of them can fall either way by luck.
 const all=s=>['andrew_hastie','tim_wilson','dan_tehan','ted_obrien','julian_leeser'].reduce((n,who)=>n+wins(s,{room:'LIB',who}),0),bad=all('recovers'),good=all('rebirth');assert(bad>good,bad+' and '+good)
})
test('Several routes can win the caucus, random play can’t, and no organiser is compulsory',()=>{
 const wins=Object.fromEntries(players.map(p=>[p,Array.from({length:24},(_,k)=>play(k*17+3,'blues',p,labor).room.over.kind==='won').filter(Boolean).length]))
 assert(wins.random<=3);assert(wins.adaptive>=6&&wins.adaptive<=18,'adaptive '+wins.adaptive);assert(Object.entries(wins).filter(([p,n])=>!['random','adaptive'].includes(p)&&n>=2).length>=3,JSON.stringify(wins))
 assert(Array.from({length:60},(_,k)=>play(k,'blues','marginal',{room:'test'}).room).some(r=>r.over.kind==='won'&&!r.endorsed.length))
})
