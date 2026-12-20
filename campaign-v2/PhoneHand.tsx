// Picking cards on a phone. Three cards sit side by side and the plan stays in a tray above End turn.
import {Fragment,useRef,useSyncExternalStore,type TouchEvent} from 'react'
import type {Spot} from './DeskHand'
import type {PairPlan} from './compare'
import {artSrc,cardArt} from './cardArt'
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
   if(e.button)return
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
  onContextMenu:(e:React.MouseEvent)=>e.preventDefault()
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
 return <nav className="tray" aria-label="Your plan">{hand.map((cards,k)=>{
  const c=cards[selected[k]],art=c&&cardArt[c.id]
  return <Fragment key={k}>{k>0&&<i className="thread" data-on={combo[k-1]&&combo[k]||undefined} aria-hidden="true"/>}
   <button type="button" data-slot={k} data-row={k} data-filled={!!c||undefined} aria-current={view===k||undefined} data-pair={combo[k]||undefined} onClick={()=>open(k)}
    aria-label={rows[k]+', '+(c?plain(c.name)+'. Tap to change':'choose from '+cards.length)+(pins[k]>=0?'. One card pinned':'')}>
    {c?<img src={artSrc(c.id)} alt="" style={{objectPosition:art?art.x+'% '+art.y+'%':undefined}}/>:<Glyph row={k}/>}
    <span><small>{rows[k]}</small><b>{c?plain(c.name):'Choose'}</b></span>
    {pins[k]>=0&&<em aria-hidden="true"/>}</button></Fragment>})}</nav>
}

/** One quiet line under the cards. It points at the best pair still open, or explains the figures on the spares. */
export function HandTip({hand,selected,view,star}:{hand:Spot[][],selected:number[],view:number,star:string}){
 if(view<0)return null
 const full=selected.every(j=>j>=0),open=hand.flatMap((row,k)=>selected[k]<0?row.filter(c=>c.hint):[]).sort((a,b)=>Number(b.hint!.match(/\d+$/)?.[0])-Number(a.hint!.match(/\d+$/)?.[0]))[0]
 const spares=(hand[view]?.length??0)>1
 return <p className="handTip" aria-live="polite">{full?spares?'Other cards show what a swap would change':star?'★ '+star:'Tap a slot below to change a card':
  open?<>{plain(open.name)} can make <b>★ {open.hint}</b></>:selected.some(j=>j>=0)?'No pair with these cards yet':'Tap to play. Hold to read.'}</p>
}

/** Every pair in the hand the player can afford. It fills the tray only when asked. */
export function PairSheet({pairs,hand,selected,apply}:{pairs:PairPlan[],hand:Spot[][],selected:number[],apply:(cards:number[])=>void}){
 const sheet=useRef<HTMLDialogElement>(null)
 return <><button type="button" className="pairsButton" onClick={()=>sheet.current?.showModal()}>★ Pairs<span className="srOnly"> you can afford, {pairs.length}</span></button>
  <dialog ref={sheet} className="pairSheet" aria-label="Pairs in this hand" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}><div className="pairBody">
   <div className="pairHead"><h2>Pairs in this hand</h2><button type="button" onClick={()=>sheet.current?.close()}>Close</button></div>
   <p>You can afford all of these. Tap one to fill your plan.</p>
   <ul>{pairs.map(p=>{
    const now=p.cards.every((j,k)=>selected[k]===j)
    return <li key={p.name+p.cards.join()}><button type="button" disabled={now} onClick={()=>{sheet.current?.close();apply(p.cards)}}>
     <span className="pairArt" aria-hidden="true">{p.cards.map((j,k)=><img key={k} src={artSrc(hand[k][j].id)} alt=""/>)}</span>
     <span className="pairText"><b>★ {p.name} +{p.boost}</b><span>{p.cards.map((j,k)=>plain(hand[k][j].name)).join(' · ')}</span>
      <span className="pairCost"><ModIcon of="reach"/>{p.reach} reach <ModIcon of="stamina"/>{p.spent} stamina{now&&' · Your plan'}</span></span></button></li>})}</ul>
  </div></dialog></>
}

/** The map strip opens to full size and folds away again. */
export function MapToggle({view,setView}:{view:number,setView:(n:number)=>void}){
 const open=view===-1
 return <button type="button" className="mapToggle" data-open={open} aria-label={open?'Back to cards':'Open the map'} onClick={()=>setView(open?0:-1)}>{open?'Back to cards':<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.500 3.500h5v5M16.500 3.500l-6 6M8.500 16.500h-5v-5M3.500 16.500l6-6"/></svg>}</button>
}
