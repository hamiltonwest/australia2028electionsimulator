// Every playable seat: files, stops, areas and candidate. check-seat.mjs runs the long version and sets par.
import test from 'node:test'
import assert from 'node:assert/strict'
import {structure} from './check-seat.mjs'
import {files} from './allSeats.mjs'
const {homes}=await import('./progress.ts'),{localTraits,localEffect}=await import('./nominees.ts')
test('every playable seat has sound files, and par for the three beta scenarios',()=>{
 assert.deepEqual(Object.keys(files).sort(),Object.keys(homes).sort())
 for(const seat of Object.keys(homes)){
  assert.deepEqual(structure(seat),[],seat)
  for(const k of ['blues','recovers','rebirth'])assert(files[seat].par[k]?.length===3&&files[seat].par[k][2]>0,seat+' par '+k)
 }
})
test('the seat check catches broken seats',()=>{
 const broken=(change)=>{const f=structuredClone(files.Corio);change(f);return structure('Corio',f).join('; ')}
 assert.match(broken(f=>f.places.places.push([...f.places.places[0]])),/same name twice/)
 assert.match(broken(f=>{f.places.places[0][1]=-20}),/outside the seat/)
 assert.match(broken(f=>{delete f.areas.of[f.places.booths[0][0]]}),/has no area/)
 assert.match(broken(f=>f.areas.areas.forEach(a=>{a.near=true})),/no area costs travel/)
 assert.match(broken(f=>{f.places.booths.length=3}),/only 3 booths/)
 assert.match(structure('Corio',files.Corio,{...{paths:{},bounds:[[-39,143],[-37,146]]}}).join(),/map has no/)
})
test('candidate traits do what their words say',()=>{
 const local={id:'x',tag:'local'},media={id:'y',tag:'media'},forum={id:'forum',tag:'local'},v={id:'home',tag:'local',name:'z'}
 const reach=(who,d,c,area,repeat=false)=>localEffect(who,[v,d,c],repeat,false,area).reach
 assert.equal(reach('chris_bowen',media,media),5);assert.equal(reach('chris_bowen',local,local),-2)
 assert.equal(reach('mark_butler',forum,local),5);assert.equal(reach('clare_oneil',media,local),5);assert.equal(reach('clare_oneil',forum,media),-3)
 assert.equal(reach('anika_wells',local,media),5);assert.equal(reach('anika_wells',media,media),-2)
 assert.equal(reach('madeleine_king',local,local,{size:'large',near:true}),3);assert.equal(reach('madeleine_king',media,local),-2)
 assert.equal(reach('andrew_leigh',local,local),2);assert.equal(reach('andrew_leigh',local,local,undefined,true),0);assert.equal(reach('andrew_leigh',local,media),-2)
 assert.equal(reach('dan_repacholi',local,local),3);assert.equal(localEffect('dan_repacholi',[v,media,local],false).odds,-10)
 assert.equal(reach('lisa_chesters',local,local),3);assert.equal(reach('lisa_chesters',media,media),-3)
 assert.equal(reach('marion_scrymgour',local,local,{size:'medium',near:false}),5);assert.equal(reach('marion_scrymgour',local,media,{size:'medium',near:true}),-2)
 assert.equal(reach('rebecca_white',local,local,{size:'small',near:true}),5);assert.equal(reach('rebecca_white',media,local),-2)
 for(const id of Object.values(homes))assert.equal(localTraits[id].length,4,id)
})
test('Labor missing the final two never reads as a better result',async()=>{
 const {shareOf,shareTable,inFinal}=await import('./house.ts')
 const near={winner:'ON',runner:'ALP',margin:4,primary:{ALP:30,ON:34,NAT:29}},out={winner:'NAT',runner:'ON',margin:1,primary:{ALP:28,ON:33,NAT:30}}
 assert.equal(shareOf(near,'ALP'),46);assert(!inFinal(out));assert(shareOf(out,'ALP')<=45)
 const t=shareTable([out,{...out,primary:{ALP:29,ON:33,NAT:30}},near,{winner:'ALP',runner:'ON',margin:1,primary:{}}])
 for(let k=1;k<t.length;k++)assert(t[k]>t[k-1],t.join())
})
test('every member effect does what its words say, once in a plan it needs and never in one it does not',async()=>{
 const {members,memberSeats,otherSeats}=await import('./members.ts'),{good,bad,risky,memberEffect}=await import('./memberEffects.ts')
 const card=(id,tag,more={})=>({id,tag,name:'x',...more}),tags=['local','media','rest'],plans=[]
 for(const vt of [...tags,'contest'])for(const rival of [false,true])for(const poll of [false,true])for(const d of [card('radio','media'),card('walk','local'),card('forum','local'),card('rest','rest')])
  for(const ct of tags)for(const repeat of [false,true])for(const size of ['large','medium','small'])for(const near of [true,false])
   plans.push({v:card('home',vt,{...(rival?{contested:true}:{}),...(poll?{poll:true}:{})}),d,c:card('crew',ct),repeat,area:{size,near}})
 for(const [table,sign] of [[good,1],[bad,-1],[risky,-1]])for(const [k,[words,n,when]] of Object.entries(table)){
  const share=plans.filter(when).length/plans.length
  assert(share>0&&share<.95,k+' applies to '+share);assert.equal(Math.sign(n),sign,k);assert(words.includes(String(Math.abs(n))),k+': '+words);assert(words.endsWith('.'))
 }
 // A strength must not be cancelled by its own weakness every time it applies.
 for(const [id,[,,,g,,b]] of Object.entries(members)){
  const on=plans.filter(good[g][2]),net=on.map(p=>memberEffect(g,b,p)[0]);assert(net.some(x=>x>=good[g][1]),id);assert(Math.max(...net)>0)
 }
 assert.equal(new Set(Object.values(members).map(m=>m.slice(2,6).join())).size,Object.keys(members).length)
 assert.equal(Object.keys(memberSeats).length-Object.keys(otherSeats).filter(s=>memberSeats[s]).length,79)
 const labor=window.SIM.DATA.seats.filter(s=>s.inc==='ALP').map(s=>s.n).sort();assert.deepEqual(Object.keys(homes).sort(),[...labor,...Object.keys(otherSeats)].sort())
})
