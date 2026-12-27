import {daily,DAYS,earlyVoting,lateFrom} from './days.ts'
import {roll} from './trail.ts'
import type {Sites} from './places.ts'

/** How many of the three stops are polling places. None before early voting opens, all three on election day. */
export function pollStops(seed:number,turn:number){
 if(turn<earlyVoting)return 0
 if(turn>=DAYS)return 3
 const chance=.05+.08*(turn-earlyVoting)
 return 1+[1,2].filter(n=>roll(seed,'polling-'+n,turn)<chance).length
}
/** What an ordinary stop is still worth. Each day of early voting takes another 4% of the audience. */
export const fade=(turn:number)=>turn<earlyVoting?1:1-.04*(turn-earlyVoting+1)
/** Today's multiplier on a swing. A polling stop always counts in full. The standard game keeps its late cut. */
export const voteScale=(turn:number,poll=false)=>daily?poll?1:Math.round(fade(turn)*100)/100:turn>=lateFrom?.6:1
/** Shuffle places so that busier ones tend to come first. The square root keeps small centres in play. */
export const byCrowd=(seed:number,channel:string,names:readonly string[],votes?:ReadonlyMap<string,number>)=>names
 .map((n,i)=>({n,key:-Math.log(Math.max(1e-9,roll(seed,channel+n,i)))/Math.sqrt(votes?.get(n)??1)})).sort((a,b)=>a.key-b.key).map(x=>x.n)
export type Vote={polls:number,rivalPoll:boolean,names?:readonly string[],votes?:ReadonlyMap<string,number>}
/** The rival is at one of the three stops, so the more polling stops there are, the likelier they are at one. */
export function voteDay(seed:number,turn:number,sites?:Sites):Vote|undefined{
 if(!daily)return
 // A seat can have a single early voting centre, as Bass did in 2025, so a day never offers more polling places than exist.
 const polls=Math.min(pollStops(seed,turn),(turn>=DAYS?sites?.booths:sites?.centres)?.length??3)
 return {polls,rivalPoll:roll(seed,'rival-polling',turn)<polls/3,names:turn>=DAYS?sites?.booths:sites?.centres,votes:turn>=DAYS?undefined:sites?.votes}
}

/** National stakes in the beta: how much harder visits, ads and headlines land than in the standard game. */
export const national=daily?{visit:3,headline:3,room:4}:{visit:1,headline:1,room:Infinity}
/** National campaigns in the beta: a headline is worth more the more decisively it is won. Sized from real Australian campaigns (BALANCE-B2).
 *  `sharp` to `loose` is the rival's form, drawn once a campaign as pitch a day: some rivals run a tight ship and some a shambles.
 *  `luck` is the spread of each day's pitch roll around 3.
 *  `size` scales every headline, `par` is an ordinary winning margin in pitch, `most` caps a rout, `room` is where the soft wall sits in points. */
export const swings={size:1.5,par:2.2,most:2.5,room:3.5,sharp:0,loose:-1.4,luck:2.5}
export const decisive=(margin:number)=>Math.max(.2,Math.min(swings.most,Math.abs(margin)/swings.par))
export const rivalForm=(draw:number)=>Math.round((swings.loose+(swings.sharp-swings.loose)*draw)*10)/10
/** A swing that pushes a party further out meets resistance. Coming back toward the start is always full strength. */
export const resisted=(now:number,move:number,room=national.room)=>now*move<=0||room===Infinity?move:move/(1+(now/room*2)**2)
