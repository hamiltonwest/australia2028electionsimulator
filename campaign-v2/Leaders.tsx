import {leaders,type Leader} from './calendar'
import {effects} from './cardRun'

export const slot=(id?:Leader)=>'campaign_v2_dickson_cards_3'+(id?'_4_'+id:'')
function status(id?:Leader){
 try{
  const data=localStorage.getItem(slot(id))
  if(!data)return 'Start campaign'
  const n=JSON.parse(data).orders.length
  return n===(id?20:10)?'View result':'Resume · Turn '+(n+1)
 }catch{return 'Open campaign'}
}

export function Leaders({open,back}:{open:(id:Leader|'old')=>void,back:()=>void}){
 return <div className="leadPick">
 <small>Queensland · Dickson · 20 turns</small>
 <h1>Choose your party leader</h1>
 <p>Defend Ali France’s seat under a fictional Labor leadership. Each card has its own effects and saved campaign.</p>
 <div className="leaders">
 {(Object.keys(leaders) as Leader[]).map((id,i)=>{
  const l=leaders[id]
  return <div key={id}>
   <button className="leaderChoice" onClick={()=>open(id)} data-leader={id}>
   <div className="number"><small>Labor · ALP</small><small>№ 0{i+1}</small></div>
   <img src={'../'+l.art.src} alt="" style={{objectPosition:l.art.pos}}/>
   <h2>{l.name}</h2>
   <div className="traits"><b>+ {l.strength}</b><p>{effects[id][0]}</p>
   <b>− {l.liability}</b><p>{effects[id][1]}</p></div>
   <strong>{status(id)} →</strong></button>
   <details><summary>Photo credit</summary>{l.art.credit}</details>
  </div>
 })}
 </div>
 <div className="archive"><button onClick={back}>‹ Electorate explorer</button><button data-classic onClick={()=>open('old')}>10-turn version · {status()}</button></div>
 </div>
}
