// N1.4: how often each card is played when it is offered, under the current and the new rules.
// The script looks one day ahead at what stays on the map. It is not a person. Usage: node --experimental-strip-types card-use.mjs [seeds]
import './beta-env.mjs'
import './allSeats.mjs'
const {assess,begin,commit,leaves,play,reply}=await import('./cardRun.ts')
const {combinations,isForum}=await import('./hand.ts')
const {canCash}=await import('./newRules.ts')
const {localSites}=await import('./places.ts')
const {homes,leadersOf}=await import('./progress.ts')
const {names}=await import('./cardRules.ts')
const {DAYS}=await import('./days.ts')
const seeds=Number(process.argv[2]??40),title=Object.fromEntries(names.flat()),out={},plays={}
for(const rules of [undefined,'new'])for(const seat of ['Corio','Dickson','Bradfield','Ryan'])for(let seed=0;seed<seeds;seed++){
 const sites=localSites(seat);let save={...begin(seed,leadersOf(seat)[0],homes[seat]),experiment:true,...(rules?{rules}:{})}
 for(let i=0;i<DAYS;i++){
  const {g,current,previous,stamina,due,promise}=play(save,sites),left=DAYS-1-i;let best={v:-1e9}
  for(const p of combinations(current))for(const cash of canCash({teams:[],...g,...g.fresh},p[0])?[false,true]:[false]){
   const a=assess(g,p,previous,undefined,false,cash);if(a.cost>stamina)continue
   const map=ok=>{const m=leaves(g,p,a,ok);return m?Math.min(left,8)*.5*m.standing.reduce((x,y)=>x+y,0)+(left?10:0)*m.teams.filter(Boolean).length+(m.story>i+1?5:0)+m.unity*.3:Math.min(left,8)*.5*(ok&&a.area?1:0)}
   const val=ok=>a.swing(ok)/.6+map(ok),v=a.odds/100*val(true)+(1-a.odds/100)*val(false)+(isForum(p[1])&&(due||promise)?20:0)+(left?(a.next-10)*2:0)-(p[2].id==='blitz'||p[1].id==='rally'?6:0)-a.nextPressure*(left?.7:0)
   if(v>best.v)best={v,p,cash,a}
  }
  for(const row of current)for(const c of new Set(row.map(x=>x.id)))((out[c]??={})[rules??'now']??=[0,0])[1]++
  for(const c of best.p)out[c.id][rules??'now'][0]++
  const k=best.a.pair.name||'None';(plays[k]??={})[rules??'now']=(plays[k][rules??'now']??0)+1
  save=commit(save,best.p,undefined,undefined,undefined,best.cash);if(play(save,sites).pending)save=reply(save,sites,1)
 }
}
const pct=x=>x?Math.round(100*x[0]/x[1]):undefined,days=seeds*4*DAYS
const rows=Object.entries(out).map(([id,o])=>[title[id]??id,pct(o.now),pct(o.new)]).sort((a,b)=>a[2]-b[2])
console.log('card | current % | new %');for(const r of rows)console.log(r.join(' | '),r[2]<5?'RARELY':r[2]>85?'ALWAYS':'')
console.log('pair | current % of days | new %');for(const [k,o] of Object.entries(plays))console.log(k,'|',Math.round(100*(o.now??0)/days),'|',Math.round(100*(o.new??0)/days))
