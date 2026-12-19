import {Summary} from './EffectSummary'
import {Resources,trial,trialPrefix} from './Resources'
import {SwingMap} from './SwingMap'
import {usePlayback} from './Playback'
import {playCue} from './sound'
import {comboSlots} from './verdict'
import {routeHand} from './tour'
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
const key=(party:Party,scenario:Scenario)=>trialPrefix+'campaign_national_1_'+party+'_'+scenario
const fresh=(party:Party,scenario:Scenario):Leadership=>({experiment:trial||undefined,party,scenario,seed:crypto.getRandomValues(new Uint32Array(1))[0],orders:[]})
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
 const [resumed,resume]=useState(false)
 const [deal,setDeal]=useState(false)
 function record(s:Leadership){
  let isNew=false
  try{isNew=!localStorage.getItem(key(s.party,s.scenario))}catch{}
  resume(!save&&!!s.review)
  setDeal(!s.review&&(isNew||!!save?.review||!!save&&!s.orders.length))
  try{localStorage.setItem(key(s.party,s.scenario),JSON.stringify(s));warn('')}
  catch{warn('Storage unavailable. Progress is temporary.')}
  set(s)
  window.scrollTo(0,0)
 }
 if(save)return <Command resumed={resumed} deal={deal} save={save} record={record} warning={warning} back={()=>{set(undefined);window.scrollTo(0,0)}}/>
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
   traits={[r.strength,r.good+(trial?(p==='ALP'?' Summit −5 PP at ≤20% Unity.':' Blitz −5 PP at ≥75% Confidence.'):''),r.liability,r.bad]} label={!s?'Unreadable save · start again':s.orders.length===20?'View result':s.orders.length?'Resume campaign':'Start campaign'}
   choose={()=>{if(s||confirm('Replace this unreadable national save?'))record(s??fresh(p,scenario))}}/>
  </div>
 })}</div><p>Fictional 2028 scenarios. Each leader and starting condition has its own save.</p></div>
}

