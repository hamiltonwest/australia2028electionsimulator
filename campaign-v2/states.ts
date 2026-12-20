import type {House} from './house.ts'

export const stateOrder=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'] as const
export type State=typeof stateOrder[number]
/** Seat counts read as people say them: "24 Labor, 1 Green, 2 Independent". */
const words:Record<string,[string,string]>={ALP:['Labor','#b03445'],LIB:['Liberal','#245789'],NAT:['National','#00706f'],LNP:['LNP','#245789'],CLP:['CLP','#245789'],GRN:['Green','#347852'],
 ON:['One Nation','#c4611f'],IND:['Independent','#8a6d2f'],CSA:['Community Strong','#6d5aa6'],KAP:['Katter’s','#8c2f4b'],XEN:['Centre Alliance','#b0651a']}
export type Line={party:string,name:string,colour:string,seats:number}
type Primary={n:string,b:number[]}
/** Coalition seats by party room, using the same rule as the main simulator. */
export function coalitionParty(state:string,b:number[]|undefined){
 if(state==='QLD')return 'LNP'
 if(state==='NT')return 'CLP'
 return (b?.[2]??0)>(b?.[1]??0)?'NAT':'LIB'
}
export function stateTally(house:House,seats:Primary[]):{state:State,total:number,lines:Line[]}[]{
 const primaries=new Map(seats.map(s=>[s.n,s.b]))
 return stateOrder.map(state=>{
  const counts=new Map<string,number>(),rows=house.rows.filter(r=>r.state===state)
  for(const r of rows){
   const party=r.winner==='COA'?coalitionParty(state,primaries.get(r.name)):r.winner
   counts.set(party,(counts.get(party)??0)+1)
  }
  const rank=(p:string)=>['IND','OTH'].includes(p)?1:0
  return {state,total:rows.length,lines:[...counts].map(([party,n])=>({party,name:words[party]?.[0]??house.names[party]??party,colour:words[party]?.[1]??'#684e85',seats:n}))
   .sort((a,b)=>rank(a.party)-rank(b.party)||b.seats-a.seats||a.name.localeCompare(b.name))}
 })
}
/** The ACT is a dot at this size, so its line sits in the sea beside it. Every other summary goes inside its state. */
export const actSpot:{wide:[number,number],phone:[number,number]}={wide:[-36.4,153.6],phone:[-37.6,154.4]}
const codes:Record<string,string>={ALP:'ALP',GRN:'GRN',IND:'IND',KAP:'KAP',CSA:'CSA',XEN:'CA'}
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
