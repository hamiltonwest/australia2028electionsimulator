// HQ2: the office inside full local campaigns on the new rules.
import './beta-env.mjs'
import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {few,inFull} from './quick.mjs'
const {assess,begin,commit,leaves,play,purchases,reply,traitChange}=await import('./cardRun.ts')
const {previewEffects,hearing}=await import('./campaignEffects.ts')
const {combinations,printed,dealtId}=await import('./hand.ts')
const {act,buyBlock,officeOpen,refreshBlock,refreshPrice,sellBlock,step,campaignOffice,enter,plainDay,trial}=await import('./office.ts')
const {advantages,perks,catalogue}=await import('./officeStock.ts')
const E=await import('./officeEffects.ts')
const {comboEffects,pay}=await import('./newRules.ts')
const {costNotes,reachNotes}=await import('./planNotes.ts')
const D=await import('./deck.ts')
const {ledger}=await import('./ledger.ts')
const {localSites}=await import('./places.ts')
const {homes,leadersOf}=await import('./progress.ts')
const {attributes}=await import('./attributes.ts')
const {roll}=await import('./trail.ts')
const {DAYS}=await import('./days.ts')
const {followFrom}=await import('./preferences.ts')
const {areasOf}=await import('./areas.ts')
const start=(seat,seed)=>({...begin(seed,leadersOf(seat)[0],homes[seat]),experiment:true,rules:'new',office:[]})
const send=(save,office,m)=>{const day=(office.day+1)/2-1,visits=save.office.slice();visits[day]=[...(visits[day]??[]),act(office,m)];return {...save,office:visits}}
const card=(id,more={})=>({...printed.flat().find(c=>c.id===id),...more}),trio=(...ids)=>ids.map(id=>card(id))
const holding=(ids,rest={})=>{const h=E.newHQ({...campaignOffice(1,'candidate'),perks:ids.map(x=>typeof x==='string'?{id:x,level:1}:x).filter(x=>perks.some(p=>p.id===x.id)).map((x,k)=>({uid:k+1,id:x.id,paid:30,day:1,level:x.level??1}))});return {...h,...rest}}
test('full campaigns: the forecast is the result, nothing is charged twice, and a reload changes nothing',()=>{
 const used={},owned={};let booked=0,delivered=0,visits=0,peeks=0,right=0,loans=0,undone=0
 for(const [at,seat] of ['Corio','Dickson','Bradfield','Indi'].entries())for(let seed=at*100;seed<at*100+few(14,2);seed++){
  // Half start with four perks in turn, so even the rarest are played for real.
  trial.perks=seed%2?[0,1,2,3].map(k=>perks[((seed>>1)*4+k)%perks.length].id):[]
  const sites=localSites(seat);let save=start(seat,seed),n=0,ahead;const r=k=>roll(seed,'office-play-'+k,n++),look=()=>play(save,sites)
  while(true){
   let s=look()
   assert.deepEqual(play(JSON.parse(JSON.stringify(save)),sites),s)
   if(s.officeDue){
    let o=s.officeDue;visits++;assert.equal(s.current,null);assert.ok(officeOpen(o.day))
    const go=m=>{save=send(save,o,m);o=look().officeDue}
    for(let k=0;k<3;k++){
     const can=o.stock.flatMap((x,j)=>buyBlock(o,x)||seed%4===3&&!o.perks.length&&x.price<25?[]:[j]);if(!can.length||r('buy')<.2)break
     const j=can[Math.floor(r('pick')*can.length)],id=o.stock[j].id,pp=o.pp;go({type:'buy',slot:j});owned[id]=(owned[id]??0)+1
     if(r('undo')<.1){go({type:'undo'});assert.equal(o.pp,pp);undone++;owned[id]--}
    }
    if(!refreshBlock(o)&&r('fresh')<.2)go({type:'refresh'})
    if(o.perks.length&&r('sell')<.12&&!sellBlock(o,o.perks[0].uid))go({type:'sell',uid:o.perks[0].uid,discard:true})
    const want=o.booking?.id;if(want)booked++
    save=send(save,o,{type:'next'});s=look();assert.ok(!s.officeDue)
    if(want){assert.equal(s.current.flat().filter(c=>c.id===want).length,1,want);delivered++}
   }
   if(s.pending){assert.equal(s.history.length%2,0);assert.notEqual(s.history.length,8);save=reply(save,sites,Math.floor(r('answer')*3));continue}
   if(s.history.length===DAYS)break
   const {g,current,previous}=s,h=g.hq,turn=s.history.length+1
   if(ahead){peeks++;const got=current[1].filter(c=>!c.carried&&!c.booked).map(c=>c.name);right+=Number(!got.length||got.some(x=>ahead.diary.includes(x)));ahead=undefined}
   const extra={}
   if(h.office.reserves.length&&r('use')<.6){
    const o=h.office.reserves[0],k=1+Math.floor(r('row')*2),c=current[k][0],bad=E.useBlock(h,o.id,{turn,hand:current,tracks:g.tracks,card:c,due:s.due===turn||!!s.promise,low:g.tracks.support<=33})
    if(!bad){extra.use={id:o.id,uid:o.uid,...(o.id==='lateChange'?{row:k,card:dealtId(c)}:{})};used[o.id]=(used[o.id]??0)+1}
   }
   if(E.loanLimit(h,g.tracks,turn)&&r('loan')<.6){extra.borrow=E.loanLimit(h,g.tracks,turn);loans++}
   if(E.canPeek(h,turn))extra.peek=true
   const before=s;save={...save,...extra};s=look()
   if(extra.use?.id!=='lateChange'&&extra.use?.id!=='extraShift'&&extra.use?.id!=='internalPolling')assert.deepEqual(s.current.map(x=>x.map(c=>c.id)),before.current.map(x=>x.map(c=>c.id)),'the hand changed')
   const legal=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina);assert.ok(legal.length)
   const p=legal[Math.floor(r('plan')*legal.length)],a=assess(s.g,p,s.previous)
   assert.equal(reachNotes(a,p,{candidate:'c',leader:'l'}).reduce((t,x)=>t+x[1],0),a.power);assert.equal(costNotes(a,p,'l').reduce((t,x)=>t+x[1],0),a.cost)
   if(extra.use?.id==='internalPolling'&&turn<DAYS)ahead=E.lookAhead(seed,turn,p,[],3)
   const facts={due:s.due,stamina:s.stamina},future=hearing(turn,s.due,p[1]),now=s
   save=commit(save,p);const after=look(),hist=after.history.at(-1),told=leaves(now.g,p,a,hist.success,false,facts)
   ledger(hist,homes[seat],leadersOf(seat)[0])
   assert.deepEqual(hist.receipts,told.receipts)
   const comboFx=a.now?comboEffects(p,a.now.paid):undefined
   const comboArg=comboFx?{success:(comboFx.unity||comboFx.support)?{source:'combo',name:a.pair.name,unity:comboFx.unity,support:comboFx.support}:undefined,cushion:comboFx.cushion?a.pair.name:undefined}:undefined
   const fx=previewEffects(now.g.tracks,p,now.previous,future,undefined,false,false,told.unity,purchases(now.g,p,a,future.support===10),traitChange(a,now.g.leader,now.g.nominee),comboArg)[hist.success?'success':'backfire']
   assert.deepEqual(hist.effects,fx);assert.equal(hist.delta===undefined,false)
  }
  const {pp,g}=look(),by=x=>pp.entries.filter(e=>e.source===x).length
  assert.equal(by('income'),20);assert.ok(pp.entries.every(e=>e.balance>=0&&e.balance<=150));assert.equal(new Set(pp.entries.map(e=>e.turn+e.source)).size,pp.entries.length)
  assert.equal(pp.entries.reduce((t,e)=>t+e.change,0),pp.balance);assert.ok(g.hq.office.perks.length<=6)
 }
 trial.perks=[]
 assert.equal(visits,4*few(14,2)*10);assert.equal(booked,delivered);inFull(()=>{assert.ok(booked>50&&undone>5,[booked,loans,undone].join())})
 inFull(()=>{assert.ok(perks.filter(x=>owned[x.id]).length>=15)});const bought=advantages.filter(x=>used[x.id]).length
 inFull(()=>{assert.ok(bought>=11,JSON.stringify(used))})
})
test('each reworked perk does what its card says across Lv 1, Lv 2 and Lv 3',()=>{
 const ctx={place:'Norlane',turn:5,met:false,kept:false},X={off:0,held:0,others:[],far:false,unity:50}
 // Doorstep Blitz (walkingShoes) Lv1/Lv2/Lv3
 const w1=E.officeChanges(holding(['walkingShoes']),trio('market','radio','media'),ctx)
 assert.deepEqual([w1.success.map(c=>c.support),w1.backfire.length],[[4],0])
 assert.equal(E.officeChanges(holding(['walkingShoes'],{visited:['Norlane']}),trio('market','radio','media'),ctx).success.length,0)
 assert.equal(E.officeTerms(holding([{id:'walkingShoes',level:2}]),trio('market','radio','off'),5,{...X,place:'Norlane'}).reach,3)
 assert.equal(E.officeTerms(holding([{id:'walkingShoes',level:3}]),trio('market','radio','off'),5,{...X,place:'Norlane'}).extraStanding,1)
 // Spin Room (friendlyPress) Lv1/Lv2
 assert.equal(E.officeTerms(holding(['friendlyPress']),trio('hall','radio','off'),5,X).odds,6)
 assert.equal(E.officeTerms(holding([{id:'friendlyPress',level:2}]),trio('hall','radio','off'),5,X).odds,10)
 assert.equal(E.officeTerms(holding(['friendlyPress']),trio('hall','forum','off'),5,X).odds,0)
 // Saturation Bombing (mediaEmpire)
 assert.equal(E.officeTerms(holding([{id:'mediaEmpire',level:2}]),trio('tv','radio','off'),5,X).waiveRepeat,true)
 const v=trio('hall','radio','volunteers');v[1].also='local';assert.deepEqual([pay(v).boost,pay(v).discount],[6,1])
 const m=trio('tv','radio','media');m[1].also='local';assert.equal(pay(m).boost,6)
 const e=trio('hall','listen','media');e[2].endorsed=true;assert.deepEqual([pay(e).links,pay(e).discount],[[true,true],0])
 // Kingmaker Lv3 boosts other perks +1 Level and doubles lowest-level perk
 const km=holding([{id:'kingmaker',level:3},{id:'friendlyPress',level:1}])
 assert.equal(E.lv(km,'friendlyPress'),2)
 assert.equal(E.officeTerms(km,trio('hall','radio','off'),5,X).odds,20)
})
test('Penny Pincher Lv3 cuts the first refresh, and Blank Cheque makes refreshes free',()=>{
 let o=enter({...campaignOffice(1,'candidate'),perks:[{uid:1,id:'penny',paid:15,day:3,level:3}]},3,100,plainDay);assert.equal(refreshPrice(o),0)
 o=enter({...campaignOffice(1,'candidate'),perks:[{uid:1,id:'blankCheque',paid:45,day:3,level:1}]},3,100,plainDay);assert.equal(refreshPrice(o),0)
})
function commitDay(save,sites){const s=play(save,sites);return commit(save,combinations(s.current).find(p=>assess(s.g,p,s.previous).cost<=s.stamina))}
test('old choices, unowned cards and forged visits are refused',()=>{
 const sites=localSites('Corio');let save=start('Corio',3);const s=play(save,sites),p=combinations(s.current).find(p=>assess(s.g,p,s.previous).cost<=s.stamina)
 assert.throws(()=>play({...save,use:{id:'bus',uid:1}},sites));assert.throws(()=>play({...save,borrow:1},sites));assert.throws(()=>play({...save,peek:true},sites))
 assert.throws(()=>play(commit({...save,queued:'extra'},p),sites));assert.throws(()=>play({...save,office:[[{type:'next',at:0}]]},sites))
 save=commit(save,p);const o=play(save,sites).officeDue;assert.throws(()=>play(commit(save,p),sites));assert.throws(()=>play({...save,office:[[{type:'next',at:o.revision+4}]]},sites))
 const {rules,...old}=start('Corio',3);assert.throws(()=>play(old,sites))
})
test('answering the press replays with the stakes on the screen, whatever the perks',()=>{
 const sites=localSites('Corio'),flat=c=>({c,lo:-30,shares:Array.from({length:61},(_,k)=>c+(k-30))}),lean=flat(49.9),later=flat(51.5);let asked=0
 for(let seed=0;seed<few(60,8);seed++){
  let save={...start('Corio',seed),deck:true}
  for(let guard=0;guard<90;guard++){
   const s=play(save,sites,lean,later)
   if(s.pending){asked++;save=reply(save,sites,1,lean,later);continue}
   if(s.officeDue){const o=s.officeDue;if(o.exchange){save=send(save,o,{type:'exchange',pick:-1});continue}const j=o.stock.findIndex(x=>x.id==='marginalia'&&!buyBlock(o,x));save=send(save,o,j>=0?{type:'buy',slot:j}:{type:'next'});continue}
   if(s.htvDue){save={...save,htv:{deal:'open',o:[2,4,3,1],follow:followFrom(s.g.standing,areasOf('Corio').areas.length)}};continue}
   if(s.history.length===DAYS)break
   const legal=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina);save=commit(save,legal.find(p=>p[0].contested)??legal[0])
  }
 }
 inFull(()=>{assert.ok(asked>200)})
})
test('HQ3, first batch: each reworked perk and Advantage does what its card says',()=>{
 const C={place:'Norlane',turn:5,met:false,kept:false},t=(ids,p,held=0,rest={})=>E.officeTerms(holding(ids,rest),p,5,{off:0,held,others:[]})
 assert.equal(t(['walkingShoes'],trio('market','doors','off')).discount,1);assert.equal(t(['partyMachine'],trio('market','forum','union')).discount,1);assert.equal(t(['partyMachine'],trio('market','forum','phones')).discount,0)
 const met=trio('market','forum','off');met[0].contested=true
 assert.equal(t(['marginalia'],met).reach,4);assert.equal(t(['prePoll'],trio('prepoll','forum','off')).reach,5)
 assert.deepEqual([t(['steadyHands'],trio('market','radio','off'),0,{burned:true}).odds,t(['steadyHands'],trio('market','radio','off')).odds],[12,0])
 const both=trio('hall','listen','volunteers');assert.equal(E.officeChanges(holding(['discipline']),both,C).success[0].unity,3);assert.equal(E.officeChanges(holding(['discipline']),both,C).backfire.length,0)
 const use=id=>holding([],{use:{id,uid:9}});assert.equal(E.officeTerms(use('freshLegs'),both,5,{off:0,held:0,others:[]}).next,3);assert.deepEqual(E.officeChanges(use('barbecue'),both,C).backfire.map(c=>c.unity),[10]);assert.ok(E.banksStory(use('exclusive'),both[1],false,5)&&!E.banksStory(use('exclusive'),both[1],false,DAYS));assert.ok(E.spoiled(use('spoiler')))
 // Political Survivor stops one fall, keeps the row open, and says so.
 const fall=previewEffects(attributes('local',40,50),trio('market','rally','blitz'),[],undefined,undefined,false,false,0,E.officeChanges(holding(['survivor']),trio('market','rally','blitz'),C)).success;assert.equal(fall.after.unity,34);assert.equal(fall.changes.at(-1).source,'survivor')
 assert.equal(previewEffects(attributes('local',30,50),trio('market','rally','off'),[],undefined,undefined,false,false,0,{success:[],backfire:[],floor:true}).success.after.unity,20)
 // The Groundswell (messiah) Lv2+ echoes a good day in up to 2 or 3 other areas when trailing.
 const areas=[['b',2],['c',3],['d',1],['e',0],['f',2]],echo=(h,others=areas)=>E.officeTerms(h,both,5,{off:0,held:0,others}).echo,behind={behind:true}
 assert.deepEqual(echo(holding([{id:'messiah',level:2}],behind)),['c','b']);assert.deepEqual(echo(holding([{id:'messiah',level:3}],behind)),['c','b','f']);assert.deepEqual(echo(holding([{id:'messiah',level:2}])),[])
})
test('one-time perks work once in real campaigns, and a spoiled rival takes nothing',()=>{
 const sites=localSites('Corio');let spoiled=0
 for(let seed=0;seed<400&&spoiled<6;seed++){
  let save={...start('Corio',seed),deck:true}
  for(let guard=0;guard<60;guard++){
   const s=play(save,sites),o=s.officeDue
   if(s.pending){save=reply(save,sites,1);continue}
   if(o){const j=o.exchange?-1:o.stock.findIndex(x=>x.id==='spoiler'&&!buyBlock(o,x));save=send(save,o,o.exchange?{type:'exchange',pick:-1}:j>=0?{type:'buy',slot:j}:{type:'next'});continue}
   if(s.history.length>12)break
   const have=s.g.hq.office.reserves[0],p=combinations(s.current).find(p=>!p[0].contested&&assess(s.g,p,s.previous).cost<=s.stamina);if(!p)break
   const kind=assess(s.g,p,s.previous).intent.kind;if(!have||kind!=='canvass'||!play(commit(save,p),sites).history.at(-1).receipts.some(r=>/unanswered/.test(r.text))){save=commit(save,p);continue}
   const next=commit({...save,use:{id:'spoiler',uid:have.uid}},p),h=play(next,sites).history.at(-1);assert.ok(!h.receipts.some(r=>/unanswered/.test(r.text)));spoiled++;break
  }
 }
 assert.ok(spoiled>=6)
})
const LOSING={c:45,lo:-30,shares:Array.from({length:61},(_,k)=>45+(k-30)*.5)}
test('HQ3, second batch: reach, tracks and Power follow the words on the card',()=>{
 const X={off:0,held:0,others:[],far:false,unity:50},reach=(id,p,x={},rest={},turn=4)=>E.officeTerms(holding([id],rest),p,turn,{...X,...x}).reach,C={place:'Norlane',turn:5,met:false,kept:false}
 const pin=p=>p.map((c,k)=>k<2?{...c,carried:true}:c),met=trio('hall','forum','off');met[0].contested=true
 for(const [id,yes,no] of [['marginalia',[met],[trio('hall','forum','off')]],['longRoad',[trio('hall','forum','off'),{far:true}],[trio('hall','forum','off')]],
  ['prePoll',[trio('prepoll','forum','off')],[trio('hall','forum','off')]],['discipline',[trio('hall','forum','off'),{unity:67}],[trio('hall','forum','off'),{unity:66}]],
  ['trueBelievers',[trio('hall','forum','off'),{unity:67},{support:67}],[trio('hall','forum','off'),{unity:66},{support:67}]]])assert.ok(reach(id,...yes)>0&&reach(id,...no)===0,id)
 assert.equal(reach('prepared',pin(trio('hall','forum','off'))),6)
 const ch=(id,p,k='success')=>E.officeChanges(holding([id]),p,C)[k].map(c=>[c.unity,c.support])
 assert.deepEqual(ch('dayOff',trio('hall','forum','off'),'backfire'),[[5,0]]);assert.deepEqual(ch('dayOff',trio('hall','forum','phones')),[]);assert.deepEqual(ch('broadChurch',trio('hall','radio','phones')),[[0,4]]);assert.deepEqual(ch('broadChurch',trio('hall','forum','phones')),[])
 const use=id=>holding([],{use:{id,uid:9}}),T=(h,turn=4)=>E.officeTerms(h,trio('hall','forum','phones'),turn,X);assert.equal(T(use('rallyCry')).reach,8);assert.equal(T(use('rehearsal')).odds,15);assert.ok(T(use('viral')).viral);assert.deepEqual(E.officeChanges(use('openHouse'),trio('hall','forum','off'),C).backfire.map(c=>c.support),[10]);assert.ok(E.deepens(use('deepCanvass')))
 // Teflon Don and The Fixer are weekly, and Penny Pincher pays once a cheap day.
 const p=trio('hall','forum','phones'),night=(h,x)=>E.dusk(h,{cards:p,terms:T(h,x.turn),success:true,spare:0,spent:9,tracks:attributes('local'),...x}),tef=holding(['teflonDon'])
 assert.ok(T(tef,3).shield);night(tef,{turn:3,success:true});assert.ok(T(tef,4).shield);night(tef,{turn:4,success:false});assert.ok(!T(tef,5).shield&&T(tef,8).shield)
 const fix=holding(['fixer']);fix.office.reserves=[{uid:9,id:'bus',paid:20,day:1}];for(const [turn,left] of [[3,1],[4,0]]){fix.use={id:'bus',uid:9};night(fix,{turn});assert.equal(fix.office.reserves.length,left)}
 assert.equal(night(holding(['penny']),{turn:3,spent:5}).chest,3);assert.equal(night(holding(['penny']),{turn:3,spent:6}).chest,0)
})
test('Encore brings the Crew card back tomorrow, Deep Canvass adds a Standing, and Viral Moment adds half',()=>{
 const sites=localSites('Corio'),seen={encore:0,deepCanvass:0,viral:0}
 for(let seed=0;seed<900&&Object.values(seen).some(n=>n<few(3,1));seed++){
  let save={...start('Corio',seed),deck:true}
  for(let guard=0;guard<40;guard++){
   const s=play(save,sites),o=s.officeDue;if(s.pending){save=reply(save,sites,1);continue}
   if(o){const j=o.exchange?-1:o.stock.findIndex(x=>x.id in seen&&!buyBlock(o,x));save=send(save,o,o.exchange?{type:'exchange',pick:-1}:j>=0?{type:'buy',slot:j}:{type:'next'});continue}
   if(s.history.length>9)break
   const have=s.g.hq.office.reserves[0],ps=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina&&p[0].id!=='home'),p=ps.find(p=>assess(s.g,p,s.previous).odds===100)??ps[0]
   if(!have||seen[have.id]>=3){save=commit(save,p);continue}
   const with_={...save,use:{id:have.id,uid:have.uid}},a=play(with_,sites),q=combinations(a.current).find(q=>q.every((c,k)=>c.id===p[k].id&&c.name===p[k].name)),A=assess(a.g,q,a.previous),B=assess(s.g,p,s.previous),done=play(commit(with_,q),sites),plain=play(commit(save,p),sites),h=done.history.at(-1)
   if(have.id==='viral'){if(B.swing(true)>0){assert.equal(A.swing(true),B.swing(true)+Math.round(B.swing(true)*.5));seen.viral++}}
   else if(have.id==='deepCanvass'){const k=A.area.index;if(h.success&&plain.g.standing[k]<3){assert.equal(done.g.standing[k],plain.g.standing[k]+1);seen.deepCanvass++}}
   else{assert.equal(D.typeOf(done.g.hq.deck.piles[2].draw[0]),q[2].id);assert.deepEqual(D.copiesOf(done.g.hq.deck,2).sort(),D.copiesOf(s.g.hq.today,2).sort());seen.encore++}
   break
  }
 }
 assert.ok(Object.values(seen).every(n=>n>=few(3,1)),JSON.stringify(seen))
})

