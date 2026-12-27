import {trial} from './beta'
import {daily} from './days'
import {FederalStops} from './FederalStops'
import {useState} from 'react'
import type {House} from './house'
import type {nationalTrail} from './national'
import {pts} from './trail'
import './house.css'

type Reports=ReturnType<typeof nationalTrail>['reports']
type BoardProps={result:House,reports:Reports,upcoming?:Reports[number],done:boolean}
function story(r:Reports[number]){
 return r.title+' · '+(r.points>0?'Labor':'Coalition')+' gains ground. Labor primary '+pts(r.points)+' nationally'+(r.focus?', extra '+pts(r.bonus)+' in '+r.focus:'')+'.'
}
export function HouseDetails({result:h,reports,upcoming,done,head}:BoardProps&{head?:boolean}){
 const [query,search]=useState('')
 const [state,filter]=useState('')
 const alp=h.tally.ALP??0,coa=h.tally.COA??0,on=(h.tally.ON??0)>=3?h.tally.ON:0
 const rows=h.rows.filter(r=>(!state||r.state===state)&&r.name.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.margin-b.margin)
 return <>
 {head&&<div className="houseHead"><h3>{done?'House Results':'House Forecast'}</h3><span className="totals"><b>Labor {alp}</b><b>Coalition {coa}</b>{on>0&&<b>One Nation {on}</b>}<b>Others {h.rows.length-alp-coa-on}</b></span></div>}
 <div className="seatBar" aria-hidden="true"><i style={{width:alp/1.5+'%'}}/><i style={{width:coa/1.5+'%'}}/></div>
 <p>{h.majority} seats for a majority · {Object.entries(h.tally).sort((a,b)=>b[1]-a[1]).map(([id,n])=>(trial&&id==='KAP'?'Katter’s Party':h.names[id])+' '+n).join(' · ')}</p>
 <p>National TPP · Labor {h.tpp.toFixed(2)}% · Coalition {(100-h.tpp).toFixed(2)}% · First Preferences · Labor {h.votes.ALP.toFixed(2)}% · Coalition {h.votes.COA.toFixed(2)}% · Greens {h.votes.GRN.toFixed(2)}%</p>
 {upcoming&&<details className="campaignGuide"><summary>How the National Campaign Works</summary>
 <p>Both parties choose stops from the national forecast before local card effects. Parties short of a majority favour attack. Parties with a majority favour defence. Each starts with 6 funds, gains 2 before each turn and can hold 8.</p>
 <p>Ad blitzes cost more and can backfire. Both parties compete for the headline. A visit shifts votes between Labor and the Coalition in that seat alone. {daily?'From Tue 18 April early voting shrinks the impact a little more each day, except at polling places.':'From turn 17, early voting reduces the impact.'}</p></details>}
 <div className="finder"><input aria-label="Find Electorate" placeholder="Find Electorate…" value={query} onChange={e=>search(e.target.value)}/>
 <select value={state} onChange={e=>filter(e.target.value)} aria-label="Filter State"><option value="">All States</option>
 {[...new Set(h.rows.map(r=>r.state))].sort().map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="seatList"><table><thead><tr><th>Seat ({rows.length})</th><th>{done?'Winner':'Leading'}</th><th>Runner-up</th><th>Margin</th></tr></thead>
 <tbody>{rows.map(r=><tr key={r.name} className={r===h.local?'homeSeat':''}>
 <td>{r.name} · {r.state}</td><td>{r.winner}</td><td>{r.runner}</td><td>{r.margin.toFixed(2)}%</td></tr>)}</tbody></table></div>
 <p>Seats are ordered by the winner’s margin above 50% after preferences. COA combines Liberals and Nationals. Other seats are counted individually, including independents.</p>
 {reports.length>0&&<details><summary>National Campaign Diary · {reports.length}</summary>
 {reports.slice().reverse().map(r=><div key={r.date}><p>{r.date} · {story(r)}</p><FederalStops report={r} home={h.local.name}/></div>)}</details>}
 </>
}
export function HouseBoard(props:BoardProps){
 const {result:h,reports,upcoming,done}=props
 const alp=h.tally.ALP??0,coa=h.tally.COA??0,latest=reports.at(-1)
 const outcome=h.government?h.names[h.government]+' majority':done?trial?'Hung Parliament':'Hung parliament':'No projected majority'
 return <div className="house">
 <details>
 <summary><span>{done?'House Results':'House Forecast'} · {outcome}</span>
 <span className="totals"><b>Labor {alp}</b><b>Coalition {coa}</b><b>Others {h.rows.length-alp-coa}</b></span>
 <span>All Seats ▾</span></summary>
 <HouseDetails {...props}/>
 </details>
 {upcoming&&<FederalStops report={upcoming} home={h.local.name} preview/>}
 <div className="wire">{latest?story(latest):'Fictional 2028 scenario · 150 electorates · 76 seats for a majority'}</div>
 </div>
}
