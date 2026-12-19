import {dates,news} from './game.ts'
import standard from './leaders.json' with {type:'json'}
import {vault} from './vault.ts'
const leaders={...standard,...vault}
export type Leader=keyof typeof leaders
export {leaders}
export const longDates=['27 Mar','29 Mar','31 Mar','1 Apr','3 Apr','5 Apr','7 Apr','8 Apr','10 Apr','12 Apr','14 Apr','15 Apr','17 Apr','19 Apr','21 Apr','22 Apr','24 Apr','26 Apr','27 Apr','28 Apr']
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
