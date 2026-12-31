import test from 'node:test'
import assert from 'node:assert/strict'
import './beta-env.mjs'
import './allSeats.mjs'
const N=await import('./everyday.ts'),D=await import('./deck.ts'),E=await import('./officeEffects.ts'),{bends,CAP}=await import('./bend.ts'),{printed}=await import('./hand.ts'),{pay}=await import('./newRules.ts')
const all=[...printed.flat(),...N.fresh.flat()],card=id=>({...all.find(c=>c.id===id)}),trio=(...i)=>i.map(card),S=(more={})=>({unity:50,support:60,turn:6,log:[],...more})
const T=(ids,more)=>N.termsOf(trio(...ids),S(more)),reach=(ids,more)=>T(ids,more).reach.reduce((n,x)=>n+x[1],0)
const day=(turn,more={})=>({turn,ids:['market','walk','phones'],tags:['local','local','local'],place:'A'+turn,ok:true,cheap:false,reach:8,met:true,crew:12,links:10,...more})
test('the N4 list: 8 Venues, 11 Diaries and 16 Crew, which makes 50 of each',()=>{
 assert.deepEqual([0,1,2].map(r=>bends.filter(b=>b.row===r).length),[8,11,16])
 assert.deepEqual([0,1,2].map(r=>printed[r].length+N.fresh[r].length),[50,50,50])
})
test('each bend pays when its condition is met, and not otherwise',()=>{
 const pin=(p,k)=>{p[k].carried=true;return p}
 assert.equal(N.termsOf(pin(trio('parade','walk','phones'),2),S()).reach[0][1],5);assert.equal(reach(['parade','walk','phones']),0)
 assert.equal(N.termsOf(pin(trio('market','walk','crisisteam'),2),S()).shield,true);assert.equal(T(['market','walk','crisisteam']).shield,false)
 const spare=[card('listen'),card('rally'),card('stall')],best=spare.filter(c=>c.id!=='stall'&&c.cost<=2)[0].reach
 assert.equal(reach(['market','stall','phones'],{spare}),Math.min(CAP,Math.floor(best/2)));assert.equal(reach(['market','stall','phones'],{spare:[card('stall')]}),0)
 assert.deepEqual([reach(['market','presser','phones'],{issue:'local'}),reach(['market','presser','phones'],{issue:'media'})],[9,0])
 assert.deepEqual([reach(['market','walk','oldhands'],{log:[day(5)]}),reach(['market','walk','momentum'],{log:[day(5,{links:40})]}),reach(['market','walk','momentum'],{log:[day(5,{links:0})]})],[6,CAP,0])
 assert.deepEqual([reach(['market','walk','gotv'],{turn:15,log:[1,2,3,4,5,6].map(n=>day(n))}),reach(['market','walk','gotv'],{turn:14,log:[day(1)]})],[12,0])
 assert.deepEqual([reach(['market','walk','streetteam'],{far:true}),reach(['market','walk','streetteam'],{far:false})],[8,0])
 assert.deepEqual([reach(['prepoll','evpush','phones']),reach(['market','evpush','phones']),reach(['market','evpush','phones'],{leader:true,turn:15})],[8,0,8])
 assert.deepEqual([reach(['market','walk','damage'],{log:[day(5,{ok:false})]}),reach(['market','walk','damage'],{log:[day(5)]})],[9,0])
 assert.deepEqual(pay([{...card('van'),also:'local'},card('walk'),card('phones')]).links,[true,true])
 assert.equal(T(['airport','walk','recruiters']).fly&&T(['airport','walk','recruiters']).reserve,true);assert.equal(T(['market','nightshift','phones']).next,-2)
})
test('what tonight does to the piles: one card comes forward, none is made or lost, and nothing brings itself back',()=>{
 for(let seed=0;seed<60;seed++){
  const d=D.newDeck(seed);for(const r of [1,2])d.piles[r].discard=d.piles[r].draw.splice(0,8);d.hand=[[],[],d.piles[2].draw.splice(0,2)]
  for(const work of ['post','crew','cheap','order']){
   const a=D.endDay(d,[null,null,null],5,{}),b=D.endDay(d,[null,null,null],5,{work:[work]})
   for(const r of [0,1,2])assert.deepEqual([...D.copiesOf(a,r)].sort(),[...D.copiesOf(b,r)].sort())
   if(work==='crew'){const top=b.piles[2].draw[0];assert.ok(d.piles[2].discard.includes(top)&&!d.hand[2].includes(top));assert.equal(D.cardOf(2,top).reach,Math.max(...d.piles[2].discard.map(c=>D.cardOf(2,c).reach)))}
   if(work==='cheap')assert.ok(D.cardOf(1,b.piles[1].draw[0]).cost<=2)
   if(work==='order'){const [x,y]=b.piles[2].draw.map(c=>D.cardOf(2,c).reach);assert.ok(x>=y)}
   if(work==='post'){const l=b.piles[1].draw[0],p=b.piles[2].draw[0];if(d.piles[1].discard.some(c=>D.typeOf(c)==='letters'))assert.equal(D.typeOf(l),'letters');else if(d.piles[2].discard.some(c=>D.typeOf(c)==='phones'))assert.equal(D.typeOf(p),'phones');else assert.deepEqual(a,b)}
  }
 }
})
test('Two-Town Tour reaches one more place you hold, never one you don’t, and works beside The Messiah',()=>{
 const h=(perks=[],more={})=>({...E.newHQ({setup:{seed:1,role:'candidate'},perks:perks.map(x=>typeof x==='string'?{id:x,day:1}:x),reserves:[]}),...more}),echo=(ids,others,x=h())=>E.officeTerms(x,trio(...ids),5,{off:0,held:0,others,far:false,unity:50})
 assert.deepEqual(echo(['market','twotown','phones'],[['a',1],['b',3]]).echo,['b']);assert.deepEqual(echo(['market','twotown','phones'],[['a',0]]).echo,[]);assert.deepEqual(echo(['market','walk','phones'],[['a',1]]).echo,[])
 const m=echo(['market','twotown','phones'],[['a',1],['b',3],['c',2],['d',1]],h([{id:'messiah',day:1,level:3}],{behind:true}));assert.deepEqual([m.echo,m.messiah],[['b','c','a','d'],true]);assert.equal(echo(['market','twotown','phones'],[['a',1]],h([{id:'messiah',day:1,level:3}],{behind:true})).messiah,true)
})
