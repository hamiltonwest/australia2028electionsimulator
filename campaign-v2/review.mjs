// B3 and B4: how players of different skill get on, on matched seeds, and what happens when Unity or Support runs low. Scripts, not people.
// node --experimental-strip-types review.mjs 100 [seats]    FROM=5000 plays held-out seeds. TOP=common, OLD=0 change the deck as in office-balance.mjs.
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
const {assignCrew}=await import('./localDecisions.ts'),{handSlots}=await import('./attributes.ts'),{pay}=await import('./newRules.ts')
const seeds=Number(process.argv[2]??30),places=(process.argv[3]??'Corio,Dickson,Bradfield,Ryan').split(','),from=Number(process.env.FROM??0)
const value=(s,p,cash)=>{
 const {g,previous,stamina,due,promise}=s,i=s.history.length,left=DAYS-1-i,a=assess(g,p,previous,undefined,false,cash);if(a.cost>stamina)return
 const future=hearing(i+1,due,p[1])
 const val=ok=>{const m=leaves(g,p,a,ok),t=previewEffects(g.tracks,p,previous,future,undefined,false,false,m.unity,purchases(g,p,a,future.support===10))[ok?'success':'backfire'].after
  return a.swing(ok)/.6+Math.min(left,8)*.5*m.standing.reduce((x,y)=>x+y,0)+(left?10:0)*m.teams.filter(Boolean).length+(m.story>i+1?5:0)+(left?.25*(Math.min(t.unity,75)+Math.min(t.support,75)):0)}
 return {p,cash,a,v:a.odds/100*val(true)+(1-a.odds/100)*val(false)+(isForum(p[1])&&(due||promise)?20:0)+(left?(a.next-10)*2:0)+(left&&g.hq?.4*(a.odds/100*powerOf(p,g,true)+(1-a.odds/100)*powerOf(p,g,false))*Math.min(1,(100-(s.pp?.balance??0))/15):0)-a.nextPressure*(left?.7:0)}
}
const powerOf=(p,g,ok)=>N.effectsOf(p,g.hq,ok).reduce((n,e)=>n+e.power,0)
const best=s=>{let b;for(const p of combinations(s.current))for(const cash of canCash({teams:[],...s.g,...s.g.fresh},p[0])?[false,true]:[false]){const x=value(s,p,cash);if(x&&(!b||x.v>b.v))b=x}return b}
const after=(s,p,a)=>{const i=s.history.length,f=hearing(i+1,s.due,p[1]),x=ok=>previewEffects(s.g.tracks,p,s.previous,f,undefined,false,false,leaves(s.g,p,a,ok).unity,purchases(s.g,p,a,f.support===10))[ok?'success':'backfire'].after;return [x(true),x(false)]}
const roll=(seed,i,n)=>{let x=(seed*7919+i*104729+13)>>>0;x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;return (x>>>0)%n}
const reach=p=>p.reduce((n,c)=>n+(c.meeting?0:c.reach),0),count=(p,t)=>p.filter(c=>!c.meeting&&c.tag===t).length
/** What it expects today, with the risk and what the rival gains. Nothing about tomorrow. */
const today=({a})=>a.odds/100*a.swing(true)+(1-a.odds/100)*a.swing(false)-a.nextPressure*.5
const top=(list,f)=>list.reduce((x,y)=>f(y)>f(x)?y:x)
const policies={
 random:(s,l,seed)=>l[roll(seed,s.history.length,l.length)],
 biggest:(s,l)=>top(l,x=>reach(x.p)),
 matcher:(s,l)=>top(l,x=>100*pay(x.p).links.filter(Boolean).length+reach(x.p)),
 today:(s,l)=>top(l,today),
 planner:(s,l)=>top(l,x=>value(s,x.p,false)?.v??-1e9),
 field:(s,l)=>top(l,x=>8*count(x.p,'local')+today(x)),
 media:(s,l)=>top(l,x=>8*count(x.p,'media')+today(x)),
 defence:(s,l)=>top(l,x=>15*Number(x.a.covered)+today(x)),
 organiser:(s,l)=>top(l,x=>{const [g,b]=after(s,x.p,x.a),q=x.a.odds/100,t=k=>q*g[k]+(1-q)*b[k];return today(x)+.6*(Math.min(t('unity'),70)+Math.min(t('support'),70))})
}
/** Step past press questions and the office to the next morning. */
const morning=(save,sites,lean,later)=>{for(let k=0;k<30;k++){const s=play(save,sites,lean,later);if(s.pending)save=reply(save,sites,1,lean,later);else if(s.officeDue){const o=s.officeDue,j=(o.day-1)/2,v=save.office.slice();v[j]=[...(v[j]??[]),act(o,o.exchange?{type:'exchange',pick:-1}:{type:'next'})];save={...save,office:v}}else return s}}
/** The planner: its best six days, each with every pin worth keeping, judged with tomorrow's hand. It sees tomorrow's cards, as the deck shows a player, but never whether today's roll lands. */
function twoDays(s,list,save,sites,lean,later){
 const i=s.history.length,v=x=>value(s,x.p,false)?.v??-1e9,short=list.slice().sort((a,b)=>v(b)-v(a)).slice(0,6);if(i>=DAYS-1||s.htvDue)return {pick:short[0]}
 let win
 for(const x of short){
  const pins=[[null,null,null]];for(const row of [0,1,2])s.current[row].forEach((c,j)=>{if(c.id!==x.p[row].id&&c.reach>=12&&!holdBlock(c,i)){const k=[null,null,null];k[row]={slot:j,id:c.id,name:c.name};pins.push(k)}})
  for(const keep of pins.slice(0,4)){
   let t;try{t=morning(commit(save,x.p,keep),sites,lean,later)}catch{continue}
   const best=t?.current?Math.max(...combinations(t.current).map(p=>({p,a:assess(t.g,p,t.previous)})).filter(y=>y.a.cost<=t.stamina).map(today)):0,score=v(x)+.8*best
   if(!win||score>win.score)win={score,pick:x,keep}
  }
 }
 return win??{pick:short[0]}
}
const low={},plans={}
function campaign(place,seed,name){
 const sites=localSites(place),lean=leanFor(place,seed);let save={...begin(seed,leadersOf(place)[0],homes[place]),experiment:true,rules:'new',office:[],deck:true},later;const L=low[name]??={days:0,one:0,run4:0,spell:0,U:[0,0,0,0,0],S:[0,0,0,0,0],both:0,stuck:0,edge:[0,0]};let streak=0,was
 for(let guard=0;guard<400;guard++){
  const s=play(save,sites,lean,later)
  if(s.pending){save=reply(save,sites,1,lean,later);continue}
  if(s.officeDue){const o=s.officeDue,k=(o.day-1)/2,v=save.office.slice();v[k]=[...(v[k]??[]),act(o,o.exchange?{type:'exchange',pick:-1}:{type:'next'})];save={...save,office:v};continue}
  if(s.htvDue){const who=whoOf(place),me=who?.me??0;save={...save,htv:{...(who?{who}:{}),deal:'open',o:honour('open',defaults[me],who),follow:followFrom(s.g.standing,areasOf(place)?.areas.length??0)}};later=table(place,swingOf(seed),overrides(save.htv,defaults,rivalReply(seed,'open',who)));continue}
  const i=s.history.length,t=s.g.tracks
  if(was)for(const [k,row] of [['unity','U'],['support','S']])if(was[k])L[row][4]+=Number(t[k]>33)
  if(i===DAYS)return s
  const all=(hand,action)=>combinations(hand).map(p=>({p,a:assess(s.g,p,s.previous,action)})).filter(x=>x.a.cost<=s.stamina),meets=!localChoices(s.pp,t,i+1,s.g.rivalPressure).find(c=>c.id==='meeting').reason,rally=meets&&!['random','biggest'].includes(name),list=rally?all(assignCrew(s.current,'meeting'),'meeting'):all(s.current);if(!list.length){L.stuck++;throw Error('no legal plan '+place+seed)}
  const plan=name==='planner'&&!rally?twoDays(s,list,save,sites,lean,later):undefined,pick=plan?.pick??policies[name](s,list,seed);L.days++;const one=handSlots(t).every(n=>n===1);L.one+=Number(one);streak=one?streak+1:0;if(streak===4)L.run4++;L.spell=Math.max(L.spell,streak)
  was={};if(t.unity<=33&&t.support<=33)L.both++
  for(const [k,row] of [['unity','U'],['support','S']])if(t[k]<=33&&i<DAYS-1){
   const free=k==='unity'&&meets,lifts=x=>after(s,x.p,x.a)[0][k]>t[k]+4,legal=free||list.some(lifts),back=free&&t[k]+15>33||list.some(x=>after(s,x.p,x.a)[0][k]>33);L[row][0]++;L[row][1]+=Number(legal);L[row][2]+=Number(back);const took=free&&rally||lifts(pick);L[row][3]+=Number(took);if(took)was[k]=true
  }
  // A real choice: another plan with at least two different cards, within 5 of the best expected day. One link is worth about 5.
  const best=top(list,today),near=list.filter(x=>today(x)>=today(best)-5&&x.p.filter((c,j)=>c.id===best.p[j].id&&c.name===best.p[j].name).length<2);(plans[name]??=[0,0])[0]++;plans[name][1]+=Number(near.length>0)
  save=commit(rally?{...save,queued:'meeting'}:save,pick.p,plan?.keep)
 }
 throw Error('stuck')
}
const out={},n=places.length*seeds
for(const name of process.env.ONLY?.split(',')??Object.keys(policies)){out[name]={};for(const place of places)for(let seed=from;seed<from+seeds;seed++)out[name][place+seed]=campaign(place,seed,name).stake.s}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,boot=d=>{const m=[];for(let b=0;b<400;b++){let x=0;for(let k=0;k<d.length;k++)x+=d[roll(b*31+7,k,d.length)];m.push(x/d.length)}m.sort((x,y)=>x-y);return '['+m[10].toFixed(2)+', '+m[389].toFixed(2)+']'}
console.log('policy | mean share | wins | '+places.map(p=>p+' wins').join(' | ')+' | against random, 95% interval | two good plans')
for(const [name,r] of Object.entries(out)){const v=Object.values(r),d=Object.keys(r).map(k=>r[k]-out.random[k]);console.log(name.padEnd(9),'|',mean(v).toFixed(2),'|',Math.round(100*mean(v.map(x=>Number(x>50))))+'%','|',places.map(p=>Math.round(100*mean(Object.entries(r).filter(([k])=>k.startsWith(p)).map(([,x])=>Number(x>50))))+'%').join(' | '),'|',mean(d).toFixed(2),boot(d),'|',Math.round(100*plans[name][1]/plans[name][0])+'%')}
for(const pl of [undefined,...places]){const pd=Object.keys(out.planner).filter(k=>!pl||k.startsWith(pl)).map(k=>out.planner[k]-out.today[k]);console.log('planner over today',pl??'all',mean(pd).toFixed(2),boot(pd))}
console.log('\nlow tracks: days at 33 or less | a legal plan lifts it | gets back above 33 in one good day | the policy took one | it was above 33 next morning')
for(const [name,L] of Object.entries(low))for(const [row,k] of [['U','Unity'],['S','Support']]){const [d,l,b,t,e]=L[row],pc=(x,y)=>y?Math.round(100*x/y)+'%':'–';console.log(name.padEnd(9),k.padEnd(8),(100*d/L.days).toFixed(1)+'% of days','|',pc(l,d),'|',pc(b,d),'|',pc(t,d),'|',pc(e,t))}
console.log('\nboth low, one Diary and one Crew, four such days running (campaigns), longest');for(const [name,L] of Object.entries(low))console.log(name.padEnd(9),(100*L.both/L.days).toFixed(1)+'%',(100*L.one/L.days).toFixed(1)+'%',(100*L.run4/n).toFixed(1)+'%',L.spell)
