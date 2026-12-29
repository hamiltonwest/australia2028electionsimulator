import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {now} from './card-pictures.mjs'
import {byId} from './collection/catalogue.ts'
import {finishPack,profile,tear} from './collection/profile.ts'
import {chance,peekPack,stageCards} from './collection/stage.ts'
import {legendId,legends} from './collection/legends.ts'
import {numbered,seriesCards} from './collection/series.ts'
import {shelves} from './collection/store.ts'
const key='es2028_campaign_cards_v1',scene=new URL('../assets/packs/open/',import.meta.url),there=src=>existsSync(new URL(src,scene))
const wallet=extra=>{const m=new Map([[key,JSON.stringify({dust:0,dustCredited:1,opened:0,bonusPacks:900,owned:{},...extra})]]);return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
test('Every card a pack can hold has a full-size picture, and every pack has its foil',()=>{
 const p=profile(wallet({betaCards:legends.map(legendId)}))
 const all=stageCards([...byId.values()].filter(c=>c.kind==='candidate'&&!c.hidden).map(c=>c.id).concat(seriesCards.filter(numbered).map(c=>'leader:'+c.who[0]),legends.map(legendId)).map(id=>({id,dust:0})),p)
 assert.equal(all.length,150+66+117+19);for(const c of all)assert.ok(there(c.src)&&there(c.back),c.src+' '+c.back)
 for(const k of ['steps','palace'])for(let i=0;i<9;i++)assert.ok(there('../cards/'+k+i+'.webp'))
 for(const k of shelves)for(const e of ['f','fm','fn','b'])assert.ok(there('../foil/'+k+'-'+e+'.webp'),k+e)
})
test('No candidate has changed since their picture was taken. If this fails, run card-pictures.py then card-pictures.mjs',()=>{
 const made=JSON.parse(readFileSync(new URL('../cards/made.json',scene)));assert.deepEqual(Object.keys(now).filter(k=>made[k]!==now[k]),[])
})
test('Looking ahead saves nothing, and the pack then holds exactly what was fetched',()=>{
 const s=wallet();let seed=5;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<60;i++){
  const again=chance(random),before=s.m.get(key),k=shelves[i%8],ahead=peekPack(s,k,again());assert.equal(s.m.get(key),before)
  const o=tear(s,k,profile(s).serial,again());assert.deepEqual(stageCards(o.items,profile(s)),ahead);assert.equal(ahead.length,4);assert.ok(ahead[3].tier&&ahead[3].no>=1&&ahead[3].no<=ahead[3].run)
  finishPack(s,o.serial)
 }
})
