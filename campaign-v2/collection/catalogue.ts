import manifest from './catalogue.json' with {type:'json'}

export const {starters,honours}=manifest
export const cards=manifest.cards as Edition[]
export type Edition=Omit<typeof manifest.cards[number],'seat'|'home'|'hidden'|'state'>&{/** The state whose packs favour this leader. */state?:string,seat?:string,/** The seat a former member held. */home?:string,/** Left out of every list and total until it is found. */hidden?:boolean}
export const byId=new Map(cards.map(card=>[card.id,card]))
export const classic=new Map(cards.filter(c=>c.kind!=='candidate').map(c=>[c.person,c]))
export const editions=(person:string)=>cards.filter(c=>c.person===person)
export const pool=(kind:'candidate'|'leader',key:string)=>cards.filter(c=>!c.hidden&&c.kind===kind&&(kind==='leader'?c.state:c.pool)===key)
/** Every leader who can turn up in a pack. */
export const leadersInPacks=cards.filter(c=>c.kind==='leader'&&!c.hidden)
/** The cards a player knows about. */
export const known=(owned:ReadonlySet<string>)=>cards.filter(c=>!c.hidden||owned.has(c.id))
/** The candidate cards that come with a hidden leader. */
export const alsoUnlocks=(person:string)=>person==='bob_katter'?'candidate:katter_kennedy':'candidate:'+person
