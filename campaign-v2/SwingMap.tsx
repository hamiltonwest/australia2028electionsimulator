import {solid} from './partyColours'
import {trial} from './beta'
import {memo,useState} from 'react'
import geography from './swing-map.json'
import type {House} from './house'
import type {Party} from './federalAI'
import type {SeatFlip} from './milestones'
import './swing-map.css'

const shapes:Record<string,{x:number,y:number,d:string}>=geography
const colours:Record<string,string>={ALP:'#b13748',COA:'#275784',GRN:'#287659',IND:'#926524'}
const fill=(code:string)=>trial?solid(code):colours[code]??'#706382'

type Props={extra?:string,before:House,after:House,flips:SeatFlip[],party:Party,focus:string,revealed:boolean}
export const SwingMap=memo(function SwingMap({extra,before,after,flips,party,focus,revealed}:Props){
 const [selected,select]=useState(focus)
 const gains=flips.filter(f=>f.to===party).length
 const losses=flips.filter(f=>f.from===party).length
 const row=after.rows.find(r=>r.name===selected)!
 const old=before.rows.find(r=>r.name===selected)!
 const marker=shapes[selected]
 const names=[...new Set([focus,...(extra?[extra]:[]),...flips.map(f=>f.name)])]
 return <div className="swingMap">
  <svg viewBox="0 0 400 365" role="img" aria-label="Projected winners across 150 divisions. Circles mark changes of control.">
   {(revealed?after:before).rows.map(r=><path key={r.name} d={shapes[r.name].d} fill={fill(r.winner)}/>)}
   {revealed&&flips.map(f=><circle key={f.name} className="flipDot" cx={shapes[f.name].x} cy={shapes[f.name].y} r="7" fill={fill(f.to)}/>)}
   {extra&&revealed&&<circle cx={shapes[extra].x} cy={shapes[extra].y} r="9" stroke="white" strokeWidth="3" fill="none"/>}
   <circle className="focusRing" cx={marker.x} cy={marker.y} r="12"/>
  </svg>
  <div className="swingDetails">
   <small>{party==='ALP'?'Labor':'Coalition'} · House movement</small>
   <div className="swingTotal"><b>{gains} gained</b><b>{losses} lost</b>
    {flips.length>gains+losses&&<span>{flips.length-gains-losses} other changes</span>}</div>
   {names.length>1?<select aria-label="Inspect Movement" value={selected} onChange={e=>select(e.target.value)}>
    {names.map(n=><option key={n}>{n}</option>)}</select>:<b>{selected}</b>}
   <div aria-live="polite">{old.winner} +{old.margin.toFixed(2)} → {row.winner} +{row.margin.toFixed(2)} vs {row.runner}</div>
   <span>Gold ring · {selected} · Adapted ABS 2025</span>
  </div>
 </div>
})
