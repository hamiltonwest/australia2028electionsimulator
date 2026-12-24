import {useEffect,useLayoutEffect,useRef,useState,type ComponentProps,type CSSProperties,type HTMLAttributes} from 'react'
import {Portrait} from '../Leaders'
import {byId} from './catalogue'
import {progress,type Career} from './mastery'
import type {Profile} from './profile'
import './cards.css'

export type Face=Omit<ComponentProps<typeof Portrait>,'label'|'choose'|'interaction'>&{id:string}
const frameColours:Record<string,string>={labpm:'#c8102e',coapm:'#1c4f9c',nats:'#2f7d4f',greens:'#10a043',premiers:'#8a5a00',treas:'#6b4fa0',crossbench:'#00a3ad'}

// Original campaign-ui.js pointer geometry and foil variables. One pending frame per active card.
function useCardMotion(inspecting:boolean,next?:(step:number)=>void){
 const raf=useRef(0),drag=useRef<{x:number,y:number}|null>(null),moved=useRef(false)
 useEffect(()=>()=>cancelAnimationFrame(raf.current),[])
 function reset(card:HTMLElement){
  cancelAnimationFrame(raf.current)
  card.classList.remove('tilting')
  const t=card.querySelector<HTMLElement>('.tc-3d')
  for(const key of ['--rx','--ry','--mx','--my'])t?.style.removeProperty(key)
 }
 const events:HTMLAttributes<HTMLButtonElement>={
  onDragStart:e=>e.preventDefault(),
  onPointerDown:e=>{
   moved.current=false
   if(!inspecting)return
   drag.current={x:e.clientX,y:e.clientY}
   e.currentTarget.setPointerCapture(e.pointerId)
  },
  onPointerMove:e=>{
   if(drag.current&&Math.hypot(e.clientX-drag.current.x,e.clientY-drag.current.y)>10)moved.current=true
   if((e.pointerType!=='mouse'&&!drag.current)||document.documentElement.dataset.pace==='0')return
   const card=e.currentTarget
   cancelAnimationFrame(raf.current)
   raf.current=requestAnimationFrame(()=>{
    const t=card.querySelector<HTMLElement>('.tc-3d')
    if(!t)return
    const o=card.getBoundingClientRect()
    const x=Math.max(0,Math.min(1,(e.clientX-o.left)/o.width))
    const y=Math.max(0,Math.min(1,(e.clientY-o.top-t.offsetTop)/t.offsetHeight))
    card.classList.add('tilting')
    t.style.setProperty('--ry',((x-.5)*10).toFixed(2)+'deg')
    t.style.setProperty('--rx',((.5-y)*8).toFixed(2)+'deg')
    t.style.setProperty('--mx',(x*100).toFixed(1)+'%')
    t.style.setProperty('--my',(y*100).toFixed(1)+'%')
   })
  },
  onPointerUp:e=>{
   const start=drag.current
   drag.current=null
   if(e.pointerType!=='mouse')reset(e.currentTarget)
   if(start&&e.pointerType==='touch'&&Math.abs(e.clientX-start.x)>65&&Math.abs(e.clientY-start.y)<45){
    moved.current=true
    next?.(e.clientX<start.x?1:-1)
   }
  },
  onPointerCancel:e=>{drag.current=null;reset(e.currentTarget)},
  onPointerLeave:e=>reset(e.currentTarget),
  onClickCapture:e=>{if(e.detail&&moved.current){e.stopPropagation();moved.current=false}}
 }
 return events
}
function Back({card,reverse,owned,finish,career}:{career?:Career,card:Face,reverse:boolean,owned:boolean,finish:string}){
 const c=byId.get(card.id),[good,bonus,bad,cost]=card.traits
 const rank=progress(career)
 const role=c?.kind==='candidate'?c.seat+' · '+c.pool:card.caption
 return <span className="tc-face tc-back" aria-hidden={!reverse}>
  <i className="tc-shine" aria-hidden="true"/>
  <span className="tc-bscroll">
   <span className="tc-bhead"><span><b>{card.person.name}</b><small>{role} · {card.badge}</small></span></span>
   {owned&&c&&<span className="tc-bsec careerBack">
    <b className="tc-bk">Card Mastery · {rank.stars} / 5 ★</b>
    <span className="tc-btxt">{rank.next?rank.points+' / '+rank.next+' points to next star':'Mastered · '+rank.points+' points'}</span>
    <span className="tc-btxt">Campaigns {career?.runs??0} · Wins {career?.wins??0} · Targets met {career?.goals??0}</span>
   </span>}
   <span className="tc-bsec"><b className="tc-bk">{c?.ticket.length?'The Ticket':'Campaign'}</b>
    <span className="tc-btxt">{c?.ticket.length?c.ticket.join(' · '):card.caption}
     {card.service&&<> · Elected {card.service[0]} · {card.service[1]} years in Parliament</>}</span></span>
   <span className="tc-bsec"><b className="tc-bk">{card.caption==='Classic'?'Classic Traits':'Campaign Traits'}</b>
    <span className="tc-btxt"><b>+ {good}</b>{bonus}</span>
    <span className="tc-btxt"><b>− {bad}</b>{cost}</span></span>
   {c&&c.kind!=='candidate'&&card.caption!=='Classic'&&<span className="tc-bsec">
    <b className="tc-bk">Classic Traits · Original Game Only</b>
    <span className="tc-btxt"><b>+ {c.traits[0]}</b>{c.traits[1]}</span>
    <span className="tc-btxt"><b>− {c.traits[2]}</b>{c.traits[3]}</span>
   </span>}
   {c&&<span className="tc-bsec"><b className="tc-bk">Your Collection</b>
    <span className="tc-btxt">No. {c.number} · {owned?'Collected':'Uncollected'}{finish==='f2'?' · Prism':finish==='f1'?' · Platinum':finish.startsWith('set:')?' · Set frame':''}</span>
   </span>}
   <span className="tc-cred">{card.art&&card.person.grade!=='V'?'Parliamentary portrait from the simulator member directory.':card.person.art.credit}</span>
  </span>
 </span>
}
export function TradingCard({card,album,open,next}:{card:Face,album:Profile|null,open?:()=>void,next?:(step:number)=>void}){
 const [reverse,turn]=useState(false)
 const [flipping,setFlipping]=useState(false)
 const timer=useRef(0)
 useEffect(()=>()=>clearTimeout(timer.current),[])
 const events=useCardMotion(!open,next)
 const finish=album?.finishes.get(card.id)??'std',colour=frameColours[finish.slice(4)]
 const classes=' interactiveCard'+(finish==='f2'?' foil-2':finish==='f1'?' foil-1':colour?' set-done':'')+(reverse?' flipped':'')+(flipping?' flipping':'')
 function flip(){
  turn(v=>!v)
  setFlipping(true)
  clearTimeout(timer.current)
  timer.current=window.setTimeout(()=>setFlipping(false),480)
 }
 const label=(open?'Inspect ':reverse?'Show front of ':'Show back of ')+card.person.name+' · '+card.badge
 return <Portrait {...card} label="" choose={open??flip} interaction={{events,label,classes,reverse,style:{'--setc-f':colour} as CSSProperties,
   back:!open&&<Back career={album?.mastery[card.id]} card={card} reverse={reverse} finish={finish} owned={!!album?.owned.has(card.id)}/>}}/>
}

