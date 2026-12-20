import {useLayoutEffect,useRef} from 'react'
import {countdown,DAYS,daysToGo,dayName,occasions,weekdays,earlyVoting} from './days'
import {animationPace} from './motion'
import {Pop} from './DeskBar'

type Note={turn:number,name:string}
const ballot='M4 11h16v9H4zM8 11V4h8v7M10.500 7.500l1.200 1.200 2-2.200M7 15h10'
const Ballot=()=><svg className="ballot" viewBox="0 0 24 24" aria-hidden="true"><path d={ballot}/></svg>

/** The tear-off page. A new day lifts the old page away, like a desk calendar. */
function Page({turn,over}:{turn:number,over:boolean}){
 const page=useRef<HTMLSpanElement>(null),old=useRef<{turn:number,face:Node}>(undefined)
 useLayoutEffect(()=>{
  const node=page.current!,before=old.current,face=node.firstElementChild!
  old.current={turn,face:face.cloneNode(true)}
  const pace=animationPace()
  if(!before||before.turn===turn||!pace)return
  const leaf=before.face as HTMLElement
  leaf.classList.add('leaf')
  node.append(leaf)
  const runs=[leaf.animate([{transform:'perspective(260px) rotateX(0)',opacity:1},{opacity:1,offset:.6},{transform:'perspective(260px) rotateX(105deg)',opacity:0}],
    {duration:520*pace,delay:120*pace,easing:'cubic-bezier(.5,0,.8,.6)',fill:'both'}),
   face.animate([{filter:'brightness(.8)'},{filter:'brightness(1)'}],{duration:640*pace,fill:'backwards'})]
  runs[0].finished.then(()=>leaf.remove(),()=>leaf.remove())
  return ()=>{runs.forEach(a=>a.cancel());leaf.remove()}
 },[turn])
 return <span className="page" ref={page} aria-hidden="true"><span className="face">{over||turn>=DAYS?<Ballot/>:daysToGo(turn)}</span></span>
}

/** How far away election day is. Opens the three weeks as a calendar. */
export function DatePlate({turn,over,due=[],booked}:{turn:number,over:boolean,due?:Note[],booked?:ReadonlyMap<number,string>}){
 const today=Math.min(turn,DAYS),left=daysToGo(today)
 const title=over?'Election night':countdown(today)
 const notes:(Note&{mark:string})[]=[...occasions,...[...booked??[]].filter(([t,name])=>!occasions.some(o=>o.turn===t&&o.name===name)).map(([turn,name])=>({turn,name,mark:'booked'})),
  ...due.map(d=>({...d,mark:'due'}))].sort((a,b)=>a.turn-b.turn)
 const ahead=notes.filter(n=>n.turn>=today)
 const marks=(t:number)=>notes.filter(n=>n.turn===t).map(n=>n.mark)
 return <Pop label="Campaign calendar" className="when" width={380} title={title+', '+dayName(today)+' 2028. Open the campaign calendar'} body={<>
   <h3><span>April 2028</span> <strong>{title}</strong></h3>
   <table className="month"><thead><tr>{weekdays.map(d=><th key={d} scope="col">{d}</th>)}</tr></thead>
    <tbody>{[0,1,2].map(week=><tr key={week}>{weekdays.map((_,d)=>{
     const t=week*7+d+1,set=marks(t)
     return <td key={t} data-day={t<today||over?'past':t===today?'today':undefined} data-marks={set.join(' ')||undefined} aria-current={t===today&&!over?'date':undefined}>
      <b>{t+8}</b>{t===DAYS||t===earlyVoting?<Ballot/>:set.length>0&&<i/>}</td>})}</tr>)}</tbody></table>
   {!over&&<dl className="ahead">{ahead.map(n=><div key={n.turn+n.name} data-mark={n.mark}><dt>{n.turn===today?'Today':dayName(n.turn).replace(' April','')}</dt><dd>{n.name}</dd></div>)}</dl>}
  </>}>
  <Page turn={today} over={over}/>
  <span className="whenText"><b>{over?'Election night':left===0?'Election day':<>{left}<span className="numeral"> </span><span>{left===1?'day':'days'}<span className="toGo"> to go</span></span></>}</b><small>{dayName(today)}<span> 2028</span></small></span>
  <span className="marks" aria-hidden="true">{Array.from({length:DAYS},(_,i)=><i key={i} data-day={i+1<today||over?'past':i+1===today?'today':undefined} data-vote={i+1===earlyVoting||i+1===DAYS||undefined}/>)}</span>
 </Pop>
}
