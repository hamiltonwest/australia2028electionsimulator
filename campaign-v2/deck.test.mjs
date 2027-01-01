// C3: finite decks. Every copy is always in exactly one place, and the next card shown is the next card dealt.
import './beta-env.mjs'
import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {few,inFull} from './quick.mjs'
const {assess,begin,commit,play,reply}=await import('./cardRun.ts')
const D=await import('./deck.ts')
const E=await import('./officeEffects.ts')
const {combinations,dealtId,holdBlock,isForum}=await import('./hand.ts')
const {voteDay}=await import('./voting.ts')
const {act,buyBlock,enter,campaignOffice,plainDay,step}=await import('./office.ts')
const {bookings}=await import('./officeStock.ts')
const {localSites}=await import('./places.ts')
const {homes,leadersOf}=await import('./progress.ts')
const {roll}=await import('./trail.ts')
const {DAYS}=await import('./days.ts')
const sites=localSites('Corio'),all=d=>[0,1,2].map(r=>D.copiesOf(d,r).sort())
const whole=(d,want)=>{const now=all(d);assert.deepEqual(now,want);for(const r of now)assert.equal(new Set(r).size,D.SIZE)}
/** One run of the deck by itself, with random pins, promises, bookings, redraws and Advantages. */
function deckRun(seed,vote){
 let d=D.newDeck(seed),want=all(d),carry=[null,null,null],booked,reserve,n=0,ask,flip=false;const r=k=>roll(seed,'deck-test-'+k,n++),stats={right:0,shown:0,cheap:0,cycles:0}
 for(let turn=1;turn<=DAYS;turn++){
  const slots=[1+Math.floor(r('d')*3),1+Math.floor(r('c')*3)],x={seed,turn,stamina:7+Math.floor(r('s')*7),slots:ask?.slots??slots,vote:vote(seed,turn),rival:'Rival Town',names:sites,carry,due:ask?.due??false,low:ask?.low??false,booked,reserve,redraw:r('redraw')<.12}
  const {hand,deck}=D.dealDay(d,x);assert.deepEqual(D.dealDay(d,x).hand,hand);whole(deck,want);whole(d,want)
  assert.deepEqual(hand.map(h=>h.length),[3,...x.slots])
  for(const row of hand)assert.equal(new Set(row.map(c=>c.id)).size,row.length,'two alike')
  if(x.due)assert.ok(hand[1].some(isForum)||carry[1]&&x.slots[0]===1);if(x.low)assert.ok(hand[1].some(c=>c.id==='listen')||carry[1]&&x.slots[0]===1)
  if(booked&&!x.redraw)assert.equal(hand.flat().filter(c=>c.id===booked).length,1);if(turn===DAYS)assert.ok(hand.flat().every(c=>c.next<=0||c.kept||c.carried))
  carry.forEach((c,k)=>{if(c)assert.ok(hand[k].some(z=>z.copy===c.card.copy&&z.carried))})
  if(ask&&!x.redraw)ask.next.forEach((id,k)=>{if(!id)return;stats.shown++;const swapped=hand[k].some(c=>c.kept==='Swapped in to fit your stamina');if(swapped)stats.cheap++;else assert.ok(hand[k].some(c=>c.id===id),'promised '+id);stats.right+=Number(hand[k].some(c=>c.id===id))})
  if(hand.flat().filter(c=>c.copy).length&&turn===DAYS)break
  carry=hand.map((row,k)=>{const j=row.findIndex(c=>c.copy&&!holdBlock(c,turn-1));return j>=0&&r('pin')<.3?{slot:j,card:E.plainCard(row[j])}:null})
  d=D.endDay(deck,carry,turn,{flip:r('flip')<.1});whole(d,want)
  if(D.exchangeNights.includes(turn)){
   const offers=D.exchangeOffers(d,seed,turn,bookings);assert.equal(offers.length,3);const pick=offers[Math.floor(r('swap')*4)]
   for(const o of offers){const next=D.applySwap(d,o,turn),ids=D.copiesOf(next,o.row).map(D.typeOf),cards=ids.map(id=>D.types[o.row].find(c=>c.id===id));assert.ok(cards.filter(c=>c.cost<=2).length>=4);if(o.row===1)assert.ok(cards.filter(isForum).length>=2);assert.ok(!carry[o.row]||carry[o.row].card.copy!==o.out);assert.deepEqual(D.goneFrom(next,bookings),o.gone)}
   if(pick){d=D.applySwap(d,pick,turn);want=all(d)}
  }
  // Tomorrow's facts, and what the screen would show before it is dealt.
  const next=[1+Math.floor(r('d')*3),1+Math.floor(r('c')*3)],due=r('due')<.15,low=next[0]===1;booked=undefined;reserve=false
  const legal=bookings.filter(b=>D.inPile(d,b.row,b.id)&&!carry[b.row]);if(r('book')<.25&&legal.length&&next[1]>1&&next[0]>1&&!due)booked=legal[Math.floor(r('which')*legal.length)].id
  const free=[3-vote(seed,turn+1).polls-Number(!!carry[0]&&!carry[0].card.poll),next[0]-Number(!!carry[1])-Number(due||low)-Number(bookings.find(b=>b.id===booked)?.row===1),next[1]-Number(!!carry[2])-Number(bookings.find(b=>b.id===booked)?.row===2)]
  const own=k=>[...(carry[k]?[carry[k].card.id]:[]),...(k===1&&due&&!low?['forum']:[]),...(k===1&&low?['listen']:[]),...(bookings.find(b=>b.id===booked)?.row===k?[booked]:[])]
  // A rival never stands at Headquarters, so with one ordinary stop left the second card can come first.
  ask={slots:next,due,low,next:[0,1,2].map(k=>{if(free[k]<1||k===1&&carry[1]&&(due||low))return;const [c]=D.nextUp(d,k,1,turn+1,own(k));return c&&!(k===0&&D.typeOf(c)==='hq'&&free[0]<2)?D.typeOf(c):undefined})}
 }
 stats.cycles=d.piles.reduce((t,p)=>t+p.cycle,0);return stats
}
test('1,000 runs a role: no copy is lost or doubled, and the next card shown is the next card dealt',()=>{
 for(const [role,vote,from] of [['candidate',(s,t)=>voteDay(s,t,sites),0],['leader',(s,t)=>voteDay(s,t),5000]]){
  const t={right:0,shown:0,cheap:0,cycles:0};for(let seed=0;seed<few(1000,100);seed++){const s=deckRun(from+seed,vote);for(const k in t)t[k]+=s[k]}
  inFull(()=>{assert.ok(t.right/t.shown>.985,role+' '+JSON.stringify(t));assert.ok(t.cycles>1000)})
 }
})
test('the opening deck keeps the promises in the brief',()=>{
 const d=D.newDeck(5);for(const row of [0,1,2]){
  const cards=D.copiesOf(d,row).map(c=>D.cardOf(row,c));assert.equal(cards.length,20);assert.ok(cards.filter(c=>c.cost<=2).length>=4)
  for(const t of ['local','media'])assert.ok(cards.filter(c=>c.tag===t).length>=3,row+t);for(const id of D.core[row])assert.ok(cards.some(x=>x.id===id),id)
 }
 assert.ok(D.copiesOf(d,1).filter(c=>['forum','listen'].includes(D.typeOf(c))).length>=2);const seen=new Set();for(let k=0;k<60;k++)for(const row of [0,1,2]){const ids=D.recipe(k,row);assert.equal(ids.length,D.SIZE);ids.forEach(i=>seen.add(i))}
 for(const c of D.types.flat())assert.ok(seen.has(c.id),'never dealt '+c.id)
 assert.notDeepEqual(D.newDeck(6).piles[1].draw,d.piles[1].draw)
})
test('Morning Rush swaps the first two Diary cards and nothing else',()=>{
 const d={...D.newDeck(3)},[a,b]=D.nextUp(d,1,2,4),e=D.endDay(d,[null,null,null],3,{flip:true});assert.deepEqual(D.nextUp(e,1,2,4).map(D.typeOf),[b,a].map(D.typeOf));assert.deepEqual([...e.piles[1].draw].sort(),[...d.piles[1].draw].sort());assert.deepEqual(e.piles[2],d.piles[2])
})
test('the weekly exchange comes before the shop, once, and Continue keeps the deck',()=>{
 const offers=D.exchangeOffers(D.newDeck(2),2,7,bookings),o=enter(campaignOffice(2,'candidate'),7,60,plainDay,offers);assert.deepEqual(o.stock,[])
 assert.throws(()=>step(o,act(o,{type:'refresh'})));assert.throws(()=>step(o,act(o,{type:'exchange',pick:3})))
 const took=step(o,act(o,{type:'exchange',pick:0}));assert.equal(took.stock.length,4);assert.deepEqual(took.swapped,offers[0]);assert.equal(took.pp,60);assert.throws(()=>step(took,act(took,{type:'exchange',pick:1})))
 const kept=step(o,act(o,{type:'exchange',pick:-1}));assert.ok(!kept.swapped);assert.deepEqual(kept.stock.map(x=>x.id),enter(campaignOffice(2,'candidate'),7,60,plainDay).stock.map(x=>x.id));assert.ok(step(o,act(o,{type:'next'})).closed)
})
const send=(save,o,m)=>{const k=(o.day+1)/2-1,office=save.office.slice();office[k]=[...(office[k]??[]),act(o,m)];return {...save,office}}
test('a paid news answer uses the balance before evening income',()=>{
 const where=localSites('Corio')
 const save={...begin(9,'anthony_albanese','richard_marles'),experiment:true,rules:'new',deck:true,
  office:[[{type:'buy',slot:3,at:0},{type:'next',at:1}],[{type:'buy',slot:2,at:2},{type:'next',at:3}],[{type:'next',at:4}]],
  orders:[
   {keep:[null,null,{slot:0,id:'leaflet',name:'Letterbox Run'}],redraw:true,ids:['bar','evpush','youth']},
   {keep:[{slot:0,id:'hospital',name:'Bell Post Hill'},null,null],redraw:true,ids:['hq','forum','liaisons'],reply:{id:'CAMP_B2_05',option:2}},
   {keep:[{slot:2,id:'tv',name:'Rippleside'},{slot:1,id:'signing',name:'Pledge Signing'},{slot:0,id:'director',name:'Field Director'}],redraw:true,ids:['studio','night','research']},
   {keep:[null,null,{slot:1,id:'nightcrew',name:'Night Crew'}],redraw:true,ids:['tv','signing','director']},
   {flip:true,keep:[null,{slot:1,id:'listen',name:'Listening Session'},null],redraw:true,ids:['platform','commute','watchers']},
   {keep:[null,null,null],redraw:true,ids:['rooftop','callin','camera']},
  ]}
 const {pending,pp}=play(save,where)
 assert.equal(pending.title,'Builder Collapses')
 assert.equal(pending.fx[2].ppCost,8)
 assert.equal(pp.balance,13)
 assert.equal(pending.availablePower,2)
 assert.throws(()=>play(reply(save,where,2),where),/Not enough PP/)
 assert.equal(play(reply(save,where,1),where).pending,undefined)
})
test('full local campaigns with a deck replay exactly and keep every card',()=>{
 let flips=0,swaps=0,redraws=0,booked=0
 for(const seat of ['Corio','Bradfield'])for(let seed=0;seed<few(20,2);seed++){
  const where=localSites(seat);let save={...begin(seed,leadersOf(seat)[0],homes[seat]),experiment:true,rules:'new',office:[],deck:true},n=0;const r=k=>roll(seed,'dl'+k,n++),look=()=>play(save,where)
  while(true){
   let s=look();assert.deepEqual(play(JSON.parse(JSON.stringify(save)),where),s)
   if(s.officeDue){let o=s.officeDue
    if(o.exchange){const pick=Math.floor(r('x')*4)-1;swaps+=Number(pick>=0);save=send(save,o,{type:'exchange',pick});o=look().officeDue}
    for(let k=0;k<2;k++){const can=o.stock.flatMap((x,j)=>buyBlock(o,x)?[]:[j]);if(!can.length)break;save=send(save,o,{type:'buy',slot:can[Math.floor(r('b')*can.length)]});o=look().officeDue}
    const want=o.booking?.id;save=send(save,o,{type:'next'});s=look();if(want){booked++;assert.equal(s.current.flat().filter(c=>c.id===want).length,1,want)}}
   if(s.pending){
    const option=Math.floor(r('a')*3)
    const cost=s.pending.fx?.[2]?.ppCost??0
    save=reply(save,where,option===2&&cost>s.pending.availablePower?0:option)
    continue
   }
   for(const row of [0,1,2])assert.equal(new Set(D.copiesOf(s.g.hq.today??s.g.hq.deck,row)).size,D.SIZE)
   if(s.history.length===DAYS)break
   const u=s.g.hq.office.reserves.find(o=>['extraShift','lateChange'].includes(o.id));if(u&&r('u')<.8){const c=s.current[2][0];if(!E.useBlock(s.g.hq,u.id,{turn:s.history.length+1,hand:s.current,tracks:s.g.tracks,card:c,due:false,low:s.g.tracks.support<=33})){save={...save,use:{id:u.id,uid:u.uid,...(u.id==='lateChange'?{row:2,card:dealtId(c)}:{})}};s=look()}}
   else if(s.pp.balance>=10&&r('re')<.1){save={...save,redraw:true};redraws++;s=look()}
   const legal=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina);assert.ok(legal.length)
   const p=legal.find(p=>assess(s.g,p,s.previous).pair.name==='Morning Rush')??legal[Math.floor(r('p')*legal.length)],flip=assess(s.g,p,s.previous).pair.name==='Morning Rush'&&s.history.length+1<DAYS;flips+=Number(flip)
   const keep=s.current.map((row,k)=>{const j=row.findIndex(c=>c!==p[k]&&!holdBlock(c,s.history.length));return j>=0&&r('k')<.3?{slot:j,id:row[j].id,name:row[j].name}:null})
   if(!flip)assert.throws(()=>play(commit(save,p,undefined,undefined,undefined,undefined,true),where))
   save=commit(save,p,keep,undefined,undefined,undefined,flip)
  }
 }
 inFull(()=>{assert.ok(flips>2&&swaps>40&&redraws>10&&booked>20,[flips,swaps,redraws,booked].join())})
})
test('full national campaigns with a deck replay exactly and keep every card, and the rival has none',async()=>{
 const require=createRequire(import.meta.url);global.window??={};require('../assets/js/sim-data.js');const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
 const {leadership}=await import('./leadership.ts'),{itinerary}=await import('./tour.ts'),run=s=>leadership(s,data,engine.count)
 for(const party of ['ALP','COA'])for(let seed=0;seed<few(8,1);seed++){
  let save={rules:'new',office:[],deck:true,experiment:true,party,scenario:'blues',seed,orders:[]},n=0;const r=k=>roll(seed,'dn'+k,n++)
  while(true){
   let s=run(save)
   if(s.officeDue){const o=s.officeDue;save=send(save,o,o.exchange?{type:'exchange',pick:Math.floor(r('x')*4)-1}:{type:'next'});continue}
   for(const row of [0,1,2])assert.equal(new Set(D.copiesOf(s.hq.today??s.hq.deck,row)).size,D.SIZE)
   if(save.orders.length===DAYS)break
   assert.deepEqual(run(JSON.parse(JSON.stringify(save))).tour.hand,s.tour.hand)
   const legal=combinations(s.tour.hand).map(p=>itinerary(s.tour,s.result,s.desk,p)).filter(t=>t.spent<=s.tour.stamina),t=legal[Math.floor(r('p')*legal.length)]
   const keep=s.tour.hand.map((row,k)=>{const j=row.findIndex(c=>c!==t.cards[k]&&!holdBlock(c,save.orders.length));return j>=0&&r('k')<.3?{slot:j,id:row[j].id,name:row[j].name}:null})
   save={...save,orders:[...save.orders,{seat:t.cards[0].name,action:t.action,play:{ids:t.cards.map(dealtId),keep}}]}
  }
 }
 assert.throws(()=>run({rules:'new',deck:true,experiment:true,party:'ALP',scenario:'blues',seed:1,orders:[]}))
})
