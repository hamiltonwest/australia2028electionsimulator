// HQ2: matched local campaigns on the new rules, with the old Decisions, with no purchases, and with the office. Scripts, not people.
// DECK=1 plays from the finite deck (C3). PLAN=1 also pins half a special pair when the other half is coming, and plays it when it can.
// Usage: node --experimental-strip-types office-balance.mjs <seeds> [seats]
import './beta-env.mjs'
import './allSeats.mjs'
const {assess,begin,commit,leaves,play,purchases,reply,planFlags}=await import('./cardRun.ts')
const {hearing,previewEffects}=await import('./campaignEffects.ts')
const {combinations,isForum,dealtId,holdBlock}=await import('./hand.ts')
const {nextUp,typeOf}=await import('./deck.ts')
const halves=[['platform','commute',0,1],['hall','forum',0,1],['hall','listen',0,1],['tv','night',0,1],['office','letters',0,1],['photo','camera',1,2]]
const {act,buyBlock}=await import('./office.ts')
const E=await import('./officeEffects.ts')
const {catalogue}=await import('./officeStock.ts')
const {canCash}=await import('./newRules.ts')
const {localChoices}=await import('./localDecisions.ts')
const {localSites}=await import('./places.ts')
const {homes,leadersOf}=await import('./progress.ts')
const {DAYS}=await import('./days.ts')
const {house,onlySeat,shareTable}=await import('./house.ts')
const {nationalTrail}=await import('./national.ts')
const {honour,followFrom,overrides,rivalReply}=await import('./preferences.ts')
const {sideOf,groupOf,foeOf}=await import('./sides.ts')
const {areasOf}=await import('./areas.ts')
const {createRequire}=await import('node:module')
const require=createRequire(import.meta.url);global.window={}
require('../assets/js/sim-data.js');const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA),defaults=engine.htvDefault(data)
// Mid-Term Blues, with an open ticket on day 8 in every mode, so only the shopping differs.
const table=(seat,sw,cards)=>{const shares=shareTable(Array.from({length:61},(_,k)=>house(onlySeat(data,seat),engine.count,seat,k-30,sw,'blues',cards,undefined,sideOf(seat)).local),sideOf(seat));return {c:shares[30],lo:-30,shares}}
const swings={},leans={},swingOf=seed=>swings[seed]??=nationalTrail(seed,DAYS,data,engine.count,'blues').swing
const leanFor=(seat,seed)=>leans[seat+seed]??=table(seat,swingOf(seed))
const whoOf=seat=>sideOf(seat)==='ALP'?undefined:{me:groupOf(sideOf(seat)),foe:foeOf(house(onlySeat(data,seat),engine.count,seat,0,undefined,'blues').local,sideOf(seat))}
const N=await import('./everyday.ts'),D=await import('./deck.ts');if(process.env.OLD)D.trialDeck.batches=Number(process.env.OLD);if(process.env.TOP)D.trialDeck.top=process.env.TOP
// PICKS=1 counts how often each card could be afforded and was played, and how often its extra did nothing.
const picks={}
const seeds=Number(process.argv[2]??30),places=(process.argv[3]??'Corio,Dickson,Bradfield,Ryan').split(',')
const value=(s,p,cash)=>{
 const {g,previous,stamina,due,promise}=s,i=s.history.length,left=DAYS-1-i,a=assess(g,p,previous,undefined,false,cash);if(a.cost>stamina)return
 const future=hearing(i+1,due,p[1])
 const val=ok=>{const m=leaves(g,p,a,ok),t=previewEffects(g.tracks,p,previous,future,undefined,false,false,m.unity,purchases(g,p,a,future.support===10))[ok?'success':'backfire'].after
  return a.swing(ok)/.6+Math.min(left,8)*.5*m.standing.reduce((x,y)=>x+y,0)+(left?10:0)*m.teams.filter(Boolean).length+(m.story>i+1?5:0)+(left?.25*(Math.min(t.unity,75)+Math.min(t.support,75)):0)}
 return {p,cash,a,v:(process.env.PLAN&&named.has(a.pair.name)?12:0)+a.odds/100*val(true)+(1-a.odds/100)*val(false)+(isForum(p[1])&&(due||promise)?20:0)+(left?(a.next-10)*2:0)+(left&&g.hq?.4*(a.odds/100*powerOf(p,g,true)+(1-a.odds/100)*powerOf(p,g,false))*Math.min(1,(100-(s.pp?.balance??0))/15):0)-a.nextPressure*(left?.7:0)}
}
const powerOf=(p,g,ok)=>N.effectsOf(p,g.hq,ok).reduce((n,e)=>n+e.power,0)
const best=s=>{let b;for(const p of combinations(s.current))for(const cash of canCash({teams:[],...s.g,...s.g.fresh},p[0])?[false,true]:[false]){const x=value(s,p,cash);if(x&&(!b||x.v>b.v))b=x}return b}
const worth={personalBrand:.7,underdog:.7,masterDebater:.8,campaignManager:.6}
/** What each shopper reaches for first. */
const shop={random:(o,n)=>o[n%o.length],
 perks:o=>o.filter(x=>x.o.kind==='perk').sort((a,b)=>(worth[b.o.id]??1)*(b.o.price)-(worth[a.o.id]??1)*a.o.price)[0]??o.find(x=>x.o.kind==='advantage'),
 useful:o=>o.filter(x=>['localHero','volunteerNetwork','earlyRiser','grassroots','emergencyTeam','crisis','bus','endorsement'].includes(x.o.id)).sort((a,b)=>a.o.price-b.o.price)[0]??o.filter(x=>x.o.id==='forum'||x.o.id==='union'||x.o.id==='rally')[0]}
