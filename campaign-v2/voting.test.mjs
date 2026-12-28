// Polling places follow the 2028 calendar in the beta, whatever the player redraws or keeps.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {areaOf} from './areas.ts'
import {few,inFull} from './quick.mjs'
globalThis.location={search:'?effects=1'}
const {byCrowd,pollStops,fade,voteScale,voteDay}=await import('./voting.ts')
const {localSites,spotsOf}=await import('./places.ts'),{places}=await import('./allSeats.mjs')
const {begin,play,commit,reply,assess,organiserSites}=await import('./cardRun.ts')
const {atRival,combinations,combo,deal,holdBlock,printed,spareStop}=await import('./hand.ts')
const {briefing}=await import('./trail.ts')
const {leadership}=await import('./leadership.ts')
const {itinerary,routeHand}=await import('./tour.ts')
const {cardRules,cardTotal,cardNumber,flavour,names,shortRule,triggers}=await import('./cardRules.ts')
const require=createRequire(import.meta.url)
globalThis.window={}
require('../assets/js/sim-data.js')
require('../assets/js/booths-2025.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const day=(turn,polls)=>turn<10?polls===0:turn===21?polls===3:polls>=1&&polls<=3
test('the number of polling stops follows the daily table',()=>{
 const n=4000
 for(let turn=1;turn<=21;turn++){
  const total=Array.from({length:n},(_,s)=>pollStops(s,turn)).reduce((a,b)=>{assert(day(turn,b));return a+b},0)/n
  const want=turn<10?0:turn===21?3:1+2*(.05+.08*(turn-10))
  assert(Math.abs(total-want)<.05,turn+' '+total+' '+want)
 }
 assert.deepEqual([9,10,20].map(t=>+fade(t).toFixed(2)),[1,.96,.56])
 assert.deepEqual([voteScale(20),voteScale(20,true),voteScale(9)],[.56,1,1])
 // The rival is at a polling place about as often as any other stop is.
 const at=Array.from({length:n},(_,s)=>voteDay(s,15).rivalPoll).filter(Boolean).length/n
 assert(Math.abs(at-(1+2*.45)/3)<.04,String(at))
})
test('places are real, inside their seat, and never repeat',()=>{
 for(const [seat,p] of Object.entries(places)){
  const real=new Set(window.BOOTHS2025[seat==="O'Donoghue"?'Grey':seat].b.map(b=>b[5].replace(/ \(.*\)$/,'')))
  for(const [n] of p.booths)assert(real.has(n.replace(/ Booth$/,'')),n)
  for(const [n] of p.centres)assert([...real].some(r=>r.startsWith(n.replace(/ Pre-Poll$/,''))&&r.endsWith('PPVC')),n)
  const all=Object.values(p).flat().map(x=>x[0])
  assert.equal(new Set(all).size,all.length);assert.equal(spotsOf(seat).size,all.length)
  assert(p.centres.length>=(seat==='Bass'?1:3)&&p.booths.length>=15&&p.places.length>=12,seat)
  assert(!all.some(n=>/Lord Howe/.test(n)||seat==='Dickson'&&/Brisbane City/.test(n)))
 }
})
test('shared centres are the ones at least 500 of the seat’s voters used, and busy centres come up more',()=>{
 const shared=s=>places[s].centres.filter(c=>c[4]).map(c=>c[0].replace(' Pre-Poll','')+' in '+c[4]).sort()
 assert.deepEqual(shared('Dickson'),['Brisbane Central in Brisbane','Chermside West in Lilley','North Lakes in Petrie'])
 assert.deepEqual(shared('Grayndler'),['Glebe in Sydney','Haymarket in Sydney','Ultimo in Sydney','Wynyard in Sydney'])
 assert.deepEqual(shared('Rankin'),['Brisbane Central in Brisbane','Moorooka in Moreton'])
 assert.equal(shared('Sydney').length,7)
 assert.deepEqual(shared('Corio'),['Torquay in Corangamite'])
 for(const p of Object.values(places))for(const c of p.centres)assert(!c[4]||c[3]>=500)
 // Every seat in the country has a centre to name on the national trail.
 for(const [s,r] of Object.entries(window.BOOTHS2025))assert(r.b.some(b=>b[4]===5&&b[0]!=null&&b[2]>=500&&!b[5].startsWith('EAV')),s)
 const sites=localSites('Dickson'),first={}
 for(let s=0;s<3000;s++){const n=byCrowd(s,'x',sites.centres,sites.votes)[0];first[n]=(first[n]??0)+1}
 assert(first['Strathpine Pre-Poll']>2.5*first['Brisbane Central Pre-Poll']&&first['Brisbane Central Pre-Poll']>100,JSON.stringify(first))
})
const {homes,leadersOf}=await import('./progress.ts'),seatList=Object.keys(homes)
test('1,000 campaigns keep to the calendar through redraws, pins and borrowed organisers',()=>{
 const seen={contest:0,carriedPoll:0,organised:0,slots:[0,0,0]}
 for(let seed=0;seed<few(1000,100);seed++){
  const seat=seatList[seed%seatList.length],sites=localSites(seat),where=p=>new Set(places[seat][p].map(x=>x[0]))
  const ordinary=where('places'),centres=where('centres'),booths=where('booths')
  let save={...begin(seed,leadersOf(seat)[0],homes[seat]),experiment:true},state=play(save,sites),asked
  for(let i=0;i<21;i++){
   if((seed+i)%5===0&&state.pp.balance>=20){save={...save,redraw:true};state=play(save,sites)}
   const [stops]=state.current,polls=stops.filter(c=>c.poll),target=briefing(state.g).target
   assert(day(i+1,polls.length)||polls.length>=Math.min(centres.size,1)&&centres.size<3,seed+' day '+(i+1)+' has '+polls.length)
   assert.equal(stops.length,3)
   assert.equal(new Set(stops.map(c=>c.id)).size,3);assert.equal(new Set(stops.map(c=>c.name)).size,3,stops.map(c=>c.name).join())
   const rivals=stops.filter(atRival)
   assert.equal(rivals.length,1);assert.equal(rivals[0].name,target);assert(rivals[0].tag!=='rest'||rivals[0].carried)
   seen.slots[stops.indexOf(rivals[0])]++
   for(const c of stops)assert((c.poll?i===20?booths:centres:ordinary).has(c.name),seed+' day '+(i+1)+' '+c.id+' at '+c.name)
   // M3: a stop is always free to reach from the electorate office, unless the player kept or asked for the others.
   assert(stops.some(c=>areaOf(seat,c.name)?.near)||stops.every(c=>atRival(c)||c.carried||c.name===asked),seed+' day '+(i+1)+' has no stop near the office: '+stops.map(c=>c.name+(c.poll?'(poll)':'')).join('/'))
   if(asked){assert(stops.some(c=>c.name===asked));seen.organised++}
   asked=undefined
   seen.carriedPoll+=stops.filter(c=>c.carried&&c.poll).length;seen.contest+=stops.filter(c=>c.carried&&c.contested).length
   const legal=combinations(state.current).filter(p=>assess(state.g,p,state.previous).cost<=state.stamina)
   assert(legal.length,seed+' has no plan on day '+(i+1))
   const cards=legal[(seed*7+i*3)%legal.length]
   const a=assess(state.g,cards,state.previous)
   assert.equal(a.scale,cards[0].poll?1:Math.round(fade(i+1)*100)/100)
   const slot=stops.findIndex((c,j)=>(seed+i+j)%2===0&&c!==cards[0]&&!holdBlock(c,i)),kept=stops[slot]
   if(i===19)assert(stops.every(c=>holdBlock(c,i)))
   const keep=[kept?{slot,id:kept.id,name:kept.name}:null,null,null]
   const held=kept?.name,targets=organiserSites(state.g,cards,held)
   const want=(seed+i)%3===0&&targets.length?targets[(seed+i)%targets.length]:undefined
   let next
   if(want){try{next=commit({...save,queued:'organisers',target:want},cards,keep);play(next,sites);asked=want}catch{next=undefined}}
   save=next??commit(save,cards,keep)
   state=play(save,sites)
   if(state.pending){save=reply(save,sites,0);state=play(save,sites)}
  }
  assert.equal(state.history.length,21)
  // M4: standing stays between 0 and 3 and moves by at most 2 up and 1 down a day.
  for(const h of state.history){const st=h.standing;assert(st&&st.after.every(x=>x==null||(x>=0&&x<=3)));assert(st.gained<=2)}
 }
 inFull(()=>{assert(seen.carriedPoll>100&&seen.organised>100&&seen.contest>5,JSON.stringify(seen))})
 inFull(()=>{for(const n of seen.slots)assert(Math.abs(n/21000-1/3)<.05,JSON.stringify(seen))})
})
test('both leaders meet the same calendar on the national trail',()=>{
 for(let seed=0;seed<few(24,4);seed++){
  const party=seed%2?'ALP':'COA'
  let save={experiment:true,seed,party,scenario:'tight',orders:[]}
  for(let turn=1;turn<=21;turn++){
   const s=leadership(save,data,engine.count),stops=s.tour.hand[0]
   assert(day(turn,stops.filter(c=>c.poll).length),seed+' day '+turn)
   assert.equal(new Set(stops.map(c=>c.name)).size,3)
   assert.deepEqual(stops.filter(atRival).map(c=>c.name),[s.rival.seat])
   // A rerouted stop never replaces the rival's, a kept one or the guaranteed polling place.
   const far=s.result.rows.find(r=>!stops.some(c=>c.name===r.name)).name,routed=routeHand(s.tour,s.result,far)[0]
   assert.equal(routed.filter(c=>c.poll).length,stops.filter(c=>c.poll).length)
   assert(routed.some(c=>c.name===s.rival.seat))
   const trips=combinations(s.tour.hand).map(p=>itinerary(s.tour,s.result,s.desk,p)).filter(t=>t.spent<=s.tour.stamina)
   const trip=trips[(turn+seed)%trips.length],slot=stops.findIndex(c=>c!==trip.cards[0]&&!holdBlock(c,turn-1))
   save={...save,orders:[...save.orders,{seat:trip.cards[0].name,action:trip.action,play:{ids:trip.cards.map(c=>c.id),keep:[slot<0||turn%2?null:{slot,id:stops[slot].id,name:stops[slot].name},null,null]}}]}
  }
 }
})
test('every beta card is complete, and polling cards say what early voting does',()=>{
 const art=readFileSync('cardArt.ts','utf8')
 assert.deepEqual(printed.map(r=>r.map(c=>c.id).sort()),names.map(r=>r.map(([id])=>id).sort()))
 assert.equal(cardTotal,46);assert.equal(new Set(printed.flat().map(c=>cardNumber(c.id))).size,46)
 for(const [row,cards] of printed.entries())for(const card of cards){
  assert(flavour[card.id]?.endsWith('.')&&flavour[card.id].length<=42,card.id);assert(art.includes(' '+card.id+':{'),card.id)
  for(const turn of [1,10,20])for(const contested of row?[false]:[false,true]){
   const rules=cardRules({card:{...card,name:'x',contested},row,national:false,turn})
   for(const r of rules){assert(triggers.includes(r.when),r.when);if(r.kind!=='pair')assert(shortRule(r).length<=22&&!/undefined/.test(shortRule(r)),shortRule(r))}
   assert.equal(rules.find(r=>r.when==='Early votes')?.text,row===0&&!card.poll&&card.tag!=='rest'&&turn>9?'−'+(turn===10?4:44)+'% swing':undefined)
   assert.equal(rules.some(r=>r.when==='Polling place'),!!card.poll)
  }
 }
 assert.equal(combo([{id:'prepoll',tag:'local',contested:true},{id:'forum',tag:'local'},{id:'volunteers',tag:'local'}]).name,'Taking the Fight to Them')
 assert.equal(spareStop([{id:'a'},{id:'b',carried:true},{id:'c',contested:true}]),0)
})
test('Corio is a beta campaign for Richard Marles with traits of its own',async()=>{
 const {homes,seatNames}=await import('./progress.ts'),{localEffect,localTraits}=await import('./nominees.ts')
 assert(seatNames.includes('Corio')&&homes.Corio==='richard_marles')
 const card=(id,tag,contested)=>({id,tag,contested}),field=card('leaflet','local')
 assert.equal(localEffect('richard_marles',[card('home','local',true),card('walk','local'),field],false).reach,5)
 assert.equal(localEffect('richard_marles',[card('home','local'),card('radio','media'),field],false).reach,-3)
 assert.equal(localEffect('richard_marles',[card('home','local',true),card('radio','media'),field],false).reach,2)
 const mine=seatNames.map(s=>localTraits[homes[s]].join());assert.equal(new Set(mine).size,mine.length)
})
