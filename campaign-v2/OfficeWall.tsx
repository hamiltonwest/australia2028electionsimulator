// The campaign wall: a graph and a map that follow the campaign. They hang in the office and open full size in the Campaign Wall tab.
import {useEffect,useState,type ReactNode} from 'react'
import {areasOf} from './areas'
import {officeOf} from './Build'
import {loadShapes} from './Cork'
import {DAYS,earlyVoting} from './days'
import {spotsOf} from './places'
import {solid,tint} from './partyColours'

export type Side={name:string,/** Colour code. */party:string}
/** What the wall shows tonight. Everything here is already on the player's screen elsewhere. */
export type Wall={unit:'%'|'seats',you:Side,foe:Side,/** One figure for the start and one for each day played. */yours:number[],theirs:number[],/** What it takes to win. */target:number,
 /** Where you have campaigned, in order. */stops:string[],/** The last day the rival took a Standing, and where. */lost?:string,
 map:{kind:'local',seat:string,standing:number[]}|{kind:'national',seats:{name:string,winner:string}[],standing:Record<string,number>}}
const show=(w:Wall,n:number)=>w.unit==='%'?n.toFixed(1)+'%':String(Math.round(n))

/** Your vote or seats each day, against your rival. */
export function Graph({wall:w,big}:{wall:Wall,big?:boolean}){
 const W=big?300:147,H=big?210:208,l=big?34:14,r=big?12:10,t=big?16:62,b=big?30:24,all=[...w.yours,...w.theirs,w.target],pad=w.unit==='%'?1.5:5
 const lo=Math.min(...all)-pad,hi=Math.max(...all)+pad,x=(d:number)=>l+(W-l-r)*d/DAYS,y=(v:number)=>H-b-(H-b-t)*(v-lo)/(hi-lo)
 const line=(v:number[])=>'M'+v.map((n,d)=>x(d).toFixed(1)+' '+y(n).toFixed(1)).join('L'),last=w.yours.length-1,step=(hi-lo)/4
 return <svg viewBox={`0 0 ${W} ${H}`} className="wallGraph" role="img" aria-label={`${w.you.name} ${show(w,w.yours[last])}, ${w.foe.name} ${show(w,w.theirs[last])} after ${last} days`}>
  {!big&&<><rect width={W} height={H} fill="#efe6cb"/><text x="14" y="26" fontSize="19" fontWeight="800" fill={solid(w.you.party)}>{show(w,w.yours[last])}</text><text x="14" y="46" fontSize="15" fontWeight="700" fill={solid(w.foe.party)}>{show(w,w.theirs[last])}</text></>}
  {[0,1,2,3,4].map(k=><path key={k} d={`M${l} ${y(lo+step*k).toFixed(1)}H${W-r}`} stroke="#c0b797" strokeWidth=".8"/>)}
  <path d={`M${l} ${t}V${H-b}H${W-r}`} fill="none" stroke="#3c3d37" strokeWidth="1.6"/>
  <path d={`M${x(earlyVoting-1).toFixed(1)} ${t}V${H-b}`} stroke="#8d8871" strokeWidth="1" strokeDasharray="2 3"/>
  <path d={`M${l} ${y(w.target).toFixed(1)}H${W-r}`} stroke="#8a6414" strokeWidth="1.6" strokeDasharray="6 4"/>
  <path d={line(w.theirs)} fill="none" stroke={solid(w.foe.party)} strokeWidth={big?3:2.8} strokeLinejoin="round" strokeLinecap="round"/><path d={line(w.yours)} fill="none" stroke={solid(w.you.party)} strokeWidth={big?4:3.6} strokeLinejoin="round" strokeLinecap="round"/>
  {([[w.theirs,w.foe],[w.yours,w.you]] as const).map(([v,s])=><circle key={s.party} cx={x(last)} cy={y(v[last])} r={big?5:4} fill={solid(s.party)} stroke="#fffdf4" strokeWidth="1.6"/>)}
  {big&&<g fontSize="12.5" fill="#3c3d37"><text x={l-5} y={y(w.target)+4} textAnchor="end">{w.unit==='%'?'50%':w.target}</text><text x={l} y={H-10}>Start</text><text x={x(earlyVoting-1)} y={H-10} textAnchor="middle">Early Voting</text><text x={W-r} y={H-10} textAnchor="end">Polling Day</text></g>}
 </svg>
}
type Point=[number,number]
/** Pins joined by thread in the order you went. */
function Thread({at,s}:{at:Point[],s:number}){
 const seen=new Set<string>(),pins=at.filter(p=>{const k=p.map(v=>v.toFixed(1)).join();if(seen.has(k))return false;seen.add(k);return true}),last=at.at(-1)
 return <g>{at.length>1&&<path d={'M'+at.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')} fill="none" stroke="#a8560f" strokeWidth={1.3*s} opacity=".85"/>}
  {pins.map(p=>{const now=!!last&&p[0]===last[0]&&p[1]===last[1];return <g key={p.join()}><circle cx={p[0]+1.2*s} cy={p[1]+1.8*s} r={(now?5.4:3.8)*s} opacity=".3"/><circle cx={p[0]} cy={p[1]} r={(now?5.4:3.8)*s} fill={now?'#d9a400':'#0b5c4a'} stroke={now?'#4a3500':'none'} strokeWidth={1.2*s}/><circle cx={p[0]-1.2*s} cy={p[1]-1.3*s} r={1.2*s} fill="#fff" opacity=".75"/></g>})}</g>
}
const shades=['#efe6cb','#e6d596','#d8b74c','#b98a1c']
function LocalSheet({wall,seat,standing,big}:{wall:Wall,seat:string,standing:number[],big?:boolean}){
 const data=areasOf(seat);if(!data)return null
 const W=big?300:208,H=big?210:294,m=big?12:16,top=big?m:m,rings=(a:typeof data.areas[number])=>a.shape.filter(r=>seat!=='Sydney'||r[0][1]<152),pts=data.areas.flatMap(a=>rings(a).flat())
 const lats=pts.map(p=>p[0]),lons=pts.map(p=>p[1]),a0=Math.min(...lats),a1=Math.max(...lats),o0=Math.min(...lons),o1=Math.max(...lons),c=Math.cos((a0+a1)/2*Math.PI/180),k=Math.min((W-2*m)/((o1-o0)*c),(H-m-top)/(a1-a0)),ox=(W-(o1-o0)*c*k)/2,oy=(H-(a1-a0)*k)/2
 const p=(la:number,lo:number):Point=>[Math.min(W-6,Math.max(6,(lo-o0)*c*k+ox)),Math.min(H-6,Math.max(6,(a1-la)*k+oy))]
 const spots=spotsOf(seat),home=officeOf(seat),base=home&&p(home[2],home[3])
 // Names step up or down until they clear each other.
 const names:{name:string,x:number,y:number,half:number}[]=[]
 if(big)for(const a of data.areas){
  const half=a.name.length*4.1,[ax,ay]=p(...a.label),x=Math.min(W-4-half,Math.max(4+half,ax)),y=[0,16,-16,32,-32,48,-48].map(d=>Math.min(H-6,Math.max(14,ay-6+d))).find(v=>!names.some(n=>Math.abs(n.y-v)<14&&Math.abs(n.x-x)<n.half+half))??ay
  names.push({name:a.name,x,y,half})
 }
 return <svg viewBox={`0 0 ${W} ${H}`} className="wallMap" role="img" aria-label={seat+'. '+data.areas.map((a,i)=>a.name+', '+(standing[i]??0)+' of 3 Standing').join('. ')}>
  <rect width={W} height={H} fill="#cfd8cf"/>{Array.from({length:8},(_,i)=><path key={i} d={`M0 ${i*H/7}H${W}M${i*W/7} 0V${H}`} stroke="#b6c2b8" strokeWidth=".7"/>)}
  {data.areas.map((a,i)=><path key={a.name} fillRule="evenodd" fill={shades[Math.min(3,standing[i]??0)]} stroke="#4f4a38" strokeWidth={big?1.4:1.6} strokeLinejoin="round" d={rings(a).map(r=>'M'+r.map(q=>p(q[0],q[1]).map(v=>v.toFixed(1)).join(',')).join('L')+'Z').join('')}/>)}
  {data.areas.map((a,i)=>a.name===wall.lost&&<g key="lost" transform={`translate(${p(...a.label).join(' ')})`} stroke={solid(wall.foe.party)} strokeWidth="3.5" strokeLinecap="round"><path d="M-7-7 7 7M7-7-7 7"/></g>)}
  <Thread at={wall.stops.flatMap(n=>{const q=spots.get(n);return q?[p(...q)]:[]})} s={big?1:1.15}/>
  {base&&<g transform={`translate(${base.join(' ')})`}><rect x="-7" y="-7" width="14" height="14" rx="3" fill="#1d1914"/><path d="M0-4.500-4.500 0h1.500v4h6V0h1.500z" fill="#f3d58a"/></g>}
  {names.map(n=><text key={n.name} x={n.x} y={n.y} fontSize="12.500" fontWeight="700" textAnchor="middle" fill="#1d1914" stroke="#fdf8e8" strokeWidth="3" paintOrder="stroke">{n.name}</text>)}
 </svg>
}
function NationSheet({wall,seats,big}:{wall:Wall,seats:{name:string,winner:string}[],big?:boolean}){
 const [shapes,load]=useState<Awaited<ReturnType<typeof loadShapes>>>([]),W=big?300:208,H=big?210:294,scale=Math.min((W-12)/600,(H-8)/520)
 useEffect(()=>{let on=true;loadShapes().then(s=>{if(on)load(s)}).catch(()=>{});return ()=>{on=false}},[])
 const won=new Map(seats.map(s=>[s.name,s.winner])),ox=(W-600*scale)/2,oy=(H-520*scale)/2,at=wall.stops.flatMap(n=>{const s=shapes.find(q=>q.name===n);return s?[[ox+(s.box[0]+s.box[2])/2*scale,oy+(s.box[1]+s.box[3])/2*scale] as Point]:[]})
 return <svg viewBox={`0 0 ${W} ${H}`} className="wallMap" role="img" aria-label={`Seats as they stand: ${wall.you.name} ${show(wall,wall.yours.at(-1)!)}, ${wall.foe.name} ${show(wall,wall.theirs.at(-1)!)}`}>
  <rect width={W} height={H} fill="#cfdcd8"/><g transform={`translate(${ox} ${oy}) scale(${scale})`} stroke="#fdf8e8" strokeWidth=".8">{shapes.map(s=><path key={s.name} d={s.far} fill={tint(won.get(s.name)??'OTH')}/>)}</g><Thread at={at} s={.85}/></svg>
}
export const Sheet=({wall,big}:{wall:Wall,big?:boolean})=>wall.map.kind==='local'?<LocalSheet wall={wall} seat={wall.map.seat} standing={wall.map.standing} big={big}/>:<NationSheet wall={wall} seats={wall.map.seats} big={big}/>

/** The tab: both, full size, with their figures in words. */
export function WallTab({wall:w}:{wall:Wall}){
 const last=w.yours.length-1,now=w.yours[last],moved=last?now-w.yours[0]:0,gap=now-w.theirs[last],size=(n:number)=>w.unit==='%'?Math.abs(n).toFixed(1)+' points':Math.abs(Math.round(n))+(Math.abs(Math.round(n))===1?' seat':' seats')
 const key=(c:string,t:ReactNode)=><li><i style={{background:c}}/>{t}</li>
 return <div className="wallTab"><section><h2>{w.unit==='%'?'The Vote':'The Seats'}</h2><p><b>{w.you.name} {show(w,now)}</b>, {w.foe.name} {show(w,w.theirs[last])}. {moved?`You are ${moved>0?'up':'down'} ${size(moved)} since the start. `:''}{w.unit==='seats'?now>=w.target?'That is a majority.':`${w.target-now} more for a majority.`:gap>=0?`You lead by ${size(gap)}.`:`You trail by ${size(gap)}.`}</p>
  <Graph wall={w} big/><ul className="wallKey">{key(solid(w.you.party),w.you.name)}{key(solid(w.foe.party),w.foe.name)}{key('#8a6414',w.unit==='%'?'50% to win':'Majority')}</ul></section>
  <section><h2>{w.map.kind==='local'?'Where You Stand':'The Country'}</h2><p>{w.stops.length?'The thread follows your stops. The gold pin is today’s.':'Your stops will be pinned here.'}{w.lost?` Your rival last took ground in ${w.lost}.`:''}</p>
  <Sheet wall={w} big/>{w.map.kind==='local'?<ul className="wallKey">{[0,1,2,3].map(n=><li key={n}><i style={{background:shades[n]}}/>{n} Standing</li>)}</ul>:<ul className="wallKey">{Object.entries(w.map.standing).filter(([,n])=>n>0).map(([s,n])=><li key={s}><b>{s}</b> {n} of 3 Standing</li>)}</ul>}</section></div>
}
