// Checks the planned 150-card list and writes CARD-CATALOGUE.md. Run: node --experimental-strip-types card-plan.mjs
import {readFileSync,writeFileSync} from 'node:fs'
// The polling cards are only in the beta deck.
globalThis.location={search:'?effects=1'}
const {printed}=await import('./hand.ts')
const rows={Venue:[],Diary:[],Crew:[]},problems=[]
let row
for(const line of readFileSync('card-plan.txt','utf8').split('\n')){
 if(!line||line[0]==='#')continue
 const head=line.match(/^\[(\w+)\]$/)
 if(head){row=head[1];continue}
 const [id,name,tag,cost,reach,rarity,effect,...extra]=line.split('|')
 if(!effect||extra.length)problems.push('Malformed: '+line)
 rows[row].push({id,name,tag,cost:+cost,reach:+reach,rarity,effect,row})
}
const all=Object.values(rows).flat(),live=printed.flat().filter(c=>c.id!=='rival')
for(const [k,list] of Object.entries(rows)){
 if(list.length!==50)problems.push(k+' has '+list.length)
 const n=r=>list.filter(c=>c.rarity===r).length
 console.log(k,list.length,'C',n('C'),'U',n('U'),'R',n('R'),'L',n('L'))
}
const unique=(what,key)=>{const seen=new Map();for(const c of all){const v=key(c);if(seen.has(v))problems.push('Same '+what+': '+seen.get(v)+' / '+c.name);seen.set(v,c.name)}}
unique('id',c=>c.id);unique('name',c=>c.name.toLowerCase());unique('effect',c=>c.effect.toLowerCase())
// Two cards whose rules differ only in their numbers are still the same card.
unique('effect apart from its numbers',c=>c.effect.toLowerCase().replace(/[+−]?\d+%?/g,'#'))
for(const c of all){
 if(/(^| )-\d/.test(c.effect))problems.push('Hyphen used as minus: '+c.name)
 if(!/\.$/.test(c.effect)||c.effect.length>105)problems.push('Wording: '+c.name+' '+c.effect.length)
 if(c.name.length>24)problems.push('Long name: '+c.name)
}
const changed=[]
for(const old of live){
 const plan=all.find(c=>c.id===old.id)
 if(!plan){problems.push('Missing live card '+old.id);continue}
 if(plan.cost!==old.cost||plan.reach!==old.reach)changed.push(plan.name+' '+old.cost+'/'+old.reach+' to '+plan.cost+'/'+plan.reach)
}
console.log('changed cost or reach:',changed.join(', ')||'none')
if(problems.length){console.error(problems.join('\n'));process.exit(1)}
const R={C:'Common',U:'Uncommon',R:'Rare',L:'Legendary'},isLive=c=>live.some(x=>x.id===c.id)
const table=list=>'| # | Card | Tag | Stamina | Reach | Rarity | Effect |\n| ---: | --- | --- | ---: | ---: | --- | --- |\n'+list.map((c,i)=>`| ${i+1} | ${isLive(c)?'**'+c.name+'**':c.name} | ${c.tag} | ${c.cost} | ${c.reach} | ${R[c.rarity]} | ${c.effect} |`).join('\n')
writeFileSync('CARD-CATALOGUE.md',`# Campaign ’28 | Planned card catalogue

**150 cards, 50 in each type, no two with the same effect.** This is a plan. The ${live.length} cards in bold are in the game today, and some of them gain a new effect here. Costs, reach and effects are starting points for testing.

Generated from \`card-plan.txt\` by \`card-plan.mjs\`. Edit the text file, then run the script. It fails if two cards share a name or an effect, or differ only in their numbers.

## How to read it

- **Support** is Public Confidence in national campaigns. Risk figures are for local campaigns. National figures are smaller.
- **Polling stops keep to the election calendar.** None appear until early voting opens on day 10. From then one of the three stops is always a pre-poll, with a growing chance of more. On election day all three are polling places. Pre-poll cards are Early Voting Centre, Pre-Poll Queue, Shopping Centre Pre-Poll and Mobile Polling Team. Election day cards are School Polling Place, Church Hall Booth, Democracy Sausage Stall and Showground Booth.
- **Polling stops never lose reach to early voting.** Other stops do, a little more each day.
- **The rival is at one of the three stops.** It can be any of them, including a polling stop. That stop keeps its own cost, reach and effect, clears rival pressure and adds 29 points of risk. The rival is a marker, so there is no separate Rival Stop card.
- Rival pressure exists only in local campaigns. Cards that use it change national pitch instead.
- Every card also keeps the general rule that matching tags score a pair. That bonus belongs to the plan, so it is not repeated on each card.
- Rarity per type is 30 Common, 12 Uncommon, 6 Rare and 2 Legendary. It reflects how unusual a card is. Rare cards do not replace weaker copies.

${Object.entries(rows).map(([k,l])=>'## '+k+'\n\n'+table(l)).join('\n\n')}
`)
console.log('ok',all.length,'cards,',all.filter(c=>!isLive(c)).length,'new')
