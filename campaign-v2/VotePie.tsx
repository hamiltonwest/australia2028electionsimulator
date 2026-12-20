import {partyNames,solid} from './partyColours'

export type Slice={party:string,value:number}
export type Poll={id:string,label:string,digits:number,unit:string,slices:Slice[]}
const at=(r:number,turn:number)=>(60+r*Math.sin(turn*Math.PI*2)).toFixed(2)+' '+(60-r*Math.cos(turn*Math.PI*2)).toFixed(2)
const wedge=(from:number,to:number)=>to-from>.9999?'M60 13a47 47 0 1 1 0 94 47 47 0 1 1 0-94Z':`M60 60L${at(47,from)}A47 47 0 ${to-from>.5?1:0} 1 ${at(47,to)}Z`
/** The first party fills backwards from the top and the second forwards, so they meet near the halfway mark at the bottom. */
export function Pie({slices}:{slices:Slice[]}){
 const total=slices.reduce((n,s)=>n+s.value,0)||1,[first,...rest]=slices,left=1-first.value/total
 let from=0
 return <svg className="pie" viewBox="0 0 120 120" aria-hidden="true">
  <circle cx="60" cy="60" r="58" fill="#e0b95c" stroke="#8a6a26" strokeWidth="2"/><circle cx="60" cy="60" r="56" fill="none" stroke="#fbe7b0"/>
  {Array.from({length:24},(_,i)=><path key={i} d={'M'+at(51.5,i/24)+'L'+at(55.5,i/24)} stroke="#7a5d22" strokeWidth="1.4"/>)}
  <circle cx="60" cy="60" r="50" fill="#1d1914"/>
  <g stroke="#1d1914" strokeWidth="1.6" strokeLinejoin="round"><path d={wedge(left,1)} fill={solid(first.party)}/>
   {rest.map((s,i)=>{const start=from;from=i===rest.length-1?left:from+s.value/total;return from>start&&<path key={s.party} d={wedge(start,from)} fill={solid(s.party)}/>})}</g>
  <path d="M25 38a42 42 0 0 1 70 0c-18-12-52-12-70 0z" fill="#fff" opacity=".12"/><circle cx="60" cy="60" r="4.500" fill="#e0b95c" stroke="#1d1914" strokeWidth="1.500"/>
  <path d="M60 98l-5.500 12h11z" fill="#fbf6e9" stroke="#1a1814" strokeWidth="1.400"/></svg>
}
export const sliceName=(party:string)=>partyNames[party]??party
/** Six lines fit the bar. Anyone past fifth joins Others. */
export function topSlices(primary:Record<string,number>,coalition:string,lead:string[]):Slice[]{
 const all=Object.entries(primary).map(([p,value])=>({party:p==='COA'?coalition:p,value})),known=all.filter(s=>s.party in partyNames&&s.party!=='OTH')
 const front=lead.flatMap(p=>known.find(s=>s.party===p)??[]),next=known.filter(s=>!lead.includes(s.party)).sort((a,b)=>b.value-a.value).slice(0,5-front.length)
 const shown=[...front,...next],rest=100-shown.reduce((n,s)=>n+s.value,0)
 return rest>.05?[...shown,{party:'OTH',value:rest}]:shown
}
export function Key({slices,digits,compact}:{slices:Slice[],digits:number,compact?:boolean}){
 return <span className="pieKey" data-many={slices.length>3||undefined}>{slices.map(s=><span key={s.party}><i style={{background:solid(s.party)}}/><span>{compact?sliceName(s.party).replace('Independent','Ind.').replace('One Nation','One Nat.').replace('Community Strong','Comm. St.').replace('Centre Alliance','Centre All.'):sliceName(s.party)}</span><b>{s.value.toFixed(digits)}</b></span>)}</span>
}
