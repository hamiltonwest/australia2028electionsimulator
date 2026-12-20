import {daily} from './days'
import {useRef,useState} from 'react'

import './decisions.css'
import {withIcons} from './Mod'

type Choice<T>={prompt?:string,price?:string,id:T,name:string,cost:number,gap:number,max:number,left:number,reason:string,detail:string}
export function Decisions<T extends string>({choices,queued,balance,queue,targets}:{targets:string[],choices:Choice<T>[],queued?:T,balance:number,queue:(id?:T,target?:string)=>void}){
 const [site,setSite]=useState('')
 const drawer=useRef<HTMLDialogElement>(null)
 const prompt=choices.find(c=>c.prompt)?.prompt
 const ready=choices.filter(c=>!c.reason).length
 return <>
  <button type="button" className={'decisionToggle'+(queued?' queued':'')} aria-haspopup="dialog" onClick={()=>drawer.current?.showModal()}>
   {queued?'Decision queued':'Decisions'}{!queued&&ready>0&&<i>{ready}<span className="srOnly"> ready</span></i>}
  </button>
  <dialog ref={drawer} className="decisionDrawer" aria-label="Campaign decisions" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
   <div className="decisionHead"><strong>Decisions · {withIcons(balance+' PP')}</strong><button onClick={()=>drawer.current?.close()}>Close</button></div>
   <p>Queue one action. Pay when you end the turn.</p>
   {prompt&&<div className="dilemma"><b>Today only</b><p>{prompt}</p>Choose a response or leave your plan unchanged.</div>}
   {[...choices].sort((a,b)=>Number(!!b.prompt)-Number(!!a.prompt)).map(c=><section key={c.id} className={c.prompt?'responseOption':''}>
    <strong>{c.name}<span className="price">{withIcons(c.price??(c.cost?c.cost+' PP':'Free'))}</span></strong>
    <p>{withIcons(c.detail)}</p>
    {c.max<20&&<small>{c.left} uses left · {c.gap} turns between uses</small>}
    {(c.id==='organisers'||c.id==='digital')&&!c.reason&&queued!==c.id&&<label>{c.id==='digital'?'Second electorate':daily?'Tomorrow’s stop':'Tomorrow’s booth'}
     <select value={site} onChange={e=>setSite(e.target.value)}>
      <option value="">{c.id==='digital'?'Choose an electorate':daily?'Choose a place':'Choose a booth'}</option>
      {targets.map(n=><option key={n}>{n}</option>)}
     </select>
    </label>}
    {c.reason&&<p className="reason">{withIcons(c.reason)}</p>}
    <button disabled={queued!==c.id&&(!!c.reason||(c.id==='organisers'||c.id==='digital')&&!targets.includes(site))} onClick={()=>{
     queue(queued===c.id?undefined:c.id,(c.id==='organisers'||c.id==='digital')&&queued!==c.id?site:undefined)
     drawer.current?.close()
    }}>{queued===c.id?'Undo':queued?'Replace with '+c.name:'Queue '+c.name}</button>
   </section>)}
  </dialog>
 </>
}
