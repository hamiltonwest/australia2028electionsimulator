import {useEffect,useLayoutEffect,useRef,useState,type ComponentProps,type CSSProperties,type HTMLAttributes} from 'react'
import {animationPace} from '../motion'
import {Portrait} from '../Leaders'
import {byId} from './catalogue'
import {packName} from './access'
import {candidateDossier,leaderDossier} from './cardDossiers'
import {progress,type Career} from './mastery'
import type {Profile} from './profile'
import './cards.css'

export type Face=Omit<ComponentProps<typeof Portrait>,'label'|'choose'|'interaction'>&{id:string}
const frameColours:Record<string,string>={labpm:'#c8102e',coapm:'#1c4f9c',nats:'#2f7d4f',greens:'#10a043',premiers:'#8a5a00',treas:'#6b4fa0',crossbench:'#00a3ad'}

// Original campaign-ui.js pointer geometry and foil variables. One pending frame per active card.
function sweepShine(root:ParentNode|null|undefined){
 if(!root||!animationPace())return
 root.querySelectorAll<HTMLElement>('.tc-shine').forEach(s=>{
  s.classList.add('go')
  s.addEventListener('animationend',()=>s.classList.remove('go'),{once:true})
 })
}

function useCardMotion(inspecting:boolean,next?:(step:number)=>void){
 const raf=useRef(0),drag=useRef<{x:number,y:number}|null>(null),moved=useRef(false)
 useEffect(()=>()=>cancelAnimationFrame(raf.current),[])
 function reset(card:HTMLElement){
  cancelAnimationFrame(raf.current)
  card.classList.remove('tilting')
  const t=card.querySelector<HTMLElement>('.tc-3d')
  for(const key of ['--rx','--ry','--mx','--my'])t?.style.removeProperty(key)
  for(const key of ['--mx','--my'])card.style.removeProperty(key)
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
    const y=Math.max(0,Math.min(1,(e.clientY-o.top)/o.height))
    const degX=inspecting?11:8,degY=inspecting?14:10
    card.classList.add('tilting')
    t.style.setProperty('--ry',((x-.5)*degY).toFixed(2)+'deg')
    t.style.setProperty('--rx',((.5-y)*degX).toFixed(2)+'deg')
    const mx=(x*100).toFixed(1)+'%',my=(y*100).toFixed(1)+'%'
    t.style.setProperty('--mx',mx)
    t.style.setProperty('--my',my)
    card.style.setProperty('--mx',mx)
    card.style.setProperty('--my',my)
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
 const seat=c?.kind==='candidate'?c.seat!:card.candidate?card.caption:undefined
 const personId=c?.person??card.party??(card.coalition?'angus_taylor':'anthony_albanese')
 const dossier=seat&&c?.kind==='candidate'?candidateDossier(seat,c.party,card.service):leaderDossier(personId,c?.ticket??[],card.service)
 return <span className="tc-face tc-back" aria-hidden={!reverse}>
  <i className="tc-shine" aria-hidden="true"/>
  <span className="tc-bscroll">
   <span className="tc-bhead"><span><b>{card.person.name}</b><small>{dossier.subtitle}</small></span></span>
   {owned&&c&&<span className="tc-bsec careerBack">
    <b className="tc-bk">Card Mastery · {rank.stars} / 5 ★</b>
    <span className="tc-btxt">Campaigns {career?.runs??0} · Wins {career?.wins??0} · Targets met {career?.goals??0} · {rank.next?rank.points+' / '+rank.next+' points':'Mastered · '+rank.points+' points'}</span>
   </span>}
   <span className="tc-bsec">
    <b className="tc-bk">{dossier.heading}</b>
    {dossier.ticket&&<span className="tc-btxt tc-bticket">{dossier.ticket}</span>}
    {dossier.lines.map((line,i)=><span key={i} className="tc-btxt">{line}</span>)}
    {dossier.traits&&<>
     <span className="tc-btxt"><b>{dossier.traits[0]}</b>{dossier.traits[1]}</span>
     <span className="tc-btxt"><b>{dossier.traits[2]}</b>{dossier.traits[3]}</span>
    </>}
   </span>
   <span className="tc-bsec"><b className="tc-bk">Campaign Traits</b>
    <span className="tc-btxt tc-bgood"><b>+ {good}</b>{bonus}</span>
    <span className="tc-btxt tc-bbad"><b>− {bad}</b>{cost}</span></span>
   {c&&<span className="tc-bsec"><b className="tc-bk">Your Collection</b>
    <span className="tc-btxt">No. {c.number} · {owned?'Collected':'Uncollected · '+packName(c)}{finish==='f2'?' · Prism':finish==='f1'?' · Platinum':finish.startsWith('set:')?' · Set frame':''}</span>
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
 function flip(e?:React.MouseEvent<HTMLButtonElement>){
  const btn=e?.currentTarget
  turn(v=>!v)
  setFlipping(true)
  clearTimeout(timer.current)
  const pace=animationPace()
  if(pace&&btn)window.setTimeout(()=>sweepShine(btn),230*pace)
  timer.current=window.setTimeout(()=>setFlipping(false),480)
 }
 const label=(open?'Inspect ':reverse?'Show front of ':'Show back of ')+card.person.name+' · '+card.badge
 return <Portrait {...card} label="" choose={open?()=>open():flip} interaction={{events,label,classes,reverse,style:{'--setc-f':colour} as CSSProperties,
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
   <TradingCard card={card} album={album} open={()=>setIndex(i)}/>
  </div>)}
  {cards.length===2&&<div className="bd-tags" aria-hidden="true"><span>Candidate</span><span>{cards[1].party==='campaign_manager'?'Campaign Team':'Leader'}</span></div>}
  {index!==null&&cards[index]&&<Inspector origin={i=>slots.current[i]?.querySelector(".interactiveCard")} onSelect={raise} cards={cards} album={album} start={index} close={()=>setIndex(null)}/>}
 </>
}

export function Inspector({cards,album,start,close,origin,onSelect}:{origin:(index:number)=>Element|null|undefined,onSelect?:(index:number)=>void,cards:Face[],album:Profile|null,start:number,close:()=>void}){
 const [index,setIndex]=useState(start)
 const stepDir=useRef(1)
 const lifted=useRef<HTMLElement|null>(null)
 const current=cards[index]
 const dialog=useRef<HTMLDialogElement>(null)
 const inner=useRef<HTMLDivElement>(null)
 const lift=useRef<HTMLDivElement>(null)
 const closing=useRef(false)
 const next=cards.length>1?(step:number)=>{
  if(!closing.current){stepDir.current=step;setIndex(i=>(i+step+cards.length)%cards.length)}
 }:undefined

 function markOrigin(el:Element|null|undefined){
  const prev=lifted.current
  const nextEl=el instanceof HTMLElement&&el.matches('.interactiveCard,.binderFace')?el:null
  if(prev&&prev!==nextEl)delete prev.dataset.lifted
  if(nextEl)nextEl.dataset.lifted='true'
  lifted.current=nextEl
  return !!nextEl
 }
 useEffect(()=>()=>{if(lifted.current)delete lifted.current.dataset.lifted;lifted.current=null},[])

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

 // Measure in viewport coordinates before hiding the resting source card.
 function restingPose(source?:Element|null){
  const from=source?.getBoundingClientRect()
  const to=lift.current!.getBoundingClientRect()
  if(!from?.width||!to.width||from.bottom<=0||from.top>=innerHeight||from.right<=0||from.left>=innerWidth)
   return {pose:'perspective(1100px) translate(0px,28px) scale(.84) rotateX(10deg)',dx:0,dy:28}
  const x=from.left-to.left+(from.width-to.width)/2
  const y=from.top-to.top+(from.height-to.height)/2
  const scale=Math.min(from.width/to.width,from.height/to.height,1)
  const tilt=x>8?4:x<-8?-4:-2
  return {
   pose:`perspective(1100px) translate(${x}px,${y}px) scale(${scale}) rotate(${tilt}deg) rotateX(8deg)`,
   dx:x,dy:y
  }
 }
 useLayoutEffect(()=>{
  const el=dialog.current!,card=lift.current!
  const opening=!el.open
  if(opening)el.showModal()
  el.scrollTop=0
  const src=origin(index)
  const {pose,dx,dy}=restingPose(src)
  const fromCard=markOrigin(src)
  onSelect?.(index)
  const pace=animationPace()
  if(!pace)return
  const dir=stepDir.current
  const motion=card.animate(opening?[
   {transform:pose,opacity:fromCard?1:.35},
   {transform:`perspective(1100px) translate(${(dx*.12).toFixed(1)}px,${(dy*.12-18).toFixed(1)}px) scale(1.062) rotate(${dx>0?-1.4:1.4}deg) rotateX(-6deg) rotateY(${dx>0?-8:8}deg)`,opacity:1,offset:.56},
   {transform:'perspective(1100px) translate(0px,-3px) scale(1.015) rotateX(2deg) rotateY(0deg)',opacity:1,offset:.84},
   {transform:'none',opacity:1}
  ]:[
   {transform:`perspective(1100px) translate(${dir*34}px,8px) scale(.94) rotate(${dir*3.5}deg) rotateY(${dir*14}deg)`,opacity:.45},
   {transform:`perspective(1100px) translate(${-dir*4}px,-4px) scale(1.02) rotateY(${-dir*3}deg)`,opacity:1,offset:.72},
   {transform:'none',opacity:1}
  ],{duration:(opening?330:210)*pace,easing:'cubic-bezier(.2,.88,.28,1)'})
  const glintTimer=window.setTimeout(()=>sweepShine(card),35*pace)
  return ()=>{clearTimeout(glintTimer);motion.cancel()}
 },[index])
 function dismiss(){
  if(closing.current)return
  closing.current=true
  const el=dialog.current!,card=lift.current!,pace=animationPace()
  const release=()=>{if(lifted.current){delete lifted.current.dataset.lifted;lifted.current=null};el.close()}
  if(!pace)return release()
  // A quick second tap can interrupt pickup. Return from the current frame.
  const {transform,opacity}=getComputedStyle(card)
  for(const animation of card.getAnimations())animation.cancel()
  el.dataset.returning=''
  const src=origin(index)
  const {pose}=restingPose(src)
  const toCard=!!(src instanceof HTMLElement&&src.matches('.interactiveCard,.binderFace'))
  const down=card.animate([
   {transform,opacity},
   {transform:'perspective(1100px) translate(0px,-8px) scale(1.025)',opacity:1,offset:.18},
   {transform:pose,opacity:toCard?1:0}
  ],{duration:235*pace,easing:'cubic-bezier(.4,0,.45,1)',fill:'forwards'})
  down.finished.then(release,release)
 }
 return <dialog ref={dialog} className="inspectCard cmp bd-stage" aria-label="Inspect campaign card" onClose={()=>{if(lifted.current){delete lifted.current.dataset.lifted;lifted.current=null};close()}}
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
