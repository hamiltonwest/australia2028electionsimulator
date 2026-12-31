// N2: every new card does what it prints, in decks only, for both roles.
import './beta-env.mjs'
import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {few,inFull} from './quick.mjs'
const {assess,begin,commit,leaves,play,purchases,reply,traitChange}=await import('./cardRun.ts')
const {previewEffects,hearing}=await import('./campaignEffects.ts')
const {combinations,printed}=await import('./hand.ts')
const {comboEffects,pay}=await import('./newRules.ts'),{ledger}=await import('./ledger.ts')
const {act}=await import('./office.ts')
const D=await import('./deck.ts'),E=await import('./officeEffects.ts'),N=await import('./everyday.ts')
const {cardRules,cardNumber,totalFor,triggers,site,shortRule}=await import('./cardRules.ts')
const {localSites}=await import('./places.ts'),{homes,leadersOf}=await import('./progress.ts'),{attributes}=await import('./attributes.ts'),{campaignOffice}=await import('./office.ts')
const {DAYS}=await import('./days.ts')
const card=id=>({...D.types.flat().find(c=>c.id===id)}),trio=(...ids)=>ids.map(card),hq=(unity,support=50,role='candidate')=>({...E.newHQ(campaignOffice(1,role)),unity,support}),X={place:'Norlane',turn:5,met:false,kept:false}
const change=(p,unity,ok)=>E.officeChanges(hq(unity),p,X)[ok?'success':'backfire'].reduce((t,c)=>[t[0]+c.unity,t[1]+c.support],[0,0])
const power=(p,unity,ok,turn=5)=>{const h=hq(unity);return E.dusk(h,{cards:p,terms:E.officeTerms(h,p,turn,{off:0,held:0,others:[],far:false,unity}),success:ok,spare:0,spent:9,turn,tracks:attributes('local')}).chest}
test('each card pays in the state it is for, and the reverse state changes the answer',()=>{
 for(const [id,p,unity,good,bad,pp] of [
  ['bar',trio('bar','walk','phones'),33,[10,0],[0,0],[0,0]],['bar',trio('bar','walk','phones'),34,[5,0],[0,0],[0,0]],
  ['fete',trio('fete','walk','phones'),50,[0,5],[0,0],[0,0]],['mine',trio('mine','walk','phones'),50,[0,-5],[0,-5],[0,0]],
  ['budget',trio('market','budget','phones'),50,[5,0],[0,0],[10,0]],['lunch',trio('market','lunch','phones'),50,[0,-5],[0,-5],[15,15]],
  ['funds',trio('market','walk','funds'),50,[0,0],[0,0],[15,15]],['youth',trio('market','walk','youth'),50,[-5,0],[-5,0],[0,0]],['youth',trio('market','walk','youth'),33,[0,0],[0,0],[0,0]]]){
  assert.deepEqual([change(p,unity,true),change(p,unity,false)],[good,bad],id+unity);assert.deepEqual([power(p,unity,true),power(p,unity,false)],pp,id)}
 const reach=u=>E.officeTerms(hq(u),trio('market','walk','youth'),5,{off:0,held:0,others:[],far:false,unity:u}).reach;assert.deepEqual([reach(34),reach(33)],[0,-3])
 // A Team Meeting sends the Crew home, so its card does nothing.
 const p=trio('market','walk','youth');p[2].meeting=true;assert.deepEqual(change(p,50,true),[0,0])
})
test('second batch: prices, risk and a good day’s worth follow the plan',()=>{
 const T=(p,support=50,role='candidate')=>E.officeTerms(hq(50,support,role),p,5,{off:0,held:0,others:[],far:false,unity:50}),at=(id,more)=>({...card(id),...more})
 assert.deepEqual([change(trio('wharf','walk','phones'),50,true),change(trio('wharf','walk','phones'),50,false)],[[5,-5],[5,-5]])
 // Trade School wants a big Local Crew, and nothing else.
 assert.deepEqual(['phones','union','volunteers','press'].map(c=>T(trio('trade','walk',c)).discount),[1,1,0,0]);const home=trio('trade','walk','union');home[2].meeting=true;assert.equal(T(home).discount,0)
 // Storm Clean-Up pays without cameras, and gives up its special pair for it.
 assert.deepEqual([change(trio('storm','walk','phones'),50,true),change(trio('storm','walk','phones'),50,false),change(trio('storm','radio','phones'),50,true),change(trio('storm','walk','camera'),50,true)],[[0,10],[0,0],[0,0],[0,0]])
 const fight=v=>pay([at(v,{contested:true}),card('forum'),card('volunteers')]).name;assert.equal(fight('trade'),'Taking the Fight to Them');assert.equal(fight('storm'),'Both Links');assert.equal(pay(trio('storm','photo','camera')).name,'Front Page')
 assert.deepEqual([T(trio('market','stunt','phones')).wins,T(trio('market','stunt','phones')).odds,T(trio('market','stunt','phones'),50,'leader').odds],[10,-9,-3])
 assert.deepEqual([66,67].map(s=>T(trio('market','cross','phones'),s).odds),[-4,21]);assert.deepEqual([66,67].map(s=>T(trio('market','cross','phones'),s,'leader').odds),[-2,6])
 assert.deepEqual([change(trio('market','walk','guest'),50,true),change(trio('market','walk','guest'),50,false)],[[0,0],[0,-10]])
 assert.deepEqual([at('market',{contested:true}),card('mine'),card('market')].map(v=>T([v,card('walk'),card('marshals')]).odds),[15,15,0])
})
test('last batches: every effect follows its state, and tomorrow’s gifts arrive once',()=>{
 const T=(p,more={},role='candidate')=>E.officeTerms({...hq(50,50,role),...more},p,5,{off:0,held:0,others:[],far:false,unity:50}),C=(p,ok,more={},role='candidate')=>N.effectsOf(p,{unity:50,support:50,leader:role==='leader',purse:50,...more},ok).reduce((t,e)=>[t[0]+e.unity,t[1]+e.support,t[2]+e.power],[0,0,0])
 assert.deepEqual([T(trio('surf','walk','volunteers')).reach,T(trio('surf','rally','phones')).reach],[6,0])
 assert.deepEqual([N.courted(trio('growers','walk','phones'),{}),N.courted(trio('growers','radio','phones'),{}),N.courted(trio('campus','walk','press'),{}),N.courted(trio('campus','walk','phones'),{})],[['rural'],[],['renters'],[]])
 assert.deepEqual([C(trio('growers','walk','phones'),true,{},'leader'),C(trio('growers','walk','phones'),true)],[[0,5,0],[0,0,0]])
 assert.deepEqual([C(trio('fire','walk','phones'),false),C(trio('fire','walk','phones'),true)],[[5,5,0],[0,0,0]])
 for(const [issue,want,r] of [['local',[0,5,0],-9],['media',[0,0,0],0]]){assert.deepEqual(C(trio('childcare','walk','phones'),true,{issue}),want);assert.equal(T(trio('childcare','walk','phones'),{issue}).reach,r)}
 assert.deepEqual([C(trio('wind','radio','phones'),true,{issue:'media'}),C(trio('wind','radio','phones'),false,{issue:'media'}),C(trio('wind','walk','phones'),true,{issue:'media'})],[[0,0,10],[0,0,0],[0,0,0]])
 assert.ok(T(trio('memorial','walk','phones')).hush);assert.deepEqual(['doorstop','attack','walk'].map(d=>T(trio('market',d,'phones')).calm),[1,2,0]);assert.equal(T(trio('market','doorstop','phones')).odds,-14)
 const alone=pay(trio('studio','column','press'));assert.deepEqual(alone.links,[false,false]);assert.equal(T(trio('market','column','phones')).odds,21)
 assert.deepEqual([pay(trio('market','bbq','phones')).discount,pay(trio('market','walk','phones')).discount,C(trio('market','bbq','phones'),true)[0],C(trio('studio','bbq','phones'),true)[0]],[0,1,10,0])
 assert.deepEqual([T(trio('market','feature','phones'),{purse:15}).reach,T(trio('market','feature','phones'),{purse:14}).reach,C(trio('market','feature','phones'),true,{purse:14})[2],C(trio('market','feature','phones'),false)[2]],[0,-10,0,-15])
 assert.deepEqual([C(trio('market','radio','facts'),false),C(trio('market','walk','facts'),false)],[[0,5,0],[0,0,0]]);assert.deepEqual([T([{...card('market'),contested:true},card('radio'),card('pollster')]).odds,T(trio('market','radio','pollster')).odds,T(trio('market','walk','pollster')).odds],[10,7,0])
 assert.equal(T(trio('market','walk','interns')).odds,-5);assert.deepEqual([C(trio('market','walk','whip'),false),C(trio('market','walk','whip'),true,{purse:9})],[[10,0,-10],[0,0,0]]);assert.deepEqual([T(trio('mine','walk','band')).reach,T(trio('market','walk','band')).reach],[6,0])
 // Gifts last one day.
 const h=hq(50),night=(p,ok=true)=>E.dusk(h,{cards:p,terms:E.officeTerms(h,p,5,{off:0,held:0,others:[],far:false,unity:50}),success:ok,spare:0,spent:5,turn:5,tracks:attributes('local')}),off=p=>E.officeTerms(h,p,6,{off:0,held:0,others:[],far:false,unity:50})
 night(trio('market','charity','interns'));assert.equal(h.coupon,2);assert.deepEqual([off(trio('market','walk','phones')).discount,off(trio('market','walk','off')).discount],[1,0]);night(trio('market','mock','phones'));assert.equal(h.coupon,undefined);assert.equal(off(trio('market','radio','phones')).odds,20);assert.equal(off(trio('market','walk','phones')).odds,0)
 night([{...card('market'),id:'rival',tag:'contest',contested:true},card('walk'),card('watchers')]);assert.equal(h.guard,6);assert.equal(h.prep,undefined)
})
test('N3: one changed fact in the campaign so far changes what each card pays, and its face says why',()=>{
 const day=(turn,more={})=>({turn,ids:['market','walk','phones'],tags:['local','local','local'],place:'A'+turn,ok:true,cheap:false,reach:8,met:true,...more}),past=(...m)=>m.map((x,k)=>day(6-m.length+k,x))
 const value=(p,log,place='Here',more={})=>{const s={unity:50,support:50,purse:50,turn:6,log,place,...more},t=N.termsOf(p,s),e=ok=>N.effectsOf(p,s,ok).flatMap(x=>[x.unity,x.support,x.power]);return JSON.stringify([t.reach,t.cost,t.risk,t.coupon,t.guards,t.next,e(true),e(false),N.owed(p,s)])}
 const radio={ids:['market','radio','phones'],tags:['local','media','local']}
 const pairs=[['show',['market','walk','phones'],past({place:'Here'}),past({})],['footy',0,past({}),past({ok:false})],['hospital',0,past({ids:['market','forum','phones']},{}),past({},{})],['garden',0,past({},{},{}),past({ok:false},{},{})],['press_club',0,past(radio),past({})],['press_club',0,past({ok:false}),past({})],['caravan',0,past({}),past({ids:['market','doors','phones']})],['estate',0,past({place:'Here'}),past({})],
  ['rooftop',0,past(radio,{}),past({},{})],['bingo',0,past({cheap:true},{cheap:true}),past({cheap:true},{})],['park',0,past({ok:false}),past({})],['sorry',1,past({struck:true}),past({})],['goodnews',1,past({},{}),past({ok:false},{})],['petition',1,past({},{}),past({place:'A5'},{})],['factsheet',1,past(radio),past({})],['clip',1,past({reach:14}),past({reach:7})],['school',1,past({},{}),past(radio,{})],['notes',1,past({}),past({tags:['local','local','media']})],
  ['whistle',1,past({},{}),past({place:'Here'},{})],['planners',2,past({place:'Here'}),past({})],['legal',2,past({struck:true}),past({})],['captains',2,past({ids:['market','doors','phones']},{}),past({},{})],['signs',2,past({place:'Here'}),past({})],['canvassers',2,past({}),past({ok:false})]]
 for(const [id,row,a,b] of pairs){const p=trio('market','walk','phones');p[typeof row==='number'?row:0]=card(id);assert.notEqual(value(p,a),value(p,b),id)
  const say=N.everyday.get(id).proof;if(say){const words=[a,b].map(log=>say({unity:50,support:50,turn:6,log,place:'Here'}));assert.notEqual(words[0][1],words[1][1],id);const face=log=>cardRules({card:{...card(id),name:'Corio'},row:typeof row==='number'?row:0,national:false,fresh:true,so:{unity:50,support:50,turn:6,log}});assert.ok(face(a).concat(face(b)).some(r=>r.when==='Ready'||r.when==='Waiting'),id);if(id!=='press_club')assert.ok(face(a).concat(face(b)).some(r=>r.ready),id)}}
 const at=(ids,more,log=past({}))=>value(trio(...ids),log,'Here',more);assert.notEqual(at(['market','walk','policyunit'],{unity:67}),at(['market','walk','policyunit'],{unity:66}));assert.notEqual(at(['market','forum','liaisons']),at(['market','walk','liaisons']));assert.notEqual(at(['market','walk','treasurer']),at(['mine','walk','treasurer']))
 // A heckler only answers at the rival's stop, a pledge comes due on air, and a pin feeds the breakfast.
 const heckle=(contested,met)=>N.termsOf([{...card('market'),contested},card('hecklers'),card('phones')],{unity:50,support:50,turn:6,log:past({met})}).reach.length;assert.deepEqual([heckle(true,false),heckle(true,true),heckle(false,false)],[1,0,0])
 const due=d=>N.owed(trio('market',d,'phones'),{unity:50,support:50,log:past({ids:['market','pledge','phones']})});assert.deepEqual([due('radio'),due('walk')],[-10,0])
 const pin=trio('market','breakfast','phones');pin[2].carried=true;assert.equal(N.effectsOf(pin,{unity:50,support:50},false)[0].power,6)
 assert.deepEqual([pay(trio('market','teletown','press')).links,pay(trio('market','walk','merch')).links,pay(trio('studio','walk','merch')).links],[[true,true],[true,false],[false,false]])
 assert.equal(N.termsOf(trio('studio','walk','catering'),{unity:50,support:50}).next,0);assert.equal(N.termsOf(trio('market','walk','catering'),{unity:50,support:50}).next,2);assert.equal(N.termsOf(trio('mine','festival','press'),{unity:50,support:50}).cost[0][1],-2)
})
test('the new cards are only in decks, with a number, words, a credited picture and one job each',()=>{
 const art=readFileSync('cardArt.ts','utf8'),old=new Set(printed.flat().map(c=>c.id)),lines=new Set()
 for(const [k,row] of N.fresh.entries())for(const c of row){
  assert.ok(!old.has(c.id));assert.ok(existsSync('../assets/img/campaign-cards/'+c.id+'.webp')&&art.includes(' '+c.id+':{'));assert.ok(cardNumber(c.id)>46&&cardNumber(c.id)<=totalFor(c.id));assert.ok(N.everyday.get(c.id).line.length<=42);if(k===0)assert.ok(site(c.id))
  for(const national of [false,true]){const r=cardRules({card:{...c,name:c.name||'Corio'},row:k,national,fresh:true});for(const x of r)assert.ok(triggers.includes(x.when),x.when);const words=JSON.stringify(r);assert.ok(!words.includes(national?'Support':'Confidence'),c.id+words);for(const x of r)if(x.kind!=='pair')assert.ok(shortRule(x).trim().length>1)}
  const mine=JSON.stringify(N.everyday.get(c.id).rules);assert.ok(!lines.has(mine),c.id);lines.add(mine)
 }
 for(const row of [0,1,2])assert.equal(D.copiesOf(D.newDeck(3),row).length,D.SIZE)
})
const send=(save,o,m)=>{const k=(o.day-1)/2,v=save.office.slice();v[k]=[...(v[k]??[]),act(o,m)];return {...save,office:v}}
const move=o=>o.exchange?{type:'exchange',pick:-1}:{type:'next'}
test('full local campaigns: the forecast is the result, and Power arrives once, the same night',()=>{
 const sites=localSites('Corio'),seen={}
 for(let seed=0;seed<few(80,10);seed++){
  let save={...begin(seed,leadersOf('Corio')[0],homes.Corio),experiment:true,rules:'new',office:[],deck:true}
  for(let guard=0;guard<90;guard++){
   const s=play(save,sites);if(s.pending){save=reply(save,sites,1);continue}
   if(s.officeDue){save=send(save,s.officeDue,move(s.officeDue));continue}
   if(!s.current)break
   const fits=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina),p=fits.sort((a,b)=>b.filter(c=>N.everyday.has(c.id)).length-a.filter(c=>N.everyday.has(c.id)).length)[0]
   const a=assess(s.g,p,s.previous),turn=s.history.length+1,future=hearing(turn,s.due,p[1])
   const comboFx=a.now?comboEffects(p,a.now.paid):undefined
   const comboArg=comboFx?{success:(comboFx.unity||comboFx.support)?{source:'combo',name:a.pair.name,unity:comboFx.unity,support:comboFx.support}:undefined,cushion:comboFx.cushion?a.pair.name:undefined}:undefined
   const told=ok=>previewEffects(s.g.tracks,p,s.previous,future,undefined,false,false,leaves(s.g,p,a,ok).unity,purchases(s.g,p,a,future.support===10),traitChange(a,s.g.leader,s.g.nominee),comboArg)[ok?'success':'backfire']
   save=commit(save,p);const done=play(save,sites),h=done.history.at(-1);assert.deepEqual(h.effects.after,told(h.success).after);ledger(h,save.nominee,save.leader)
   const fx=N.effectsOf(p,E.stateOf(s.g.hq,{turn,place:a.area?.name}),h.success),pp=fx.reduce((n,e)=>n+e.power,0),got=done.pp.entries.filter(e=>e.turn===turn&&e.source==='war chest').reduce((n,e)=>n+e.change,0)
   if(pp>0&&turn<DAYS){assert.ok(h.receipts.some(r=>r.text===(fx.find(e=>e.power).power>0?'+':'−')+Math.abs(fx.find(e=>e.power).power)+' PP tonight'));if(got!==undefined&&s.pp.balance+pp<=100)assert.equal(got,pp)}
   for(const e of fx)seen[e.id]=(seen[e.id]??0)+1
  }
 }
 inFull(()=>{for(const id of N.everyday.keys())assert.ok(seen[id]>2,id+' '+seen[id])})
})

