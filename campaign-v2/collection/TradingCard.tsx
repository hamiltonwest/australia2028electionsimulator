import {useEffect,useLayoutEffect,useRef,useState,type ComponentProps,type CSSProperties,type HTMLAttributes} from 'react'
import {animationPace} from '../motion'
import {Portrait} from '../Leaders'
import {byId} from './catalogue'
import {CareerBack,StateTag} from './Career'
import {packName} from './access'
import {setOf} from './borders'
import {candidateDossier,leaderDossier} from './cardDossiers'
import {progress,type Career} from './mastery'
import type {Profile} from './profile'
import './cards.css'

export type Face=Omit<ComponentProps<typeof Portrait>,'label'|'choose'|'interaction'>&{id:string}

// Original campaign-ui.js pointer geometry and foil variables. One pending frame per active card.
function sweepShine(root:ParentNode|null|undefined){
 if(!root||!animationPace())return
 root.querySelectorAll<HTMLElement>('.tc-shine').forEach(s=>{
  s.classList.add('go')
  s.addEventListener('animationend',()=>s.classList.remove('go'),{once:true})
 })
}

/** The card leans toward the pointer and settles like something with weight. In hand it can also be grabbed and spun, and a tap flips it.
 *  Every frame moves part of the way to where it should be, so nothing ever restarts. */