function Command({resumed,deal,save,record,warning,back}:{resumed:boolean,deal:boolean,save:Leadership,record:(s:Leadership)=>void,warning:string,back:()=>void}){
 const {party,orders,scenario}=save
 const {tracks,pp,effects,result,reports,rival,issue,desk,polls,tour,trips}=useMemo(()=>leadership(save,d,window.ENGINE.count),[save])
 const r=roles[party],turn=orders.length+1
 const ranked=useMemo(()=>[...result.rows].sort((a,b)=>a.margin-b.margin),[result])
 const [seat,target]=useState(()=>ranked.find(x=>x.winner===party||x.runner===party)!.name)
 const [focus,zoom]=useState(0)
 const [archive,review]=useState(0)
 const shown=save.review?orders.length:archive
 const [route,redirect]=useState<string>()
 const [spread,setSpread]=useState<string>()
 const [venue,chooseVenue]=useState<string>()
 const [heldStop,holdStop]=useState(-1)
 const [undo,remember]=useState<{route?:string,venue?:string,pin:number}>()
 const [search,filter]=useState('')
 const stops=tour?routeHand(tour,result,route)[0]:[]
 const slot=stops[2]?.carried?1:2
 const assigned=stops.findIndex(c=>c.name===seat)
 const replace=assigned<0?stops[slot]:undefined
 const release=heldStop>=0&&heldStop===(assigned<0?slot:assigned)
 function inspect(name:string){target(name);zoom(n=>n+1)}
 function choose(name:string){
  remember({route,venue,pin:heldStop})
  const index=stops.findIndex(c=>c.name===name)
  if(index<0)redirect(name)
  if(heldStop===(index<0?slot:index))holdStop(-1)
  chooseVenue(name)
  if(name!==seat)inspect(name)
 }
 function restore(){
  if(!undo)return
  redirect(undo.route);chooseVenue(undo.venue);holdStop(undo.pin)
  if(undo.venue)inspect(undo.venue)
  remember(undefined)
 }
 const matches=ranked.filter(x=>(x.name+' '+x.state+(x.name==="O'Donoghue"?' Grey':'')).toLowerCase().includes(search.trim().toLowerCase()))
 const row=ranked.find(x=>x.name===seat)!
 const seats=result.tally[party]??0
 const outcome=!result.government?'Hung parliament':result.government===party?'Majority won':'Election lost'
 return <div className={'tabletop federal'+(rival?' liveBoard':'')}>
 <div className="strip"><button onClick={back}>‹ Leaders</button>
 <b className="identity"><img src={'../'+portraits[party].art.src} alt=""/>{r.name}</b><span>{rival?issue.date+' · Turn '+turn+'/20':'Election night · 29 Apr'}</span>
 {pp&&<Resources tracks={tracks} pp={pp} done={!rival}/>}
 <b>{r.party} · {seats} seats · {seats>=76?'Majority':'Need '+(76-seats)+' more'}</b></div>
 {warning&&<p role="alert">{warning}</p>}
 <HouseBoard result={result} reports={reports} done={!rival}/>
 {rival&&<BoardViews key={turn}/>}
 {shown>0&&<Bulletin effects={effects} resumed={resumed} party={party} turn={shown} polls={polls} reports={reports} trips={trips} archived={!save.review}
  close={()=>save.review?record({...save,review:false}):review(0)}/>}
 {rival&&tour?<div className="commandGrid">
 <div className="brief">
 <div className="agenda"><b>{issue.title} · {issue.focus||'Nationwide'}</b>
 <span>Rival · {rival.mode} in {rival.seat}</span></div>
 <TourHand restorePlan={(stop,pin)=>{
   redirect(route);chooseVenue(stop);holdStop(pin);remember(undefined)
   if(stop)inspect(stop)
  }} pp={pp} target={spread} setTarget={setSpread} tracks={pp?tracks:undefined} previous={trips.at(-1)?.cards??[]} deal={deal} key={turn} tour={tour} poll={result} desk={desk} turn={turn} party={party} route={route} venue={venue} select={choose} heldStop={heldStop} holdStop={n=>{remember(undefined);holdStop(n)}}
  commit={order=>{setSpread(undefined);remember(undefined);holdStop(-1);chooseVenue(undefined);redirect(undefined);record({...save,orders:[...orders,order],review:true})}}/>
 </div>
 <div className="strategy">
 <div className="mapColumn">
 <div className="mapSearch">
 <input aria-label="Find a seat or state" type="search" placeholder="Seat or state…" value={search} onChange={e=>filter(e.target.value)}
 onKeyDown={e=>{if(e.key==='Enter'&&matches.length)inspect(matches[0].name)}}/>
 <select aria-label="Inspect electorate" value={matches.includes(row)?seat:''} onChange={e=>inspect(e.target.value)}>
 {!matches.includes(row)&&<option disabled value="">{matches.length?'Choose a seat':'No seats found'}</option>}
 {matches.map(x=><option key={x.name} value={x.name}>{x.name} · {x.state} · {x.winner} +{x.margin.toFixed(2)}</option>)}</select>
 </div>
 <Atlas targeting spread={spread} sites={stops.map(c=>c.name)} origin={tour.origin} selected={venue} prior={polls[orders.length-1]} seat={seat} projection={result} focus={focus} choose={inspect} booth={-1} onPin={()=>{}}/>
 <div className="inspection">
 {spread&&<b>Blitz · {spread}</b>}
 <div><b>{seat} · {row.region} · {row.winner} +{row.margin.toFixed(2)} vs {row.runner}</b>
 <div>{replace?'Replaces '+replace.name:'Venue '+(assigned+1)} · {result.rows.find(x=>x.name===tour.origin)?.state===row.state?'Same state':'Travel +1 unless drivers'}{desk.recent.includes(seat)?' · Repeat visit':''}</div></div>
 <button disabled={venue===seat} onClick={()=>choose(seat)}>{venue===seat?'Playing':release?'Release pin & use':'Use this stop'}</button>
 {undo&&<button onClick={restore}>Undo</button>}</div>
 </div>
 <div className="boardNotes">
 <details><summary>Leader traits and campaign rules</summary>
 <p>Play one per row. Keep one spare per row. Changing states costs one stamina unless you take drivers.</p>
 {pp&&<><p>You always draw three Venues. Party Unity sets your Crew cards and Public Confidence sets your Diary cards. Each draws one at 1–33%, two at 34–66% and three from 67%. At one Crew card, a Team meeting restores 15 points for free but costs your crew benefits. A Summit costs 35 PP and trades 10 Confidence for 20 Unity.</p>
 <p>Media backfires cost 10 Confidence. At 30% or less, repeat visits add 8 risk points unless you listen. A Listening session on a repeat visit restores 10 Confidence. To keep a forum promise, hold a forum or listening session in the same state within two turns.</p>
 <p>Budget 30 PP and one extra fund for a Digital Blitz. Choose a second outer-metro seat in the same state to receive half the visit effect, including a loss.</p></>}
 <p>{r.office} · {scenarios[scenario].title}</p><b>{r.strength}</b><p>{r.good}</p><b>{r.liability}</b><p>{r.bad}</p>
 <h2>Winning the headline</h2>
 <p>A successful pitch adds spending, a reach modifier and a random score from 0 to 6. Challenging the rival adds 0.5 to a successful pitch and 12 points of risk. A backfire starts at −2. The higher pitch wins a national swing and a bonus in the featured area.</p>
 <p>Funds recover by 2 each turn. Expensive media events use a town hall if funds are low. Visits shift primary votes between Labor and the Coalition in one seat. Repeat visits within three turns halve gains. Early voting reduces changes from turn 17.</p></details>
 </div></div></div>:<div className="brief">
 <small>Election night · {r.party}</small><h1>{outcome}</h1>
 <p>{seats} of 150 seats · {result.local.name} won by {result.local.winner}. {result.government?'':'No party reached 76 seats. Government formation remains unresolved.'}</p>
 <button className="commit" onClick={()=>{target(r.home);redirect(undefined);record(fresh(party,scenario))}}>New campaign</button>
 <Atlas targeting final seat={seat} projection={result} focus={focus} choose={inspect} booth={-1} onPin={()=>{}}/>
 </div>}
 {reports.length>0&&<details className="nationalJournal"><summary>Campaign dispatches · {reports.length}</summary>
 {reports.map((report,i)=><button key={i} onClick={()=>review(i+1)}>{report.date} · {report.title} · {polls[i+1].tally[party]??0} seats</button>)}</details>}
 </div>
}

