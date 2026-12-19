import {useState} from 'react'
import type {House} from './house'
import type {nationalTrail} from './national'
import {pts} from './trail'
import './house.css'

type Reports=ReturnType<typeof nationalTrail>['reports']
export function HouseBoard({result:h,reports,done}:{result:House,reports:Reports,done:boolean}){
 const [query,search]=useState('')
 const [state,filter]=useState('')
 const alp=h.tally.ALP??0,coa=h.tally.COA??0
 const outcome=h.government?h.names[h.government]+' majority':done?'Hung parliament':'No projected majority'
 const rows=h.rows.filter(r=>(!state||r.state===state)&&r.name.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.margin-b.margin)
 const latest=reports.at(-1)
 function story(r:Reports[number]){
  return r.title+' · '+(r.points>0?'Labor':'Coalition')+' gains ground. Labor primary '+pts(r.points)+' nationally'+(r.focus?', extra '+pts(r.bonus)+' in '+r.focus:'')+'.'
 }
 return <div className="house">
 <details>
 <summary><span>{done?'House results':'House forecast'} · {outcome}</span>
 <span className="totals"><b>Labor {alp}</b><b>Coalition {coa}</b><b>Others {h.rows.length-alp-coa}</b></span>
 <span>All seats ▾</span></summary>
 <div className="seatBar" aria-hidden="true"><i style={{width:alp/1.5+'%'}}/><i style={{width:coa/1.5+'%'}}/></div>
 <p>{h.majority} seats for a majority · {Object.entries(h.tally).sort((a,b)=>b[1]-a[1]).map(([id,n])=>h.names[id]+' '+n).join(' · ')}</p>
 <p>National TPP · Labor {h.tpp.toFixed(2)}% · Coalition {(100-h.tpp).toFixed(2)}% · First preferences · Labor {h.votes.ALP.toFixed(2)}% · Coalition {h.votes.COA.toFixed(2)}% · Greens {h.votes.GRN.toFixed(2)}%</p>
 <div className="finder"><input aria-label="Find electorate" placeholder="Find electorate…" value={query} onChange={e=>search(e.target.value)}/>
 <select value={state} onChange={e=>filter(e.target.value)} aria-label="Filter state"><option value="">All states</option>
 {[...new Set(h.rows.map(r=>r.state))].sort().map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="seatList"><table><thead><tr><th>Seat ({rows.length})</th><th>{done?'Winner':'Leading'}</th><th>Runner-up</th><th>Margin</th></tr></thead>
 <tbody>{rows.map(r=><tr key={r.name} className={r===h.local?'homeSeat':''}>
 <td>{r.name} · {r.state}</td><td>{r.winner}</td><td>{r.runner}</td><td>{r.margin.toFixed(2)}%</td></tr>)}</tbody></table></div>
 <p>Seats are ordered by the winner’s margin above 50% after preferences. COA combines Liberals and Nationals. Other seats are counted individually, including independents.</p>
 {reports.length>0&&<details><summary>National campaign diary · {reports.length}</summary>
 {reports.slice().reverse().map(r=><p key={r.date}>{r.date} · {story(r)}</p>)}</details>}
 </details>
 <div className="wire">{latest?story(latest):'Fictional 2028 scenario · 150 electorates · 76 seats for a majority'}</div>
 </div>
}
