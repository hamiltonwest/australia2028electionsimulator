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
/** The two-party-preferred vote for Labor at the 2025 election (AEC). */
export const tpp2025=55.22
export const abbr:Record<string,string>={LIB:'LIB',NAT:'NAT',COA:'L/NP',XEN:'CA'}
const side=(code:string)=>['LIB','NAT','LNP','CLP','COA'].includes(code)?'COA':code
/** Held or gained, against the party that holds the seat now. */
export const change=(held:string,winner:string)=>side(held)===side(winner)?'Hold':'Gain'
/** Labor's two-party-preferred vote in each state in 2025. AEC Tally Room, "Two party preferred by state", final results. */
export const tppState2025:Record<string,number>={NSW:55.27,VIC:56.35,QLD:49.42,WA:55.84,SA:59.20,TAS:63.34,ACT:72.49,NT:54.25}
export const stateOrder=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'] as const
export const stateName:Record<string,string>={NSW:'New South Wales',VIC:'Victoria',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',TAS:'Tasmania',ACT:'ACT',NT:'Northern Territory'}
/** A seat as the coverage tells it. Winner, runner-up and holder are party rooms, so a Coalition seat is Liberal, National, LNP or CLP. */
export type LiveRow={name:string,state:string,winner:string,runner:string,margin:number,held:string,mem:string,tpp:number,formal:number,primary:Record<string,number>}
export const group=side
export const gained=(r:LiveRow)=>change(r.held,r.winner)==='Gain'
/** Seats won, in the order a results strip gives them. Anyone small goes into Others. */
export function seatsWon(rows:readonly LiveRow[]){
 const n=(c:string)=>rows.filter(r=>side(r.winner)===c).length,a=n('ALP'),c=n('COA'),on=n('ON'),g=n('GRN')
 return {a,c,on,g,o:rows.length-a-c-on-g}
}
/** First preferences over the seats called so far, by the votes in each. */
export function firstPrefs(rows:readonly LiveRow[]){
 const all=rows.reduce((n,r)=>n+r.formal,0)||1,out:Record<string,number>={}
 for(const r of rows)for(const [p,v] of Object.entries(r.primary))out[p]=(out[p]??0)+v*r.formal/all
 return out
}
/** Each state's two-party vote and swing. A state has no swing until every seat in it is called, because part of a state is not a fair sample. */
export function swings(called:readonly LiveRow[],all:readonly LiveRow[]){
 return stateOrder.map(state=>{
  const here=called.filter(r=>r.state===state),of=all.filter(r=>r.state===state).length,votes=here.reduce((n,r)=>n+r.formal,0)
  if(here.length<of||!votes)return {state,called:here.length,of}
  const tpp=here.reduce((n,r)=>n+r.tpp*r.formal,0)/votes
  return {state,called:of,of,tpp,swing:tpp-tppState2025[state]}
 })
}
/** Won, and the change from what each party held going in. */
export function partyTotals(rows:readonly LiveRow[]){
 const codes=[...new Set(rows.flatMap(r=>[side(r.winner),side(r.held)]))]
 return codes.map(code=>{const won=rows.filter(r=>side(r.winner)===code).length;return {code,won,change:won-rows.filter(r=>side(r.held)===code).length}}).sort((a,b)=>b.won-a.won||b.change-a.change)
}
/** Which seats a caption is worth: gains, then the closest holds. */
export const newsworthy=(rows:readonly LiveRow[])=>[...rows.filter(gained),...rows.filter(r=>!gained(r)).sort((a,b)=>a.margin-b.margin).slice(0,12)]