type History=Pick<ReturnType<typeof leadership>,'effects'|'reports'|'polls'|'trips'>
function Bulletin({effects,resumed,party,turn,polls,reports,trips,archived,close}:History&{resumed:boolean,party:Party,turn:number,archived:boolean,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal();ref.current?.querySelector<HTMLButtonElement>('.commit')?.focus({preventScroll:true})},[])
 const before=polls[turn-1],after=polls[turn],report=reports[turn-1]
 const {flips}=useMemo(()=>nationalReport(before,after,report),[before,after,report])
 const winner=report.points>0?'ALP':'COA'
 const partySeats=after.tally[party]??0
 const share=(n:number)=>(party==='ALP'?n:100-n).toFixed(2)+'%'
 const trip=trips[turn-1]
 const player=party==='ALP'?report.labor:report.coalition
 const opponent=party==='ALP'?report.coalition:report.labor
 const target=after.rows.find(x=>x.name===player.seat)!
 const {factor,controls,run,skip,soundOn}=usePlayback(archived||resumed)
 const [phase,setPhase]=useState(0)
 const step=factor?phase:7
 const combo=trip?.pair.name
 const slots=trip?comboSlots(trip.cards):[]
 const delta=partySeats-(before.tally[party]??0)
 const crossed=(partySeats>=76)!==((before.tally[party]??0)>=76)
 const sound=useRef(soundOn)
 sound.current=soundOn
 useEffect(()=>{
  if(!factor)return
  setPhase(0)
  const times=[80,210,340,510,710,910,1160]
  const timers=times.map((t,i)=>setTimeout(()=>{
   setPhase(i+1)
   if(i<3&&trip)playCue((['card-0','card-1','card-2'] as const)[i],sound.current)
   if(i===3&&combo)playCue('combo',sound.current)
   if(i===4&&player.traits?.length)playCue('leader',sound.current)
   if(i===5)playCue(player.backfire?'risk-bad':'risk-ok',sound.current)
   if(i===6&&delta)playCue(delta>0?'poll-up':'poll-down',sound.current)
  },t*factor))
  timers.push(setTimeout(()=>skip(true),(crossed?1950:1600)*factor))
  return ()=>timers.forEach(clearTimeout)
 },[factor,run])
 const sign=party==='ALP'?1:-1
 return <dialog className={'bulletin'+(factor?' revealing':'')} ref={ref}
 style={{'--pace':factor} as React.CSSProperties}
 onClick={e=>{if(!(e.target as HTMLElement).closest('button,select,label,summary,details'))skip(true)}}
 onKeyDown={e=>{if(e.code==='Space'&&factor&&(e.target as HTMLElement).closest('.commit')){e.preventDefault();skip(true)}}} aria-labelledby="dispatchTitle" onCancel={e=>{e.preventDefault();close()}}>
 <div className="bulletinTop">
 <small>{archived?'Archive':'Campaign dispatch'} · Turn {turn} · {report.date}</small>
 <h2 id="dispatchTitle">{roles[winner].party} wins the headline</h2>
 <b>{report.title} · {roles[party].party} primary {pts(sign*report.points)} nationally
 {report.focus&&' · '+pts(sign*report.bonus)+' extra in '+report.focus}</b>
 </div>
 <div className="bulletinBody">
 <div className={'scoreboard '+(step<7?'waiting':crossed?'crossed':'settled')}>
 <div><small>{roles[party].party} seats</small><strong>{before.tally[party]??0} → {partySeats}</strong>
 {crossed?(partySeats>=76?'Majority gained':'Majority lost'):partySeats>=76?'Majority':'Need '+(76-partySeats)+' more'}</div>
 <div><small>Two-party vote</small><strong>{share(before.tpp)} → {share(after.tpp)}</strong>
 {roles[party].party}</div></div>
 {trip&&<div className="tourRecap">
 <div className="tripCards" key={run}>{trip.cards.map((c,i)=>
  <div key={i} className={(step<=i?'waiting':'landed')+(step>=4&&slots[i]?' paired':'')}>
   <small>{['Venue','Diary','Crew'][i]}</small><b>{c.name}</b><span>+{c.reach} reach</span>
  </div>)}</div>
 {combo&&<div className={step>=4?'comboLine':'waiting'}>★ {combo} +{trip.pair.boost} reach{trip.pair.discount?' · −1 stamina':''}</div>}
 <div>{trip.reach} reach{trip.pair.name&&' including '+trip.pair.name+' +'+trip.pair.boost} · {trip.spent} stamina{trip.travel?' including 1 for travel':''}</div>
 <div>Pitch modifier {trip.pitch>=0?'+':''}{trip.pitch.toFixed(2)} {player.backfire?'(lost to backfire)':''}{turn<20?' · Next turn '+trip.next+' stamina':''}</div>
 </div>}
 {!!player.traits?.length&&<div className={'traitLine '+(step<5?'waiting':'landed')}>
 <img src={'../'+portraits[party].art.src} alt=""/><div><b>{roles[party].name}</b>{player.traits.map(t=><div key={t}>{t}</div>)}</div></div>}
 <div className={'riskLine '+(step<6?'waiting':player.backfire?'failed':'passed')}>
 {player.backfire?'Backfire':'Visit successful'} · {player.risk}% risk · {pts(player.effect)} {roles[party].party} primary in {player.seat}</div>
 {step>=6&&<Summary last={turn===20} report={effects[turn-1]} animate={!!factor}/>}
 {step>=6&&player.hearing&&<p>{player.hearing}</p>}
 {step>=6&&player.decision&&<p><b>{player.decision} · {player.price??player.ppCost+' PP'}</b>{player.spread&&' · 1 extra fund · '+player.spread.seat+' '+pts(player.spread.effect)+' primary pts'}</p>}
 <SwingMap extra={player.spread?.seat} before={before} after={after} flips={flips} party={party} focus={player.seat} revealed={step>=7}/>
 {step>=6&&opponent.hearing&&<p>Rival · {opponent.hearing}</p>}
 {step>=6&&opponent.decision&&<p>Rival · {opponent.decision} · {opponent.price??opponent.ppCost+' PP'}{opponent.spread&&' · '+opponent.spread.seat+' '+pts(opponent.spread.effect)+' pts'}</p>}
 <p>National pitch · Labor {report.labor.pitch.toFixed(2)} / Coalition {report.coalition.pitch.toFixed(2)}</p>
 <FederalStops report={report} home={after.local.name}/>
 <p><b>{target.name}</b> · {target.winner} leads {target.runner} by {target.margin.toFixed(2)} points after preferences.</p>
 <b>{flips.length===1?'1 seat changed hands':flips.length?flips.length+' seats changed hands':'No seats changed hands'}</b>
 {flips.map(x=><div className="seatChange" key={x.name}><b>{x.name}</b><span>{x.from} → {x.to}</span><span>{x.margin.toFixed(2)} pts</span></div>)}
 </div>
 <footer>{controls}<button className="commit" onClick={close}>{archived?'Close dispatch':turn===20?'Election night':'Next turn →'}</button></footer>
 </dialog>
}
