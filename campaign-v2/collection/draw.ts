import {cards,leadersInPacks,pool,type Edition} from './catalogue.ts'
import {leaderId,localLeaders} from './access.ts'

const candidates=cards.filter(c=>c.kind==='candidate'&&!c.hidden)
export function completesTicket(c:Edition,owned:ReadonlySet<string>){
 if(!c.seat||owned.has(c.id))return false
 return localLeaders(c.seat).some(l=>l==='campaign_manager'||owned.has(leaderId(l)))
}
/** Three candidates, mostly from the pack's state. The first is one you are missing while there is one. */
export function draw(key:string,owned:ReadonlySet<string>,random:()=>number){
 const group=pool('candidate',key)
 if(!group.length)throw Error('Unknown pack')
 const chosen:Edition[]=[]
 const pick=(list:Edition[])=>chosen.push(list[Math.floor(random()*list.length)])
 const localSlots=['TAS','ACT','NT'].includes(key)?(key==='TAS'?2:1):3
 const missing=group.filter(c=>!owned.has(c.id))
 const starter=!candidates.some(c=>c.seat!=='Corio'&&owned.has(c.id)&&
  localLeaders(c.seat!).some(l=>l==='campaign_manager'||owned.has(leaderId(l))))
 const playable=starter?missing.filter(c=>completesTicket(c,owned)):[]
 pick(playable.length?playable:missing.length?missing:group)
 while(chosen.length<3){
  const local=chosen.length<localSlots
  const options=(local?group:candidates).filter(c=>!chosen.includes(c)&&(local||c.pool!==key))
  const ready=starter&&!chosen.some(c=>completesTicket(c,owned))?options.filter(c=>completesTicket(c,owned)):[]
  pick(ready.length?ready:options)
 }
 return chosen
}
/** The fourth card. Half the time it is a leader from the pack's own state, while you are missing one. Half the time it is one you are missing. */
export function drawLeader(key:string,owned:ReadonlySet<string>,random:()=>number){
 const home=pool('leader',key),lacks=(list:Edition[])=>list.filter(c=>!owned.has(c.id))
 const list=random()<.5&&lacks(home).length?home:leadersInPacks,missing=lacks(list)
 const from=missing.length&&random()<.5?missing:list
 return from[Math.floor(random()*from.length)]
}
