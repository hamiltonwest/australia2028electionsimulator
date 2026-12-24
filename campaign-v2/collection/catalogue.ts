import manifest from './catalogue.json' with {type:'json'}

export const {cards,starters,honours}=manifest
export type Edition=typeof cards[number]
export const byId=new Map(cards.map(card=>[card.id,card]))
export const classic=new Map(cards.filter(c=>c.kind!=='candidate').map(c=>[c.person,c]))
export const editions=(person:string)=>cards.filter(c=>c.person===person)
export const pool=(kind:'candidate'|'leader'|'vault',key:string)=>cards.filter(c=>c.kind===kind&&c.pool===key)
