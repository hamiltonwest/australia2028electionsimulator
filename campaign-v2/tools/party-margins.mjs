// Projected margin of every sitting Labor and Liberal member in each beta opening, for the Party Room. Negative means the seat is on course to be lost.
// Usage: node --experimental-strip-types tools/party-margins.mjs > partyMargins.json
import {createRequire} from 'node:module'
import {house,betaScenarios} from '../house.ts'
const require=createRequire(import.meta.url);global.window={}
require('../../assets/js/sim-data.js')
const engine=require('../../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA),out={}
for(const s of betaScenarios){
 const h=house(data,engine.count,'Grayndler',0,undefined,s)
 out[s]=Object.fromEntries(h.rows.map(r=>{const inc=window.SIM.DATA.seats.find(x=>x.n===r.name).inc,mine=inc==='LNP'?['COA','LNP','LIB','NAT']:[inc];return [r.name,Math.round((mine.includes(r.winner)?1:-1)*r.margin*10)/10]}))
}
console.log(JSON.stringify(out))
