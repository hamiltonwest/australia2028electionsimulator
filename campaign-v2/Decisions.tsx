import {useRef} from 'react'
import type {Action,localChoices} from './localDecisions'
import './decisions.css'

type Choices=ReturnType<typeof localChoices>
export function Decisions({choices,queued,balance,queue}:{choices:Choices,queued?:Action,balance:number,queue:(id?:Action)=>void}){
 const drawer=useRef<HTMLDialogElement>(null)
 const ready=choices.filter(c=>!c.reason).length
 return <>
  <button className="decisionToggle" aria-haspopup="dialog" onClick={()=>drawer.current?.showModal()}>
   Decisions · {queued?'1 queued':ready+' ready'}
  </button>
  <dialog ref={drawer} className="decisionDrawer" aria-label="Campaign decisions">
   <div className="decisionHead"><strong>Decisions · {balance} PP</strong><button onClick={()=>drawer.current?.close()}>Close</button></div>
   <p>Queue one action. Pay when you end the turn.</p>
   {choices.map(c=><section key={c.id}>
    <strong>{c.name} · {c.cost} PP</strong>
    <p>{c.detail}</p>
    {c.max<20&&<small>{c.left} uses left · {c.gap} turns between uses</small>}
    {c.reason&&<p>{c.reason}</p>}
    <button disabled={!!c.reason&&queued!==c.id} onClick={()=>{
     queue(queued===c.id?undefined:c.id)
     drawer.current?.close()
    }}>{queued===c.id?'Undo':queued?'Replace with '+c.name:'Queue '+c.name}</button>
   </section>)}
  </dialog>
 </>
}
