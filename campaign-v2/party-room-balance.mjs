// Leadership challenge, played by scripts. Environment: ROOM=test|ALP|LIB WHO=jim_chalmers TIMING=now|early LEVEL=minister RULES=campaign|authentic ONLY=adaptive
// node --experimental-strip-types party-room-balance.mjs [seeds] [scenario]
import {play,players} from './partyRoomPlayers.ts'
import {settle,tally,estimate} from './partyRoom.ts'
const e=process.env,runs=Number(process.argv[2]??300),more={room:e.ROOM??'ALP',who:e.WHO??(e.ROOM==='LIB'?'andrew_hastie':'jim_chalmers'),timing:e.TIMING??'now',level:e.LEVEL??'minister',rules:e.RULES??'campaign'}
console.log(Object.values(more).join(' · '))
for(const scenario of process.argv[3]?[process.argv[3]]:['blues','recovers','rebirth'])for(const who of e.ONLY?e.ONLY.split(','):players){
 let won=0,yes=0,confirmed=0,miss=0,jobs=0,exposure=0,unity=0,support=0,swing=0,acts=0,rounds=0,tasks=0
 for(let seed=0;seed<runs;seed++){
  const {room,save}=play(seed*7919+1,scenario,who,more,true);yes+=room.over.yes;confirmed+=tally(room).confirmed;miss+=estimate(room)-room.over.yes;exposure+=room.exposure;acts+=save.acts.length;rounds+=room.round
  if(room.over.kind==='won'){won++;const s=settle(room);unity+=s.opening.unity;support+=s.opening.support;swing+=s.opening.swing;jobs+=s.jobs.length;tasks+=s.opening.tasks.length}
 }
 const f=(n,d=1)=>(n).toFixed(d).padStart(6)
 console.log(scenario.padEnd(9),who.padEnd(10),'won',f(won/runs*100,0)+'%','votes',f(yes/runs),'confirmed',f(confirmed/runs),'est off',f(miss/runs),'exp',f(exposure/runs,0),'acts',f(acts/runs,0),'rnd',f(rounds/runs),won?'| jobs '+f(jobs/won)+' unity '+f(unity/won,0)+' conf '+f(support/won,0)+' swing '+f(swing/won)+' tasks '+f(tasks/won):'')
}
