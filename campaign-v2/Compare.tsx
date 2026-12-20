import {useRef,useState} from 'react'
import type {compare} from './compare'
import {pts} from './trail'
type Comparison=ReturnType<typeof compare>
export function Compare({data,apply}:{data:Comparison,apply:(k:number,j:number)=>void}){
 const [multi,toggle]=useState(false)
 const ref=useRef<HTMLDialogElement>(null)
 const outcomes=(p:Comparison['base'])=>p.spent+' stamina · '+pts(p.gain)+' pts · '+p.risk+'% risk of '+pts(p.loss)+' · '+p.context
 return <>
 <button type="button" className="compareButton" aria-label="Compare" onClick={()=>{toggle(false);ref.current?.showModal()}}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7h11l-3-3M16 13H5l3 3"/></svg><span>Compare</span></button>
 <dialog className="swapPanel" ref={ref} aria-label="Compare cards">
 <div className="swapHeader"><button type="button" onClick={()=>ref.current?.close()}>Close</button>
 <h2>Compare plans</h2><div>Current · {outcomes(data.base)}</div>
 {data.plans.length>0&&<div className="compareModes">
  <button aria-pressed={!multi} onClick={()=>toggle(false)}>One card</button>
  <button aria-pressed={multi} onClick={()=>toggle(true)}>Multiple cards</button>
 </div>}</div>
 <div className="swapList">
 {multi?data.plans.map(plan=><button key={plan.label} onClick={()=>{
   ref.current?.close()
   plan.moves.forEach(({k,j})=>apply(k,j))
 }}>
  <b>{plan.label}</b><strong>{plan.name}</strong>
  <span>{outcomes(plan.alt)}</span>
  <b>Change {plan.moves.length} cards →</b>
 </button>):data.options.map(o=><button disabled={!!o.alt.block} key={o.k+'-'+o.j} onClick={()=>{
   ref.current?.close()
   apply(o.k,o.j)
  }}>
 <b>{o.from} → {o.name}</b><span>{o.changes}</span>
 <span>{outcomes(o.alt)}</span>
 <b>{o.alt.block||(o.short?'Short by '+o.short:'Use '+o.name)} →</b>
 </button>)}
 </div></dialog>
 </>
}
