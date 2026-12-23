import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {shortRule,cardNumber,cardRules,flavour,names,partner,partners,triggers} from './cardRules.ts'
import {assess,begin,play} from './cardRun.ts'
import {combo,printed} from './hand.ts'
import {news} from './game.ts'
const all=printed.flatMap((row,k)=>row.map(card=>({card,row:k})))
test('every printed card has a name, number, flavour line and photo',()=>{
 const art=readFileSync('cardArt.ts','utf8')
 assert.equal(all.length,39)
 assert.deepEqual(printed.map(r=>r.map(c=>c.id).sort()),names.map(r=>r.map(([id])=>id).sort()))
 assert.equal(new Set(all.map(({card})=>cardNumber(card.id))).size,39)
 for(const {card} of all){
  assert.ok(flavour[card.id]?.endsWith('.')&&flavour[card.id].length<=42,card.id)
  assert.ok(art.includes(' '+card.id+':{'),card.id)
  if(card.name)assert.equal(names.flat().find(([id])=>id===card.id)[1],card.name)
 }
})
test('rules use one vocabulary, one order and a signed number with its unit',()=>{
 const form=/^([+−][\d.]+ (Support|Confidence|Unity|reach|stamina|points|pitch)(, or promise one|, included)?|Clears rival pressure|Stops it growing|Free travel)$/
 for(const national of [false,true])for(const {card,row} of all){
  const rules=cardRules({card,row,national})
  assert.ok(rules.length<=5,card.id)
  const place=rules.map(r=>['gain','cost','pair'].indexOf(r.kind))
  assert.deepEqual(place,[...place].sort())
  for(const r of rules){
   assert.ok(triggers.includes(r.when),r.when)
   if(r.kind!=='pair'){assert.match(r.text,form);assert.ok(shortRule(r).length<=22&&!shortRule(r).includes('undefined'),shortRule(r))}
   else assert.match(r.text,/^[^,]+, \+\d+ reach(, −1 stamina)?$/)
  }
  assert.equal(rules.find(r=>r.when==='Tomorrow')?.text,card.next?(card.next>0?'+':'−')+Math.abs(card.next)+' stamina':undefined)
 }
})
test('printed pairs and local risk match the game',()=>{
 const {g}=play({...begin(0,'anthony_albanese'),experiment:true},news.map(n=>n[1]))
 const find=id=>all.find(x=>x.card.id===id)
 for(const [id,[,ids]] of Object.entries(partners)){
  const trio=[0,1,2].map(k=>[id,...ids].map(find).find(x=>x.row===k)?.card??{id:'x',tag:'rest'})
  const {boost,discount}=combo(trio),me=find(id)
  assert.ok(boost)
  assert.ok(partner(me.card,me.row).text.endsWith('+'+boost+' reach'+(discount?', −1 stamina':'')),id)
 }
 const calm=[{id:'home',tag:'local',name:'x',cost:0,next:0,reach:0},{id:'walk',tag:'local',cost:0,next:0,reach:0},{id:'leaflet',tag:'local',cost:0,next:0,reach:0}]
 for(const {card,row} of all.filter(x=>x.row<2)){
  const trio=calm.map((c,k)=>k===row?{...card,name:'x'}:c)
  const said=Number(cardRules({card,row,national:false}).find(r=>r.when==='Risk')?.text.match(/\d+/)[0]??0)
  assert.equal(100-assess({...g,leader:undefined,nominee:undefined},trio,[]).odds,said,card.id)
 }
})
