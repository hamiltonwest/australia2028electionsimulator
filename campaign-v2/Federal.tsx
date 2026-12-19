import {BoardViews} from './BoardViews'
import {TourHand} from './TourHand'
import Atlas from './Atlas'
import {nationalReport} from './milestones'
import {FederalStops} from './FederalStops'
import {useMemo,useState,useRef,useEffect} from 'react'
import {leadership,roles,type Leadership} from './leadership'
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
 const {result,reports,rival,issue,desk,polls,tour,trips}=useMemo(()=>leadership(save,d,window.ENGINE.count),[save])
 const r=roles[party],turn=orders.length+1
 const ranked=useMemo(()=>[...result.rows].sort((a,b)=>a.margin-b.margin),[result])
 const [seat,target]=useState(()=>ranked.find(x=>x.winner===party||x.runner===party)!.name)
 const [focus,zoom]=useState(0)
 const [archive,review]=useState(0)
 const shown=save.review?orders.length:archive
 const [route,redirect]=useState<string>()
 const [venue,chooseVenue]=useState<string>()
 function choose(name:string){chooseVenue(name);target(name);zoom(n=>n+1)}
 function select(name:string){
  const stops=tour?.hand[0]
  if(stops&&!stops.some(c=>c.name===name))redirect(name)
  else if(stops&&stops[stops[2].carried?1:2].name===name)redirect(undefined)
  choose(name)
 }
 const row=ranked.find(x=>x.name===seat)!
 const seats=result.tally[party]??0
 const outcome=!result.government?'Hung parliament':result.government===party?'Majority won':'Election lost'
 return <div className={'tabletop federal'+(rival?' liveBoard':'')}>
 <div className="strip"><button onClick={back}>‹ Leaders</button>
 <b className="identity"><img src={'../'+portraits[party].art.src} alt=""/>{r.name}</b><span>{rival?issue.date+' · Turn '+turn+'/20':'Election night · 29 Apr'}</span>
 <b>{r.party} · {seats} seats · {seats>=76?'Majority':'Need '+(76-seats)+' more'}</b></div>
 {warning&&<p role="alert">{warning}</p>}
 <HouseBoard result={result} reports={reports} done={!rival}/>
 {rival&&<BoardViews/>}
 {shown>0&&<Bulletin party={party} turn={shown} polls={polls} reports={reports} trips={trips} archived={!save.review}
  close={()=>save.review?record({...save,review:false}):review(0)}/>}
 {rival&&tour?<div className="commandGrid">
 <div className="brief">
 <div className="agenda"><b>{issue.title} · {issue.focus||'Nationwide'}</b>
 <span>Rival · {rival.mode} in {rival.seat}</span></div>
 <TourHand key={turn} tour={tour} poll={result} desk={desk} turn={turn} party={party} route={route} venue={venue} select={choose}
  commit={order=>{chooseVenue(undefined);redirect(undefined);record({...save,orders:[...orders,order],review:true})}}/>
 </div>
 <div className="strategy">
 <div className="mapColumn">
 <label>Route a fresh venue<select value={venue??''} onChange={e=>select(e.target.value)}>
 <option value="" disabled>Select an electorate</option>
 {ranked.map(x=><option key={x.name} value={x.name}>{x.name} · {x.state} · {x.winner} +{x.margin.toFixed(2)}</option>)}</select></label>
 {venue&&<b>{row.winner===party?'Defend':'Target'} {seat} · {row.winner} leads {row.runner} by {row.margin.toFixed(2)} pts</b>}
 <Atlas targeting seat={seat} projection={result} focus={focus} choose={select} booth={-1} onPin={()=>{}}/>
 </div>
 <div className="boardNotes">
 <details><summary>Leader traits and campaign rules</summary>
 <p>Play one per row. Keep one spare per row. Changing states costs one stamina unless you take drivers.</p>
 <p>{r.office} · {scenarios[scenario].title}</p><b>{r.strength}</b><p>{r.good}</p><b>{r.liability}</b><p>{r.bad}</p>
 <h2>Winning the headline</h2>
 <p>A successful pitch adds spending, a reach modifier and a random score from 0 to 6. Challenging the rival adds 0.5 to a successful pitch and 12 points of risk. A backfire starts at −2. The higher pitch wins a national swing and a bonus in the featured area.</p>
 <p>Funds recover by 2 each turn. Expensive media events use a town hall if funds are low. Visits shift primary votes between Labor and the Coalition in one seat. Repeat visits within three turns halve gains. Early voting reduces changes from turn 17.</p></details>
 </div></div></div>:<div className="brief">
 <small>Election night · {r.party}</small><h1>{outcome}</h1>
 <p>{seats} of 150 seats · {result.local.name} won by {result.local.winner}. {result.government?'':'No party reached 76 seats. Government formation remains unresolved.'}</p>
 <button className="commit" onClick={()=>{target(r.home);redirect(undefined);record(fresh(party,scenario))}}>New campaign</button>
 <Atlas targeting final seat={seat} projection={result} focus={focus} choose={select} booth={-1} onPin={()=>{}}/>
 </div>}
 {reports.length>0&&<details className="nationalJournal"><summary>Campaign dispatches · {reports.length}</summary>
 {reports.map((report,i)=><button key={i} onClick={()=>review(i+1)}>{report.date} · {report.title} · {polls[i+1].tally[party]??0} seats</button>)}</details>}
 </div>
}

