import {useEffect,useLayoutEffect,useRef,useState,type ComponentProps,type CSSProperties,type HTMLAttributes} from 'react'
import {animationPace} from '../motion'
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

export const CARD_W=340,CARD_H=475

export function useStageScale(ref:React.RefObject<HTMLElement|null>,count:number){
 useLayoutEffect(()=>{
  const el=ref.current
  if(!el)return
  const fit=()=>{
   const phone=innerWidth<=980
   const w=el.clientWidth||innerWidth-24
   const h=phone?Math.max(290,innerHeight-300):(el.clientHeight||496)
   const spanW=count>1?(phone?504:566):(phone?348:360)
   const spanH=count>1?(phone?504:516):492
   const cs=Math.max(.42,Math.min(1,w/spanW,h/spanH))
   el.style.setProperty('--cs',cs.toFixed(4))
  }
  fit()
  const ro=new ResizeObserver(fit)
  ro.observe(el)
  window.addEventListener('resize',fit)
  return ()=>{ro.disconnect();window.removeEventListener('resize',fit)}
 },[count])
}

export function Ticket({cards,album}:{cards:Face[],album:Profile|null}){
 const [index,setIndex]=useState<number|null>(null)
 const slots=useRef<(HTMLDivElement|null)[]>([])
 const [front,raise]=useState(0)
 return <>
  {cards.map((card,i)=><div ref={el=>{slots.current[i]=el}} key={card.id+card.caption} className={'bd-card c'+(i+1)+(cards.length===1?' solo':front===i?' front':' back')}>
   <TradingCard card={card} album={album} open={()=>{raise(i);setIndex(i)}}/>
  </div>)}
  {cards.length===2&&<div className="bd-tags" aria-hidden="true"><span>Candidate</span><span>{cards[1].party==='campaign_manager'?'Campaign Team':'Leader'}</span></div>}
  {index!==null&&cards[index]&&<Inspector origin={i=>slots.current[i]?.querySelector(".interactiveCard")} cards={cards} album={album} start={index} close={()=>setIndex(null)}/>}
 </>
}

export function Inspector({cards,album,start,close,origin}:{origin:(index:number)=>Element|null|undefined,cards:Face[],album:Profile|null,start:number,close:()=>void}){
 const [index,setIndex]=useState(start)
 const current=cards[index]
 const dialog=useRef<HTMLDialogElement>(null)
 const inner=useRef<HTMLDivElement>(null)
 const lift=useRef<HTMLDivElement>(null)
 const closing=useRef(false)
 const next=cards.length>1?(step:number)=>{
  if(!closing.current)setIndex(i=>(i+step+cards.length)%cards.length)
 }:undefined

 useLayoutEffect(()=>{
  const fit=()=>{
   const box=inner.current
   if(!box)return
   const side=innerHeight<=520&&innerWidth>=530
   const overhead=side?20:next?138:78
   const sideW=side?186:24
   const cs=Math.max(.42,Math.min(1,(innerWidth-sideW)/CARD_W,(innerHeight-overhead)/CARD_H))
   box.style.setProperty('--cs',cs.toFixed(4))
  }
  fit()
  window.addEventListener('resize',fit)
  return ()=>window.removeEventListener('resize',fit)
 },[!!next])

 // Measure in viewport coordinates, including the current shelf or binder scroll.
 function restingPose(){
  const from=origin(index)?.getBoundingClientRect()
  const to=lift.current!.getBoundingClientRect()
  if(!from?.width||!to.width||from.bottom<=0||from.top>=innerHeight||from.right<=0||from.left>=innerWidth)return 'scale(.84)'
  const x=from.left-to.left+(from.width-to.width)/2
  const y=from.top-to.top+(from.height-to.height)/2
  const scale=Math.min(from.width/to.width,from.height/to.height,1)
  return 'translate('+x+'px,'+y+'px) scale('+scale+') rotate('+(x>0?3:-3)+'deg)'
 }
 useLayoutEffect(()=>{
  const el=dialog.current!,card=lift.current!
  const opening=!el.open
  if(opening)el.showModal()
  el.scrollTop=0
  const pace=animationPace()
  if(!pace)return
  const motion=card.animate(opening?[
   {transform:restingPose(),opacity:.5},
   {transform:'scale(1.018)',opacity:1,offset:.8},
   {transform:'none',opacity:1}
  ]:[{transform:'scale(.97)',opacity:.65},{transform:'none',opacity:1}],
   {duration:(opening?330:155)*pace,easing:'cubic-bezier(.22,.8,.3,1)'})
  return ()=>motion.cancel()
 },[index])
 function dismiss(){
  if(closing.current)return
  closing.current=true
  const el=dialog.current!,card=lift.current!,pace=animationPace()
  if(!pace)return el.close()
  // A quick second tap can interrupt pickup. Return from the current frame.
  const {transform,opacity}=getComputedStyle(card)
  for(const animation of card.getAnimations())animation.cancel()
  el.dataset.returning=''
  const down=card.animate([{transform,opacity},{transform:restingPose(),opacity:.2}],
   {duration:235*pace,easing:'cubic-bezier(.42,0,.5,1)',fill:'forwards'})
  down.finished.then(()=>el.close(),()=>el.close())
 }
 return <dialog ref={dialog} className="inspectCard cmp bd-stage" aria-label="Inspect campaign card" onClose={close}
   onCancel={e=>{e.preventDefault();dismiss()}}
   onClick={e=>{if(e.target===e.currentTarget)dismiss()}}
   onKeyDown={e=>{
    if(next&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();next(e.key==='ArrowRight'?1:-1)}
    if(e.key==='ArrowDown'||e.key==='ArrowUp') {
     const back=dialog.current?.querySelector('.flipped .tc-bscroll')
     if(back){e.preventDefault();back.scrollBy(0,e.key==='ArrowDown'?70:-70)}
    }
   }}>
   <div ref={inner} className="inspectInner">
    <div className="inspectBar"><span aria-live="polite">{current.badge} · {current.caption}</span>
     <button onClick={dismiss} aria-label="Close card">×</button></div>
    <div ref={lift} className="inspectLift"><TradingCard key={current.id+index} card={current} album={album} next={next}/></div>
    {next&&<div className="inspectActions">
     <button onClick={()=>next(-1)} aria-label="Previous card">←</button>
     <span>{index+1} / {cards.length}</span>
     <button onClick={()=>next(1)} aria-label="Next card">→</button>
    </div>}
   </div>
  </dialog>
}
