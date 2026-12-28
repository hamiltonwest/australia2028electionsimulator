// Forwarding: every email has its own answer from everyone who can be sent it, and nobody answers about the wrong one.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs'
import {passed,about,reactions,again,inside} from './spill/passed.ts';import {letters} from './spill/constituents.ts'
const staff=['mel','dan','kaz','dia'],src=readFileSync('spill/mails.tsx','utf8')
test('Every letter has its own answer from all four staff',()=>{for(const l of letters)for(const k of staff)assert(reactions({id:'post2_0',from:'con',name:'Someone Else',sub:l.sub},k).own.length,l.sub+' '+k)})
test('Every other email does too, except from the sender and anyone copied in',()=>{
 const found=[...src.matchAll(/add\(\{id:'([a-z0-9_]+)'(\+)?[^\n]*?from:'([a-z]+)'/g)].filter(x=>!['post','event'].includes(x[1]))
 assert(found.length>=27,String(found.length))
 for(const [,id,plus,from] of found){if(id==='con3'||id==='dan')continue;for(const k of staff.filter(k=>k!==from&&!(id==='dan_f'&&k==='mel')))assert(reactions({id:id+(plus?'2':''),from,sub:'x'},k).own.length,id+' '+k)}
 for(const s of ['nothing yet','heads up – gallery sniffing around','they have names now','cameras at the front','it’s everywhere']){assert(src.includes(s));for(const k of ['kaz','dia'])assert(reactions({id:'dan3',from:'dan',sub:s},k).own.length,s)}
 for(const s of ['overpass (5th email)','saw you on the television']){assert(src.includes(s));for(const k of staff)assert(reactions({id:'con3',from:'con',sub:s},k).own.length,s)}
})
test('Only emails about the overpass get answers about the overpass',()=>{
 const on=s=>/overpass|council myself/.test(s),its=new Set(['con','con6','overpass (5th email)','saw you on the television'])
 for(const [t,x] of Object.entries(passed))if(!its.has(t))for(const s of Object.values(x).flat())assert(!on(s),t+': '+s)
 for(const s of [...Object.values(again),...Object.values(inside)].flat())assert(!on(s),s)
 // The one that was wrong: a constituent's answer, passed on.
 for(const k of staff){const x=reactions({id:'bpost2_00',from:'con',name:'Glenda Vu',sub:'Re: question about hospital wait'},k);assert(![...x.own,...x.pool].some(on));assert.equal(about({id:'bpost2_00',from:'con',sub:'Re: question about hospital wait'}),'')}
})
test('Nobody says the same thing about two different emails',()=>{const all=[...Object.values(passed).flatMap(x=>Object.values(x).flat()),...Object.values(again).flat(),...Object.values(inside).flat()];assert.equal(new Set(all).size,all.length,all.filter((s,i)=>all.indexOf(s)!==i).join())})
