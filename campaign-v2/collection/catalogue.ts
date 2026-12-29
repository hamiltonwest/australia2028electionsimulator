import manifest from './catalogue.json' with {type:'json'}

export const {starters,honours}=manifest
export const cards=manifest.cards as Edition[]
export type Edition=Omit<typeof manifest.cards[number],'seat'|'home'|'hidden'|'state'|'standing'>&{/** The state whose packs favour this leader. */state?:string,seat?:string,/** The seat a former member held. */home?:string,/** What someone without a seat is now: Senator, Former Premier. */standing?:string,/** Left out of every list and total until it is found. */hidden?:boolean}
export const byId=new Map(cards.map(card=>[card.id,card]))
export const classic=new Map(cards.filter(c=>c.kind!=='candidate').map(c=>[c.person,c]))
export const editions=(person:string)=>cards.filter(c=>c.person===person)
export const pool=(kind:'candidate'|'leader',key:string)=>cards.filter(c=>!c.hidden&&c.kind===kind&&(kind==='leader'?c.state:c.pool)===key)
/** Every leader who can turn up in a pack. */
export const leadersInPacks=cards.filter(c=>c.kind==='leader'&&!c.hidden)
/** The cards a player knows about. */
export const known=(owned:ReadonlySet<string>)=>cards.filter(c=>!c.hidden||owned.has(c.id))
/** The candidate card that comes with someone's leader card, for people who no longer sit. A sitting member's is found on its own. */
export const alsoUnlocks=(person:string)=>{const id='candidate:'+person;return byId.get(id)?.hidden?id:undefined}
