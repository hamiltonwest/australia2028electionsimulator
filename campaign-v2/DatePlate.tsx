import {Face} from './Face'
import {useLayoutEffect,useRef} from 'react'
import {countdown,DAYS,daysToGo,dayName,occasions,weekdays,earlyVoting} from './days'
import {animationPace} from './motion'
import {Pop} from './DeskBar'

type Note={turn:number,name:string}
const ballot='M4 11h16v9H4zM8 11V4h8v7M10.500 7.500l1.200 1.200 2-2.200M7 15h10'
const Ballot=()=><svg className="ballot" viewBox="0 0 24 24" aria-hidden="true"><path d={ballot}/></svg>

/** The 21 days as spaces on a board. Your politician moves along it. Tapping it opens the calendar. */
export function DayTrack({name,turn,over,photo,party,due=[]}:{turn:number,over:boolean,photo:string,name?:string,party:string,due?:Note[]}){
 const today=Math.min(turn,DAYS),piece=useRef<HTMLImageElement>(null),last=useRef(today)
 useLayoutEffect(()=>{
  const from=last.current,pace=animationPace(),cell=piece.current!.parentElement!
  last.current=today
  if(from===today||!pace)return
  const old=cell.parentElement!.children[from-1].getBoundingClientRect(),now=cell.getBoundingClientRect(),dx=old.x+old.width/2-now.x-now.width/2
  const run=piece.current!.animate([{transform:`translate(-50%,-50%) translateX(${dx}px)`},{transform:`translate(-50%,-50%) translateX(${dx/2}px) translateY(-9px) scale(1.12)`,offset:.5},{transform:'translate(-50%,-50%)'}],
   {duration:620*pace,delay:160*pace,easing:'cubic-bezier(.4,0,.2,1)',fill:'backwards'})
  return ()=>run.cancel()
 },[today])
 return <div className="dayTrack" role="img" aria-label={(over?'Election Night':dayName(today)+', day '+today+' of '+DAYS)+'. Early voting opens on '+dayName(earlyVoting)+'.'} onClick={e=>e.currentTarget.parentElement!.querySelector<HTMLElement>('.when')?.click()}>
  {Array.from({length:DAYS},(_,i)=>{const t=i+1,now=t===today,names=[...occasions,...due].filter(o=>o.turn===t).map(o=>o.name)
   return <i key={t} title={dayName(t)+(names.length?' · '+names.join(', '):'')} data-day={t<today?'past':now?'today':undefined} data-vote={t>=earlyVoting||undefined} data-poll={t===earlyVoting||t===DAYS||undefined} data-due={due.some(d=>d.turn===t)||undefined}>
    {now?<Face name={name??''} ref={piece} src={'../'+photo} alt="" data-party={party}/>:<>{(t===earlyVoting||t===DAYS)&&<Ballot/>}<span>{t===DAYS?'Election Day':t+8}</span></>}</i>})}
 </div>
}

/** How far away election day is. Opens the three weeks as a calendar. */
export function DatePlate({turn,over,due=[],booked}:{turn:number,over:boolean,due?:Note[],booked?:ReadonlyMap<number,string>}){
 const today=Math.min(turn,DAYS),left=daysToGo(today)
 const title=over?'Election Night':countdown(today)
 const notes:(Note&{mark:string})[]=[...occasions,...[...booked??[]].filter(([t,name])=>!occasions.some(o=>o.turn===t&&o.name===name)).map(([turn,name])=>({turn,name,mark:'booked'})),
  ...due.map(d=>({...d,mark:'due'}))].sort((a,b)=>a.turn-b.turn)
 const ahead=notes.filter(n=>n.turn>=today)
 const marks=(t:number)=>notes.filter(n=>n.turn===t).map(n=>n.mark)
 return <Pop label="Campaign Calendar" className="when" width={380} title={title+', '+dayName(today)+' 2028. Open the campaign calendar'} body={<>
   <h3><span>April 2028</span> <strong>{title}</strong></h3>
   <table className="month"><thead><tr>{weekdays.map(d=><th key={d} scope="col">{d}</th>)}</tr></thead>
    <tbody>{[0,1,2].map(week=><tr key={week}>{weekdays.map((_,d)=>{
     const t=week*7+d+1,set=marks(t)
     return <td key={t} data-day={t<today||over?'past':t===today?'today':undefined} data-marks={set.join(' ')||undefined} aria-current={t===today&&!over?'date':undefined}>
      <b>{t+8}</b>{t===DAYS||t===earlyVoting?<Ballot/>:set.length>0&&<i/>}</td>})}</tr>)}</tbody></table>
   {!over&&<dl className="ahead">{ahead.map(n=><div key={n.turn+n.name} data-mark={n.mark}><dt>{n.turn===today?'Today':dayName(n.turn).replace(' April','')}</dt><dd>{n.name}</dd></div>)}</dl>}
  </>}>
  <span className="whenText"><b>{over?'Election Night':left===0?'Election Day':<>{left} {left===1?'Day':'Days'}<span className="toGo"> to Go</span></>}</b><small>{dayName(today)}</small></span>
 </Pop>
}
