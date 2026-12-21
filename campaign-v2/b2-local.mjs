// B2 local check: the 21-day beta in all five seats, with the home member and Anthony Albanese.
// Policies: none (nobody campaigns, the control), random, adaptive (B1/C2b script) and spender (adaptive plus the best-paying decision).
// Usage: node --experimental-strip-types b2-local.mjs <seeds> [out.csv]
globalThis.location={search:'?effects=1'}
const {openSync,writeSync,closeSync}=await import('node:fs')
const {execFileSync}=await import('node:child_process')
const {createRequire}=await import('node:module')
const {house,scenarios}=await import('./house.ts')
const {nationalTrail}=await import('./national.ts')
const {begin,play,commit,assess,reply,planFlags}=await import('./cardRun.ts')
const {combinations,holdBlock,isForum}=await import('./hand.ts')
const {assignCrew,localChoices}=await import('./localDecisions.ts')
const {roll,briefing}=await import('./trail.ts')
const {localSites}=await import('./places.ts')
const {homes}=await import('./progress.ts')
const {DAYS}=await import('./days.ts')
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
require('../assets/js/booths-2025.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const seeds=Number(process.argv[2]||100)
// STAKES=1 plays with the B2 draft 4 stakes, which depend on the scenario.
const stakes=process.env.STAKES==='1'
const alp=l=>l.winner==='ALP'?50+l.margin:50-l.margin
const leanOf=(seat,seed,scenario)=>{const sw=nationalTrail(seed,DAYS,data,engine.count,scenario).swing,lo=-30,shares=Array.from({length:61},(_,i)=>alp(house(data,engine.count,seat,lo+i,sw,scenario).local));return {c:shares[-lo],lo,shares}}
const file=process.argv[3]?openSync(process.argv[3],'w'):undefined
const dump=process.env.DUMP?openSync(process.env.DUMP,'w'):undefined
const revision=execFileSync('git',['rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()
const leader='anthony_albanese'
const seats=process.env.SEATS?process.env.SEATS.split(','):Object.keys(homes)
const decisionIds=['extra','doorknock','release','shadow','standby','barbecue','phonebank','postal','radio','mediation']
if(file!==undefined)writeSync(file,'revision,seat,policy,seed,shift,'+Object.keys(scenarios).map(s=>s+'_share,'+s+'_primary').join(',')+',pp_earned,pp_spent,pp_left,decisions,standing_mean,areas_visited,low_turns,backfires\n')
const expected=a=>a.swing(true)*a.odds/100+a.swing(false)*(1-a.odds/100)
function campaign(seat,seed,policy,lean){
 const sites=localSites(seat)
 let save={...begin(seed,leader,homes[seat]),experiment:true}
 let low=0,backfires=0
 const taken={}
 for(let i=0;i<DAYS;i++){
  const state=play(save,sites,lean)
  const {g,stamina,current:dealt,previous,promise,pp}=state
  low+=Number(g.tracks.unity<=30||g.tracks.support<=30)
  if(g.tracks.unity<=33&&i<DAYS-1)save={...save,queued:'meeting'}
  const current=save.queued?assignCrew(dealt,'meeting'):dealt
  const legal=combinations(current).filter(p=>assess(g,p,previous,save.queued).cost<=stamina)
  if(!legal.length)throw Error('No legal plan '+seat+' '+seed+' '+i)
  const value=(p,a)=>expected(a)+(promise&&isForum(p[1])?37:0)+(i===DAYS-1?0:(a.next-10)*3)
  let best={score:-1e9,p:legal[0],decision:save.queued}
  legal.forEach((p,j)=>{
   const a=assess(g,p,previous,save.queued)
   const score=policy==='random'?roll(seed,'random'+j,i):value(p,a)
   if(score>best.score)best={score,p,decision:save.queued}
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
  let next=commit({...save,queued:best.decision},best.p)
  try{play(next,sites,lean)}catch{next=commit({...save,queued:save.queued},best.p);best.decision=save.queued}
  if(best.decision&&best.decision!=='meeting')taken[best.decision]=(taken[best.decision]??0)+1
  save=next
  const after=play(save,sites,lean)
  if(after.history.at(-1)&&!after.history.at(-1).success)backfires++
  if(after.pending)save=reply(save,sites,1,lean)
 }
 const {g,pp,history}=play(save,sites,lean)
 if(process.env.DUMP)writeSync(dump,JSON.stringify({seat,seed,policy,days:history.map(h=>[+(h.delta).toFixed(3),h.success?1:0])})+'\n')
 const earned=pp.entries.filter(e=>e.change>0).reduce((s,e)=>s+e.change,0)
 const spent=-pp.entries.filter(e=>e.change<0).reduce((s,e)=>s+e.change,0)
 const fin=g.standingLog.at(-1)?.after??[],standing=fin.reduce((s,x)=>s+(x??0),0)
 return {shift:g.shift,earned,spent,left:pp.balance,taken,standing,areas:new Set(g.standingLog.map(x=>x.area).filter(Boolean)).size,low,backfires}
}
const share=(seat,seed,shift,scenario)=>house(data,engine.count,seat,shift/100,nationalTrail(seed,DAYS,data,engine.count,scenario).swing,scenario).local
const summary=[]
for(const seat of seats)for(const policy of ['none','random','adaptive','spender']){
 const row={seat,policy,n:0,shift:0,share:{},wins:{},pp:[0,0,0],taken:{},low:0,backfires:0,within:{}}
 for(const s of Object.keys(scenarios)){row.share[s]=0;row.wins[s]=0;row.within[s]=[0,0,0]}
 for(let seed=0;seed<seeds;seed++){
  const none={shift:0,earned:0,spent:0,left:0,taken:{},standing:0,areas:0,low:0,backfires:0}
  const per=stakes?Object.fromEntries(Object.keys(scenarios).map(sc=>[sc,policy==='none'?none:campaign(seat,seed,policy,leanOf(seat,seed,sc))])):null
  const r=per?per.tight:policy==='none'?none:campaign(seat,seed,policy)
  row.n++;row.shift+=r.shift;row.low+=r.low;row.backfires+=r.backfires
  row.pp[0]+=r.earned;row.pp[1]+=r.spent;row.pp[2]+=r.left
  for(const [k,v] of Object.entries(r.taken))row.taken[k]=(row.taken[k]??0)+v
  const shares=Object.keys(scenarios).map(s=>{
   const l=share(seat,seed,per?per[s].shift:r.shift,s),alp=l.winner==='ALP'?50+l.margin:50-l.margin
   row.share[s]+=alp;row.wins[s]+=Number(l.winner==='ALP')
   ;[1,3,5].forEach((m,k)=>row.within[s][k]+=Number(Math.abs(alp-50)<=m))
   return alp.toFixed(3)+','+(l.primary.ALP??0).toFixed(3)
  })
  if(file!==undefined)writeSync(file,[revision,seat,policy,seed,r.shift.toFixed(3),...shares,r.earned,r.spent,r.left,Object.entries(r.taken).map(([k,v])=>k+':'+v).join(' '),r.standing.toFixed(2),r.areas,r.low,r.backfires].join(',')+'\n')
 }
 summary.push(row)
 console.log(JSON.stringify(row))
}
if(file!==undefined)closeSync(file)
