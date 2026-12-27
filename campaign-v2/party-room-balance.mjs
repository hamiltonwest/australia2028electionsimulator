// Leadership challenge, played by scripts. node --experimental-strip-types party-room-balance.mjs [seeds]
import {play,players} from './partyRoomPlayers.ts'
import {settle,VOTERS,MAJORITY,tally,estimate} from './partyRoom.ts'
const runs=Number(process.argv[2]??300)
console.log(VOTERS+' votes, '+MAJORITY+' to win')
for(const scenario of process.argv[3]?[process.argv[3]]:['blues','recovers','rebirth'])for(const who of players){
 let won=0,yes=0,confirmed=0,miss=0,jobs=0,exposure=0,unity=0,support=0,swing=0
 for(let seed=0;seed<runs;seed++){
  const {room}=play(seed*7919+1,scenario,who);yes+=room.over.yes;confirmed+=tally(room).confirmed;miss+=estimate(room)-room.over.yes;exposure+=room.exposure
  if(room.over.kind==='won'){won++;const s=settle(room);unity+=s.opening.unity;support+=s.opening.support;swing+=s.opening.swing;jobs+=s.jobs.length}
 }
 const f=(n,d=1)=>(n).toFixed(d).padStart(6)
 console.log(scenario.padEnd(9),who.padEnd(10),'won',f(won/runs*100,0)+'%','votes',f(yes/runs),'confirmed',f(confirmed/runs),'estimate off',f(miss/runs),'exposure',f(exposure/runs,0),won?'| jobs '+f(jobs/won)+' unity '+f(unity/won,0)+' confidence '+f(support/won,0)+' swing '+f(swing/won):'')
}
