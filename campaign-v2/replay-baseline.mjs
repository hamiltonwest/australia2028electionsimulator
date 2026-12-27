// N1.0: replays fixed seeds through both campaigns and hashes the state after every day.
// `node --experimental-strip-types replay-baseline.mjs --write` records a new baseline. Only do that for a deliberate rules change.
import './beta-env.mjs'
import './allSeats.mjs'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
const {writeFileSync}=await import('node:fs')
const {begin,play,commit,assess,reply}=await import('./cardRun.ts')
const {combinations,dealtId}=await import('./hand.ts')
const {localSites}=await import('./places.ts')
const {roll}=await import('./trail.ts')
const {DAYS}=await import('./days.ts')
const {homes,leadersOf}=await import('./progress.ts')
const {itinerary}=await import('./tour.ts')
const {leadership}=await import('./leadership.ts')
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA)
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,16)
/** Seat types from the N1 brief: starter, hard, safe, contested, rural independent and Greens. */
export const seats=['Corio','Dickson','Bowman','Bradfield','Indi','Ryan']
export const seeds=[1,2,3,4]
// The dealt hand, every affordable trio with its price, odds, pair and next stamina, and the settled state.
const face=c=>[c.id,c.name,c.cost,c.tag,!!c.carried,!!c.contested]
export function local(seat,seed){
 const sites=localSites(seat),days=[]
 let save={...begin(seed,leadersOf(seat)[0],homes[seat]),experiment:true}
 for(let i=0;i<DAYS;i++){
  const {g,current,previous,stamina}=play(save,sites)
  const legal=combinations(current).map(p=>[p,assess(g,p,previous)]).filter(([,a])=>a.cost<=stamina)
  const offers=legal.map(([p,a])=>[p.map(dealtId),a.cost,a.odds,a.power,a.pair,a.next,a.swing(true),a.swing(false)])
  save=commit(save,legal[Math.floor(roll(seed,'n1-replay',i)*legal.length)][0])
  let after=play(save,sites)
  if(after.pending){save=reply(save,sites,1);after=play(save,sites)}
  days.push(hash([current.map(r=>r.map(face)),offers,after.g,after.stamina,after.history.at(-1)]))
 }
 return hash(days)
}
export function national(party,seed){
 const save={experiment:true,party,scenario:'blues',seed,orders:[]},days=[]
 const run=()=>leadership(save,data,engine.count)
 let state=run()
 for(let i=0;i<DAYS;i++){
  const {tour,result,desk}=state
  const legal=combinations(tour.hand).map(p=>itinerary(tour,result,desk,p)).filter(t=>t.spent<=tour.stamina)
  const trip=legal[Math.floor(roll(seed,'n1-replay',i)*legal.length)]
  days.push([tour.hand.map(r=>r.map(face)),legal.map(t=>[t.cards.map(dealtId),t.spent,t.risk,t.reach,t.pair,t.next,t.pitch])])
  save.orders.push({seat:trip.cards[0].name,action:trip.action,play:{ids:trip.cards.map(dealtId)}})
  state=run()
  days.push([state.tracks,state.tour?.stamina,state.result.rows.map(r=>[r.winner,+r.margin.toFixed(6)])])
 }
 return hash(days)
}
export const record=()=>({local:Object.fromEntries(seats.map(s=>[s,seeds.map(n=>local(s,n))])),national:Object.fromEntries(['ALP','COA'].map(p=>[p,seeds.slice(0,2).map(n=>national(p,n))]))})
// replay-baseline.json is the game before the card redesign and is never rewritten. National campaigns became swingier on 27 December 2026.
if(process.argv.includes('--write'))writeFileSync(new URL('./replay-baseline-swing.json',import.meta.url),JSON.stringify({national:record().national},null,1)+'\n')