const days={},named=new Set((await import('./newRules.ts')).order),bought={},seen={},used={},sum={}
function campaign(place,seed,mode){
 const sites=localSites(place),lean=leanFor(place,seed);let save={...begin(seed,leadersOf(place)[0],homes[place]),experiment:true,rules:'new',...(mode==='decisions'?{}:{office:[],...(process.env.DECK?{deck:true}:{})})};let later;const look=()=>play(save,sites,lean,later)
 for(let guard=0;guard<400;guard++){
  let s=look()
  if(s.pending){save=reply(save,sites,1,lean,later);continue}
  if(s.officeDue){
   if(s.officeDue.exchange){const o=s.officeDue,k=(o.day-1)/2,v=save.office.slice(),best=mode==='nothing'?-1:o.exchange.findIndex(x=>!/links$/.test(x.why));v[k]=[act(o,{type:'exchange',pick:best})];save={...save,office:v};continue}
   const o=s.officeDue,k=(o.day-1)/2,send=m=>{const v=save.office.slice();v[k]=[...(v[k]??[]),act(o,m)];save={...save,office:v}}
   const can=o.stock.map((x,j)=>({o:x,j})).filter(x=>'id' in x.o&&!buyBlock(o,x.o))
   if(mode==='useful'&&!o.visitBuys.length)for(const x of o.stock){(seen[x.id]??=[0,0])[0]++;if(!buyBlock(o,x))seen[x.id][1]++}
   const x=mode==='nothing'||!can.length?undefined:shop[mode](can,seed+o.revision)
   if(x){(bought[mode]??={})[x.o.id]=(bought[mode][x.o.id]??0)+1;send({type:'buy',slot:x.j})}else send({type:'next'});continue
  }
  if(s.htvDue){const who=whoOf(place),me=who?.me??0;save={...save,htv:{...(who?{who}:{}),deal:'open',o:honour('open',defaults[me],who),follow:followFrom(s.g.standing,areasOf(place)?.areas.length??0)}};later=table(place,swingOf(seed),overrides(save.htv,defaults,rivalReply(seed,'open',who)));continue}
  const i=s.history.length;if(i===DAYS)return s
  let b=best(s),queued
  days[mode]??=[0,0,0];days[mode][0]++;days[mode][1]+=Number(named.has(b.a.pair.name));days[mode][2]+=Number(combinations(s.current).some(p=>named.has(assess(s.g,p,s.previous).pair.name)&&assess(s.g,p,s.previous).cost<=s.stamina))
  if(mode==='decisions'){
   // The old tab: the best everyday spend for this plan, when it can afford one.
   const c=localChoices(s.pp,s.g.tracks,i+1,s.g.rivalPressure,b.p[1],b.a.covered,false,planFlags(s.g,b.p,s.previous,place)).filter(c=>!c.reason&&['doorknock','release','standby','barbecue','phonebank','postal'].includes(c.id)).sort((x,y)=>Number(y.id==='postal')-Number(x.id==='postal')||x.cost-y.cost)[0];queued=c?.id
  }else if(mode!=='nothing'){
   const h=s.g.hq;let top=b.v+3,pickUse
   for(const o of h.office.reserves)for(const [row,c] of o.id==='lateChange'?[[1,s.current[1].find(c=>c!==b.p[1])],[2,s.current[2].find(c=>c!==b.p[2])]]:[[undefined,undefined]]){
    if(o.id==='internalPolling'||E.useBlock(h,o.id,{turn:i+1,hand:s.current,tracks:s.g.tracks,card:c,due:s.due===i+1||!!s.promise,low:s.g.tracks.support<=33}))continue
    const use={id:o.id,uid:o.uid,...(row?{row,card:dealtId(c)}:{})},t=play({...save,use},sites,lean,later),n=best(t);if(n&&n.v>top){top=n.v;pickUse={use,n}}
   }
   if(pickUse){save={...save,use:pickUse.use};b=pickUse.n;used[pickUse.use.id]=(used[pickUse.use.id]??0)+1}
  }
  let keep
  if(process.env.PLAN&&s.g.hq?.deck&&!save.use&&i<DAYS-1){
   // Hold half of a special pair when the other half comes off the pile tomorrow, or when it is already pinned.
   const h=s.g.hq,none=[null,null,null]
   const next=[0,1,2].map(row=>nextUp(h.today,row,1,i+2).map(typeOf)[0]);keep=none.slice()
   for(const [x,y,rx,ry] of halves)for(const [mine,other,r,o] of [[x,y,rx,ry],[y,x,ry,rx]]){
    const j=s.current[r].findIndex(c=>c.id===mine&&c.id!==b.p[r].id&&!holdBlock(c,i));if(j<0||keep[r])continue
    const k=s.current[o].findIndex(c=>c.id===other&&c.id!==b.p[o].id&&!holdBlock(c,i))
    if(next[o]===other||k>=0){keep[r]={slot:j,id:mine,name:s.current[r][j].name};if(next[o]!==other&&!keep[o])keep[o]={slot:k,id:other,name:s.current[o][k].name}}
   }
  }
  if(process.env.PICKS){const fits=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina),week=i<7?0:i<14?1:2;for(const c of new Set(fits.flat().map(c=>c.id))){const x=picks[c]??=[0,0,0,0,0,0,0];x[0]++;x[4+week]+=Number(b.p.some(z=>z.id===c));if(b.p.some(z=>z.id===c)){x[1]++;const e=N.effectsOf(b.p,s.g.hq??{unity:50,support:50},true).find(e=>e.id===c);if(e&&!e.unity&&!e.support&&!e.power)x[2]++}}}
  save=commit(queued?{...save,queued}:save,b.p,keep,undefined,undefined,b.cash)
 }
 throw Error('stuck')
}
// EACH=1 gives one perk from day 1 and buys nothing else, on matched seeds, to see what it is worth by itself.
if(process.env.EACH){
 const {trial}=await import('./office.ts'),{perks}=await import('./officeStock.ts'),base={},from=Number(process.env.FROM??0),run=(place,seed)=>{const s=campaign(place,seed,'nothing');return [s.stake.s,s.g.tracks.unity,s.g.tracks.support]}
 const ids=(process.env.ONLY?.split(',')??perks.map(p=>p.id)),each=(id,f)=>{const t=[0,0,0,0];for(const place of places)for(let seed=from;seed<from+seeds;seed++){const x=run(place,seed);if(!f)base[place+seed]=x;else{const b=base[place+seed];t[0]+=x[0]-b[0];t[1]+=x[1]-b[1];t[2]+=x[2]-b[2];t[3]+=(x[0]-b[0])**2}}const n=places.length*seeds;return [...t.slice(0,3).map(x=>x/n),Math.sqrt(t[3]/n/n)]}
 each('',false);for(const id of ids){trial.perks=id.split('+');const [v,u,c,e]=each(id,true);console.log(id.padEnd(18),(v>=0?'+':'')+v.toFixed(2),'±'+(2*e).toFixed(2),'share | unity',u.toFixed(1),'support',c.toFixed(1))}
 process.exit()
}
if(process.env.PICKS){for(const place of places)for(let seed=Number(process.env.FROM??0);seed<Number(process.env.FROM??0)+seeds;seed++){const s=campaign(place,seed,'nothing');for(const k of ['share','unity','support','pp'])sum[k]=(sum[k]??0)+{share:s.stake.s,unity:s.g.tracks.unity,support:s.g.tracks.support,pp:s.pp.balance}[k]/seeds/places.length}
 console.log(sum);for(const [id,x] of Object.entries(picks).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0]))console.log((N.everyday.has(id)?'* ':'  ')+id.padEnd(12),'afforded',x[0],'played',(100*x[1]/x[0]).toFixed(0)+'%','weeks',x.slice(4).join('/'));process.exit()}
console.log('seat | mode | mean share | held % | unity | support | perks bought | PP left')
for(const place of places)for(const mode of ['nothing','decisions','random','perks','useful']){
 const t=[0,0,0,0,0,0];for(let seed=0;seed<seeds;seed++){const s=campaign(place,seed,mode);t[0]+=s.stake.s;t[1]+=Number(s.stake.s>50);t[2]+=s.g.tracks.unity;t[3]+=s.g.tracks.support;t[4]+=s.g.hq?.office.bought.length??0;t[5]+=s.pp.balance}
 const m=t.map(x=>x/seeds);(sum[mode]??=[]).push(m[0]);console.log(place,'|',mode,'|',m[0].toFixed(2),'|',(100*m[1]).toFixed(0),'|',m[2].toFixed(0),'|',m[3].toFixed(0),'|',m[4].toFixed(1),'|',m[5].toFixed(0))
}
console.log(Object.entries(sum).map(([k,a])=>k+' '+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2)).join(' · '))
console.log('Advantages used',JSON.stringify(used))
for(const [k,[n,a,b]] of Object.entries(days))console.log(k,'special pair played on',(100*a/n).toFixed(0)+'% of days, affordable on',(100*b/n).toFixed(0)+'%')
