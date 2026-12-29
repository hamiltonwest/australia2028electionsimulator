// Writes LEADER-TRAITS.md from the rules. node --experimental-strip-types leader-traits-doc.mjs
import {writeFileSync} from 'node:fs'
const {candidateTraits,candidateWords}=await import('./candidateTraits.ts'),{nominees}=await import('./nominees.ts')
const {leaderTraits,words,dud}=await import('./leaderTraits.ts'),{leaders}=await import('./calendar.ts')
const party={ALP:'Labor',LIB:'Liberal',LNP:'Liberal and LNP',NAT:'Nationals',GRN:'Greens',IND:'Independents',ONP:'One Nation',ON:'One Nation',KAP:'Katter’s Australian Party'}
const row=i=>`| ${leaders[i].name} | **${leaderTraits[i][0][0]}** · ${words(leaderTraits[i][0])} | **${leaderTraits[i][1][0]}** · ${words(leaderTraits[i][1])} |`
const ids=Object.keys(leaderTraits),out=['# Leader traits','','Made from `leaderTraits.ts` by `leader-traits-doc.mjs`. Don’t edit by hand. Beta only: the standard game keeps its own.','']
const {isLegend}=await import('./vault.ts')
out.push('## Found with a Vault Legend','','Hidden until the Vault Legend is pulled. Slightly stronger than usual, with one weakness like everyone else.','','| Leader | Strength | Weakness |','| --- | --- | --- |',...ids.filter(isLegend).map(row),'')
const groups={};for(const i of ids.filter(i=>!isLegend(i)&&!dud(i)))(groups[party[leaders[i].party]??leaders[i].party]??=[]).push(i)
for(const [g,list] of Object.entries(groups))out.push('## '+g,'','| Leader | Strength | Weakness |','| --- | --- | --- |',...list.map(row),'')
out.push('## Two weaknesses','','No strength at all.','','| Leader | Weakness | Second weakness |','| --- | --- | --- |',...ids.filter(dud).map(row),'')
out.push('## The same people as candidates','','A separate, simpler pair on the candidate card, from `candidateTraits.ts`. Members not listed keep the pair they already had.','','| Candidate | Strength | Weakness |','| --- | --- | --- |',...Object.keys(candidateTraits).map(i=>{const w=candidateWords(i);return `| ${nominees[i].name}${i==='katter_kennedy'?' (Kennedy)':i==='bob_katter'?' (Vault)':''} | **${w[0]}** · ${w[1]} | **${w[2]}** · ${w[3]} |`}),'')
writeFileSync(new URL('LEADER-TRAITS.md',import.meta.url),out.join('\n'))
