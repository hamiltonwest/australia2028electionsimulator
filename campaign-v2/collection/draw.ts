import {cards,leadersInPacks,pool,type Edition} from './catalogue.ts'
import {leaderId,localLeaders} from './access.ts'
import {inTier,tierOdds} from './series.ts'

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
 const starter=!candidates.some(c=>c.seat&&c.seat!=='Corio'&&owned.has(c.id)&&
  localLeaders(c.seat).some(l=>l==='campaign_manager'||owned.has(leaderId(l))))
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
const tiers=Object.fromEntries((['every','fifth','rare'] as const).map(t=>[t,leadersInPacks.filter(c=>inTier(c,t))])) as Record<'every'|'fifth'|'rare',Edition[]>
/** The fourth card. Mostly it is from the everyday series, 1 pack in 5 from the bigger ones and 1 in 15 from the rare ones.
 * Outside the rare ones, half the draws favour the pack's own state while you are missing one from it.
 * Half of the everyday draws go straight to a card you are missing. The other series never repeat while one is missing. */
export function drawLeader(key:string,owned:ReadonlySet<string>,random:()=>number){
 const lacks=(list:Edition[])=>list.filter(c=>!owned.has(c.id)),at=random()
 const tier=at<1/tierOdds.rare?'rare':at<1/tierOdds.rare+1/tierOdds.fifth?'fifth':'every'
 const home=tiers[tier].filter(c=>c.state===key),list=tier!=='rare'&&random()<.5&&lacks(home).length?home:tiers[tier],missing=lacks(list)
 const from=missing.length&&(tier!=='every'||random()<.5)?missing:list
 return from[Math.floor(random()*from.length)]
}
