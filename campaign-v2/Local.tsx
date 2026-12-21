import {trialPrefix} from './beta'
import type {Counter,Prepared} from "./house"
import {useState} from 'react'
import {results} from './data'
import {start,resolve,primary,dates,news,diary,crew,type Plan} from './game'
type Stage={ex:number,t:number[]}
declare global {interface Window{ENGINE:{
 prepare(data:unknown):Prepared
 count:Counter
 htvDefault(data:Prepared):Record<number,number[]>
}}}
export const d=window.ENGINE.prepare(structuredClone(window.SIM.DATA))
const key=trialPrefix+'campaign_v2_dickson_1'
export const venues=results('Dickson').b.filter(b=>b[4]===1&&b[0]!=null).map(b=>b[5]).sort()
export const parties=['Labor','Coalition','Greens','One Nation','Independent']
function replay(plans:Plan[]){return plans.reduce(resolve,start())}
function load():Plan[]{
 try{
  const stored=JSON.parse(localStorage.getItem(key)||'[]')
  if(!Array.isArray(stored)||stored.length>10||stored.some(p=>!venues.includes(p.venue)))return []
  replay(stored)
  return stored
 }catch{return []}
}
export function Local({venue,target,back}:{venue:string,target:(name:string)=>void,back:()=>void}){
 const [plans,save]=useState(load)
 const [action,pick]=useState(0),[team,assign]=useState(0),[error,warn]=useState(false)
 const g=replay(plans), i=g.log.length, finished=i===dates.length
 const trace:Stage[]=[]
 const [alp,lnp]=window.ENGINE.count(primary(g),1,1,d,{coaON:d.coaON,dLG:0,dCoa:0},false,8,trace).t
 const [headline,rival,issue]=news[i]||news[0]
 const place=venues.includes(venue)?venue:rival
 const cost=Number(action===0)+Number(team===0)
 function record(next:Plan[]){
  save(next)
  try{localStorage.setItem(key,JSON.stringify(next));warn(false)}catch{warn(true)}
 }
 return <section className="local">
 <small>Fictional 2028 · Dickson 01</small>
 <h2>{finished?(alp>lnp?'Seat retained':'Seat lost'):'Defend Dickson'}</h2>
 <div className="score"><small>{finished?'29 April · Final count':'Turn '+(i+1)+' / 10 · '+dates[i]}</small>
 <h2>{alp.toFixed(2)}% Labor</h2>
 <div className="meter"><div style={{width:alp+'%'}}/></div>
 {finished?lnp.toFixed(2)+'% Coalition':'After preferences · estimate'}
 </div>
 {error&&<p role="alert">Storage unavailable. This run is in memory only.</p>}
 {!finished?<><p><b>{g.power} power · {g.volunteers}/3 volunteer teams</b></p>
 <b>{headline}</b><p>Bonus for {issue?'an interview':'a forum'}. Rival in <b>{rival}</b>. Hold a forum or knock on doors there to counter.</p>
 <label>Campaign venue<select value={place} onChange={e=>target(e.target.value)}>{venues.map(n=><option key={n}>{n}</option>)}</select></label>
 <button onClick={()=>target(rival)}>Locate rival · {rival}</button>
 <label>Diary<select value={action} onChange={e=>pick(+e.target.value)}>{diary.map((n,j)=><option key={n} value={j}>{n}</option>)}</select></label>
 <label>Crew<select value={team} onChange={e=>assign(+e.target.value)}>{crew.map((n,j)=><option key={n} value={j}>{n}</option>)}</select></label>
 <p>{[g.visits.includes(place)?'Repeat forum · smaller audience':'First forum · full audience',team===1?'Interview prepared':'Interview lacks a briefing','Earn 3 power'][action]} · {['Fieldwork boosted by volunteers',action===1?'Briefing ready':'No interview to prepare',g.volunteers===3?'All teams recruited':'Add a volunteer team'][team]}</p>
 <button className="commit" disabled={cost>g.power} onClick={()=>record([...plans,{action,team,venue:place}])}>{i===9?'Count votes':'End turn'} · {cost} power</button>
 <p>{i>=8?'Early voting reduces movement by 40%. ':''}Gain 1 power each Thursday. Visits and doorknocking cost 1 each.</p></>:<>
 <b>First preferences</b>
 {trace[0].t.slice(0,5).map((v,j)=><div key={j}>{parties[j]} · {v.toFixed(2)}%</div>)}
 <h2>Preference count</h2>
 {trace.slice(1).map(r=><p key={r.ex}>{parties[r.ex]} excluded · Labor reaches {r.t[0].toFixed(2)}%</p>)}
 <button className="commit" onClick={()=>{record([]);pick(0);assign(0);target('Strathpine')}}>Play again</button></>}
 <div aria-live="polite"><p>{g.log.at(-1)}</p></div>
 {i>1&&<details><summary>Earlier turns</summary>{g.log.slice(0,-1).reverse().map(l=><p key={l}>{l}</p>)}</details>}
 <button onClick={back}>Return to cards</button>
 </section>
}
