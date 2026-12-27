// HQ2: the office inside full local campaigns on the new rules.
import './beta-env.mjs'
import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const {assess,begin,commit,leaves,play,purchases,reply}=await import('./cardRun.ts')
const {previewEffects,hearing}=await import('./campaignEffects.ts')
const {combinations,printed,dealtId}=await import('./hand.ts')
const {act,buyBlock,officeOpen,refreshBlock,refreshPrice,sellBlock,step,campaignOffice,enter,plainDay}=await import('./office.ts')
const {advantages,perks,catalogue}=await import('./officeStock.ts')
const E=await import('./officeEffects.ts')
const {pay}=await import('./newRules.ts')
const {costNotes,reachNotes}=await import('./planNotes.ts')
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
const holding=(ids,rest={})=>{const h=E.newHQ({...campaignOffice(1,'candidate'),perks:ids.filter(i=>perks.some(p=>p.id===i)).map((id,k)=>({uid:k+1,id,paid:30,day:1}))});return {...h,...rest}}
test('full campaigns: the forecast is the result, nothing is charged twice, and a reload changes nothing',()=>{
 const used={},owned={};let booked=0,delivered=0,visits=0,peeks=0,right=0,loans=0,undone=0
 for(const seat of ['Corio','Dickson','Bradfield','Indi'])for(let seed=0;seed<14;seed++){
  const sites=localSites(seat);let save=start(seat,seed),n=0,ahead;const r=k=>roll(seed,'office-play-'+k,n++),look=()=>play(save,sites)
  while(true){
   let s=look()
   assert.deepEqual(play(JSON.parse(JSON.stringify(save)),sites),s)
   if(s.officeDue){
    let o=s.officeDue;visits++;assert.equal(s.current,null);assert.ok(officeOpen(o.day))
    const go=m=>{save=send(save,o,m);o=look().officeDue}
    for(let k=0;k<3;k++){
     const can=o.stock.flatMap((x,j)=>buyBlock(o,x)||seed%4===3&&!o.perks.length&&x.price<50?[]:[j]);if(!can.length||r('buy')<.2)break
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
   if(extra.use?.id!=='lateChange'&&extra.use?.id!=='extraShift')assert.deepEqual(s.current.map(x=>x.map(c=>c.id)),before.current.map(x=>x.map(c=>c.id)),'the hand changed')
   const legal=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina);assert.ok(legal.length)
   const p=legal[Math.floor(r('plan')*legal.length)],a=assess(s.g,p,s.previous)
   assert.equal(reachNotes(a,p,{candidate:'c',leader:'l'}).reduce((t,x)=>t+x[1],0),a.power);assert.equal(costNotes(a,p,'l').reduce((t,x)=>t+x[1],0),a.cost)
   if(extra.use?.id==='internalPolling'&&turn<DAYS)ahead=E.lookAhead(seed,turn,p,[],3)
   const facts={due:s.due,stamina:s.stamina},future=hearing(turn,s.due,p[1]),now=s
   save=commit(save,p);const after=look(),hist=after.history.at(-1),told=leaves(now.g,p,a,hist.success,false,facts)
   assert.deepEqual(hist.receipts,told.receipts)
   const fx=previewEffects(now.g.tracks,p,now.previous,future,undefined,false,false,told.unity,purchases(now.g,p,a,future.support===10))[hist.success?'success':'backfire']
   assert.deepEqual(hist.effects,fx);assert.equal(hist.delta===undefined,false)
  }
  const {pp,g}=look(),by=x=>pp.entries.filter(e=>e.source===x).length
  assert.equal(by('income'),20);assert.ok(pp.entries.every(e=>e.balance>=0&&e.balance<=100));assert.equal(new Set(pp.entries.map(e=>e.turn+e.source)).size,pp.entries.length)
  assert.equal(pp.entries.reduce((t,e)=>t+e.change,0),pp.balance);assert.ok(g.hq.office.bought.length<=5)
 }
 assert.equal(visits,4*14*10);assert.equal(booked,delivered);assert.ok(booked>50&&undone>5,[booked,loans,undone].join())
 for(const x of perks.filter(p=>p.price<=40))assert.ok(owned[x.id]>0,'never bought '+x.id)
 for(const x of advantages)assert.ok(used[x.id]>0,'never used '+x.id)
 assert.ok(peeks>5&&right/peeks>.8,right+'/'+peeks)
})
test('each perk does what its card says',()=>{
 const ctx={place:'Norlane',turn:5,met:false,kept:false}
 const first=E.officeChanges(holding(['localHero']),trio('market','radio','media'),ctx);assert.deepEqual([first.success.map(c=>c.support),first.backfire.length],[[5],0])
 assert.equal(E.officeChanges(holding(['localHero'],{visited:['Norlane']}),trio('market','radio','media'),ctx).success.length,0)
 assert.equal(E.officeTerms(holding(['friendlyPress']),trio('hall','radio','off'),5,0).odds,5);assert.equal(E.officeTerms(holding(['friendlyPress']),trio('hall','forum','off'),5,0).odds,0)
 const wake=holding(['earlyRiser']);assert.deepEqual([1,2,3,4,5,6].map(t=>E.officeTerms(wake,trio('hall','forum','off'),t,0).next),[0,0,2,0,0,2])
 const net=holding(['volunteerNetwork']);assert.equal(E.officeTerms(net,trio('hall','forum','volunteers'),5,1).discount,1);assert.equal(E.officeTerms({...net,crewWeek:0},trio('hall','forum','volunteers'),5,0).discount,0);assert.equal(E.officeTerms({...net,crewWeek:0},trio('hall','forum','volunteers'),8,0).discount,2);assert.equal(E.officeTerms(net,trio('hall','forum','union'),5,0).discount,0)
 assert.deepEqual(E.officeChanges(holding(['personalBrand']),trio('hall','forum','off'),{...ctx,kept:true}).backfire.map(c=>[c.unity,c.support]),[[-2,5]])
 const rival=trio('hall','forum','off');rival[0].contested=true;assert.equal(E.officeChanges(holding(['underdog'],{behind:true}),rival,{...ctx,met:true}).success[0].unity,6);assert.equal(E.officeChanges(holding(['underdog']),rival,{...ctx,met:true}).success.length,0)
 assert.equal(E.officeChanges(holding(['masterDebater']),trio('tv','night','off'),ctx).success[0].unity,8)
 assert.equal(E.officeChanges(holding(['mediaEmpire']),trio('tv','radio','off'),ctx).backfire[0].support,-10);assert.equal(E.officeChanges(holding(['mediaEmpire'],{use:{id:'crisis'}}),trio('tv','radio','off'),ctx).backfire.length,0)
 const v=trio('hall','radio','volunteers');v[1].also='local';assert.deepEqual([pay(v).boost,pay(v).discount],[4,1])
 const m=trio('tv','radio','media');m[1].also='local';assert.equal(pay(m).boost,4)
 const e=trio('hall','listen','media');e[2].endorsed=true;assert.deepEqual([pay(e).links,pay(e).discount],[[true,true],0]);const rest=trio('hall','prep','media');rest[2].endorsed=true;assert.equal(pay(rest).boost,0)
 assert.equal(E.loanLimit(holding(['whateverItTakes']),attributes('local',50,50),5),3);assert.equal(E.loanLimit(holding(['whateverItTakes']),attributes('local',11,50),5),2);assert.equal(E.loanLimit(holding(['whateverItTakes']),attributes('local',50,50),DAYS),0)
})
test('Campaign Manager cuts the first refresh from the next visit, and only in a campaign',()=>{
 let o=enter({...campaignOffice(1,'candidate'),perks:[{uid:1,id:'campaignManager',paid:60,day:3}]},3,100,plainDay);assert.equal(refreshPrice(o),10)
 o=enter(o,5,100,plainDay);assert.equal(refreshPrice(o),5);o=step(o,act(o,{type:'refresh'}));assert.deepEqual([o.pp,refreshPrice(o)],[95,15])
})
test('H06: a loan is still repaid after its perk is sold, and only once',()=>{
 const sites=localSites('Corio');let found=0
 for(let seed=0;seed<200&&found<2;seed++){
  let save=start('Corio',seed)
  for(let guard=0;guard<80;guard++){
   const s=play(save,sites),o=s.officeDue
   if(s.pending){save=reply(save,sites,1);continue}
   if(o){const j=o.stock.findIndex(x=>x.id==='whateverItTakes');save=send(save,o,j>=0&&!buyBlock(o,o.stock[j])?{type:'buy',slot:j}:{type:'next'});continue}
   const day=s.history.length+1
   if(day===21)break
   if(!s.g.hq.office.perks.length||!officeOpen(day)||E.loanLimit(s.g.hq,s.g.tracks,day)<2){save=commitDay(save,sites);continue}
   // Borrow on an office day, sell the perk that evening, then see the debt taken once.
   const lent={...save,borrow:2},b=play(lent,sites);assert.equal(b.stamina,s.stamina+2)
   const p=combinations(b.current).find(p=>assess(b.g,p,b.previous).cost<=b.stamina),plain=assess(s.g,p,s.previous).next,after=commit(lent,p),shop=play(after,sites).officeDue
   assert.equal(shop.tomorrow.stamina,plain-2);const uid=shop.perks[0].uid;if(sellBlock(shop,uid))break
   let sold=send(after,shop,{type:'sell',uid});sold=send(sold,play(sold,sites).officeDue,{type:'next'})
   const next=play(JSON.parse(JSON.stringify(sold)),sites);assert.ok(next.stamina>=plain-2&&next.g.hq.office.perks.length===0);assert.equal(E.loanLimit(next.g.hq,next.g.tracks,day+1),0)
   const q=combinations(next.current).find(p=>assess(next.g,p,next.previous).cost<=next.stamina);assert.ok(assess(next.g,q,next.previous).next>=7);found++;break
  }
 }
 assert.equal(found,2)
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
 for(let seed=0;seed<60;seed++){
  let save={...start('Corio',seed),deck:true}
  for(let guard=0;guard<90;guard++){
   const s=play(save,sites,lean,later)
   if(s.pending){asked++;save=reply(save,sites,1,lean,later);continue}
   if(s.officeDue){const o=s.officeDue;if(o.exchange){save=send(save,o,{type:'exchange',pick:-1});continue}const j=o.stock.findIndex(x=>x.id==='underdog'&&!buyBlock(o,x));save=send(save,o,j>=0?{type:'buy',slot:j}:{type:'next'});continue}
   if(s.htvDue){save={...save,htv:{deal:'open',o:[2,4,3,1],follow:followFrom(s.g.standing,areasOf('Corio').areas.length)}};continue}
   if(s.history.length===DAYS)break
   const legal=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina);save=commit(save,legal.find(p=>p[0].contested)??legal[0])
  }
 }
 assert.ok(asked>200)
})
