import {useRef,useState} from 'react'
import type {compare} from './compare'
import {pts} from './trail'
import {minus,trial} from './beta'
import {ModIcon,withIcons} from './Mod'
type Comparison=ReturnType<typeof compare>
export function Compare({data,apply}:{data:Comparison,apply:(k:number,j:number)=>void}){
 const [multi,toggle]=useState(false)
 const ref=useRef<HTMLDialogElement>(null)
 const outcomes=(p:Comparison['base'])=>p.spent+' stamina · '+pts(p.gain)+' pts · '+p.risk+'% risk of '+pts(p.loss)+' · '+p.context
 // The beta leads with the three numbers that decide a swap and keeps the rest in one quiet line.
 const facts=(p:Comparison['base'])=>trial?<><span className="facts"><span><ModIcon of="stamina"/><b>{p.spent}</b> stamina</span><span><ModIcon of="votes"/><b>{minus(pts(p.gain))}</b> pts</span><span><ModIcon of="risk"/><b>{p.risk}%</b> risk{p.risk>0&&' of '+minus(pts(p.loss))}</span></span>
  <span className="factNote">{withIcons(minus(String(p.context)))}</span></>:<span>{outcomes(p)}</span>
 return <>
 <button type="button" className="compareButton" aria-label={trial?'Compare':undefined} onClick={()=>{toggle(false);ref.current?.showModal()}}>{trial?<><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7h11l-3-3M16 13H5l3 3"/></svg><span>Compare</span></>:'Compare'}</button>
 <dialog className="swapPanel" ref={ref} aria-label="Compare Cards">
 <div className="swapHeader"><button type="button" onClick={()=>ref.current?.close()}>Close</button>
 <h2>Compare Plans</h2>{trial?<div className="currentPlan"><b>Your Plan</b>{facts(data.base)}</div>:<div>Current · {outcomes(data.base)}</div>}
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
  {facts(plan.alt)}
  <b>Change {plan.moves.length} cards →</b>
 </button>):data.options.map(o=><button disabled={!!o.alt.block} key={o.k+'-'+o.j} onClick={()=>{
   ref.current?.close()
   apply(o.k,o.j)
  }}>
 <b>{o.from} → {o.name}</b>{!trial&&<span>{o.changes}</span>}
 {facts(o.alt)}
 <b>{o.alt.block||(o.short?'Short by '+o.short:'Use '+o.name)} →</b>
 </button>)}
 </div></dialog>
 </>
}
