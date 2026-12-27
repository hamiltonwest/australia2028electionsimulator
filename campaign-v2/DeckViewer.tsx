// C3: the next card for each row, and what is left in the deck.
import {useRef} from 'react'
import {Glyph,rows} from './PlayCard'
import type {RowAhead} from './officeEffects'

const nextWords=(a:RowAhead)=>a.next.length?a.next.join(', then '):a.note?'':'Reshuffle'
/** Sits with a row's name. The words are the information, and a tap opens the whole deck. */
export function NextTag({k,ahead,deck}:{k:number,ahead:RowAhead,deck:RowAhead[]}){
 const ref=useRef<HTMLDialogElement>(null),words=nextWords(ahead)
 return <><button type="button" className="nextTag" data-row={k} onClick={()=>ref.current?.showModal()} aria-label={'Tomorrow’s '+rows[k]+': '+(words||ahead.note)+'. '+ahead.draw+' left in the pile. Open your deck'}>
   <small>Next</small><b>{words||ahead.note.split(' · ')[0].replace(' takes the place','')}</b><i>{ahead.draw}</i></button>
  <dialog ref={ref} className="deckSheet" aria-label="Your Deck" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}><div>
   <header><h2>Your Deck</h2><button type="button" onClick={()=>ref.current?.close()}>Close</button></header>
   <p>Twenty cards a row, drawn in order. Anything you don’t pin is discarded at the end of the day. When a pile runs out, its discards are shuffled back in.</p>
   {deck.map((a,row)=><section key={row}><h3><Glyph row={row}/>{rows[row]} <small>{a.draw} to draw · {a.discard} discarded after today{a.cycle?' · Shuffled '+a.cycle+(a.cycle===1?' time':' times'):''}</small></h3>
    <p className="deckNext"><b>Tomorrow</b> {[a.note,words2(a)].filter(Boolean).join('. ')}</p>
    <h4>Still to Draw</h4><List of={a.pile}/>{a.used.length>0&&<details><summary>Discarded After Today</summary><List of={a.used}/></details>}</section>)}
   <p>The list is in alphabetical order. Only the next card is in draw order. Polling places come from the calendar, so they aren’t in your deck.</p></div></dialog></>
}
const words2=(a:RowAhead)=>a.next.length?(a.note?'Then ':'')+a.next.join(', then ')+(a.next.length>1?'':' comes next'):a.note?'':'The pile runs out, so the discards are shuffled first'
const List=({of}:{of:[string,number][]})=>of.length?<ul className="deckList">{of.map(([name,n])=><li key={name}>{name}{n>1&&<b> ×{n}</b>}</li>)}</ul>:<p>Nothing left.</p>
