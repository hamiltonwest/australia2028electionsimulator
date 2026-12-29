import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {backup,finishPack,profile,restore,tear} from './collection/profile.ts'
import {alsoUnlocks,byId,leadersInPacks} from './collection/catalogue.ts'
import {drawLeader} from './collection/draw.ts'
import {numbered,runOf,seriesCards,seriesList,seriesOf,tierOdds} from './collection/series.ts'
const key='es2028_campaign_cards_v1',starters=new Set(['leader:anthony_albanese','leader:angus_taylor'])
const generator=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function wallet(extra){
 const data=new Map(extra?[[key,JSON.stringify({dust:0,dustCredited:1,opened:0,bonusPacks:900,owned:{},...extra})]]:[])
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
test('Every leader in packs has one series card, with both pictures',()=>{
 assert.equal(seriesCards.length,118);assert.deepEqual(seriesList.map(s=>seriesCards.filter(c=>c.series===s).length),[1,12,4,6,13,13,12,9,21,17,4,6])
 const who=seriesCards.flatMap(c=>c.who);assert.equal(new Set(who).size,who.length)
 assert.deepEqual(who.map(p=>'leader:'+p).sort(),leadersInPacks.map(c=>c.id).sort())
 for(const c of seriesCards)for(const s of ['','-back'])assert.ok(existsSync(new URL('../assets/series/'+c.code+s+'.webp',import.meta.url)),c.code+s)
})
test('The Dispatch Box is there from the start and never in a pack. Marles starts as a candidate only',()=>{
 const p=profile(wallet());assert.deepEqual([...p.owned].sort(),['candidate:richard_marles',...starters].sort());assert.deepEqual([...p.series.keys()],['db-01'])
 const random=generator(5);for(let i=0;i<3000;i++)assert.ok(!starters.has(drawLeader('NSW',starters,random).id))
})
test('The bigger series come up 1 pack in 5 and the rare ones 1 in 15, without repeats until complete',()=>{
 const random=generator(9),n=30000,got={}
 for(let i=0;i<n;i++){const t=seriesOf(drawLeader('VIC',starters,random).id).series.tier;got[t]=(got[t]??0)+1}
 for(const [t,odds] of Object.entries(tierOdds))assert.ok(Math.abs(n/got[t]/odds-1)<.08,t+' 1 in '+n/got[t])
 const owned=new Set(starters)
 for(let i=0;i<2000;i++){const l=drawLeader('WA',owned,random),c=seriesOf(l.id);if(c.series.tier!=='every'&&owned.has(l.id))assert.ok(seriesCards.filter(x=>x.series.tier===c.series.tier).every(x=>owned.has('leader:'+x.who[0])));owned.add(l.id)}
})
test('A series card keeps its number, and leaders found earlier are numbered with the next pack',()=>{
 const s=wallet({betaCards:['leader:larissa_waters']});assert.equal(profile(s).series.get('gw-04'),undefined)
 const r=tear(s,'VIC',0,generator(4)),p=profile(s),no=p.series.get('gw-04');assert.ok(no>=1&&no<=1000);assert.equal(p.series.get('db-01'),undefined)
 const pulled=seriesOf(r.items[3].id);if(pulled)assert.ok(p.series.get(pulled.code)>=1)
 const copy=wallet();restore(copy,backup(s));assert.deepEqual(profile(copy).series,p.series)
 finishPack(s,1);tear(s,'QLD',1,generator(8));assert.equal(profile(s).series.get('gw-04'),no)
 const bad=JSON.parse(backup(s));bad.records.cards.seriesNo['gw-04']=1001;assert.throws(()=>restore(wallet(),JSON.stringify(bad)),/print numbers/)
 assert.equal(seriesCards.filter(c=>!numbered(c)).length,1);assert.deepEqual(['cc-01','uh-01','lh-01','sh-01','gw-01','pe-01','cb-01','tb-01','bc-13','cn-01','ap-01'].map(k=>runOf(seriesCards.find(c=>c.code===k))),[250,250,250,250,1000,1000,1000,1000,1000,250,250])
})
test('Only someone who no longer sits brings a candidate card with them',()=>{
 for(const c of byId.values())if(c.kind==='candidate')assert.equal(alsoUnlocks(c.person)===c.id,!!c.hidden,c.id)
})
test('A number above a smaller print run is dropped, then drawn again with the next pack',()=>{
 const s=wallet({betaCards:['leader:penny_wong','leader:larissa_waters'],seriesNo:{'uh-01':847,'gw-04':847}})
 assert.equal(profile(s).series.get('uh-01'),undefined);assert.equal(profile(s).series.get('gw-04'),847)
 tear(s,'VIC',0,generator(6));const no=profile(s).series.get('uh-01');assert.ok(no>=1&&no<=250);assert.equal(profile(s).series.get('gw-04'),847)
})
