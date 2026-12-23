import './allSeats.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {begin,play,commit,reply} from './cardRun.ts'
import {combinations,cost,isForum} from './hand.ts'
import {stakes} from './events.ts'
import {news} from './game.ts'
const sites=news.map(n=>n[1])
test('the figures printed in the newspaper are the ones the game applies',()=>{
 const seen=new Set()
 for(let seed=0;seed<40;seed++)for(const option of [0,1,2]){
  let s={...begin(seed,'anthony_albanese'),experiment:true}
  for(let i=0;i<8;i++){
   const now=play(s,sites)
   if(now.pending){
    const before=now.g.shift,power=now.g.power
    s=reply(s,sites,option)
    const after=play(s,sites),{effect,success,power:gained}=after.history.at(-1).response
    assert.equal(after.g.shift-before,effect)
    assert.equal(effect,[0,success?stakes.win:stakes.lose,stakes.quiet][option])
    if(option===2)assert.equal(gained,now.pending.reward)
    seen.add(option+'-'+success)
    if(option===0){
     const plans=combinations(after.current).filter(p=>cost(p)<=after.stamina)
     for(const keep of [true,false]){
      const plan=plans.find(p=>isForum(p[1])===keep)
      if(!plan)continue
      const next=play(commit(s,plan),sites),line=next.journal.find(j=>j.includes(keep?'Forum delivered':'Broken commitment'))
      assert.ok(line?.includes((keep?'+0.09':'-0.28')),line);seen.add('promise-'+keep)
     }
    }
    break
   }
   s=commit(s,combinations(now.current).filter(p=>cost(p)<=now.stamina)[0])
  }
 }
 assert.deepEqual([...seen].sort(),['0-null','1-false','1-true','2-null','promise-false','promise-true'])
})