function useCardMotion(inspecting:boolean,next?:(step:number)=>void,face?:(back:boolean)=>void){
 const raf=useRef(0),last=useRef(0),moved=useRef(false),flips=useRef(0),drag=useRef<{x:number,y:number,ry:number,at:number}|null>(null)
 const at=useRef({rx:0,ry:0,mx:50,my:50}),to=useRef({rx:0,ry:0,mx:50,my:50})
 const rest=()=>({rx:0,ry:flips.current*180,mx:50,my:50})
 useEffect(()=>()=>cancelAnimationFrame(raf.current),[])
 function run(card:HTMLElement){
  const tilt=card.querySelector<HTMLElement>('.tc-3d'),art=card.querySelector<HTMLElement>('.tc-front .tc-art');if(!tilt)return
  const paint=()=>{const a=at.current;tilt.style.setProperty('--rx',a.rx.toFixed(2)+'deg');tilt.style.setProperty('--ry',a.ry.toFixed(2)+'deg');art?.style.setProperty('--mx',a.mx.toFixed(1)+'%');art?.style.setProperty('--my',a.my.toFixed(1)+'%')}
  if(!animationPace()){at.current={...to.current};paint();return}
  if(raf.current)return
  last.current=performance.now()
  const step=(now:number)=>{
   const part=1-Math.exp(-Math.min(.05,(now-last.current)/1000)*(drag.current?22:9.5)),a=at.current,t=to.current;last.current=now;let left=0
   // A flip redraws the button, which drops this.
   if(!card.classList.contains('tilting'))card.classList.add('tilting')
   for(const k of ['rx','ry','mx','my'] as const){a[k]+=(t[k]-a[k])*part;left=Math.max(left,Math.abs(t[k]-a[k]))}
   if(left>.03){paint();raf.current=requestAnimationFrame(step);return}
   raf.current=0;at.current={...t};paint()
   const r=rest();if(t.rx===r.rx&&t.ry===r.ry&&t.mx===50)card.classList.remove('tilting')
  }
  raf.current=requestAnimationFrame(step)
 }
 const aim=(card:HTMLElement,t:Partial<typeof at.current>)=>{to.current={...rest(),...t};run(card)}
 const turn=(card:HTMLElement,n:number)=>{const was=flips.current;flips.current=n;aim(card,{});if((was^n)&1){face?.(!!(n&1));window.setTimeout(()=>sweepShine(card),200*animationPace())}}
 const flip=(card:HTMLElement)=>turn(card,flips.current+1)
 function drop(e:React.PointerEvent<HTMLButtonElement>){
  const d=drag.current;drag.current=null
  if(!d||!moved.current){if(e.pointerType!=='mouse')aim(e.currentTarget,{});return}
  const x=e.clientX-d.x,y=e.clientY-d.y
  // A quick flick goes to the next card. Anything slower is a spin, and it settles on whichever side is nearer.
  if(next&&e.type==='pointerup'&&e.pointerType==='touch'&&e.timeStamp-d.at<300&&Math.abs(x)>65&&Math.abs(y)<45)return next(x<0?1:-1)
  turn(e.currentTarget,Math.round(to.current.ry/180))
 }
 const events:HTMLAttributes<HTMLButtonElement>={
  onDragStart:e=>e.preventDefault(),
  onPointerDown:e=>{
   moved.current=false
   if(!inspecting||e.button)return
   drag.current={x:e.clientX,y:e.clientY,ry:flips.current*180,at:e.timeStamp}
   e.currentTarget.setPointerCapture(e.pointerId)
  },
  onPointerMove:e=>{
   const d=drag.current
   if(d){
    const x=e.clientX-d.x,y=e.clientY-d.y
    if(Math.hypot(x,y)>8)moved.current=true
    if(moved.current)aim(e.currentTarget,{rx:Math.max(-28,Math.min(28,-y*.16)),ry:d.ry+x*.6})
    return
   }
   if(e.pointerType!=='mouse'||!animationPace())return
   const o=e.currentTarget.getBoundingClientRect(),x=Math.max(0,Math.min(1,(e.clientX-o.left)/o.width)),y=Math.max(0,Math.min(1,(e.clientY-o.top)/o.height))
   aim(e.currentTarget,{rx:(.5-y)*(inspecting?20:8),ry:flips.current*180+(x-.5)*(inspecting?28:10),mx:x*100,my:y*100})
  },
  onPointerUp:drop,
  onPointerCancel:drop,
  onPointerLeave:e=>{if(!drag.current)aim(e.currentTarget,{})},
  onClickCapture:e=>{if(e.detail&&moved.current){e.stopPropagation();moved.current=false}}
 }
 return {events,flip}
}
function Back({card,reverse,owned,finish,career}:{career?:Career,card:Face,reverse:boolean,owned:boolean,finish:string}){
 const c=byId.get(card.id),stars=progress(career).stars
 const seat=c?.kind==='candidate'?c.seat:card.candidate?card.caption:undefined
 const personId=c?.person??card.party??(card.coalition?'angus_taylor':'anthony_albanese')
 const dossier=seat&&c?.kind==='candidate'?candidateDossier(seat,c.party):leaderDossier(personId)
 // A leader who also holds a seat can say something about it.
 const home=byId.get('candidate:'+personId)?.seat
 return <span className="tc-face tc-back cr" aria-hidden={!reverse}>
  <i className="tc-shine" aria-hidden="true"/>
  <span className="cr-sheet">
   <span className="cr-head"><span><b>{card.person.name}</b>{dossier.subtitle}</span><span className="cr-no">{c&&<b><span className="srOnly">Card number </span>{c.number}</b>}<StateTag name={card.person.name}/></span></span>
   <CareerBack name={card.person.name} party={c?.party??c?.pool} about={dossier.about??(home?candidateDossier(home).about:undefined)}/>
   <span className="cr-end">{!c||owned?<><span aria-label={'Card mastery, '+stars+' of 5 stars'}>Card Mastery {'★'.repeat(stars)}{'☆'.repeat(5-stars)}</span>{c&&<span>{career?.runs?career.runs+(career.runs===1?' campaign · ':' campaigns · ')+career.wins+(career.wins===1?' win':' wins'):'Collected'}{finish==='f2'?' · Prism':finish==='f1'?' · Platinum':setOf(finish)?' · '+setOf(finish)!.name:''}</span>}</>:<span>Uncollected · {packName(c)}</span>}</span>
  </span>
 </span>
}
/** The side of the card, seen when it leans or turns: thin layers of board between the two faces. */
const Edge=()=><>{[-4,-3,-2,-1,0,1,2,3,4].map(z=><i key={z} className="tc-edge" style={{transform:`translateZ(${z}px)`}} aria-hidden="true"/>)}</>
export function TradingCard({card,album,open,next}:{card:Face,album:Profile|null,open?:()=>void,next?:(step:number)=>void}){
 const [reverse,turn]=useState(false),{events,flip}=useCardMotion(!open,next,turn)
 const finish=album?.finishes.get(card.id)??'std',colour=setOf(finish)?.colour
 const classes=' interactiveCard'+(finish==='f2'?' foil-2':finish==='f1'?' foil-1':colour?' set-done':'')+(reverse?' flipped':'')
 const label=(open?'Inspect ':reverse?'Show front of ':'Show back of ')+card.person.name+' · '+card.badge
 return <Portrait {...card} label="" choose={open?()=>open():e=>{if(e)flip(e.currentTarget)}} interaction={{events,label,classes,reverse,style:{'--setc-f':colour} as CSSProperties,
   back:!open&&<><Edge/><Back career={album?.mastery[card.id]} card={card} reverse={reverse} finish={finish} owned={!!album?.owned.has(card.id)}/></>}}/>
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

export function Inspector({cards,album,start,close,origin,onSelect,foot,room=0}:{/** Space at the bottom of the screen that belongs to something else. */room?:number,/** Something small to do with the card in hand. */foot?:(card:Face)=>React.ReactNode,origin:(index:number)=>Element|null|undefined,onSelect?:(index:number)=>void,cards:Face[],album:Profile|null,start:number,close:()=>void}){
 const [index,setIndex]=useState(start)
 const stepDir=useRef(1)
 const lifted=useRef<HTMLElement|null>(null)
 const outsideDown=useRef(true)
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
   // Reserve headroom for the 3D perspective flip (475 * 1100 / 930 ≈ 562 px) so top and bottom never clip.
   const cs=Math.max(.36,Math.min(1,(innerWidth-32)/CARD_W,(innerHeight-28-room)/(CARD_H+(room?34:96))))
   box.style.setProperty('--cs',cs.toFixed(4))
  }
  fit()
  window.addEventListener('resize',fit)
  return ()=>window.removeEventListener('resize',fit)
 },[room])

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
  // The next card is a new button, so keep the keyboard on it.
  else el.querySelector<HTMLElement>('.tcard')?.focus({preventScroll:true})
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
 return <dialog ref={dialog} style={{'--room':room+'px'} as CSSProperties} className="inspectCard cmp bd-stage" aria-label="Inspect campaign card" onClose={()=>{if(lifted.current){delete lifted.current.dataset.lifted;lifted.current=null};close()}}
   onCancel={e=>{e.preventDefault();dismiss()}}
   onPointerDown={e=>{outsideDown.current=!(e.target as Element).closest('.tcard,.inspectFoot,.borderTray')}}
   onClick={e=>{
    const outside=outsideDown.current&&!(e.target as Element).closest('.tcard,.inspectFoot,.borderTray')
    outsideDown.current=true
    if(outside)dismiss()
   }}
   onKeyDown={e=>{
    if(next&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();next(e.key==='ArrowRight'?1:-1)}
    if(e.key==='ArrowDown'||e.key==='ArrowUp') {
     const back=dialog.current?.querySelector('.flipped .cr-sheet')
     if(back){e.preventDefault();back.scrollBy(0,e.key==='ArrowDown'?70:-70)}
    }
   }}>
   <div ref={inner} className="inspectInner">
    <div ref={lift} className="inspectLift"><TradingCard key={current.id+index} card={current} album={album} next={next}/></div>
   </div>
   {foot&&<div className="inspectFoot">{foot(current)}</div>}
  </dialog>
}
