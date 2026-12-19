import {useState} from 'react'
import {labels,nextSlotAt,type Attributes} from './attributes'

// Explain an empty slot beside the cards that were dealt.
export function RowLimit({tracks,row,count,last,swapped,swap}:{tracks:Attributes,row:number,count:number,last:boolean,swapped:boolean,swap?:()=>void}){
 const track=row===1?'support':'unity',value=tracks[track]
 return <div className="crewLimit" data-empty={3-count}>
  <span>{row===1?'Diary':'Crew'} {count}/3 · {labels[tracks.scope][track].split(' ')[1]} {value}%</span>
  {!last&&<div>+{nextSlotAt(value)-value} for another card tomorrow</div>}
  {swap&&<button type="button" className="hearingSwap" aria-pressed={swapped} onClick={swap}>{swapped?'Undo swap · play the pinned card':'Swap pin for Listening session · 2 stamina'}</button>}
 </div>
}

export function RowPicker({selected,pins,counts}:{selected:number[],pins:number[],counts:number[]}){
 const [view,set]=useState(-1)
 return <div className="rowPicker" data-row={view} role="group" aria-label="Show cards">
  {['All','Venue','Diary','Crew'].map((label,i)=>
   <button key={label} aria-pressed={view===i-1} onClick={()=>set(i-1)}>
    {label}{i>0&&' '+counts[i-1]}{selected[i-1]>=0&&' ✓'}{pins[i-1]>=0&&<small> · Pin</small>}
   </button>)}
 </div>
}

export function PinLabel({pinned}:{pinned:boolean}){
 return <><svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true">
  <path d="M7 2h6l-1 6 3 4H5l3-4Z M10 12v6" fill={pinned?'currentColor':'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
 </svg>{pinned?'Pinned':'Pin'}</>
}

type BudgetProps={travel?:number,total:number,spent:number,next?:number,last:boolean,undo?:()=>void}
export function Budget({travel,total,spent,next,last,undo}:BudgetProps){
 const left=total-spent
 return <>
  <div className="budget" aria-live="polite">
   <span>Stamina <strong>{left<0?-left+' short':left+' / '+total}</strong></span>
   <span className="segments" aria-hidden="true">{Array.from({length:total},(_,n)=><i key={n} data-lit={n<left}/>)}</span>
    {!!travel&&<span>Incl. travel +1</span>}
   <span>{last?'Final turn':'Next '+(next??'—')}</span>
  </div>
  <button className="planUndo" type="button" disabled={!undo} onClick={undo} aria-label="Undo last card or pin">↶ Undo</button>
 </>
}
