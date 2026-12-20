import {useLayoutEffect,useRef} from 'react'
import type {Spot} from './DeskHand'
import {FullCard} from './PlayCard'
import {lift,useTilt} from './deskMotion'

/** A card held up to read. It rises out of its slot and drops back into it. */
export function CardReader({card:c,row,from,playing,pinned,last,play,pin,close}:{card:Spot,row:number,from:()=>HTMLElement|null,playing:boolean,pinned:boolean,last:boolean,
 play:()=>void,pin:()=>void,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null),leaving=useRef(false)
 useTilt(stage)
 useLayoutEffect(()=>{
  const dialog=ref.current!
  dialog.showModal()
  dialog.querySelector<HTMLButtonElement>('.readPlay')?.focus({preventScroll:true})
  lift(stage.current,from(),false)
 },[])
 function leave(then?:()=>void){
  if(leaving.current)return
  leaving.current=true
  ref.current?.setAttribute('data-leaving','')
  lift(stage.current,from(),true).then(()=>{ref.current?.close();close();then?.()})
 }
 const name=c.name.replace(/^\d · /,'')
 return <dialog ref={ref} className="reader" aria-label={name} onCancel={e=>{e.preventDefault();leave()}} onClick={e=>{if(!(e.target as Element).closest('.frame,button'))leave()}}>
  <div className="readStage" ref={stage}><div className="readLift"><FullCard row={row} id={c.id} name={name} cost={c.cost} reach={c.reach} tag={c.tag} rules={c.rules} rival={c.rival} site={c.site} tier={c.tier}/></div></div>
  <div className="readActions">
   <button type="button" className="readPlay" disabled={playing} onClick={()=>leave(play)}>{playing?'✓ Playing':'Play this card'}</button>
   {!playing&&!last&&(c.blocked?<span>{c.blocked}</span>:<button type="button" onClick={()=>leave(pin)}>{pinned?'Release pin':'Pin for tomorrow'}</button>)}
   <button type="button" onClick={()=>leave()}>Close</button></div>
 </dialog>
}
