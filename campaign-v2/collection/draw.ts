import {cards,pool,type Edition} from './catalogue.ts'
import {leadersOf} from '../progress.ts'
import {leaderId} from './access.ts'

const candidates=cards.filter(c=>c.kind==='candidate')
export function completesTicket(c:Edition,owned:ReadonlySet<string>){
 if(!c.seat||owned.has(c.id))return false
 return leadersOf(c.seat).some(l=>l==='campaign_manager'||owned.has(leaderId(l)))
}
// P4.4 balance model shared with the forthcoming opening screen. No spending or saving here.
export function draw(kind:'candidate'|'leader',key:string,owned:ReadonlySet<string>,random:()=>number){
 const group=pool(kind,key)
 if(!group.length)throw Error('Unknown pack')
 const chosen:Edition[]=[]
 const pick=(list:Edition[])=>chosen.push(list[Math.floor(random()*list.length)])
 const localSlots=kind==='candidate'&&['TAS','ACT','NT'].includes(key)?(key==='TAS'?2:1):3
 const missing=group.filter(c=>!owned.has(c.id))
 const starter=kind==='candidate'&&!candidates.some(c=>c.seat!=='Corio'&&owned.has(c.id)&&
  leadersOf(c.seat!).some(l=>l==='campaign_manager'||owned.has(leaderId(l))))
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
