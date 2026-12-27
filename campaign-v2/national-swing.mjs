// How far a national campaign moves the House, against real Australian campaigns (BALANCE-B2).
// Usage: node --experimental-strip-types national-swing.mjs <seeds> ['{"size":2}']. RULES=new plays the new card rules. OFFICE=open visits Campaign HQ and buys nothing, OFFICE=shop buys perks first. DECK=1 plays from the finite deck. DECIDE=1 spends on the old Decisions instead.
import './beta-env.mjs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const {leadership,terms}=await import('./leadership.ts')
const {itinerary}=await import('./tour.ts')
const {combinations,dealtId}=await import('./hand.ts')
const {DAYS}=await import('./days.ts')
const {roll}=await import('./trail.ts')
const {act,buyBlock,trial}=await import('./office.ts')
// PERK=a+b starts every campaign with those perks, to see what they are worth. Use it with OFFICE=open.
if(process.env.PERK)trial.perks=process.env.PERK.split('+')
const {useBlock}=await import('./officeEffects.ts')
const {nationalChoices,adTargets}=await import('./nationalDecisions.ts')
const {funds}=await import('./leadership.ts')
if(process.env.OLD)(await import('./deck.ts')).trialDeck.batches=Number(process.env.OLD)
if(process.env.TOP)(await import('./deck.ts')).trialDeck.top=process.env.TOP
const bought={}
const {swings}=await import('./voting.ts')
const {seatTargets}=await import('./house.ts')
if(process.env.EASE)(await import('./newRulesNational.ts')).national.deckEase=Number(process.env.EASE)
const seeds=Number(process.argv[2]??10),from=Number(process.env.FROM??0);Object.assign(swings,JSON.parse(process.argv[3]??'{}'))
const EV=process.env.EVENTS,Q=EV?await import('./nationalEvents.ts'):undefined,share={'Inner Metro':.29,'Outer Metro':.3,Provincial:.16,Rural:.25,NSW:.31,VIC:.25,QLD:.2,WA:.11,SA:.07,TAS:.03,ACT:.02,NT:.01}
// EVENTS=random answers anything, bold takes the biggest swing, careful looks after Unity and Confidence, smart weighs both. The debate follows the word from the other camp, except random.
const reply=s=>{const k=Q.eventAt(s.asking.turn),list=(run.save.answers??[]).slice(),got=list[k]??[];let pick
 if(s.asking.kind==='debate'){const names=Object.keys(Q.styles),r=s.asking.rounds[s.asking.picks.length];pick=EV==='random'?Math.floor(roll(run.save.seed,'ev'+got.length,k)*3):names.findIndex(n=>Q.styles[n].beats===r.hint)}
 else{const o=s.asking.question.options.map((a,j)=>({j,a,v:(a.national??0)+Object.entries(a.swing).reduce((n,[w,x])=>n+x*share[w],0)})).filter(x=>!Q.answerBlock(x.a,s.asking.power)),soft=a=>(a.unity??0)+(a.confidence??0)+.3*(a.power??0),val={bold:x=>x.v,careful:x=>soft(x.a)+x.v,smart:x=>x.v+.012*soft(x.a),random:x=>roll(run.save.seed,'ev'+x.j,k)}[EV];pick=o.sort((a,b)=>val(b)-val(a))[0].j}
 list[k]=[...got,pick];run.save.answers=Array.from({length:list.length},(_,j)=>list[j]??[]);return run(run.save)}
