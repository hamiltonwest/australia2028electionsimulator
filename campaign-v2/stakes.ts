// B2 · Draft 4. A local campaign is worth 5–10 points, with soft walls,
// a soft lead that slips toward a floor, daily news swings and good-streak momentum.
// Works in the seat's two-party share. `shares` maps local primary points to that share,
// one entry per point from `lo`, because the count is not linear in every seat (Grayndler is Labor v Greens).
import {roll} from './trail.ts'

export const STAKES={scale:6,free:2,soften:2.5,floor:.35,slip:.3,full:8,news:1.2,streak:.1,streakCap:3} as const
export type Lean={c:number,lo:number,shares:number[]}
export type Morning={slip:number,news:number}
export type Stake={c:number,lean:Lean,p:number,s:number,floor:number,streak:number}

/** Strength of a move that pushes x points further out, past the free room. */
const wall=(x:number)=>x<=STAKES.free?1:1/(1+((x-STAKES.free)/STAKES.soften)**2)

export function begin(lean:Lean):Stake{
 const m=Math.max(0,lean.c-50)
 return {c:lean.c,lean,p:0,s:lean.c,floor:50+STAKES.floor*m,streak:0}
}
/** Labor's share at p local primary points. */
export function shareAt(lean:Lean,p:number){
 const x=Math.max(0,Math.min(lean.shares.length-1.000001,p-lean.lo)),i=Math.floor(x)
 return lean.shares[i]+(lean.shares[i+1]-lean.shares[i])*(x-i)
}
/** The primary points that give share s (the table rises with p). */
export function pointsAt(lean:Lean,s:number){
 const t=lean.shares
 if(s<=t[0])return lean.lo
 for(let i=1;i<t.length;i++)if(t[i]>=s)return lean.lo+i-1+(t[i]>t[i-1]?(s-t[i-1])/(t[i]-t[i-1]):1)
 return lean.lo+t.length-1
}
/** Local primary points per share point here, for converting card results. */
const slope=(st:Stake)=>{const a=shareAt(st.lean,st.p+.5)-shareAt(st.lean,st.p-.5);return a>.05?a:.05}
/** Move the share by ds through the walls (voter groups, H2) and report the change in hundredths of a primary point. */
export function nudge(st:Stake,ds:number){move(st,ds);return land(st)}
/** Preference deals redraw the share table from day 9. The opening and floor stay where they were. */
export function relean(st:Stake,lean:Lean){st.lean=lean;st.s=shareAt(lean,st.p)}
/** Settle the share after the primary points change outside the stakes (press answers). */
export function shiftTo(st:Stake,p:number){st.p=p;st.s=shareAt(st.lean,p)}
/** Move to share s and report the change in hundredths of a primary point. */
function land(st:Stake){const p=pointsAt(st.lean,st.s),d=Math.round(p*100)-Math.round(st.p*100);st.p=p;return d}
/** Move the share by ds through the walls. Returns the change that landed. */
export function move(st:Stake,ds:number){
 const start=st.s,step=.02,sign=Math.sign(ds)
 let left=Math.abs(ds)
 while(left>1e-9){
  const d=Math.min(step,left)
  const f=st.s<50?(sign<0?wall(50-st.s):1):(sign<0?1:st.s<st.c+STAKES.free?1:wall(st.s-st.c))
  st.s+=sign*d*f
  left-=d
 }
 return st.s-start
}
/** A standard normal draw from the seed, so the day's headlines replay exactly. */
function gauss(seed:number,day:number){
 const u=Math.max(1e-9,roll(seed,'news-a',day)),v=roll(seed,'news-b',day)
 return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)
}
/** Before the day's plan: the lead slips toward its floor, then the headlines land. */
export function morning(st:Stake,seed:number,day:number):Morning&{shift:number}{
 const m=Math.max(0,st.c-50)
 let slip=0
 if(m>0&&st.s>st.floor){slip=-STAKES.slip*Math.min(1,m/STAKES.full)*(st.s-st.floor);st.s+=slip}
 const news=move(st,gauss(seed,day)*STAKES.news)
 return {slip,news,shift:land(st)}
}
export type Applied={raw:number,momentum:number,resisted:number,landed:number,shift:number}
/** The day's campaign result. `delta` is the card result in hundredths of a primary point. */
export function campaign(st:Stake,delta:number,success:boolean,dry=false):Applied{
 const raw=delta/100*STAKES.scale*slope(st)
 const streak=raw>0&&success?st.streak+1:0
 const boost=raw>0?STAKES.streak*Math.min(Math.max(streak-1,0),STAKES.streakCap):0
 const boosted=raw*(1+boost)
 const probe=dry?{...st}:st
 const landed=move(probe,boosted)
 const shift=land(probe)
 if(!dry)st.streak=streak
 return {raw,momentum:boosted-raw,resisted:landed-boosted,landed,shift}
}
/** Days of good streak behind today, and the boost a good day would get. */
export const momentumOf=(st:Stake)=>({days:st.streak,next:STAKES.streak*Math.min(st.streak,STAKES.streakCap)})
