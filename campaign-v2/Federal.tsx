import {useMemo,useState} from 'react'
import {leadership,actions,roles,funds,terms,type Leadership} from './leadership'
import {type Party} from './federalAI'
import {scenarios,type Scenario} from './house'
import {leaders} from './calendar'
import {Portrait} from './Leaders'
import {HouseBoard} from './HouseBoard'
import {d} from './Local'
import {pts} from './trail'
import './federal.css'

const portraits={
 ALP:leaders.anthony_albanese,
 COA:{name:roles.COA.name,party:'LNP',grade:'A',number:0,total:0,art:{
  src:'assets/img/cards/angus-taylor.webp',pos:'50% 22%',
  credit:'Wikimedia Commons · Peter Dutton and Angus Taylor 2018.jpg · cropped from the original game card.'}}
}
const key=(party:Party,scenario:Scenario)=>'campaign_national_1_'+party+'_'+scenario
const fresh=(party:Party,scenario:Scenario):Leadership=>({party,scenario,seed:crypto.getRandomValues(new Uint32Array(1))[0],orders:[]})
function load(party:Party,scenario:Scenario){
 try{
  const raw=localStorage.getItem(key(party,scenario))
  if(!raw)return fresh(party,scenario)
  const save:Leadership=JSON.parse(raw)
  if(save.party!==party||save.scenario!==scenario)return null
  leadership(save,d,window.ENGINE.count)
  return save
 }catch{return null}
}

export function Federal({back}:{back:()=>void}){
 const [scenario,setScenario]=useState<Scenario>('tight')
 const [save,set]=useState<Leadership>()
 const [warning,warn]=useState('')
 function record(s:Leadership){
  try{localStorage.setItem(key(s.party,s.scenario),JSON.stringify(s));warn('')}
  catch{warn('Storage unavailable. Progress is temporary.')}
  set(s)
  window.scrollTo(0,0)
 }
 if(save)return <Command save={save} record={record} warning={warning} back={()=>{set(undefined);window.scrollTo(0,0)}}/>
 return <div className="leadPick cmp">
 <div className="shortlist"><button onClick={back}>‹ Campaigns</button><small>National · 20 turns · 29 April 2028</small></div>
 <h1>Lead your party to government</h1>
 <p>Win 76 of 150 seats. Choose a stop and a campaign action each turn. The opposing leader will compete for the headline and target close races.</p>
 <label>Starting conditions<select value={scenario} onChange={e=>setScenario(e.target.value as Scenario)}>
 {Object.entries(scenarios).map(([id,s])=><option key={id} value={id}>{s.title}</option>)}</select></label>
 <div className="leaders career">{(['ALP','COA'] as const).map(p=>{
  const r=roles[p],s=load(p,scenario)
  return <div key={p} data-role={p} style={p==='COA'?{'--pc':'#245789'} as React.CSSProperties:undefined}>
  <Portrait person={portraits[p]} coalition={p==='COA'} badge={r.office} caption="National"
   traits={[r.strength,r.good,r.liability,r.bad]} label={!s?'Unreadable save · start again':s.orders.length===20?'View result':s.orders.length?'Resume campaign':'Start campaign'}
   choose={()=>{if(s||confirm('Replace this unreadable national save?'))record(s??fresh(p,scenario))}}/>
  </div>
 })}</div><p>Fictional 2028 scenarios. Each leader and starting condition has its own save.</p></div>
}

function Command({save,record,warning,back}:{save:Leadership,record:(s:Leadership)=>void,warning:string,back:()=>void}){
 const {party,orders,scenario}=save
 const {result,reports,rival,issue,desk}=useMemo(()=>leadership(save,d,window.ENGINE.count),[save])
 const r=roles[party],turn=orders.length+1
 const ranked=useMemo(()=>[...result.rows].sort((a,b)=>a.margin-b.margin),[result])
 const [seat,target]=useState(()=>ranked.find(x=>x.winner===party||x.runner===party)!.name)
 const [action,pick]=useState(1)
 const row=ranked.find(x=>x.name===seat)!
 const order={seat,action}
 const chosen=terms(party,desk,turn,order)
 const seats=result.tally[party]??0
 const outcome=!result.government?'Hung parliament':result.government===party?'Majority won':'Election lost'
 return <div className="tabletop federal">
 <div className="strip"><button onClick={back}>‹ Leaders</button>
 <b>{r.office} · {r.name}</b><span>{rival?issue.date+' · Turn '+turn+'/20':'Election night · 29 Apr'}</span>
 <b>{r.party} · {seats} seats · {seats>=76?'Majority':'Need '+(76-seats)+' more'}</b></div>
 {warning&&<p role="alert">{warning}</p>}
 <HouseBoard result={result} reports={reports} done={!rival}/>
 {rival?<div className="commandGrid">
 <div className="brief">
 <small>Today’s headline · {issue.focus||'Nationwide'}</small>
 <h1>{issue.title}</h1>
 <p>{roles[rival.party].name} plans a <b>{rival.mode.toLowerCase()}</b> in <b>{rival.seat}</b>.</p>
 <label>Campaign stop<select value={seat} onChange={e=>target(e.target.value)}>
 {ranked.map(x=><option key={x.name} value={x.name}>{x.name} · {x.state} · {x.winner} +{x.margin.toFixed(2)}</option>)}</select></label>
 <b>{row.winner===party?'Defend':'Target'} {seat} · {row.winner} leads {row.runner} by {row.margin.toFixed(2)} pts</b>
 {chosen.repeat&&<p>Repeat visit · Half the usual gain{party==='ALP'?' and 15 extra points of risk':''}.</p>}
 <div className="bank"><b>Funds {funds(desk)} / 8</b><span>+2 per turn</span></div>
 {actions.map((a,i)=>{
  const t=terms(party,desk,turn,{seat,action:i})
  return <button className="order" key={i} aria-pressed={action===i} disabled={t.cost>funds(desk)} onClick={()=>pick(i)}>
  <b>{a.mode} · {a.cost} funds</b><span>{pts(t.gain)} pts · {t.risk}% risk of {pts(-t.loss)}</span></button>
 })}
 <button className="commit" disabled={chosen.cost>funds(desk)} onClick={()=>{
   record({...save,orders:[...orders,order],review:true});pick(1)
 }}>End turn · {seat} →</button>
 </div>
 <div className="strategy">
 <div className="hero"><img src={'../'+portraits[party].art.src} alt=""/><div><small>{r.party}</small><h2>{r.name}</h2>{scenarios[scenario].title}</div></div>
 <b>{r.strength}</b><p>{r.good}</p><b>{r.liability}</b><p>{r.bad}</p>
 <h2>Winning the headline</h2>
 <p>A successful pitch gets its cost plus a random score from 0 to 6. A backfire starts at −2. The higher pitch wins a national swing and a bonus in the featured area.</p>
 <p>Visits shift primary votes between Labor and the Coalition in one seat. Repeat visits within three turns halve gains. Early voting reduces changes from turn 17.</p>
 </div></div>:<div className="brief">
 <small>Election night · {r.party}</small><h1>{outcome}</h1>
 <p>{seats} of 150 seats · {result.local.name} won by {result.local.winner}. {result.government?'':'No party reached 76 seats. Government formation remains unresolved.'}</p>
 <button className="commit" onClick={()=>{target(r.home);record(fresh(party,scenario))}}>New campaign</button>
 </div>}
 </div>
}
