import {CardPhoto} from "./CardPhoto"
// Picking cards on a phone. Three cards sit side by side and the plan stays in a tray above End turn.
import {Fragment,useRef,useSyncExternalStore,type TouchEvent} from 'react'
import type {Spot} from './DeskHand'
import type {PairGap,PairPlan} from './compare'
import {cardArt} from './cardArt'
import {Glyph,rows} from './PlayCard'
import {ModIcon} from './Mod'

const small=typeof matchMedia==='undefined'?undefined:matchMedia('(max-width:980px)')
export const usePhone=()=>useSyncExternalStore(then=>{small?.addEventListener('change',then);return ()=>small?.removeEventListener('change',then)},()=>!!small?.matches)
const plain=(name:string)=>name.replace(/^\d · /,'')

/** Hold a card to read it. Moving or letting go early leaves the tap alone. */
export function useHold(read:(j:number)=>void){
 const timer=useRef(0),start=useRef({x:0,y:0})
 const stop=()=>clearTimeout(timer.current)
 return (j:number)=>({
  onPointerDown:(e:React.PointerEvent)=>{
   if(e.button||e.pointerType==='mouse'&&innerWidth>980)return
   start.current={x:e.clientX,y:e.clientY}
   stop()
   timer.current=window.setTimeout(()=>{
    // The finger is still down. Its release must not also play the card or close the reader.
    const swallow=(c:Event)=>{c.preventDefault();c.stopPropagation()}
    addEventListener('click',swallow,true)
    const done=()=>setTimeout(()=>removeEventListener('click',swallow,true),60)
    addEventListener('pointerup',done,{once:true})
    addEventListener('pointercancel',done,{once:true})
    read(j)
   },430)
  },
  onPointerMove:(e:React.PointerEvent)=>{if(Math.hypot(e.clientX-start.current.x,e.clientY-start.current.y)>9)stop()},
  onPointerUp:stop,onPointerCancel:stop,
  onContextMenu:(e:React.MouseEvent)=>{if((e.nativeEvent as PointerEvent).pointerType!=='mouse')e.preventDefault()}
 })
}

/** A sideways swipe changes row. A button does the same, so nobody has to swipe. */
export function useSwipe(turn:(step:number)=>void){
 const from=useRef<{x:number,y:number}>(undefined)
 return {
  onTouchStart:(e:TouchEvent)=>{from.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:undefined},
  onTouchEnd:(e:TouchEvent)=>{
   const a=from.current,b=e.changedTouches[0]
   from.current=undefined
   if(!a)return
   const x=b.clientX-a.x,y=b.clientY-a.y
   if(Math.abs(x)<48||Math.abs(x)<Math.abs(y)*1.6)return
   e.preventDefault()
   turn(x<0?1:-1)
  }}
}

/** The plan so far. Each slot opens its row, so it is also the way back. */
export function Tray({hand,selected,pins,combo,view,open}:{hand:Spot[][],selected:number[],pins:number[],combo:boolean[],view:number,open:(k:number)=>void}){
 return <nav className="tray" aria-label="Your Plan">{hand.map((cards,k)=>{
  const c=cards[selected[k]],art=c&&cardArt[c.id],waiting=!c&&cards.find(x=>x.hint)?.hint
  return <Fragment key={k}>{k>0&&<i className="thread" data-on={combo[k-1]&&combo[k]||undefined} aria-hidden="true"/>}
   <button type="button" data-slot={k} data-row={k} data-filled={!!c||undefined} aria-current={view===k||undefined} data-pair={combo[k]||undefined} onClick={()=>open(k)}
    aria-label={rows[k]+', '+(c?plain(c.name)+'. Tap to change':'choose from '+cards.length+(waiting?'. '+waiting+' is possible here':''))+(pins[k]>=0?'. One card pinned':'')}>
    {c?<CardPhoto id={c.id} alt="" style={{objectPosition:art?art.x+'% '+art.y+'%':undefined}}/>:<Glyph row={k}/>}
    <span><small>{rows[k]}</small><b>{c?plain(c.name):'Choose'}</b></span>
    {waiting&&<i className="waiting" aria-hidden="true">★</i>}{pins[k]>=0&&<em aria-hidden="true"/>}</button></Fragment>})}</nav>
}

/** Every pair in the hand the player can afford, and what the others are waiting for. It fills the plan only when asked. */
export function PairSheet({pairs,gaps,hand,selected,apply}:{pairs:PairPlan[],gaps:PairGap[],hand:Spot[][],selected:number[],apply:(cards:number[])=>void}){
 const sheet=useRef<HTMLDialogElement>(null),special=pairs.filter(p=>p.named),tags=pairs.filter(p=>!p.named)
 const list=(rows:PairPlan[])=><ul>{rows.map(p=>{
  const now=p.cards.every((j,k)=>selected[k]===j)
  return <li key={p.name+p.cards.join()}><button type="button" disabled={now} onClick={()=>{sheet.current?.close();apply(p.cards)}}>
   <span className="pairArt" aria-hidden="true">{p.cards.map((j,k)=><CardPhoto key={k} id={hand[k][j].id} alt=""/>)}</span>
   <span className="pairText"><b>★ {p.name} +{p.boost}</b><span>{p.cards.map((j,k)=>plain(hand[k][j].name)).join(' · ')}</span>
    <span className="pairCost"><ModIcon of="reach"/>{p.reach} reach <ModIcon of="stamina"/>{p.spent} stamina{p.discount?', '+p.discount+' saved':''}{now&&' · Your Plan'}</span></span></button></li>})}</ul>
 return <><button type="button" className="pairsButton" onClick={()=>sheet.current?.showModal()}>★<span className="pairsLabel" aria-hidden="true"> Pairs{special.length?' · '+special.length:''}</span><span className="srOnly"> Pairs in this hand. {special.length} special pairs ready</span></button>
  <dialog ref={sheet} className="pairSheet" aria-label="Pairs in This Hand" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}><div className="pairBody">
   <div className="pairHead"><h2>Pairs in This Hand</h2><button type="button" onClick={()=>sheet.current?.close()}>Close</button></div>
   <p>{pairs.length?'Choose a pair you can afford to fill your plan. Only one pays each turn.':'You can’t afford a pair with this hand.'}</p>
   {special.length>0&&<><h3>Special Pairs</h3>{list(special)}</>}
   {gaps.length>0&&<><h3>Not Ready</h3><dl className="pairGaps">{gaps.map(x=><Fragment key={x.name}><dt>{x.name}{x.has&&<small>{x.has}</small>}</dt><dd>{x.reason}</dd></Fragment>)}</dl></>}
   {tags.length>0&&<><h3>Matching Tags</h3>{list(tags)}</>}
  </div></dialog></>
}

/** Tuck the cards away to see the whole map, and bring them back. */
export function MapToggle({view,setView}:{view:number,setView:(n:number)=>void}){
 const open=view===-1
 return <button type="button" className="mapToggle" aria-pressed={open} aria-label={open?'Show the cards':'Hide the cards and show the whole map'} onClick={()=>setView(open?0:-1)}>
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d={open?'M5 4h10v12H5zM8 8h4':'M3 5l4.700-2 4.600 2L17 3v12l-4.700 2-4.600-2L3 17zM7.700 3v12M12.300 5v12'}/></svg></button>
}
