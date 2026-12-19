import type {FederalReport} from './national'
import {pts} from './trail'
import './stops.css'

export function FederalStops({report,home,preview=false}:{report:FederalReport,home:string,preview?:boolean}){
 return <div className="federalStops" aria-label={preview?'Planned campaign stops':'Campaign stop results'}>
  {[report.labor,report.coalition].map(m=>{
   const party=m.party==='ALP'?'Labor':'Coalition'
   return <div key={m.party} className={'stop '+m.party+(m.seat===home?' atHome':'')}>
    <div><strong>{party} · {m.attack?'Target':'Defend'} {m.seat}</strong>
     {m.seat===home&&<b>Home seat</b>}</div>
    <span>{m.mode} · {preview?m.risk+'% backfire risk':
      <em className={m.backfire?'setback':''}>{m.backfire?'Backfire · ':''}{pts(m.effect)} {party} primary</em>}</span>
    <small>{m.state} · {m.margin.toFixed(2)} pt margin before visit · {m.cost} spent · {m.next.funds} left</small>
   </div>
  })}
 </div>
}
