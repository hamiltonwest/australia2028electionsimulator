// Notes what each candidate card said when its picture was taken, so a test can tell when one is out of date.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const careers=JSON.parse(readFileSync(new URL('collection/careers.json',import.meta.url)))
// The same key careers.json uses. See nameKey in collection/Career.tsx.
const key=n=>n.toLowerCase().replaceAll('ö','o').replaceAll('à','a').replace(/['’]/g,'').replace(/[^a-z]+/g,'_')
const {cards}=JSON.parse(readFileSync(new URL('collection/catalogue.json',import.meta.url)))
/** Everything on the card that can change, front and back. */
export const says=c=>createHash('sha1').update(JSON.stringify([c.name,c.party,c.seat,c.grade,c.traits,c.art,c.number,careers[key(c.name)]])).digest('hex').slice(0,10)
export const now=Object.fromEntries(cards.filter(c=>c.kind==='candidate'&&!c.hidden).map(c=>[c.id.slice(10),says(c)]))
if(process.argv[1]?.endsWith('card-pictures.mjs'))writeFileSync(new URL('../assets/packs/cards/made.json',import.meta.url),JSON.stringify(now,null,1)+'\n')
