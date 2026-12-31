// The strip under the top bar. Headlines scroll past and a tap opens the same stories in full.
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {DAYS,dayName,earlyVoting,occasions} from './days'
import {animationPace} from './motion'
import {withIcons} from './Mod'
import {voteScale} from './voting'

export type Alert={text:string,act?:()=>void}
/** `line` is the headline as it scrolls. `title`, `text` and `effects` are the same story in the briefing. */
export type Story={tag:string,hot?:boolean,line:string,title?:string,text?:string,effects?:string[]}

/** What the calendar adds to the news: the next date, and what voting does to today's stops. */
export function diaryNews(turn:number):Story[]{
 const next=occasions.find(o=>o.turn>turn),n=(next?.turn??0)-turn,lost=Math.round((1-voteScale(turn))*100)
 return [...(turn===DAYS?[{tag:'Today',line:'Polls are open across the country',title:'Election Day',text:'All three stops are polling places. They count in full.'}]:
  turn>=earlyVoting?[{tag:'Voting',line:'Early voting is open. Other stops lose '+lost+'% of their swing',title:'Early voting is open',text:'Polling places count in full. Other stops lose '+lost+'% of their swing today and 4 points more each day.'}]:[]),
  ...(next?[{tag:'Coming up',line:next.name+(n===1?' tomorrow':' in '+n+' days'),text:next.turn===earlyVoting?'From '+dayName(next.turn)+', polling places count in full and other stops count for less each day.':dayName(next.turn)+' 2028.'}]:[])]
}
const figure=/([+−]\d[\d.]*%?(?: reach| pitch)?|\b\d+% )/
/** Numbers in gold, losses in orange. */
const lit=(text:string)=>text.split(figure).map((part,i)=>i%2?<b key={i} data-loss={part[0]==='−'||undefined}>{part}</b>:part)
const Paper=()=><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2.500h10v11H4a2 2 0 0 1-2-2zM13 5h1.500v6.500a2 2 0 0 1-2 2z"/></svg>

export function News({turn,stories,pill,alerts}:{turn:number,stories:Story[],pill:string,alerts:Alert[]}){
 const [open,show]=useState(false),[seen,see]=useState<readonly string[]>([]),[at,step]=useState(0),[still,hold]=useState(()=>!animationPace())
 const bar=useRef<HTMLDivElement>(null),run=useRef<HTMLSpanElement>(null)
 const texts=alerts.map(a=>a.text).join('|'),fresh=alerts.filter(a=>!seen.includes(a.text)),[first]=open?[]:fresh
 const all:Story[]=[...alerts.filter(a=>seen.includes(a.text)).map(a=>({tag:'Alert',hot:true,line:a.text})),...stories]
 const words=all.map(s=>s.tag+s.line).join('|')
 // An alert that goes away and comes back is news again.
 useEffect(()=>{see(old=>old.filter(t=>texts.split('|').includes(t)))},[texts])
 useEffect(()=>{show(false)},[turn])
 useEffect(()=>{
  if(!first||still)return
  const t=setTimeout(()=>see(old=>old.includes(first.text)?old:[...old,first.text]),5000)
  return ()=>clearTimeout(t)
 },[first?.text,still])
 // A steady reading speed, whatever the length of the day's news.
 useLayoutEffect(()=>{
  const el=run.current
  if(el)el.parentElement!.style.setProperty('--time',Math.max(16,el.scrollWidth/48).toFixed(1)+'s')
 },[words,!!first,open,still])
 // With movement off, one headline shows at a time.
 useEffect(()=>{
  const timer=setInterval(()=>{const off=!document.documentElement.dataset.pace||document.documentElement.dataset.pace==='0';hold(off);if(off)step(n=>n+1)},6500)
  return ()=>clearInterval(timer)
 },[])
 useEffect(()=>{
  if(!open)return
  const shut=(e:Event)=>{if(e instanceof KeyboardEvent?e.key==='Escape':!bar.current?.contains(e.target as Node))show(false)}
  document.addEventListener('pointerdown',shut);document.addEventListener('keydown',shut)
  return ()=>{document.removeEventListener('pointerdown',shut);document.removeEventListener('keydown',shut)}
 },[open])
 const toggle=()=>{see(alerts.map(a=>a.text));show(!open)}
 const head=(s:Story,i:number)=><span className="headline" key={i} data-hot={s.hot||undefined}><i>{s.tag}</i><span>{lit(s.line)}</span></span>
 const line=all.map(head)
 return <div className="news" ref={bar} data-open={open||undefined} data-still={still||undefined}>
  <button type="button" className="newsBar" aria-expanded={open} aria-label={'Campaign news. '+all.slice(0,3).map(s=>s.tag+', '+s.line).join('. ')+'. '+(open?'Close':'Open')+' the briefing'} onClick={toggle}>
   <span className="newsTab"><Paper/>News</span>
   <span className="newsRun">{open?<b className="newsTitle">{dayName(turn)} briefing</b>:first?null:still?<span className="one" key={at}>{head(all[at%all.length],0)}</span>:
    <><span className="lap" ref={run}>{line}</span><span className="lap" aria-hidden="true">{line}</span></>}</span>
   <span className="newsPill">{open?'Close':pill}</span></button>
  {first&&<button type="button" className="alert" key={first.text} onClick={()=>{see(old=>[...old,first.text]);if(first.act)first.act();else show(true)}}>
   <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l9 9-9 9-9-9zM10 5.500v5.500M10 13.500v.600"/></svg><span>{first.text}</span>{fresh.length>1&&<i>+{fresh.length-1}</i>}</button>}
  {open&&<div className="briefing" role="region" aria-label="Today’s Briefing">
   {alerts.map(a=><button type="button" key={a.text} className="briefAlert" disabled={!a.act} onClick={()=>{show(false);a.act?.()}}>{a.text}{a.act&&<span aria-hidden="true"> →</span>}</button>)}
   {stories.map(s=><section key={s.tag}><h3><i>{s.tag}</i>{s.title??s.line}</h3>{s.text&&<p>{s.text}</p>}
    {!!s.effects?.length&&<ul>{s.effects.map(e=><li key={e}>{withIcons(e)}</li>)}</ul>}</section>)}</div>}
 </div>
}
