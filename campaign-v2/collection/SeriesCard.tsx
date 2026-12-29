import {useEffect,useRef,type CSSProperties} from 'react'
import {animationPace} from '../motion'
import {runOf,type SeriesCard as Card} from './series'
import './legend.css'
import './series.css'

const at='../assets/series/'
/** Where the print number is stamped: its right edge, height and size on a 400 by 560 card. `dark` is for dark cards. */
const spots:Record<string,{x:number,y:number,size?:number,dark?:boolean,mid?:boolean}>={cc:{x:371.5,y:537.6,size:23},uh:{x:386,y:540,dark:true},lh:{x:386,y:540,dark:true},sh:{x:382,y:541},gw:{x:384,y:537,dark:true},pe:{x:384,y:537,dark:true},cb:{x:384,y:537,dark:true},cn:{x:384,y:534},ap:{x:200,y:527,size:20,mid:true}}
/** Latham's card turns from Labor to One Nation as it tilts. */
const turns=(c:Card)=>c.code==='cn-01'
function Stamp({card,number}:{card:Card,number?:number}){
 const s=spots[card.series.key]
 return s&&number?<b className={'stamp'+(s.dark?' dark':'')+(s.mid?' mid':'')} style={{'--x':s.x/4+'cqw','--y':s.y/5.6+'%','--size':(s.size??25)/4+'cqw'} as CSSProperties}>{String(number).padStart(String(runOf(card)).length,'0')}/{runOf(card)}</b>:null
}
const words=(card:Card,name:string,number?:number)=>name+' · '+card.series.name+' '+card.order+' of '+card.of+(number?' · Number '+number+' of '+runOf(card):'')
const shape=(card:Card)=>'seriesCard s-'+card.series.key+(card.series.key==='db'?' wide':card.series.key==='ap'?' cut':'')
/** A series card lying flat. The one landscape card is slid in sideways. */
export function SeriesCard({card,name,number,open}:{card:Card,name:string,number?:number,open?:()=>void}){
 const face=<span className="seriesFace"><img src={at+card.code+'.webp'} alt="" loading="lazy" draggable={false}/><Stamp card={card} number={number}/></span>
 return open?<button type="button" className={shape(card)} aria-label={words(card,name,number)+'. Pick up'} onClick={open}>{face}</button>:<span className={shape(card)} role="img" aria-label={words(card,name,number)}>{face}</span>
}
/** The card in hand: it leans towards the pointer, spins with a drag and flips with a tap. */
export function SeriesViewer({card,name,number,close,children}:{card:Card,name:string,number?:number,close:()=>void,/** Something small to do with it. */children?:React.ReactNode}){
 const dialog=useRef<HTMLDialogElement>(null),body=useRef<HTMLButtonElement>(null)
 const s=useRef({x:0,y:0,tx:0,ty:0,flips:0,raf:0,last:0,drag:undefined as {x:number,y:number,ty:number,moved:boolean}|undefined})
 useEffect(()=>{
  if(!dialog.current?.open)dialog.current?.showModal()
  if(animationPace()){s.current.y=-38;s.current.x=10;run()}
  return ()=>cancelAnimationFrame(s.current.raf)
 },[])
 function paint(){
  const {x,y}=s.current,el=body.current
  if(!el)return
  el.style.setProperty('--rx',x.toFixed(2)+'deg');el.style.setProperty('--ry',y.toFixed(2)+'deg')
  const lean=((y+90)%180+180)%180-90
  el.style.setProperty('--m',Math.max(0,Math.min(1,(lean+7)/14)).toFixed(3));el.style.setProperty('--glint',(50-lean*2.2).toFixed(1)+'%')
 }
 /** Eases to where the hand wants it, at the same speed on any screen. */
 function run(){
  const v=s.current;cancelAnimationFrame(v.raf);v.last=0
  const step=(now:number)=>{
   const dt=Math.min(40,v.last?now-v.last:16),k=1-Math.exp(-dt/(v.drag?45:125));v.last=now
   v.x+=(v.tx-v.x)*k;v.y+=(v.ty-v.y)*k;paint()
   if(Math.abs(v.tx-v.x)+Math.abs(v.ty-v.y)>.05)v.raf=requestAnimationFrame(step)
   else{v.x=v.tx;v.y=v.ty;paint()}
  }
  v.raf=requestAnimationFrame(step)
 }
 function aim(x:number,y:number){s.current.tx=x;s.current.ty=y;if(animationPace())run();else{s.current.x=x;s.current.y=y;paint()}}
 function lean(e:React.PointerEvent){
  const r=dialog.current!.getBoundingClientRect(),v=s.current
  if(v.drag){
   const dx=e.clientX-v.drag.x,dy=e.clientY-v.drag.y
   if(Math.hypot(dx,dy)>8)v.drag.moved=true
   if(v.drag.moved)aim(Math.max(-28,Math.min(28,-dy*.16)),v.drag.ty+dx*.6)
  }else if(e.pointerType==='mouse'&&animationPace())aim((.5-e.clientY/r.height)*16,v.flips*180+(e.clientX/r.width-.5)*30)
 }
 const flip=()=>{s.current.flips++;aim(0,s.current.flips*180)}
 function drop(){
  const v=s.current,d=v.drag;v.drag=undefined
  if(d?.moved){v.flips=Math.round(v.ty/180);aim(0,v.flips*180)}
 }
 const side=(back:string)=><span className={'seriesSide'+(back?' back':'')}><img src={at+card.code+back+'.webp'} alt="" draggable={false}/>{turns(card)&&<img className="other" src={at+card.code+'-alt'+back+'.webp'} alt="" draggable={false}/>}<Stamp card={card} number={number}/><i style={{'--mask':'url('+new URL(at+card.code+back+'.webp',document.baseURI)+')'} as CSSProperties}/></span>
 const moved=useRef(false)
 return <dialog ref={dialog} className="legendViewer seriesViewer" aria-label={name+', '+card.series.name} onClose={e=>{if(e.target===e.currentTarget)close()}} style={{'--glow':card.series.colour} as CSSProperties} onPointerMove={lean}
  onClick={e=>{if(!moved.current&&!(e.target as Element).closest('button'))dialog.current?.close();moved.current=false}}>
  <div className="seriesStage"><button ref={body} type="button" className={shape(card)+' inHand'} aria-label={words(card,name,number)+'. Flip'}
   onPointerDown={e=>{moved.current=false;e.currentTarget.setPointerCapture(e.pointerId);s.current.drag={x:e.clientX,y:e.clientY,ty:s.current.ty,moved:false}}}
   onPointerUp={()=>{moved.current=!!s.current.drag?.moved;drop()}} onPointerCancel={drop} onClick={()=>{if(!moved.current)flip()}}>{[-4,-3,-2,-1,0,1,2,3,4].map(z=><i key={z} className="seriesEdge" style={{transform:`translateZ(${z}px)`,'--mask':'url('+new URL(at+card.code+'.webp',document.baseURI)+')'} as CSSProperties} aria-hidden="true"/>)}{side('')}{side('-back')}</button></div>
  <p>{card.series.name}<small>{number?'Number '+number.toLocaleString()+' of '+runOf(card).toLocaleString()+'. ':''}Drag to spin. Tap to flip.</small>{children}</p>
  <button type="button" onClick={()=>dialog.current?.close()} aria-label="Put the card back">×</button>
 </dialog>
}
