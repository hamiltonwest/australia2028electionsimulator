// WIKI-6: finished campaigns, kept so their articles can be read again and compared. Newest first.
import type {Election} from './WikiStage'
import {formation} from './wikiStory.js'
export type Past={id:string,/** When the campaign finished. */at:string,/** Fixes the ten years after the election, so the same article always tells the same future. */salt:number,election:Election}
export const pastKey='campaign_v2_elections_1',KEEP=20
type Store=Pick<Storage,'getItem'|'setItem'>
const hash=(text:string)=>{let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h.toString(36)}
/** The same campaign with the same count is one election, however often its result is opened. */
export const electionId=(e:Election)=>hash(JSON.stringify([e.seed,e.scenario,e.side,e.member,e.leader,e.result.local.name,e.result.rows.map(r=>r.winner),Object.values(e.result.votes).map(v=>v.toFixed(3)),e.plan?.g,e.plan?.total]))
export function pastElections(store:Store):Past[]{
 try{
  const list=JSON.parse(store.getItem(pastKey)??'[]')
  return Array.isArray(list)?list.filter(p=>typeof p?.id==='string'&&p.election?.result?.rows?.length===150&&p.election.result.local):[]
 }catch{return []}
}
/** Only what the article reads. The count's working is left out, which makes it a third of the size. */
function slim(e:Election):Election{
 const {rows,local,...rest}=e.result,row=(r:typeof local)=>({name:r.name,state:r.state,region:r.region,winner:r.winner,runner:r.runner,margin:Math.round(r.margin*1e4)/1e4})
 return {...e,plan:e.plan??formation(rows,rest.tpp,e.seed),result:{...rest,rows:rows.map(row),local:{...row(local),primary:local.primary}} as unknown as Election['result']}
}
export function keep(store:Store,election:Election,now=new Date(),salt=crypto.getRandomValues(new Uint32Array(1))[0]):Past{
 const id=electionId(election),list=pastElections(store),old=list.find(p=>p.id===id)
 if(old)return old
 const past={id,at:now.toISOString(),salt,election:slim(election)}
 // Storage can be full. Older elections make way before the new one is given up.
 for(let n=KEEP;n>0;n=Math.floor(n/2))try{store.setItem(pastKey,JSON.stringify([past,...list].slice(0,n)));break}catch{}
 return past
}
