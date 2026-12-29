import {useLayoutEffect,useRef,type RefObject} from 'react'
import {animationPace} from './motion'
import {playCue,soundPref} from './sound'

// Sample a damped spring into a CSS linear() curve so the compositor can run it.
// Only transform and opacity are animated. A busy main thread cannot stutter them.
function spring(damping:number,turns:number){
 const points=[]
 const w=turns*2*Math.PI,d=Math.sqrt(1-damping*damping)
 for(let i=0;i<=44;i++){
  const t=i/44
  const x=1-Math.exp(-damping*w*t)*(Math.cos(w*d*t)+damping/d*Math.sin(w*d*t))
  points.push(i===44?1:Number(x.toFixed(4)))
 }
 return 'linear('+points.join(',')+')'
}
const modern=typeof CSS!=='undefined'&&CSS.supports('animation-timing-function','linear(0,1)')
export const settle=modern?spring(.86,1.35):'cubic-bezier(.2,.9,.25,1)'
export const bounce=modern?spring(.62,1.6):'cubic-bezier(.3,1.4,.5,1)'
export const out='cubic-bezier(.2,.8,.2,1)'
const wide=()=>innerWidth>980

// Safari rings a button whenever a dialog focuses it, which looks like a choice already made.
// Show focus rings only while a keyboard is in use.
if(typeof document!=='undefined'){
 document.addEventListener('keydown',()=>{document.documentElement.dataset.keys='true'},true)
 document.addEventListener('pointerdown',()=>{delete document.documentElement.dataset.keys},true)
}

/** Deal fresh cards from the deck corner. Kept cards stay still. Touching a card lands it at once. */
export function useDeal(root:RefObject<HTMLElement|null>,key:number){
 useLayoutEffect(()=>{
  const pace=animationPace(),el=root.current
  if(!el||!key||!pace)return
  const slots=[...el.querySelectorAll<HTMLElement>('[data-fresh]')].filter(slot=>slot.offsetParent)
  const from=el.querySelector('.deckPoint')?.getBoundingClientRect()
  // Read every position before writing any animation.
  const boxes=slots.map(slot=>slot.getBoundingClientRect())
  const runs=new Map<Element,Animation>()
  slots.forEach((slot,i)=>{
   const box=boxes[i]
   const x=wide()&&from?from.right-box.right+30:26,y=wide()&&from?from.top-box.top-10:18
   runs.set(slot,slot.animate([
    {transform:`translate(${x}px,${y}px) rotate(${wide()?9-i:0}deg) scale(.84)`,opacity:0},
    {opacity:1,offset:.28},
    {transform:'none',opacity:1}
   ],{duration:560*pace,delay:i*38*pace,easing:settle,fill:'backwards'}))
  })
  if(runs.size)playCue('deal',soundPref())
  const land=(e:Event)=>runs.get((e.target as Element).closest('.handSlot')!)?.finish()
  el.addEventListener('pointerdown',land)
  el.addEventListener('focusin',land)
  return ()=>{
   el.removeEventListener('pointerdown',land)
   el.removeEventListener('focusin',land)
   runs.forEach(a=>a.cancel())
  }
 },[key])
}

