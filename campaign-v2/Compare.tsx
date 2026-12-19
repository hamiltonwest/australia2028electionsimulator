import {useRef} from 'react'
import type {compare} from './compare'
import {pts} from './trail'
type Comparison=ReturnType<typeof compare>
export function Compare({data,apply}:{data:Comparison,apply:(k:number,j:number)=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const outcomes=(p:Comparison['base'])=>p.spent+' stamina · '+pts(p.gain)+' pts · '+p.risk+'% risk of '+pts(p.loss)+' · '+p.context
 return <>
 <button type="button" className="compareButton" onClick={()=>ref.current?.showModal()}>Compare</button>
 <dialog className="swapPanel" ref={ref} aria-label="Compare cards">
 <div className="swapHeader"><button type="button" onClick={()=>ref.current?.close()}>Close</button>
 <h2>Compare swaps</h2><div>Current · {outcomes(data.base)}</div></div>
 <div className="swapList">
 {data.options.map(o=><button key={o.k+'-'+o.j} onClick={()=>{
   ref.current?.close()
   apply(o.k,o.j)
  }}>
 <b>{o.from} → {o.name}</b><span>{o.changes}</span>
 <span>{outcomes(o.alt)}</span>
 <b>{o.short?'Short by '+o.short:'Use '+o.name} →</b>
 </button>)}
 </div></dialog>
 </>
}