test('national campaigns: leaders draw and play the new cards, and a failed Business Lunch pays both prices once',async()=>{
 const {createRequire}=await import('node:module'),require=createRequire(import.meta.url);global.window??={};require('../assets/js/sim-data.js');const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
 const {leadership}=await import('./leadership.ts'),{itinerary}=await import('./tour.ts'),{dealtId}=await import('./hand.ts'),run=s=>leadership(s,data,engine.count),seen={};let both=0
 for(const party of ['ALP','COA'])for(let seed=0;seed<few(24,2);seed++){
  let save={rules:'new',office:[],deck:true,experiment:true,party,scenario:'blues',seed,orders:[]}
  for(let guard=0;guard<60;guard++){
   const s=run(save);if(s.officeDue){save=send(save,s.officeDue,move(s.officeDue));continue}
   if(save.orders.length===DAYS)break
   const t=combinations(s.tour.hand).map(p=>itinerary(s.tour,s.result,s.desk,p)).filter(t=>t.spent<=s.tour.stamina).sort((a,b)=>b.cards.filter(c=>N.everyday.has(c.id)).length-a.cards.filter(c=>N.everyday.has(c.id)).length)[0]
   for(const c of t.cards)if(N.everyday.has(c.id))seen[c.id]=(seen[c.id]??0)+1
   save={...save,orders:[...save.orders,{seat:t.cards[0].name,action:t.action,play:{ids:t.cards.map(dealtId)}}]}
   const r=run(save).effects.at(-1);if(t.cards[1].id==='lunch'&&r.changes.some(c=>c.source==='lunch')){both++;assert.equal(r.changes.filter(c=>c.name==='Business Lunch').reduce((n,c)=>n+c.support,0),-15)}
  }
 }
 inFull(()=>{for(const id of N.everyday.keys())assert.ok(seen[id]>0,id+' '+seen[id]);assert.ok(both>0)})
})