test('HQ3, last batch: every perk and Advantage follows the words on its card',()=>{
 const X={off:0,held:0,others:[],far:false,unity:50},C={place:'Norlane',turn:5,met:false,kept:false},day=trio('hall','forum','phones')
 const T=(id,p=day,x={},rest={},turn=4)=>E.officeTerms(holding([id],rest),p,turn,{...X,...x}),use=(id,rest={})=>holding([],{use:{id,uid:9},...rest})
 for(const [id,n,yes,no] of [['counterpunch',6,[day,{},{struck:true}],[day]],['deepPockets',4,[day,{},{purse:40}],[day,{},{purse:39}]],
  ['grandTour',4,[day,{},{visited:['a','b','c']}],[day,{},{visited:['a','b']}]]])assert.deepEqual([T(id,...yes).reach,T(id,...no).reach],[n,0],id)
 assert.equal(T('rosterCaptain',trio('hall','forum','volunteers')).next,1);assert.equal(T('rosterCaptain',trio('hall','forum','volunteers'),{},{},21).next,0);assert.equal(T('rosterCaptain').next,0)
 assert.equal(T('masterDebater',trio('hall','night','phones')).discount,1);assert.equal(T('masterDebater').discount,0)
 // A booked card is never cheaper than free, even when something else already cut it.
 const p=trio('hall','doors','phones');p[1].booked=true;p[2].booked=true
 for(const extra of [[],['walkingShoes'],['partyMachine'],['walkingShoes','partyMachine']]){const t=E.officeTerms(holding(['advanceTeam',...extra]),p,4,X);assert.ok(t.discount<=p[1].cost+p[2].cost,extra.join());assert.ok(t.discount>=Math.min(1,p[1].cost)+Math.min(1,p[2].cost))}
 assert.equal(T('advanceTeam').discount,0)
 const ch=(h,k)=>E.officeChanges(h,day,C)[k].map(c=>[c.unity,c.support])
 assert.deepEqual(ch(use('apology'),'backfire'),[[0,10]]);assert.deepEqual(ch(use('apology'),'success'),[]);assert.deepEqual(ch(use('donorDinner'),'success'),[[0,-8]])
 const night=(h,x={},q=day)=>E.dusk(h,{cards:q,terms:E.officeTerms(h,q,x.turn??4,X),success:true,spare:0,spent:9,turn:4,tracks:attributes('local'),...x})
 assert.equal(night(use('donorDinner')).chest,35)
 const media=trio('hall','radio','phones'),story=holding(['storyFactory']),bank=[];for(const ok of [true,false,true,true]){bank.push(E.banksStory(story,media[1],ok,4));night(story,{success:ok},media)}assert.deepEqual(bank,[false,false,true,false])
 const line=use('holdTheLine');assert.ok(E.guarded(line,4));night(line);assert.deepEqual([5,6,7].map(t=>E.guarded(line,t)),[true,true,false])
 const over=use('overtime');assert.equal(E.officeTerms(over,day,4,X).next,-2)
 const linked=pay(day).links.filter(Boolean).length;assert.equal(E.officeTerms(use('perfectMatch'),day,4,X).reach,4*linked);assert.ok(E.officeTerms(use('postalPush'),day,16,X).full)
 const block=(id,x={})=>E.useBlock({...use(id),use:undefined,deck:{}},id,{turn:4,hand:[[],[],[]],tracks:attributes('local'),due:false,low:false,...x})
 assert.ok(block('postalPush')&&!block('postalPush',{turn:16}));assert.ok(block('freshPack',{turn:21})&&!block('freshPack'));assert.ok(block('donorDinner',{turn:21})&&!block('donorDinner'))
})
test('Penny Pincher cuts bookings by 5 PP, and the lower price is what is charged',()=>{
 let seen=0
 for(let seed=0;seed<60;seed++){
  const s=enter({...campaignOffice(seed,'candidate'),perks:[{uid:1,id:'penny',paid:15,day:1}]},3,100,plainDay),plain=enter({...campaignOffice(seed,'candidate'),perks:[{uid:1,id:'dayOff',paid:15,day:1}]},3,100,plainDay)
  s.stock.forEach((o,k)=>{if(o.kind!=='booking'||plain.stock[k].id!==o.id||buyBlock(s,o))return;assert.equal(o.price,Math.max(5,plain.stock[k].price-5));const after=step(s,act(s,{type:'buy',slot:k}));assert.equal(s.pp-after.pp,o.price);seen++})
 }
 assert.ok(seen>5,String(seen))
})
test('Fresh Pack returns every discard, and Hold the Line and Postal Push work in real campaigns',()=>{
 const sites=localSites('Corio'),ids=['freshPack','holdTheLine','postalPush','overtime'],seen=Object.fromEntries(ids.map(i=>[i,0]))
 for(let seed=0;seed<1200&&Object.values(seen).some(n=>n<few(2,1));seed++){
  let save={...start('Corio',seed),deck:true}
  for(let guard=0;guard<60;guard++){
   const s=play(save,sites),o=s.officeDue;if(s.pending){save=reply(save,sites,1);continue}
   if(o){const j=o.exchange?-1:o.stock.findIndex(x=>ids.includes(x.id)&&seen[x.id]<2&&!buyBlock(o,x));save=send(save,o,o.exchange?{type:'exchange',pick:-1}:j>=0?{type:'buy',slot:j}:{type:'next'});continue}
   if(s.history.length>18)break
   const have=s.g.hq.office.reserves[0],ps=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina&&p[0].id!=='home'),p=ps.find(p=>assess(s.g,p,s.previous).odds===100&&!p[0].poll)??ps[0],turn=s.history.length+1
   const block=have&&E.useBlock({...s.g.hq,use:undefined},have.id,{turn,hand:s.current,tracks:s.g.tracks,due:false,low:false})
   if(!have||block){save=commit(save,p);continue}
   const with_={...save,use:{id:have.id,uid:have.uid}},a=play(with_,sites),q=combinations(a.current).find(q=>q.every((c,k)=>c.id===p[k].id&&c.name===p[k].name)),A=assess(a.g,q,a.previous),B=assess(s.g,p,s.previous),done=play(commit(with_,q),sites)
   if(done.pending)break
   if(have.id==='freshPack')assert.deepEqual(done.g.hq.deck.piles.map(x=>x.discard.length),[0,0,0])
   else if(have.id==='overtime')assert.equal(a.stamina,s.stamina+4)
   else if(have.id==='postalPush'){assert.equal(A.scale,1);if(!p[0].poll)assert.ok(B.scale<1)}
   else assert.ok(!done.g.history?.at?.(-1)?.receipts?.some(r=>/^Rival unanswered/.test(r.text)))
   seen[have.id]++;save=commit(with_,q)
  }
 }
 assert.ok(Object.values(seen).every(n=>n>=few(2,1)),JSON.stringify(seen))
})
test('the office graph has the start and one honest figure for each day, and looking changes nothing',()=>{
 const sites=localSites('Corio'),lean={c:49.9,lo:-30,shares:Array.from({length:61},(_,k)=>49.9+(k-30))};let save={...start('Corio',7),deck:true},was=[],log=[]
 for(let guard=0;guard<80;guard++){
  const s=play(save,sites,lean)
  if(s.pending){save=reply(save,sites,1,lean);continue}
  assert.equal(s.trend.length,s.history.length+1);assert.equal(s.trend[0],lean.c)
  // Earlier days never move once they are settled.
  assert.deepEqual(s.trend.slice(0,was.length),was);was=s.trend
  if(s.officeDue){assert.ok(Math.abs(s.trend.at(-1)-s.stake.s)<1e-9);save=send(save,s.officeDue,s.officeDue.exchange?{type:'exchange',pick:-1}:{type:'next'});continue}
  if(!s.current)break
  save=commit(save,combinations(s.current).find(p=>assess(s.g,p,s.previous).cost<=s.stamina))
 }
 assert.equal(was.length,22);if(process.env.WHY)console.log(was.map(n=>n.toFixed(2)).join(' '))
})

