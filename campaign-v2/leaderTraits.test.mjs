import test from 'node:test'
import assert from 'node:assert/strict'
import './beta-env.mjs'
import './allSeats.mjs'
const {leaderTraits,scenes,words,dud,named,hurts}=await import('./leaderTraits.ts')
const {leaders}=await import('./calendar.ts'),{printed}=await import('./hand.ts'),{cards}=await import('./collection/catalogue.ts')
const {copiesOf,newDeck,typeOf}=await import('./deck.ts'),{leaderPair,candidatePair,assess,begin,play}=await import('./cardRun.ts'),{localSites}=await import('./places.ts')
const ids=Object.keys(leaderTraits)

test('Every leader has a pair of their own, and no strength is printed twice',()=>{
 assert.deepEqual([...ids].sort(),Object.keys(leaders).sort())
 const good=ids.flatMap(i=>leaderTraits[i].filter((_,k)=>k===0&&!dud(i)).map(words)),bad=ids.flatMap(i=>leaderTraits[i].filter((_,k)=>k===1||dud(i)).map(words))
 const names=ids.flatMap(i=>leaderTraits[i].map(h=>h[0]))
 assert.equal(new Set(good).size,good.length,good.filter((x,k)=>good.indexOf(x)!==k).join());assert.equal(new Set(bad).size,bad.length,bad.filter((x,k)=>bad.indexOf(x)!==k).join());assert.equal(new Set(names).size,names.length)
 for(const half of [good,bad]){const n={};for(const w of half){const s=w.replace(/ (gains?|loses?|costs?|is|are|adds?|earns?|waives?|freezes?|cuts?|counts?) .*/,'');n[s]=(n[s]??0)+1}for(const [s,k] of Object.entries(n))assert(k<=5,s+' '+k)}
 for(const i of ids)for(const h of leaderTraits[i]){assert(h[0].length<=34,h[0]);assert(words(h).length<=95,words(h));assert(!words(h).includes('undefined'))}
})
const isGood=(k,v)=>k==='rival'?v<0:typeof v==='boolean'?v===true:v>0
const isBad=(k,v)=>k==='rival'?v>0:typeof v==='number'&&v<0
test('Latham has two weaknesses, and everyone else has one strength and one weakness',()=>{
 const found=cards.filter(c=>c.kind==='leader'&&c.hidden).map(c=>c.person);assert.equal(found.length,23)
 for(const i of ids){
  const [p0,p1]=leaderTraits[i].map(h=>Object.entries(h[2]))
  assert(p0.every(([k,v])=>i==='mark_latham'?isBad(k,v):isGood(k,v)),i)
  assert.equal(dud(i),i==='mark_latham');assert.equal(hurts(leaderTraits[i][0][0]),dud(i),i)
  assert(p1.every(([k,v])=>isBad(k,v)),i)
 }
})
test('Everyone on a Vault Legend has two cards that work together',async()=>{
 const {candidateTraits}=await import('./candidateTraits.ts'),{good,bad,risky}=await import('./memberEffects.ts'),{guests}=await import('./guests.ts')
 const who=[...Object.keys(guests),'katter_kennedy'];assert.equal(who.length,23);assert.equal(new Set(who.map(i=>candidateTraits[i][1]+candidateTraits[i][3])).size,23)
 const plans=[...printed[0],...printed[0].filter(c=>!c.poll).map(c=>({...c,contested:true}))].flatMap(v=>printed[1].flatMap(d=>printed[2].map(c=>({v,d,c})))).filter((_,k)=>k%5===0)
 const worlds=[['large',true],['medium',false],['small',false],['medium',true]].flatMap(([size,near])=>[1,10,20].flatMap(turn=>[true,false].flatMap(repeat=>[true,false].flatMap(issue=>[40,60].map(unity=>({area:{size,near},turn,repeat,issue,unity,held:turn%2*2}))))))
 for(const i of who){const [,g,,b]=candidateTraits[i],[l0,l1]=leaderTraits[i==='katter_kennedy'?'bob_katter':i],on=[scenes[l0[1]][1],scenes[l1[1]][1],good[g][2],(bad[b]??risky[b])[2]];let lead=0,cand=0,a=0,c=0,down=0,twice=0
  for(const p of plans)for(const w of worlds){const [lg,lb,cg,cb]=on.map(t=>t({...p,...w}));lead+=lg;cand+=cg;a+=lg&&cb;c+=cg&&lb;down+=cb;twice+=cb&&lb}
  for(const [n,of,why] of [[a,lead,'candidate weakness on the leader strength'],[c,cand,'leader weakness on the candidate strength'],[twice,down,'both weaknesses at once']])assert(n/of<=.52,i+' '+why+' '+Math.round(100*n/of)+'%')
 }
})
test('A strength and a weakness do not keep cancelling, and each can happen',()=>{
 const worlds=[1,5,9,13,17,20].flatMap(turn=>[['large',true],['medium',false],['small',false],['medium',true]].flatMap(([size,near])=>[0,2].flatMap(held=>[40,50,60].flatMap(unity=>[true,false].map(issue=>({turn,area:{size,near},held,unity,issue,repeat:(turn+held+unity+size.length+Number(issue))%3===0}))))))
 const plans=[...printed[0],...printed[0].filter(c=>!c.poll).map(c=>({...c,contested:true}))].flatMap(v=>printed[1].flatMap(d=>printed[2].map(c=>({v,d,c})))).filter((_,k)=>k%11===0)
 for(const i of ids){
  const [[,a],[,b]]=leaderTraits[i];let up=0,both=0,down=0
  for(const p of plans)for(const w of worlds){const x={...p,...w},on=scenes[a][1](x),off=scenes[b][1](x);up+=on;down+=off;both+=on&&off}
  assert(up&&down,i);if(!dud(i))assert(both/up<=.6,i+' cancels '+Math.round(100*both/up)+'%')
 }
})
test('A leader and the same person as a candidate have separate traits, and both are counted',async()=>{
 const {candidateTraits,candidateWords,candidateEffect}=await import('./candidateTraits.ts'),{good,bad,risky}=await import('./memberEffects.ts'),{nominees,localTraits}=await import('./nominees.ts')
 const half=(on,h)=>on.includes(h[0])?h[2]:{},person=i=>i==='katter_kennedy'?'bob_katter':i
 for(const i of Object.keys(candidateTraits))assert(nominees[i],i)
 const both=Object.keys(nominees).filter(i=>leaderTraits[person(i)])
 for(const i of both){
  const card=candidatePair(i,true),leader=leaderPair(person(i),true)
  assert.equal(card.length,4);assert.notEqual(card[0],'Party Leader',i)
  for(const name of [card[0],card[2]])assert(!leader.includes(name),i+' shares '+name)
  assert(!/loses?|costs? \d|points/.test(card[1]),i);assert(/lose|cost/.test(card[3]),i+' needs a weakness')
 }
 const pairs=Object.values(candidateTraits);assert.equal(new Set(pairs.map(p=>p[0])).size,pairs.length)
 const sites=localSites('Corio')
 for(const [leader,nominee] of [['anthony_albanese','anthony_albanese'],['bob_katter','bob_katter'],['campbell_newman','ali_france'],['penny_wong','penny_wong']]){
  const s=play({...begin(4,leader,nominee),experiment:true,rules:'new',office:[],deck:true},sites),[x,y]=leaderTraits[leader]
  for(const v of s.current[0])for(const d of s.current[1])for(const c of s.current[2]){
   const a=assess(s.g,[v,d,c],s.previous),sum=k=>(half(a.trait.on,x)[k]??0)+(half(a.trait.on,y)[k]??0)
   assert.equal(a.trait.reach,sum('r'));assert.equal(a.trait.discount,sum('s'));assert.equal(a.trait.odds,sum('o'))
   if(candidateTraits[nominee]){
    const [g,up,b,down]=candidateTraits[nominee],area=a.area,p={v,d,c,repeat:a.repeat,area},off=(bad[down]??risky[down])
    assert.equal(a.local.reach,(good[up][2](p)?good[up][1]:0)+(bad[down]&&off[2](p)?off[1]:0));assert.equal(a.local.odds,risky[down]&&off[2](p)?off[1]:0)
    assert.deepEqual(a.local.on,[...(good[up][2](p)?[g]:[]),...(off[2](p)?[b]:[])])
   }
  }
 }
 // The standard game keeps its own on both cards.
 assert.equal(leaderPair('anthony_albanese',false)[1],'Volunteers cost 1 less stamina.');assert.deepEqual(candidatePair('anthony_albanese',false),localTraits.anthony_albanese)
})
test('A candidate card does not undo itself, or the same person’s leader card',async()=>{
 const {candidateTraits}=await import('./candidateTraits.ts'),{good,bad,risky}=await import('./memberEffects.ts')
 const plans=[...printed[0],...printed[0].filter(c=>!c.poll).map(c=>({...c,contested:true}))].flatMap(v=>printed[1].flatMap(d=>printed[2].map(c=>({v,d,c})))).filter((_,k)=>k%5===0)
 const worlds=[['large',true],['medium',false],['small',false],['medium',true]].flatMap(([size,near])=>[1,10,20].flatMap(turn=>[true,false].flatMap(repeat=>[true,false].flatMap(issue=>[40,60].map(unity=>({area:{size,near},turn,repeat,issue,unity,held:turn%2*2}))))))
 for(const [i,[,g,,b]] of Object.entries(candidateTraits)){
  const lead=leaderTraits[i==='katter_kennedy'?'bob_katter':i],down=(bad[b]??risky[b])[2];let up=0,own=0,l=0,cross=0
  for(const p of plans)for(const w of worlds){const x={...p,...w},off=down(x);if(good[g][2](x)){up++;own+=off}if(scenes[lead[0][1]][1](x)){l++;cross+=off}}
  assert(own/up<=.6,i+' cancels itself '+Math.round(100*own/up)+'%');assert(cross/l<=.75,i+' undoes the leader card '+Math.round(100*cross/l)+'%')
 }
})
test('A deck holds two of each card that helps your leader',()=>{
 for(const i of ids)for(let seed=0;seed<4;seed++){
  const d=newDeck(seed,named(i)),have=[0,1,2].flatMap(r=>copiesOf(d,r).map(typeOf))
  for(const r of [0,1,2])assert.equal(copiesOf(d,r).length,20)
  for(const [k,h] of leaderTraits[i].entries())if(named(i).includes(h[1]))assert(have.filter(x=>x===h[1]).length>=(k===0&&!dud(i)?2:1),i+' '+h[1])
 }
})
test('No screen keeps the old discount for Albanese in the beta',async()=>{
 const {readFileSync}=await import('node:fs')
 for(const f of ['cardRun.ts','Table.tsx'])for(const line of readFileSync(f,'utf8').split('\n'))if(/leader==='anthony_albanese'/.test(line)&&/olunteers|deal\(/.test(line))assert.match(line,/!save\.experiment/,f)
})