/** Grow a card out of its slot, or send it back. */
export function lift(stage:HTMLElement|null,slot:HTMLElement|null,back:boolean):Promise<unknown>{
 const card=stage?.querySelector<HTMLElement>('.readLift'),pace=animationPace()
 if(!card||!pace)return Promise.resolve()
 const to=card.getBoundingClientRect(),at=slot?.getBoundingClientRect()
 const small=at?.width?{transform:`translate(${at.left+at.width/2-to.left-to.width/2}px,${at.top+at.height/2-to.top-to.height/2}px) scale(${Math.min(at.width/to.width,at.height/to.height)}) rotate(-3deg)`,opacity:0}:{transform:'translateY(40px) scale(.9)',opacity:0}
 return (back?card.animate([{transform:'none',opacity:1},{opacity:1,offset:.5},small],{duration:210*pace,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'})
  :card.animate([small,{opacity:1,offset:.25},{transform:'none',opacity:1}],{duration:460*pace,easing:settle})).finished.catch(()=>{})
}

/** The stamina token hangs over the card's corner, so it turns about the middle of the card. */
function token(card:HTMLElement,transform:string){
 const el=card.nextElementSibling as HTMLElement|null
 if(!el?.matches('.token'))return
 if(transform)el.style.transformOrigin=card.offsetWidth/2-el.offsetLeft+'px '+(card.offsetHeight/2-el.offsetTop)+'px'
 el.style.transform=transform
}
/** Cards lean towards the pointer with a spring. One listener and one frame loop serve the whole hand. */
export function useTilt(root:RefObject<HTMLElement|null>){
 useLayoutEffect(()=>{
  const el=root.current
  if(!el||!matchMedia('(hover:hover) and (pointer:fine)').matches)return
  type Lean={x:number,y:number,vx:number,vy:number,tx:number,ty:number,live:boolean}
  const cards=new Map<HTMLElement,Lean>()
  let frame=0,before=0
  function step(now:number){
   const dt=Math.min(32,now-before)/1000
   before=now
   for(const [card,s] of cards){
    s.vx+=((s.tx-s.x)*260-s.vx*24)*dt
    s.vy+=((s.ty-s.y)*260-s.vy*24)*dt
    s.x+=s.vx*dt
    s.y+=s.vy*dt
    if(!s.live&&Math.abs(s.x)+Math.abs(s.y)<.02&&Math.abs(s.vx)+Math.abs(s.vy)<.2){
     card.style.transform='';token(card,'');delete card.dataset.lean;cards.delete(card)
     continue
    }
    card.style.transform=`perspective(700px) rotateX(${(-s.y*7).toFixed(2)}deg) rotateY(${(s.x*8).toFixed(2)}deg)`
    card.style.setProperty('--ex',(-s.x).toFixed(3));card.style.setProperty('--ey',(-s.y).toFixed(3))
    token(card,card.style.transform)
    const glare=card.lastElementChild as HTMLElement
    glare.style.transform=`translate(${(s.x*50).toFixed(1)}%,${(s.y*50).toFixed(1)}%)`
   }
   frame=cards.size?requestAnimationFrame(step):0
  }
  function move(e:PointerEvent){
   if(e.pointerType==='touch'||!animationPace())return
   const card=(e.target as Element).closest<HTMLElement>('.frame')
   for(const [other,s] of cards)if(other!==card){s.live=false;s.tx=s.ty=0}
   if(card&&el!.contains(card)){
    const box=card.parentElement!.getBoundingClientRect()
    const s=cards.get(card)??{x:0,y:0,vx:0,vy:0,tx:0,ty:0,live:true}
    s.live=true
    s.tx=(e.clientX-box.left)/box.width-.5
    s.ty=(e.clientY-box.top)/box.height-.5
    card.dataset.lean='true'
    cards.set(card,s)
   }
   if(!frame&&cards.size){before=performance.now();frame=requestAnimationFrame(step)}
  }
  function leave(){for(const s of cards.values()){s.live=false;s.tx=s.ty=0}}
  el.addEventListener('pointermove',move,{passive:true})
  el.addEventListener('pointerleave',leave)
  return ()=>{
   cancelAnimationFrame(frame)
   cards.forEach((_,card)=>{card.style.transform='';token(card,'');delete card.dataset.lean})
   el.removeEventListener('pointermove',move)
   el.removeEventListener('pointerleave',leave)
  }
 },[])
}

// The played cards travel from the hand into the dispatch. Clones live in the top layer,
// so the report can mount underneath while they are still moving.
let flight:{layer:HTMLElement,clones:HTMLElement[],restore:()=>void,timer:number}|undefined
function clearFlight(){
 if(!document.querySelector('dialog[open]'))delete document.documentElement.dataset.flying
 if(!flight)return
 clearTimeout(flight.timer)
 flight.restore()
 flight.layer.remove()
 flight=undefined
}
// Phone picks. A copy flies to its tray slot while the next row is already sliding in, so nothing waits for it.
const flyers=new Map<number,HTMLElement>()
const slotOf=(k:number)=>document.querySelector<HTMLElement>('.tray [data-slot="'+k+'"]')
export function toTray(card:HTMLElement|null|undefined,k:number){
 const pace=animationPace(),slot=slotOf(k),frame=card?.querySelector<HTMLElement>('.frame')
 flyers.get(k)?.remove()
 flyers.delete(k)
 if(!pace||!slot||!frame?.offsetParent)return
 const from=frame.getBoundingClientRect(),to=slot.getBoundingClientRect(),copy=document.createElement('div')
 copy.className='handSlot flyer'
 copy.append(frame.cloneNode(true))
 copy.setAttribute('aria-hidden','true')
 copy.querySelectorAll('button').forEach(b=>{b.tabIndex=-1;if(b.matches('.readCard,.holdButton'))b.remove()})
 Object.assign(copy.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'})
 card!.closest('.cdesk')!.append(copy)
 flyers.set(k,copy)
 copy.animate([{transform:'none',opacity:1},{opacity:1,offset:.7},
  {transform:`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px) scale(${to.width/from.width*.6},${to.height/from.height})`,opacity:0}],
  {duration:240*pace,easing:'cubic-bezier(.4,0,.5,1)',fill:'forwards'}).finished.catch(()=>{}).then(()=>{copy.remove();if(flyers.get(k)===copy)flyers.delete(k)})
 slot.animate([{transform:'none'},{transform:'scale(1.07)',offset:.35},{transform:'none'}],{duration:260*pace,delay:170*pace,easing:'ease-out'})
}
/** The card rises back out of its slot into the row. */
export function fromTray(card:HTMLElement|null|undefined,k:number){
 const pace=animationPace(),from=slotOf(k)?.getBoundingClientRect()
 if(!pace||!from||!card?.offsetParent)return
 const to=card.getBoundingClientRect()
 card.animate([{transform:`translate(${from.left+from.width/2-to.left-to.width/2}px,${from.top+from.height/2-to.top-to.height/2}px) scale(${from.width/to.width*.7},${from.height/to.height})`,opacity:.2},{opacity:1,offset:.4},{transform:'none',opacity:1}],
  {duration:240*pace,easing:out})
}

/** On phones a played card travels as the small tile the report prints. */
function reportTile(pick:HTMLElement,layer:HTMLElement){
 const tile=document.createElement('div'),frame=document.createElement('div'),face=pick.querySelector('.pcard')!.cloneNode(true) as HTMLElement
 tile.className='reportCard'
 frame.className='frame'
 Object.assign(frame.dataset,{row:pick.dataset.row,tier:pick.dataset.tier})
 face.querySelector('.ribbon')?.remove()
 const name=face.querySelector('.pcName')
 if(name)name.textContent=name.textContent!.replace(/^\d+ · /,'')
 frame.append(face)
 tile.append(frame)
 Object.assign(tile.style,{position:'fixed',margin:'0'})
 layer.append(tile)
 return tile
}
export function launch(root:HTMLElement|null):Promise<void>{
 clearFlight()
 const pace=animationPace()
 const picks=[...root?.querySelectorAll<HTMLElement>('.handSlot.playing .frame')??[]]
 if(!root||!pace||picks.length!==3||!HTMLElement.prototype.showPopover)return Promise.resolve()
 // Cards sit at an angle, so take their own size from the middle of the box around them.
 const boxes=picks.map(p=>{const b=p.getBoundingClientRect(),width=p.offsetWidth,height=p.offsetHeight;return {left:b.left+(b.width-width)/2,top:b.top+(b.height-height)/2,width,height}})
 const layer=document.createElement('div')
 layer.className='cdesk flight'
 layer.popover='manual'
 layer.setAttribute('aria-hidden','true')
 const phone=!wide(),tray=document.querySelectorAll<HTMLElement>('.tray [data-slot]')
 const clones=picks.map((p,i)=>{
  if(phone)return reportTile(p,layer)
  const clone=p.cloneNode(true) as HTMLElement
  clone.removeAttribute('style')
  Object.assign(clone.style,{position:'fixed',margin:'0',left:boxes[i].left+'px',top:boxes[i].top+'px',width:boxes[i].width+'px',height:boxes[i].height+'px'})
  clone.querySelectorAll('button').forEach(b=>b.tabIndex=-1)
  layer.append(clone)
  return clone
 })
 document.body.append(layer)
 layer.showPopover()
 picks.forEach(p=>p.parentElement!.style.visibility='hidden')
 const falls=[...root.querySelectorAll<HTMLElement>('.handSlot:not(.playing),.rowLimit')].map(el=>
  el.animate([{},{opacity:0,transform:'translateY(16px) scale(.97)'}],{duration:190*pace,easing:'ease-in',fill:'forwards'}))
 if(phone){
  // All three picks wait in the tray, so they leave from there.
  const size=Math.min(150,(innerWidth-44)/3)
  clones.forEach(c=>{c.style.width=size+'px'})
  const heights=clones.map(c=>c.offsetHeight)
  clones.forEach((c,i)=>{
   const left=innerWidth/2+(i-1)*(size+8)-size/2,top=innerHeight*.42-heights[i]/2
   Object.assign(c.style,{left:left+'px',top:top+'px',height:heights[i]+'px'})
   const from=tray[i]?.getBoundingClientRect()
   const x=from?from.left+from.width/2-left-size/2:0,y=from?from.top+from.height/2-top-heights[i]/2:60
   c.animate([{transform:`translate(${x}px,${y}px) scale(.36)`,opacity:0},{opacity:1,offset:.22},
    {transform:`rotate(${(i-1)*2.5}deg) scale(1.03)`,opacity:1}],{duration:380*pace,delay:i*26*pace,easing:settle,fill:'both'})
  })
 }
 // On desktop the cards only lift where they are. They travel once, straight into the dispatch, when it opens.
 if(!phone)clones.forEach((c,i)=>c.animate([{transform:'none'},{transform:'translateY(-16px) scale(1.04)'}],{duration:220*pace,delay:i*20*pace,easing:settle,fill:'both'}))
 // The next day's hand stays out of sight until the dispatch closes.
 document.documentElement.dataset.flying='true'
 flight={layer,clones,timer:window.setTimeout(clearFlight,2600),restore(){
  picks.forEach(p=>p.parentElement!.style.visibility='')
  falls.forEach(a=>a.cancel())
 }}
 // Commit while the cards are still travelling. The compositor hides the calculation.
 return new Promise(done=>setTimeout(done,230*pace))
}
export function land(targets:HTMLElement[]){
 const current=flight,pace=animationPace()
 if(!current||targets.length!==current.clones.length||!pace){clearFlight();return}
 flight=undefined
 clearTimeout(current.timer)
 current.restore()
 current.layer.hidePopover()
 current.layer.showPopover()
 const boxes=targets.map(t=>t.getBoundingClientRect())
 // A short phone can hide part of the tiles behind the report's footer. Land behind it too.
 const edge=targets[0].closest('dialog')?.querySelector('footer')?.getBoundingClientRect().top
 if(edge&&boxes.some(b=>b.bottom>edge))current.layer.style.clipPath=`inset(0 0 ${Math.max(0,innerHeight-edge)}px 0)`
 const runs=current.clones.map((clone,i)=>{
  const to=boxes[i],tilt=Number(targets[i].dataset.tilt||0)
  // A tilted target: its box is wider than the card, so size from the card itself and turn with it.
  const tw=tilt?targets[i].offsetWidth:to.width,th=tilt?targets[i].offsetHeight:to.height
  const start=getComputedStyle(clone).transform
  clone.getAnimations().forEach(a=>a.cancel())
  const left=parseFloat(clone.style.left),top=parseFloat(clone.style.top),w=parseFloat(clone.style.width),h=parseFloat(clone.style.height)
  // One move, at one scale, so nothing squashes. The card trims to the tile's shape on the way and hands over to it as it lands.
  const scale=tw/w,cut=Math.max(0,(h-th/scale)/2),move=`translate(${to.left+to.width/2-left-w/2}px,${to.top+to.height/2-top-h/2}px)${tilt?` rotate(${tilt}deg)`:''} scale(${scale})`
  const timing={duration:520*pace,delay:i*50*pace,easing:settle,fill:'both'} as const
  targets[i].animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],timing)
  return clone.animate([{transform:start,clipPath:'inset(0 round 12px)',opacity:1},{opacity:1,offset:.6},
   {transform:move,clipPath:`inset(${cut}px 0 round ${12/scale}px)`,opacity:0}],timing).finished.catch(()=>{})
 })
 Promise.all(runs).then(()=>current.layer.remove())
}

/** Fade a report away before React removes it. */
export function leave(dialog:HTMLDialogElement|null,then:()=>void){
 const pace=animationPace()
 delete document.documentElement.dataset.flying
 if(!dialog||!pace||dialog.dataset.leaving){if(!dialog?.dataset.leaving)then();return}
 dialog.dataset.leaving='true'
 const timing={duration:170*pace,easing:'ease-in',fill:'forwards'} as const
 try{dialog.animate([{},{opacity:0}],{...timing,pseudoElement:'::backdrop'})}catch{}
 dialog.animate([{},{opacity:0,transform:'translateY(10px) scale(.985)'}],timing).finished.catch(()=>{}).then(then)
}
