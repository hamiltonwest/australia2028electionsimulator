// The first thing you see: the same whiteboard, with a warning from someone who knows. Tally marks go up as the office loads, then the board settles into its place on the wall.
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {calm} from './camera'
import {Tray} from './Devices'
const strokes=25
const picture=(src:string)=>new Promise<void>(ok=>{const i=new Image();i.onload=i.onerror=()=>ok();i.src=src})
/** Resolves as each thing arrives. Nothing here can hold the player up for longer than twelve seconds. */
function fetchAll(pictures:string[],got:(share:number)=>void){
 const jobs=[...pictures.map(picture),...['26px "Spill Marker"','700 20px "Spill Hand"','700 16px "Spill Type"'].map(f=>document.fonts.load(f).catch(()=>{}))];let n=0
 for(const j of jobs)void j.then(()=>got(++n/jobs.length));const t=setTimeout(()=>got(1),12000);return ()=>clearTimeout(t)
}
/** Five-barred gates, drawn one stroke at a time. */
const Tallies=({n}:{n:number})=><svg className="sp-gates" viewBox={`-10 0 ${strokes/5*72-6} 46`} aria-hidden="true">{Array.from({length:strokes},(_,i)=>{const g=i%5,x=Math.floor(i/5)*72;return <path key={i} pathLength={1} className={i<n?'sp-in':''} d={g<4?`M${x+g*13+2} ${4+i*7%5}l${i*3%4-1} 37`:`M${x-6} 35L${x+48} 9`}/>})}</svg>

export function Loading({pictures,root,done}:{pictures:string[],root:React.RefObject<HTMLDivElement|null>,done:()=>void}){
 const [share,got]=useState(0),[n,step]=useState(0),[inked,ink]=useState(false),[rush,hurry]=useState(false),[going,setGoing]=useState(false),board=useRef<HTMLDivElement>(null),back=useRef<HTMLDivElement>(null),button=useRef<HTMLButtonElement>(null),ready=n>=strokes&&share===1
 useEffect(()=>fetchAll(pictures,s=>got(x=>Math.max(x,s))),[])
 // Nothing is written until the marker is in hand.
 useEffect(()=>{const t=setTimeout(()=>ink(true),1500);void document.fonts.load('26px "Spill Marker"').then(()=>ink(true),()=>{});return ()=>clearTimeout(t)},[])
 useEffect(()=>{if(!inked||n>=Math.floor(share*strokes))return;const t=setTimeout(()=>step(calm()?strokes*share|0:n+1),n%5===4?190:rush?25:105);return ()=>clearTimeout(t)},[n,share,inked,rush])
 useEffect(()=>{if(ready)button.current?.focus({preventScroll:true})},[ready])
 async function enter(){
  if(!ready||going)return;setGoing(true)
  const b=board.current!,to=root.current?.querySelector('#sp-board .sp-frame')?.getBoundingClientRect(),tray=b.querySelector<HTMLElement>('.sp-tray')!,unit=(root.current?.querySelector<HTMLElement>('#sp-board')?.offsetWidth)??900
  if(!to||calm()){done();return}
  const from=b.getBoundingClientRect(),k=to.width/unit,o={duration:900,delay:170,easing:'cubic-bezier(.5,0,.15,1)',fill:'both' as const},at=(r:DOMRect)=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'}),old=getComputedStyle(b)
  const all=[b.animate([{...at(from),transform:'none',borderWidth:old.borderTopWidth},{...at(to),transform:'none',borderWidth:11*k+'px'}],o),tray.animate([{},{transform:`translateX(-50%) scale(${k})`}],o),back.current!.animate([{opacity:1},{opacity:0}],{...o,duration:760}),b.animate([{opacity:1},{opacity:0}],{duration:320,delay:900,fill:'both',easing:'ease-out'})]
  await Promise.all(all.map(a=>a.finished)).catch(()=>{});done()
 }
 useLayoutEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape'||e.key==='Enter'&&e.target!==button.current){if(ready)void enter();else hurry(true)}};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 return <div id="sp-load" className={(inked?'sp-inked':'')+(going?' sp-going':'')} onClick={()=>ready?void enter():hurry(true)}><div className="sp-back_" ref={back} style={{'--wall':`url(${pictures[0]})`} as React.CSSProperties}/>
  <div className="sp-lb" ref={board}><div className="sp-face"/><i className="sp-ball sp-g"/><i className="sp-ball"/><div className="sp-words">
   <p className="sp-w1">“In politics, when you’re talking to people about voting, particularly in leadership ballots and I’ve been in a lot of them … the only person on whom you can completely rely is the one that looks you in the eye and says,</p>
   <p className="sp-w2">‘I would rather cut off my right arm than vote for you, you bastard.’</p>
   <p className="sp-w3">That person you can definitely put down as a <span>‘no’<svg viewBox="0 0 100 76" aria-hidden="true"><path pathLength={1} d="M82 12C52-3 8 10 6 40C5 68 60 76 84 60C104 44 92 14 58 8"/></svg></span>.”</p>
   <p className="sp-by">Malcolm Turnbull <span>· Nemesis, ABC, 2024</span></p>
   <footer><Tallies n={n}/><span className="sp-state" role="status">{ready?'':'Counting the room…'}</span><button ref={button} type="button" className={ready?'sp-yes':''} disabled={!ready} onClick={e=>{e.stopPropagation();void enter()}}>Take Your Seat<svg viewBox="0 0 200 62" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M22 9C70 3 150 4 182 9C196 13 197 46 184 53C150 60 52 60 18 54C3 48 3 17 17 11C26 7 44 6 60 6"/></svg></button></footer></div><Tray/></div></div>
}
