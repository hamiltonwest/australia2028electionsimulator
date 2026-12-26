import './allSeats.mjs'
// B2 local check: the 21-day beta in all five seats, with the home member and Anthony Albanese.
// Policies: none (nobody campaigns, the control), random, adaptive (B1/C2b script) and spender (adaptive plus the best-paying decision).
// Usage: node --experimental-strip-types b2-local.mjs <seeds> [out.csv]
globalThis.location={search:'?effects=1'}
const {openSync,writeSync,closeSync}=await import('node:fs')
const {execFileSync}=await import('node:child_process')
const {createRequire}=await import('node:module')
const {house,shareOf,onlySeat,shareTable,scenarios:every}=await import('./house.ts')
// SCENARIOS=blues,recovers limits the run. The beta's three are the default.
const scenarios=Object.fromEntries((process.env.SCENARIOS??'blues,recovers,rebirth').split(',').map(k=>[k,every[k]])),main=Object.keys(scenarios)[0]
const {nationalTrail:followTrail}=await import('./national.ts')
// The national campaign is the same whichever seat is played. Work out each one once. TRAILS names a file that shares them between runs.
const fs=await import('node:fs'),trails=process.env.TRAILS&&fs.existsSync(process.env.TRAILS)?JSON.parse(fs.readFileSync(process.env.TRAILS,'utf8')):{}
const nationalTrail=(seed,days,data,count,scenario)=>trails[scenario+seed]??={swing:followTrail(seed,days,data,count,scenario).swing}
const {begin,play,commit,assess,reply,planFlags}=await import('./cardRun.ts')
const {combinations,holdBlock,isForum}=await import('./hand.ts')
const {assignCrew,localChoices}=await import('./localDecisions.ts')
const {roll,briefing}=await import('./trail.ts')
const {localSites}=await import('./places.ts')
const {homes}=await import('./progress.ts')
const {DAYS}=await import('./days.ts')
const {DEAL_DAY,dealsFor,followFrom,honour,overrides,rivalReply}=await import('./preferences.ts')
const {groups,stepOf,leanCards}=await import('./groups.ts')
const {areasOf}=await import('./areas.ts')
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
require('../assets/js/booths-2025.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const seeds=Number(process.argv[2]||100)
// STAKES=1 plays with the B2 draft 4 stakes, which depend on the scenario.
const stakes=process.env.STAKES==='1'
const {sideOf,groupOf,foeOf}=await import('./sides.ts')
// The player's own share, whichever party holds the seat.
const alp=(l,seat)=>shareOf(l,sideOf(seat))
const whos={}
const whoOf=(seat,sc)=>sideOf(seat)==='ALP'?undefined:whos[seat+sc]??={me:groupOf(sideOf(seat)),foe:foeOf(house(onlySeat(data,seat),engine.count,seat,0,undefined,sc).local,sideOf(seat))}
const defaults=engine.htvDefault(data)
const table=(seat,sw,scenario,cards)=>{const lo=-30,shares=shareTable(Array.from({length:61},(_,i)=>house(onlySeat(data,seat),engine.count,seat,lo+i,sw,scenario,cards,undefined,sideOf(seat)).local),sideOf(seat));return {c:shares[-lo],lo,shares}}
// The seat's share table, what one step with each voter group is worth (H2), and the swing, as the table computes them.
const leanOf=(seat,seed,scenario)=>{const sw=nationalTrail(seed,DAYS,data,engine.count,scenario).swing,t=table(seat,sw,scenario),s=data.seats.find(x=>x.n===seat)
 const worth=groups.map(x=>{const w=whoOf(seat,scenario),st=stepOf(x,s.fz,window.SIM.DATA.dfac,w?.me,w?.foe);return Math.round((alp(house(onlySeat(data,seat),engine.count,seat,0,sw,scenario,leanCards(st.lean,defaults,w?.me),st.mix,sideOf(seat)).local,seat)-t.c)*100)/100})
 return {...t,worth,sw,scenario}}
const file=process.argv[3]?openSync(process.argv[3],'w'):undefined
const dump=process.env.DUMP?openSync(process.env.DUMP,'w'):undefined
const revision=execFileSync('git',['rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()
const {leadersOf}=await import('./progress.ts')
const seats=process.env.SEATS?process.env.SEATS.split(','):Object.keys(homes)
const decisionIds=['extra','doorknock','release','shadow','standby','barbecue','phonebank','postal','radio','mediation']
if(file!==undefined)writeSync(file,'revision,seat,policy,seed,shift,'+Object.keys(scenarios).map(s=>s+'_share,'+s+'_primary').join(',')+',pp_earned,pp_spent,pp_left,decisions,standing_mean,areas_visited,low_turns,backfires\n')
const expected=a=>a.swing(true)*a.odds/100+a.swing(false)*(1-a.odds/100)
function campaign(seat,seed,policy,lean,leader=leadersOf(seat)[0]){
 const sites=localSites(seat)
 let later
 // The same saved game is asked for up to three times a day. Replay it once.
 const seen=new Map()
 const run=s=>{let k=seen.get(s);if(!k||k.later!==later)seen.set(s,k={later,state:lean?play(s,sites,lean,later,lean.worth):play(s,sites)});return k.state}
 // RULES=new plays the N1.4 card rules.
 let save={...begin(seed,leader,homes[seat]),experiment:true,...(process.env.RULES==='new'?{rules:'new'}:{})}
 let low=0,backfires=0
 const taken={}
 for(let i=0;i<DAYS;i++){
  let state=run(save)
  if(state.htvDue){
   // H3: the average script prints an open ticket, the random one any deal it can afford, the spending one the deal worth most now.
   const who=whoOf(seat,lean.scenario),me=who?.me??0,deals=Object.fromEntries(dealsFor(who)),mark=who?{who}:{},follow=followFrom(state.g.standing,areasOf(seat)?.areas.length??0),ok=Object.keys(deals).filter(k=>(deals[k].cost??0)<=state.pp.balance)
   const worthOf=k=>alp(house(onlySeat(data,seat),engine.count,seat,state.g.shift/100+(deals[k].primary??0),lean.sw,lean.scenario,overrides({...mark,deal:k,o:honour(k,defaults[me],who),follow},defaults,null),undefined,sideOf(seat)).local,seat)
   const deal=policy==='random'?ok[Math.floor(roll(seed,'b2-deal',0)*ok.length)]:policy==='spender'?ok.reduce((a,b)=>worthOf(b)>worthOf(a)+.05?b:a,'open'):'open'
   save={...save,htv:{...mark,deal,o:honour(deal,defaults[me],who),follow}}
   taken['deal:'+deal]=(taken['deal:'+deal]??0)+1
   later=table(seat,lean.sw,lean.scenario,overrides(save.htv,defaults,null))
   later=table(seat,lean.sw,lean.scenario,overrides(save.htv,defaults,rivalReply(seed,deal,who)))
   state=run(save)
  }
  const {g,stamina,current:dealt,previous,promise,pp}=state
  low+=Number(g.tracks.unity<=30||g.tracks.support<=30)
  if(g.tracks.unity<=33&&i<DAYS-1)save={...save,queued:'meeting'}
  let current=save.queued?assignCrew(dealt,'meeting'):dealt
  let legal=combinations(current).filter(p=>assess(g,p,previous,save.queued).cost<=stamina)
  // A queued Team Meeting can leave nothing affordable. A player would take it back.
  if(!legal.length&&save.queued){save={...save,queued:undefined};current=dealt;legal=combinations(current).filter(p=>assess(g,p,previous).cost<=stamina)}
  if(!legal.length)throw Error('No legal plan '+seat+' '+seed+' '+i)
  const value=(p,a)=>expected(a)+(promise&&isForum(p[1])?37:0)+(i===DAYS-1?0:(a.next-10)*3)
  let best={score:-1e9,p:legal[0],decision:save.queued}
  legal.forEach((p,j)=>{
   const a=assess(g,p,previous,save.queued)
   const score=policy==='random'?roll(seed,'random'+j,i):value(p,a)
   if(score>best.score)best={score,p,decision:save.queued}
   // Spending a team on a polling stop is a second way to play the same cards.
   if(a.now&&!a.now.cash&&policy!=='random'){const b=assess(g,p,previous,save.queued,false,true),more=value(p,b)-8;if(b.now.cash&&more>best.score)best={score:more,p,decision:save.queued,cash:true}}
  })
  if(policy==='spender'&&!save.queued&&pp){
   for(const p of legal){
    const flags=planFlags(g,p,previous,seat)
    const offers=localChoices(pp,g.tracks,i+1,g.rivalPressure,p[1],p[0].name===briefing(g).target,false,flags).filter(o=>!o.reason&&decisionIds.includes(o.id))
    for(const o of offers){
     let a
     try{a=assess(g,p,previous,o.id)}catch{continue}
     if(a.cost>stamina)continue
     // Track decisions are worth what a point of Unity or Support is worth to the script.
     const tracks=o.id==='barbecue'||o.id==='phonebank'?1.5:o.id==='mediation'?1:0
     const score=value(p,a)+tracks-o.cost*.05
     if(score>best.score+.3)best={score,p,decision:o.id}
    }
   }
  }
  let next=commit({...save,queued:best.decision},best.p,undefined,undefined,undefined,best.cash)
  try{run(next)}catch{next=commit({...save,queued:save.queued},best.p,undefined,undefined,undefined,best.cash);best.decision=save.queued}
  if(best.decision&&best.decision!=='meeting')taken[best.decision]=(taken[best.decision]??0)+1
  save=next
  const after=run(save)
  if(after.history.at(-1)&&!after.history.at(-1).success)backfires++
  if(after.pending)save=reply(save,sites,1,lean)
 }
 const {g,pp,history}=run(save)
 if(process.env.DUMP)writeSync(dump,JSON.stringify({seat,seed,policy,days:history.map(h=>[+(h.delta).toFixed(3),h.success?1:0])})+'\n')
 const earned=pp.entries.filter(e=>e.change>0).reduce((s,e)=>s+e.change,0)
 const spent=-pp.entries.filter(e=>e.change<0).reduce((s,e)=>s+e.change,0)
 const fin=g.standingLog.at(-1)?.after??[],standing=fin.reduce((s,x)=>s+(x??0),0)
 return {cards:save.htv?overrides(save.htv,defaults,rivalReply(seed,save.htv.deal,save.htv.who)):undefined,groups:g.groups,shift:g.shift,earned,spent,left:pp.balance,taken,standing,areas:new Set(g.standingLog.map(x=>x.area).filter(Boolean)).size,low,backfires}
}
const share=(seat,seed,shift,scenario,cards)=>house(onlySeat(data,seat),engine.count,seat,shift/100,nationalTrail(seed,DAYS,data,engine.count,scenario).swing,scenario,cards,undefined,sideOf(seat)).local
// Paired beta leadership smoke test. All leaders in a party face the same hands and opponent seeds.
if(process.env.LEADER_SWEEP==='1'){
 const {localLeaders}=await import('./collection/access.ts')
 const {profiles}=await import('./leaderProfiles.ts')
 for(const seat of ['Bowman','Wide Bay','Ryan','Bradfield','Farrer']){
  const ids=[leadersOf(seat)[0],...localLeaders(seat).filter(id=>Object.hasOwn(profiles,id))]
  const totals=ids.map(()=>0)
  for(let seed=0;seed<seeds;seed++){
   const lean=leanOf(seat,seed,main)
   ids.forEach((id,i)=>{
    const result=campaign(seat,seed,'adaptive',lean,id)
    const t=share(seat,seed,result.shift,main,result.cards)
    totals[i]+=shareOf(t,sideOf(seat))
   })
  }
  console.log(JSON.stringify({seat,scenario:main,seeds,mean:totals[0]/seeds,deltas:Object.fromEntries(ids.slice(1).map((id,i)=>[id,(totals[i+1]-totals[0])/seeds]))}))
 }
 process.exit(0)
}
const summary=[]
for(const seat of seats)for(const policy of ['none','random','adaptive','spender']){
 const row={seat,policy,n:0,shift:0,share:{},wins:{},pp:[0,0,0],taken:{},low:0,backfires:0,within:{}}
 for(const s of Object.keys(scenarios)){row.share[s]=0;row.wins[s]=0;row.within[s]=[0,0,0]}
 for(let seed=0;seed<seeds;seed++){
  const none={shift:0,earned:0,spent:0,left:0,taken:{},standing:0,areas:0,low:0,backfires:0}
  const per=stakes?Object.fromEntries(Object.keys(scenarios).map(sc=>[sc,policy==='none'?none:campaign(seat,seed,policy,leanOf(seat,seed,sc))])):null
  const r=per?per[main]:policy==='none'?none:campaign(seat,seed,policy)
  row.n++;row.shift+=r.shift;row.low+=r.low;row.backfires+=r.backfires
  row.pp[0]+=r.earned;row.pp[1]+=r.spent;row.pp[2]+=r.left
  for(const [k,v] of Object.entries(r.taken))row.taken[k]=(row.taken[k]??0)+v
  const shares=Object.keys(scenarios).map(s=>{
   const l=share(seat,seed,per?per[s].shift:r.shift,s,per?per[s].cards:undefined),alp=shareOf(l,sideOf(seat))
   row.share[s]+=alp;row.wins[s]+=Number(l.winner===sideOf(seat))
   ;[1,3,5].forEach((m,k)=>row.within[s][k]+=Number(Math.abs(alp-50)<=m))
   return alp.toFixed(3)+','+(l.primary[sideOf(seat)]??0).toFixed(3)
  })
  if(file!==undefined)writeSync(file,[revision,seat,policy,seed,r.shift.toFixed(3),...shares,r.earned,r.spent,r.left,Object.entries(r.taken).map(([k,v])=>k+':'+v).join(' '),r.standing.toFixed(2),r.areas,r.low,r.backfires].join(',')+'\n')
 }
 summary.push(row)
 console.log(JSON.stringify(row))
}
if(file!==undefined)closeSync(file)
if(process.env.TRAILS&&!fs.existsSync(process.env.TRAILS))fs.writeFileSync(process.env.TRAILS,JSON.stringify(trails))
