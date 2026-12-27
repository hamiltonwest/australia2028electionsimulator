import {classic} from './collection/catalogue.ts'
import {profiles,profileIds,type NewLeader} from './leaderProfiles.ts'
import {longDates} from './days.ts'
import {dates,news} from './game.ts'
import standard from './leaders.json' with {type:'json'}
import {vault} from './vault.ts'
import others from './otherLeaders.json' with {type:'json'}
// Keep the original binder data intact. Campaign headings also appear in turn reports.
const campaignTitles:Record<string,string>={
 'The Submarine Bill':'Media Scrutiny','Coup Scar':'Rival Pressure','The Ghost of 2019':'Hostile Crowds',
 'Plácido Domingo':'Media Showmanship','One seat to 76+':'Tough Territory',
 'By-election, then 76+':'Hostile Crowds','Yesterday’s News':'Media Fatigue',
 'The Continuity Candidate':'Tough Territory','Canberra Bubble':'Press Pressure',
 'The Old Campaigner':'Hostile Crowds','Senate Seat and Left Label':'Local Disconnect',
 'Power-Bill Lightning Rod':'Local Energy Backlash','High-wire temper':'Local Friction'
}
function title(name:string){
 return campaignTitles[name]??name.replace(/(^|[ -])([a-z]+)/g,(word,prefix:string,part:string)=>
  ['the','of','for','and','with','on','to'].includes(part)?word:prefix+part[0].toUpperCase()+part.slice(1))
}
const roster={...standard,...vault}
const known=Object.fromEntries(Object.entries(roster).map(([id,p])=>[id,{
 ...p,strength:title(p.strength),liability:title(p.liability)
}])) as typeof roster
/** Leaders of the other parties, and the campaign manager who stands behind an independent (beta). */
export const originalLeaders={...known,...others}
const additions=Object.fromEntries(profileIds.map(id=>{
 const card=classic.get(id)!
 const [strength,,liability]=profiles[id]
 return [id,{name:card.name,art:card.art,grade:card.grade,number:Number(card.number.replace(/\D/g,'')),total:116,
  party:card.pool==='ONP'?'ON':card.pool,strength,liability}]
})) as Record<NewLeader,typeof others.angus_taylor>
const leaders={...originalLeaders,...additions}
export type Leader=keyof typeof leaders
export {leaders}
export {longDates}
export const calendar=(run:{leader?:Leader})=>run.leader?longDates:dates
export const fullNews=[
 news[0],...news.slice(1,8),
 ['Local nurses call for a public meeting','Warner',0],
 ['The morning show asks about grocery prices','Lawnton',1],
 ['Commuters organise a station rally','Petrie',0],
 ['A housing proposal leads the evening news','Samford',1],
 ['Small businesses host a meet and greet','Bray Park',0],
 ['A new poll sparks leadership rumours','Dayboro',1],
 ['Residents want answers on flood cover','Strathpine',0],
 ['The press gallery questions school funding','Eatons Hill',1],
 ['A sports club seeks a community grant','Arana Hills',0],
 ['A vacancy opens on the evening panel','Kurwongbah',1],
 news[8],news[9]
] as const
/** In the beta some headlines belong to their day. The other days draw from the shuffled list. */
export const datedNews:Record<number,readonly [string,string,number]>={
 8:['Families gather for Easter Sunday','',0],10:['Early voting opens today','',0],17:['Crowds gather for Anzac Day services','',0],
 20:news[9],21:['Polling places are open','',0]
}