const run=s=>{run.save=s;let r=leadership(s,data,engine.count);if(r.asking)r=reply(r);return r}
/** Strong play takes the best visible plan each day, middling one from the middle, weak the worst. Random picks any. Nobody sees a roll. */
const pick=process.env.PERK!==undefined?{strong:p=>p[0]}:{strong:p=>p[0],middling:p=>p[p.length>>1],random:(p,s,i)=>p[Math.floor(roll(s,'swing',i)*p.length)],weak:p=>p.at(-1)}
const q=(a,f)=>a[Math.min(a.length-1,Math.max(0,Math.round(f*(a.length-1))))]
// TALKS=1 adds how often the result is hung, and how four ways of talking to the crossbench end.
const {talks:hold}=await import('./negotiation.ts'),{formation}=await import('./wikiStory.js'),talked={}
const policies={block:(o,t)=>o.find(x=>x[2].key===t.next)??o[0],full:o=>o.find(x=>x[1])??o[0],half:o=>o.find(x=>!x[1])??o[0],random:(o,t,k)=>o[Math.floor(roll(t.budget,'rt'+t.you,k)*o.length)]}
function tryTalks(st,save,party,name){
 const x=talked[name]??={runs:0,hung:0,offered:0,article:0,nights:0,win:{}};x.runs++;if(st.result.government)return;x.hung++;if(!st.talks)return;x.offered++
 x.article+=formation(st.result.rows,st.result.tpp,save.seed).g===(party==='ALP'?0:1)
 for(const [k,choose] of Object.entries(policies)){let m=[],t=st.talks
  while(!t.plan){const o=t.groups.filter(g=>!g.fate&&g.willing).flatMap(g=>[[g.key,true,g,g.price],...(g.half?[[g.key,false,g,g.half.price]]:[])]).filter(o=>o[3]<=t.left).sort((a,b)=>b[2].seats.length/b[3]-a[2].seats.length/a[3]);const o1=choose(o,t,m.length);m=[...m,[o1[0],o1[1]]];t=hold(st.result.rows,save.seed,party,st.tracks.unity,m)}
  x.win[k]=(x.win[k]??0)+(t.plan.g===(party==='ALP'?0:1));if(k==='block')x.nights+=m.length}
}
for(const [name,choose] of Object.entries(pick)){
 const all=[],goals={},vote=[],each={},sides={}
 for(const party of ['ALP','COA'])for(const scenario of ['blues','recovers','rebirth'])for(let seed=from;seed<from+seeds;seed++){
  const save={experiment:true,party,scenario,seed,orders:[],...(process.env.RULES==='new'?{rules:'new',...(process.env.OFFICE?{office:[],...(process.env.DECK?{deck:true}:{})}:{}),...(EV?{events:true}:{})}:{})};let st=run(save);const go=m=>{const o=st.officeDue,k=(o.day-1)/2;save.office[k]=[...(save.office[k]??[]),act(o,m)];st=run(save)}
  for(let i=0;i<DAYS;i++){
   while(st.officeDue){
    if(st.officeDue.exchange){go({type:'exchange',pick:process.env.OFFICE==='shop'?st.officeDue.exchange.findIndex(x=>!/links$/.test(x.why)):-1});continue}
    const o=st.officeDue,k=process.env.OFFICE==='shop'?o.stock.map((x,j)=>({x,j})).filter(({x})=>'id' in x&&!buyBlock(o,x)&&(x.kind!=='booking'||o.pp>=60)).sort((a,b)=>Number(b.x.kind==='perk')-Number(a.x.kind==='perk')||b.x.price-a.x.price)[0]:undefined
    if(k){bought[k.x.id]=(bought[k.x.id]??0)+1;go({type:'buy',slot:k.j})}else go({type:'next'})
   }
   let use
   for(const o of st.hq?.office.reserves??[])if(!use&&['emergencyTeam','crisis','bus','endorsement','intervention'].includes(o.id)&&!useBlock(st.hq,o.id,{turn:i+1,hand:st.tour.hand,tracks:st.tracks,due:false,low:false})&&(o.id!=='intervention'||st.tracks.unity<=45&&st.tracks.support>=45)){use={id:o.id,uid:o.uid};save.use=use;st=run(save)}
   const {tour,result,desk,standing}=st
   const plans=combinations(tour.hand).flatMap(p=>{
    const t=itinerary(tour,result,desk,p);if(t.spent>tour.stamina)return []
    const row=result.rows.find(r=>r.name===p[0].name),a=terms(party,desk,i+1,{seat:row.name,action:t.action},t,standing[row.state]??0),due=tour.hearing
    return [{t,seat:row.name,score:a.gain-(a.gain+a.loss)*a.risk/100+22*(t.pitch+a.cost)*(1-a.risk/100)-Math.min(12,row.margin)*2+(i<DAYS-1?3*(t.next-10):0)+(due&&row.state===due.state&&['listen','forum'].includes(p[1].id)?40:0)}]
   }).sort((a,b)=>b.score-a.score)
   const {t,seat}=choose(plans,seed,i);let spend={}
   if(process.env.DECIDE){const spare=funds(desk)-terms(party,desk,i+1,{seat,action:t.action},t,0).cost,ads=adTargets(result,seat),c=nationalChoices(st.pp,st.tracks,i+1,spare,false,{planned:true,spare,early:false,state:'',ads,tours:[]}).filter(c=>!c.reason&&['debate','preferences','adbuy'].includes(c.id)).sort((a,b)=>b.cost-a.cost)[0];if(c)spend={decision:c.id,...(c.id==='adbuy'?{target:ads.sort((a,b)=>result.rows.find(r=>r.name===a).margin-result.rows.find(r=>r.name===b).margin)[0]}:{})}}
   delete save.use;save.orders.push({seat,action:t.action,play:{...(use?{use}:{}),...spend,ids:t.cards.map(dealtId)}});st=run(save)
  }
  if(process.env.TALKS)tryTalks(st,save,party,name);
  for(const r of st.reports){const me=party==='ALP'?r.labor:r.coalition,it=party==='ALP'?r.coalition:r.labor;for(const [k,m] of [['me '+party,me],['rival of '+party,it]]){const x=sides[k]??=[0,0,0,0,0];x[0]++;x[1]+=m.pitch;x[2]+=m.cost;x[3]+=m.backfire;x[4]+=m.effect}}
  const gone=st.tracks;(sides.unity??=[0,0])[0]++;sides.unity[1]+=gone.unity;(sides.confidence??=[0,0])[0]++;sides.confidence[1]+=gone.support;const d=st.result.tally[party]-st.polls[0].tally[party];all.push(d);(goals[party+' '+scenario]??=[]).push(st.result.tally[party]>=seatTargets[scenario][party].seats?100:0);(each[party+' '+scenario]??=[]).push(d);vote.push((st.result.tpp-st.polls[0].tpp)*(party==='ALP'?1:-1))
 }
 all.sort((a,b)=>a-b);vote.sort((a,b)=>a-b);const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
 console.log(name.padEnd(9),'seats mean',mean(all).toFixed(1).padStart(5),' 5–95%',q(all,.05),'to',q(all,.95),' range',all[0],'to',all.at(-1),' | 2PP mean',mean(vote).toFixed(1),' 5–95%',q(vote,.05).toFixed(1),'to',q(vote,.95).toFixed(1),'|',Object.entries(each).map(([k,a])=>k+' '+mean(a).toFixed(0)).join(', '))
 if(process.env.GOALS)console.log('    goal reached %',Object.entries(goals).map(([k,a])=>k+' '+mean(a).toFixed(0)).join(', '))
 if(process.env.WHY)for(const [k,x] of Object.entries(sides))x.length===2?console.log('   ',k,(x[1]/x[0]).toFixed(0)):console.log('   ',k.padEnd(14),'pitch',(x[1]/x[0]).toFixed(2),'cost',(x[2]/x[0]).toFixed(2),'backfire',(100*x[3]/x[0]).toFixed(0)+'%','effect',(x[4]/x[0]).toFixed(0))
}
if(process.env.OFFICE==='shop')console.log('bought',JSON.stringify(bought))

if(process.env.TALKS)console.log(JSON.stringify(talked,null,1))