export function Ticket({cards,album}:{cards:Face[],album:Profile|null}){
 const [index,setIndex]=useState<number|null>(null)
 const [front,raise]=useState(0)
 return <>
  {cards.map((card,i)=><div key={card.id+card.caption} className={'bd-card c'+(i+1)+(cards.length===1?' solo':front===i?' front':' back')} style={{'--nl':Math.max(10,card.person.name.length)} as CSSProperties}>
   <TradingCard card={card} album={album} open={()=>{raise(i);setIndex(i)}}/>
  </div>)}
  {cards.length===2&&<div className="bd-tags" aria-hidden="true"><span>Candidate</span><span>{cards[1].party==='campaign_manager'?'Campaign Team':'Leader'}</span></div>}
  {index!==null&&cards[index]&&<Inspector cards={cards} album={album} start={index} close={()=>setIndex(null)}/>}
 </>
}

export function Inspector({cards,album,start,close}:{cards:Face[],album:Profile|null,start:number,close:()=>void}){
 const [index,setIndex]=useState(start)
 const current=cards[index]
 const dialog=useRef<HTMLDialogElement>(null)
 const next=cards.length>1?(step:number)=>setIndex(i=>(i+step+cards.length)%cards.length):undefined
 useLayoutEffect(()=>{
  const el=dialog.current!
  if(!el.open)el.showModal()
  el.scrollTop=0
 },[index])
 return <dialog ref={dialog} className="inspectCard cmp bd-stage" aria-label="Inspect campaign card" onClose={close}
   onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}
   onKeyDown={e=>{
    if(next&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();next(e.key==='ArrowRight'?1:-1)}
    if(e.key==='ArrowDown'||e.key==='ArrowUp') {
     const back=dialog.current?.querySelector('.flipped .tc-bscroll')
     if(back){e.preventDefault();back.scrollBy(0,e.key==='ArrowDown'?70:-70)}
    }
   }}>
   <div className="inspectInner">
    <div className="inspectBar"><span aria-live="polite">{current.badge} · {current.caption}</span>
     <button onClick={()=>dialog.current?.close()} aria-label="Close card">×</button></div>
    <TradingCard key={current.id+index} card={current} album={album} next={next}/>
    {next&&<div className="inspectActions">
     <button onClick={()=>next(-1)} aria-label="Previous card">←</button>
     <span>{index+1} / {cards.length}</span>
     <button onClick={()=>next(1)} aria-label="Next card">→</button>
    </div>}
   </div>
  </dialog>
}