type History=Pick<ReturnType<typeof leadership>,'reports'|'polls'|'trips'>
function Bulletin({party,turn,polls,reports,trips,archived,close}:History&{party:Party,turn:number,archived:boolean,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal()},[])
 const before=polls[turn-1],after=polls[turn],report=reports[turn-1]
 const {flips}=nationalReport(before,after,report)
 const winner=report.points>0?'ALP':'COA'
 const partySeats=after.tally[party]??0
 const share=(n:number)=>(party==='ALP'?n:100-n).toFixed(2)+'%'
 const trip=trips[turn-1]
 const player=party==='ALP'?report.labor:report.coalition
 const target=after.rows.find(x=>x.name===player.seat)!
 const sign=party==='ALP'?1:-1
 return <dialog className="bulletin" ref={ref} aria-labelledby="dispatchTitle" onCancel={e=>{e.preventDefault();close()}}>
 <div className="bulletinTop">
 <small>{archived?'Archive':'Campaign dispatch'} · Turn {turn} · {report.date}</small>
 <h2 id="dispatchTitle">{roles[winner].party} wins the headline</h2>
 <b>{report.title} · {roles[party].party} primary {pts(sign*report.points)} nationally
 {report.focus&&' · '+pts(sign*report.bonus)+' extra in '+report.focus}</b>
 </div>
 <div className="bulletinBody">
 <div className="scoreboard">
 <div><small>{roles[party].party} seats</small><strong>{before.tally[party]??0} → {partySeats}</strong>
 {partySeats>=76?'Majority':'Need '+(76-partySeats)+' more'}</div>
 <div><small>Two-party vote</small><strong>{share(before.tpp)} → {share(after.tpp)}</strong>
 {roles[party].party}</div></div>
 {trip&&<div className="tourRecap">
 <b>{trip.cards.map(c=>c.name).join(' · ')}</b>
 <div>{trip.reach} reach{trip.pair.name&&' including '+trip.pair.name+' +'+trip.pair.boost} · {trip.spent} stamina{trip.travel?' including 1 for travel':''}</div>
 <div>Pitch modifier {trip.pitch>=0?'+':''}{trip.pitch.toFixed(2)} {player.backfire?'(lost to backfire)':''}{turn<20?' · Next turn '+trip.next+' stamina':''}</div>
 </div>}
 <p>National pitch · Labor {report.labor.pitch.toFixed(2)} / Coalition {report.coalition.pitch.toFixed(2)}</p>
 <FederalStops report={report} home={after.local.name}/>
 <p><b>{target.name}</b> · {target.winner} leads {target.runner} by {target.margin.toFixed(2)} points after preferences.</p>
 <b>{flips.length===1?'1 seat changed hands':flips.length?flips.length+' seats changed hands':'No seats changed hands'}</b>
 {flips.map(x=><div className="seatChange" key={x.name}><b>{x.name}</b><span>{x.from} → {x.to}</span><span>{x.margin.toFixed(2)} pts</span></div>)}
 </div>
 <button className="commit" onClick={close}>{archived?'Close dispatch':turn===20?'Election night':'Next turn →'}</button>
 </dialog>
}
