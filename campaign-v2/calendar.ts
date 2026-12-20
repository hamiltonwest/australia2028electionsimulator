import {longDates} from './days.ts'
import {dates,news} from './game.ts'
import standard from './leaders.json' with {type:'json'}
import {vault} from './vault.ts'
const leaders={...standard,...vault}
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
