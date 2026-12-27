// N1.0 and N1.1 from the design brief, Edition 3. The rules must not move. Only what the player is told may change.
import './beta-env.mjs'
import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {atRival,combinations,combo,cost,deal,printed}=await import('./hand.ts')
const {comboSlots}=await import('./verdict.ts')
const {compare,comboHints,nextHand,pairGaps,pairHints,pairPlans}=await import('./compare.ts')
const {overlap,qualifying,recipes}=await import('./recipes.ts')
const {assess,begin,commit,play,reply}=await import('./cardRun.ts')
const {costNotes,reachNotes,tripCostNotes}=await import('./planNotes.ts')
const {hearing,previewEffects}=await import('./campaignEffects.ts')
const {attributes,handSlots}=await import('./attributes.ts')
const {assignCrew}=await import('./localDecisions.ts')
const {localSites}=await import('./places.ts')
const {rules}=await import('./rules-n10.mjs')
const old=rules(true)
const find=id=>printed.flat().find(c=>c.id===id)
const at=(id,name,extra)=>({...find(id),name,...extra})
const trio=(...ids)=>ids.map(find)
const price=p=>({spent:cost(p),reach:p.reduce((n,c)=>n+c.reach,0)+combo(p).boost})

test('the shared list pays exactly what the frozen rules paid, for every printed trio',()=>{
 let n=0
 for(const v of printed[0])for(const contested of [false,true])for(const d of printed[1])for(const c of printed[2])for(const meeting of [false,true]){
  const plan=[{...v,contested},d,{...c,...(meeting?{meeting}:{})}]
  assert.deepEqual(combo(plan),old.combo(plan));assert.deepEqual(comboSlots(plan),old.comboSlots(plan));n++
 }
 for(const a of ['local','media','rest','contest'])for(const b of ['local','media','rest','contest'])for(const c of ['local','media','rest','contest']){
  const plan=[a,b,c].map(tag=>({id:'x',tag}))
  assert.deepEqual(combo(plan),old.combo(plan));assert.deepEqual(comboSlots(plan),old.comboSlots(plan))
 }
 assert.equal(n,printed[0].length*2*14*13*2)
 // Callers change the result, so each call has to return its own.
 const plan=trio('hall','forum','off');combo(plan).boost=0;assert.equal(combo(plan).boost,9)
})
test('fixed seeds replay: local campaigns since leaders got their own traits, national ones since the swing change',async()=>{
 const {record}=await import('./replay-baseline.mjs')
 const now=record(),saved=f=>JSON.parse(readFileSync(new URL(f,import.meta.url)))
 assert.deepEqual(now.local,saved('./replay-baseline-traits.json').local)
 assert.deepEqual(now.national,saved('./replay-baseline-swing.json').national)
})
test('S01 and S02: the hall costs 8, and 9 once the rival is there, with the reason given',()=>{
 const plan=trio('hall','forum','volunteers'),rival=[{...plan[0],contested:true},plan[1],plan[2]]
 assert.deepEqual([combo(plan).name,combo(plan).boost,cost(plan)],['Packed Hall',9,8])
 assert.deepEqual([combo(rival).name,combo(rival).boost,cost(rival)],['Taking the Fight to Them',12,9])
 assert.deepEqual(qualifying(rival).slice(0,2).map(r=>r.name),['Taking the Fight to Them','Packed Hall'])
 assert.equal(overlap(rival),'Taking the Fight to Them pays. Packed Hall also fits, but only one pair pays each turn, so its −1 stamina is lost.')
 assert.equal(overlap(plan),'Packed Hall pays. Retail Politics also fits, but only one pair pays each turn.')
 assert.equal(overlap(trio('home','doors','volunteers')),'')
 assert.equal(overlap(assignCrew([[plan[0]],[plan[1]],[plan[2]]],'meeting').map(r=>r[0])),'')
})
test('S03: a pair one stamina out of reach is never lit, and says it is 1 short',()=>{
 const hand=[[find('tv')],[find('night')],[find('media')]]
 assert.equal(cost(hand.map(r=>r[0])),11)
 assert.equal(pairHints(hand,[-1,-1,-1],p=>cost(p)<=10).size,0)
 assert.deepEqual(pairPlans(hand,10,price),[])
 assert.deepEqual(pairGaps(hand,10,price).map(x=>x.name+' '+x.reason),['National Audience 1 stamina short'])
 assert.deepEqual(pairGaps(hand,11,price),[])
 assert.equal(pairHints(hand,[-1,-1,-1],p=>cost(p)<=11).get(find('tv')).name,'National Audience')
})
test('S04: a kept hearing opens a third Diary, and a pin takes one of the slots',()=>{
 const before=attributes('local',50,59),keep=trio('home','forum','volunteers'),miss=trio('home','doors','volunteers')
 const after=p=>previewEffects(before,p,[],hearing(9,9,p[1]))
 assert.equal(after(keep).success.after.support,69);assert.equal(handSlots(after(keep).success.after)[0],3)
 assert.equal(after(miss).success.after.support,49);assert.equal(handSlots(after(miss).success.after)[0],2)
 // Three Venues, three Diaries and two Crew less the pin. A miss gives two Diaries.
 assert.equal(nextHand(before,after(keep),false,[false,true,false]).fresh,'7')
 assert.equal(nextHand(before,after(miss),false,[false,true,false]).fresh,'6')
})
test('S05: at 33 Unity a Team Meeting is a recovery, reopens a Crew slot and turns pairs off',()=>{
 const low=attributes('local',33,50);assert.equal(handSlots(low)[1],1)
 const hand=assignCrew([trio('hall','home','hq'),trio('forum','doors'),trio('volunteers')],'meeting')
 const plan=hand.map(r=>r[0])
 assert.equal(combo(plan).name,'');assert.ok(combinations(hand).some(p=>cost(p)<=10))
 assert.equal(pairGaps(hand,10,price)[0].reason,'Team Meeting replaces your Crew')
 assert.equal(handSlots(previewEffects(low,plan,[],undefined,'meeting').success.after)[1],2)
})
test('S06: the rally’s lost Crew slot is shown before commitment',()=>{
 const before=attributes('local',67,50),r=previewEffects(before,trio('home','rally','leaflet'),[])
 assert.equal(r.success.after.unity,57)
 assert.ok(nextHand(before,r,false,[false,false,false]).notes.some(n=>/Crew 3 → 2/.test(n)))
})
test('a swap names both the pair lost and the pair gained',()=>{
 const hand=[trio('hall','home'),trio('forum','photo'),trio('camera')],plan=hand.map(r=>r[0])
 const {options}=compare(hand,plan,10,false,p=>({spent:cost(p),risk:0,next:10,combo:combo(p).name,gain:0,loss:0,context:'',reach:0}))
 const swap=id=>options.find(o=>o.id===id)
 assert.deepEqual([swap('photo').delta.lost,swap('photo').delta.pair],['Packed Hall','Front Page'])
 assert.match(swap('photo').changes,/Lose Packed Hall · Gain Front Page/)
 assert.match(swap('home').changes,/Lose Packed Hall$/)
})
test('a missing half is named, and a matching Venue and Diary promise nothing',()=>{
 const hand=[trio('hall','home','hq'),trio('doors','radio'),trio('camera','off')]
 assert.deepEqual(pairGaps(hand,10,price),[{name:'Packed Hall',reason:'Needs Community Forum or Listening Session',has:'Town Hall'},{name:'Front Page',reason:'Needs Photo Opportunity',has:'Camera Operator'}].map(x=>({...x,has:find(x.has==='Town Hall'?'hall':'camera').name})))
 assert.equal(combo(trio('home','doors','off')).name,'')
})
const seats=['Corio','Dickson','Bradfield']
test('on real hands every hint is affordable, every line adds up, and cost and reach have a source',()=>{
 let hints=0,sized=0,travelled=0
 for(const seat of seats)for(let seed=0;seed<12;seed++){
  const sites=localSites(seat)
  let save={...begin(seed,'anthony_albanese','richard_marles'),experiment:true}
  for(let day=0;day<9;day++){
   const {g,current,previous,stamina}=play(save,sites)
   const see=p=>assess(g,p,previous),afford=p=>see(p).cost<=stamina,legal=combinations(current).filter(afford)
   for(const p of combinations(current)){
    const a=see(p),total=notes=>notes.reduce((n,x)=>n+x[1],0)
    assert.equal(total(reachNotes(a,p,{candidate:'C',leader:'L'})),a.power)
    assert.equal(total(costNotes(a,p,'L')),a.cost)
    sized+=Number(!!a.size);travelled+=a.travel
   }
   const opening=pairHints(current,[-1,-1,-1],afford)
   const named=new Set(legal.filter(p=>recipes.find(r=>r.name===combo(p).name)?.parts).map(p=>combo(p).name))
   // Signature pairs only, and each is one the player can pay for.
   for(const h of opening.values()){assert.ok(named.has(h.name));hints++}
   assert.equal(opening.size>0,named.size>0)
   const names=new Set(pairPlans(current,stamina,p=>({spent:see(p).cost,reach:see(p).power})).map(x=>x.name))
   for(const gap of pairGaps(current,stamina,p=>({spent:see(p).cost})))assert.ok(!names.has(gap.name),gap.name)
   save=commit(save,legal[(seed*7+day)%legal.length])
   if(play(save,sites).pending)save=reply(save,sites,1)
  }
 }
 assert.ok(hints>50&&sized>50&&travelled>50)
})
test('a full plan and a partial one keep the hints they had, plus signature pairs',()=>{
 for(let seed=0;seed<80;seed++){
  const hand=deal(seed,3,localSites('Corio'),localSites('Corio')[0],10,[],false,0,21),ok=p=>cost(p)<=10
  assert.deepEqual([...pairHints(hand,[0,0,0],ok)],[...comboHints(hand,[0,0,0],ok)])
  const was=comboHints(hand,[0,-1,-1],ok),now=pairHints(hand,[0,-1,-1],ok)
  for(const [c,h] of was)assert.ok(now.get(c).boost>=h.boost)
 }
})
