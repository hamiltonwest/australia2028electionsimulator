import {mods} from './Mod'
import {trialPrefix} from './beta'
import {useEffect,useRef,useState} from 'react'
import {Local,d,parties,venues} from './Local'
import {dates,primary,diary,crew} from './game'
import {preview} from './trail'
import {answer,fresh,replay,type Save} from './events'
import './campaign.css'

const slot=trialPrefix+'campaign_v2_dickson_2'
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0]
function load(){
 try{
  const raw=localStorage.getItem(slot)
  if(raw){
   const saved:Save=JSON.parse(raw)
   replay(saved,venues)
   return saved
  }
  return fresh(newSeed())
 }catch{return null}
}
type Props={venue:string,target:(n:string)=>void,back:()=>void}
type Card=NonNullable<ReturnType<typeof replay>['pending']>
export function Dispatch({seat='Dickson',card,date,respond}:{seat?:string,card:Card,date:string,respond:(n:number)=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const [missing,failed]=useState(false)
 useEffect(()=>{ref.current?.showModal()},[])
 return <dialog className="dispatch" aria-labelledby="event-title" ref={ref} onCancel={e=>e.preventDefault()}>
 <div className="banner">
 <small>Campaign dispatch · {date} 2028</small>
 {!missing?<figure><img src={'../'+card.photo.src} alt={card.photo.alt} style={{objectPosition:card.photo.pos}} onError={()=>failed(true)}/><figcaption>{card.photo.credit}</figcaption></figure>:<svg aria-hidden="true" viewBox="0 0 540 100" preserveAspectRatio="xMidYMax meet">
 <circle cx="378" cy="59" r="45" fill="#fad99b"/>
 <path d="M0 62 Q85 43 170 69 T350 58 T540 66 V100H0Z" fill="#8a9487"/>
 <path d="M0 86 L112 56 L213 81 H335 L433 60 L540 89 V100H0Z" fill="#465d60"/>
 <path d="M232 77 L270 21 L308 77 M242 77 L270 21 L298 77 M270 21V2" fill="none" stroke="#182f3c" strokeWidth="3"/>
 <path d="M270 2h22l-4 5 4 5h-22M46 98V84h135v-9h178v9h135v16H46" fill="#182f3c"/>
 <path d="M192 88h158" stroke="#f2ce8c" strokeDasharray="3 6" strokeWidth="10"/>
 </svg>}</div>
 <div className="story"><small>{seat} · Local MP · Fictional event</small>
 <h2 id="event-title">{card.title}</h2><p>{card.question}</p>
 {card.options.map((o,i)=><button key={o.label} onClick={()=>respond(i)}>
 <b>{o.label}</b><span>{mods(o.benefit)}</span><em>{mods(o.cost)}</em></button>)}
 </div></dialog>
}
export function Campaign(props:Props){
 const [classic,old]=useState(false)
 const [saved,set]=useState(load)
 const [error,warn]=useState(false)
 useEffect(()=>{
  if(saved)try{localStorage.setItem(slot,JSON.stringify(saved));warn(false)}catch{warn(true)}
 },[saved])
 if(classic)return <Local {...props}/>
 if(!saved)return <section><h2>Save unavailable</h2><p>Starting over will replace the unreadable Stage 2 save.</p><button onClick={()=>set(fresh(newSeed()))}>Start over</button><button onClick={props.back}>Back</button></section>
 return <Desk {...props} save={saved} record={set} error={error} legacy={()=>old(true)}/>
}
function Desk({save,record,error,venue,target,back,legacy}:Props&{save:Save,record:(s:Save)=>void,error:boolean,legacy:()=>void}){
 const {g,pending,journal,promise}=replay(save,venues)
 const [action,pick]=useState(0),[team,assign]=useState(2)
 const i=g.orders.length,finished=i===dates.length
 const trace:{ex:number,t:number[]}[]=[]
 const [alp,lnp]=window.ENGINE.count(primary(g),1,1,d,{coaON:d.coaON,dLG:0,dCoa:0},false,8,trace).t
 const order={venue:venues.includes(venue)?venue:'Bray Park',action,team}
 const v=finished?null:preview(g,order)
 const panel=useRef<HTMLElement>(null)
 function reset(seed:number){
  record(fresh(seed));pick(0);assign(2);target('Bray Park')
  panel.current?.scrollTo(0,0)
 }
 function end(){
  if(pending||!v||v.block)return
  record({...save,orders:[...save.orders,order]})
  if(team===2&&g.volunteers===2)assign(1)
  panel.current?.scrollTo(0,0)
  if(innerWidth<=980)panel.current?.scrollIntoView()
 }
 return <section ref={panel} className="local stage">
 <small>Dickson · Fictional 2028</small>
 <h2>{finished?(alp>lnp?'Seat retained':'Seat lost'):'Defend Dickson'}</h2>
 <div className="score"><small>{finished?'29 April · Final count':'Turn '+(i+1)+' / 10 · '+dates[i]}</small>
 <h2>{alp.toFixed(2)}% Labor</h2>
 <div className="meter"><div style={{width:alp+'%'}}/></div>
 {finished?lnp.toFixed(2)+'% Coalition':g.power+' power · '+g.volunteers+'/3 teams'}
 </div>
 {error&&<p role="alert">Storage unavailable. Progress is in memory only.</p>}
 {pending&&<Dispatch card={pending} date={dates[i-1]} respond={n=>record(answer(save,venues,n))}/>}
 {promise&&<p className="due">Due now · {promise}. Hold a forum this turn or lose 0.28 points.</p>}
 {v?<><h3>{v.headline}</h3>
 <button className="rival" onClick={()=>target(v.target)}>Locate rival · {v.target}</button>
 <label>Venue<select value={order.venue} onChange={e=>target(e.target.value)}>{venues.map(n=><option key={n}>{n}</option>)}</select></label>
 <label>Diary<select value={action} onChange={e=>pick(+e.target.value)}>{diary.map((n,j)=><option key={n} value={j}>{n}</option>)}</select></label>
 <label>Crew<select value={team} onChange={e=>assign(+e.target.value)}>{crew.map((n,j)=><option key={n} value={j} disabled={j===2&&g.volunteers===3}>{n}</option>)}</select></label>
 {g.briefed&&<small>Briefing available this turn</small>}
 <div className="impact" aria-live="polite"><b>{v.upside}</b><p>{v.downside} {v.crewNote} {action===v.repeat?'Repeated tactic · reduced effect.':''}</p>
 {v.covered?'Countering the rival visit.':'Rival has a free run in '+v.target+'.'} {i>=8?'Early voting reduces swings by 40%.':''}</div>
 <button className="commit" disabled={!!v.block} onClick={end}>{v.block||(i===9?'Count votes':'End turn')+' · '+v.cost+' power'}</button>
 <details><summary>How to play</summary><p>Win over 50% after preferences. Choose a venue from the map or list. Hold a forum or knock on doors at the rival’s destination to counter them. Read the news for opportunities. Repeating diary actions weakens them. Gain 1 power each Thursday. Recruit to boost the next door knock.</p></details></>:<>
 <h3>First preferences</h3>
 {trace[0].t.slice(0,5).map((n,j)=><div key={j}>{parties[j]} · {n.toFixed(2)}%</div>)}
 <h3>Preference count</h3>
 {trace.slice(1).map(t=><p key={t.ex}>{parties[t.ex]} excluded · Labor {t.t[0].toFixed(2)}%</p>)}
 <button className="commit" onClick={()=>reset(newSeed())}>New campaign</button>
 <button onClick={()=>reset(save.seed)}>Replay same seed</button></>}
 <p aria-live="polite">{g.log.at(-1)}</p>
 {journal.filter(m=>m.startsWith(dates[i-1]+' ·')).map(m=><p className="due" key={m}>{m}</p>)}
 <details open={finished}><summary>Event journal ({journal.length})</summary>{journal.slice().reverse().map(m=><p key={m}>{m}</p>)}</details>
 <details><summary>Campaign log ({i})</summary>{g.log.slice().reverse().map(m=><p key={m}>{m}</p>)}</details>
 <p>Seed {save.seed} · {error?'Unsaved':'Autosave'}</p>
 <button onClick={back}>Return to cards</button>
 <button onClick={legacy}>Original Dickson save · 0.3</button>
 </section>
}
