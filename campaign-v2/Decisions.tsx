import {useRef,useState} from 'react'
import type {Action,localChoices} from './localDecisions'
import './decisions.css'

type Choices=ReturnType<typeof localChoices>
export function Decisions({choices,queued,balance,queue,targets}:{targets:string[],choices:Choices,queued?:Action,balance:number,queue:(id?:Action,target?:string)=>void}){
 const [site,setSite]=useState('')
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
    {c.id==='organisers'&&!c.reason&&queued!==c.id&&<label>Tomorrow’s booth
     <select value={site} onChange={e=>setSite(e.target.value)}>
      <option value="">Choose a booth</option>
      {targets.map(n=><option key={n}>{n}</option>)}
     </select>
    </label>}
    {c.reason&&<p>{c.reason}</p>}
    <button disabled={queued!==c.id&&(!!c.reason||c.id==='organisers'&&!targets.includes(site))} onClick={()=>{
     queue(queued===c.id?undefined:c.id,c.id==='organisers'&&queued!==c.id?site:undefined)
     drawer.current?.close()
    }}>{queued===c.id?'Undo':queued?'Replace with '+c.name:'Queue '+c.name}</button>
   </section>)}
  </dialog>
 </>
}