test('selling one of five held perks lets either campaign buy a replacement immediately',()=>{
 for(const role of ['candidate','leader']){
  const held=['walkingShoes','onMessage','rosterCaptain','penny','steadyHands'].map((id,uid)=>({id,uid:uid+1,paid:15,day:1}))
  const full=enter({...campaignOffice(3,role),uid:5,perks:held,bought:held.map(p=>p.id)},3,70,plainDay)
  const apply=(s,a)=>step(s,act(s,a))
  assert.equal(buyBlock(full,full.stock[0]),'5 perks held. Sell one first')
  const match=full.perks.find(p=>catalogue.get(p.id).category===catalogue.get(full.stock[0].id).category)??full.perks[0]
  const sold=apply(full,{type:'sell',uid:match.uid})
  assert.equal(buyBlock(sold,sold.stock[0]),'')
  const legacy={...sold,setup:{...sold.setup,variant:'lifetime'}}
  assert.deepEqual(enter(sold,5,70,plainDay).stock,enter(legacy,5,70,plainDay).stock)
  const replaced=apply(sold,{type:'buy',slot:0})
  assert.equal(replaced.perks.length,5)
  assert.equal(replaced.bought.length,6)
  assert.equal(buyBlock(replaced,replaced.stock[1]),'5 perks held. Sell one first')
  assert.deepEqual(apply(replaced,{type:'undo'}).perks,sold.perks)
 }
})
