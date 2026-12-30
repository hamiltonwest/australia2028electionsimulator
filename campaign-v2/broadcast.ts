// The facts behind the election night coverage. Sources: AEC, "Federal election counting 101" (30 April 2025), for when
// polling places, pre-poll centres and postal votes report; and the 2025 polls' closing times across the time zones.
import type {Booth} from './night.ts'
/** Election day is Saturday 29 April 2028, after daylight saving ends, so the east shares one time. */
export const zone=(state?:string)=>state==='WA'?'AWST':state==='SA'||state==='NT'?'ACST':'AEST'
const say=(m:number)=>{const h=Math.floor(m/60);return (h>12?h-12:h)+':'+String(Math.floor(m%60)).padStart(2,'0')+' pm'}
/** Local time as each count comes in. Small booths report from about 6:45. The big pre-poll counts wait until 9:30, and postals come last. */
export function clock(i:number,booths:readonly Pick<Booth,'kind'>[]){
 const n=booths.length,late=booths.findIndex(b=>b.kind!=='booth'),first=late<1?n:late
 return say(i<first?18*60+45+160*(i/Math.max(1,first)):21*60+30+130*((i-first)/Math.max(1,n-1-first)))
}
/** AEST as seats are called, east to west. Voting ends at 6 pm in each place: 6:30 AEST in SA and the NT, and 8 in WA. */
export const nationClock=(called:number)=>say(called?19*60+5+called*1.2:18*60)
export const closing=['Polls close: Eastern states 6 pm AEST','SA and NT 6:30 pm AEST','WA 8 pm AEST']
/** The two-party-preferred vote for Labor at the 2025 election (AEC). */
export const tpp2025=55.22
export const abbr:Record<string,string>={LIB:'LIB',NAT:'NAT',COA:'L/NP',XEN:'CA'}
/** One line of the ticker. The party's tag comes first, as on a real one. */
export type Item={text:string,party?:string}
const side=(code:string)=>['LIB','NAT','LNP','CLP','COA'].includes(code)?'COA':code
/** Held or gained, against the party that holds the seat now. */
export const change=(held:string,winner:string)=>side(held)===side(winner)?'Hold':'Gain'
