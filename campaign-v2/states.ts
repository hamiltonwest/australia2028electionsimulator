import type {House} from './house.ts'
import {coalitionParty,partyNames} from './partyColours.ts'

export const stateOrder=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'] as const
export type State=typeof stateOrder[number]
/** M5 · Campaign headquarters cities. A base city's state costs no travel on the first interstate trip there each week. */
export const baseCities={
 Sydney:{state:'NSW' as State,at:[-33.8688,151.2093] as [number,number]},
 Melbourne:{state:'VIC' as State,at:[-37.8136,144.9631] as [number,number]},
 Brisbane:{state:'QLD' as State,at:[-27.4705,153.026] as [number,number]},
 Perth:{state:'WA' as State,at:[-31.9523,115.8613] as [number,number]},
 Adelaide:{state:'SA' as State,at:[-34.9285,138.6007] as [number,number]},
 Hobart:{state:'TAS' as State,at:[-42.8821,147.3272] as [number,number]}
} as const
export type BaseCity=keyof typeof baseCities
export const baseCityNames=Object.keys(baseCities) as BaseCity[]
/** Seat counts read as people say them: "24 Labor, 1 Green, 2 Independent". */
const words:Record<string,string>={...partyNames,GRN:'Green',NAT:'National',KAP:'Katter’s'}
export type Line={party:string,name:string,seats:number}
type Primary={n:string,b:number[]}
export function stateTally(house:House,seats:Primary[]):{state:State,total:number,lines:Line[]}[]{
 const primaries=new Map(seats.map(s=>[s.n,s.b]))
 return stateOrder.map(state=>{
  const counts=new Map<string,number>(),rows=house.rows.filter(r=>r.state===state)
  for(const r of rows){
   const party=r.winner==='COA'?coalitionParty(state,primaries.get(r.name)):r.winner
   counts.set(party,(counts.get(party)??0)+1)
  }
  const rank=(p:string)=>['IND','OTH'].includes(p)?1:0
  return {state,total:rows.length,lines:[...counts].map(([party,n])=>({party,name:words[party]??house.names[party]??party,seats:n}))
   .sort((a,b)=>rank(a.party)-rank(b.party)||b.seats-a.seats||a.name.localeCompare(b.name))}
 })
}
/** The ACT is a dot at this size, so its line sits in the sea beside it. Every other summary goes inside its state. */
export const actSpot:{wide:[number,number],phone:[number,number]}={wide:[-36.4,153.6],phone:[-37.6,154.4]}
const codes:Record<string,string>={ALP:'ALP',GRN:'Greens',IND:'IND',KAP:'KAP',CSA:'CSA',XEN:'CA'}
/** Ways to set a summary, best first: whole names, then ballot-paper initials for a state too small for them. */
export function stateSettings(lines:Line[]):string[][]{
 const set=(each:string[])=>[1,2,3].filter(by=>by===1||each.length>by-1).map(by=>Array.from({length:Math.ceil(each.length/by)},(_,i)=>each.slice(i*by,i*by+by).join(', ')))
 return [...set(lines.map(l=>l.seats+' '+l.name)),...set(lines.map(l=>l.seats+' '+(codes[l.party]??l.party)))]
}
/** Find where every line of text lies on land. `land` is a row-by-row mask, 1 on land, 0 at sea and below 0 where nothing may go; rows are [width, height] with the heading first.
 * Returns the middle of the block and how much of it is on land. */
export function fitText(land:Int8Array,w:number,h:number,rows:[number,number][]):{x:number,y:number,cover:number}{
 const sums=new Int32Array((w+1)*h)
 let mx=0,my=0,area=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const on=land[y*w+x];sums[y*(w+1)+x+1]=sums[y*(w+1)+x]+on;if(on>0){mx+=x;my+=y;area++}}
 mx/=area||1;my/=area||1
 const tall=rows.reduce((n,r)=>n+r[1],0),spans:[number,number][]=[]
 let top=0,full=0
 for(const [wide,high] of rows){for(const at of [.25,.5,.8]){spans.push([Math.round(top+high*at-tall/2),Math.ceil(wide/2)]);full+=Math.ceil(wide/2)*2}top+=high}
 let best={x:mx,y:my,cover:-1},score=-Infinity
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  let on=0
  for(const [dy,half] of spans){
   const row=y+dy
   if(row<0||row>=h)continue
   on+=sums[row*(w+1)+Math.min(w,x+half)]-sums[row*(w+1)+Math.max(0,x-half)]
  }
  const cover=on/full,s=Math.min(cover,.995)*1e4-Math.hypot(x-mx,y-my)
  if(s>score){score=s;best={x,y,cover}}
 }
 return best
}
