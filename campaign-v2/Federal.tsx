import {playAgain} from './playAgain'
import {coverageOf} from './wikiCoverage'
import {seatVerdict} from './seatVerdict'
import type {Wall} from './OfficeWall'
import {NationalNight} from './NationalNight'
import {NationalEvent,eventLine} from './NationalEvent'
import {eventAt,ROUNDS} from './nationalEvents'
import {OfficeDesk,OfficeOver,type Doing} from './OfficeDesk'
import {act as officeAct,visitOf,type Office} from './office'
import {guarded,spoiled} from './officeEffects'
import {nationalId} from './collection/access'
import {Rewards} from './collection/Rewards'
import {HtvEvent} from './HtvEvent'
import {htvFront} from './htvFront'
import {DEAL_DAY} from './preferences'
import {leaderGroups,strategyName} from './nationalPreferences'
import {topSlices} from './VotePie'
import {portraitOf} from './data'
import {aboutOf,live,nameOf} from './partyRoomMods'
import {award} from './partyRoomRecord'
import {countdown,daily,dayName,DAYS,lateFrom,milestones,runLength,when} from './days'
import {ModIcon,mods} from './Mod'
import {Summary} from './EffectSummary'
import {trial,trialPrefix,minus} from './beta'
import {Gallery,Menu,TopBar,type Projection} from './DeskBar'
import {News,diaryNews,type Alert,type Story} from './News'
import {dilemmas} from './dilemmas'
import {PlayCard} from './PlayCard'
import {land,leave} from './deskMotion'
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
import {useMemo,useState,useRef,useEffect,useLayoutEffect} from 'react'
import {funds,leaderAt,leadership,profileOf,roles,type Leadership,type Profile,type Order} from './leadership'
import {type Party} from './federalAI'
import {betaScenarios,houseLine,houseSlices,seatTargets,scenarios,standardScenarios,type Scenario} from './house'
import {baseCities,type BaseCity} from './states'
import {partyNames,partyWord} from './partyColours'
import {DatePlate,DayTrack} from './DatePlate'
import {leaders} from './calendar'
import {Portrait} from './Leaders'
import {HouseBoard,HouseDetails} from './HouseBoard'
import {d} from './Local'
import {pts} from './trail'
import './federal.css'
import {tagName} from './cardRules'
import {Outcome,Shares} from './Outcome'
import {Receipts} from './Receipts'
import {stateIntentWords} from './newRulesNational'
import {comboBadges,comboLine} from './newRules'

const defaults=trial?window.ENGINE.htvDefault(d):undefined
const portraits={
 ALP:leaders.anthony_albanese,
 COA:{name:roles.COA.name,party:'LNP',grade:'A',number:0,total:0,art:{
  src:'assets/img/cards/angus-taylor.webp',pos:'50% 22%',
  credit:'Wikimedia Commons · Peter Dutton and Angus Taylor 2018.jpg · cropped from the original game card.'}}
}
// The top bar needs one face, so the Coalition uses the member directory portrait there.
const barArt={ALP:portraitOf('Anthony Albanese'),COA:portraitOf('Angus Taylor')}
const faceOf=(save:Pick<Leadership,'party'|'leader'>)=>save.leader?portraitOf(profileOf(save).name):barArt[save.party]
/** A campaign won in the party room keeps its own save, beside the usual leader's. */
export const nationalKey=(party:Party,scenario:Scenario,leader?:Leadership['leader'])=>trialPrefix+'campaign_national_1_'+party+'_'+scenario+(leader?'_'+leader:'')
const key=nationalKey
const fresh=(party:Party,scenario:Scenario,base?:BaseCity,from:Pick<Leadership,'leader'|'opening'>={}):Leadership=>({...from,...(trial?{rules:'new' as const,office:[],deck:true as const,events:true as const}:{}),experiment:trial||undefined,party,scenario,...(trial&&base?{base}:{}),seed:crypto.getRandomValues(new Uint32Array(1))[0],orders:[]})
function load(party:Party,scenario:Scenario,from:Pick<Leadership,'leader'|'opening'>={}){
 try{
  const raw=localStorage.getItem(key(party,scenario,from.leader))
  if(!raw)return fresh(party,scenario,undefined,from)
  const save:Leadership=JSON.parse(raw)
  if(save.party!==party||save.scenario!==scenario||save.leader!==from.leader||trial&&save.rules!=='new')return null
  leadership(save,d,window.ENGINE.count,defaults)
  return save
 }catch{return null}
}

export function Federal({back,start}:{back:()=>void,start?:{party:Party,scenario:Scenario,base?:BaseCity,/** Set by a win in the party room. */leader?:Leadership['leader'],opening?:Leadership['opening']}}){
 const [scenario,setScenario]=useState<Scenario>(start?.scenario??(trial?'blues':'tight'))
 const from:Pick<Leadership,'leader'|'opening'>=start?.leader?{leader:start.leader,opening:start.opening}:{}
 const [save,set]=useState<Leadership|undefined>(()=>{
  if(!start)return undefined
  const saved=load(start.party,start.scenario,from)
  if(!saved)return fresh(start.party,start.scenario,start.base,from)
  return !saved.orders.length&&start.base&&saved.base!==start.base?{...saved,base:start.base}:saved
 })
 const [first]=useState(()=>{if(!start)return false;try{return !localStorage.getItem(key(start.party,start.scenario,start.leader))}catch{return false}})
 useEffect(()=>{if(start&&save)record(save)},[])
 const [warning,warn]=useState('')
 const [resumed,resume]=useState(false)
 const [deal,setDeal]=useState(false)
 function record(s:Leadership){
  let isNew=false
  try{isNew=!localStorage.getItem(key(s.party,s.scenario,s.leader))}catch{}
  resume(!save&&!!s.review)
  setDeal(!s.review&&(isNew||!!save?.review||!!save&&!s.orders.length))
  try{localStorage.setItem(key(s.party,s.scenario,s.leader),JSON.stringify(s));warn('')}
  catch{warn('Storage unavailable. Progress is temporary.')}
  set(s)
  window.scrollTo(0,0)
 }
 if(save)return <Command resumed={resumed} deal={deal||first} save={save} record={record} warning={warning} back={()=>{if(start)back();else set(undefined);window.scrollTo(0,0)}}/>
 if(start)return null
 return <div className="leadPick cmp">
 <div className="shortlist"><button onClick={back}>‹ Campaigns</button><small>National · {runLength} · 29 April 2028</small></div>
 <h1>Lead Your Party to Government</h1>
 <p>Win 76 of 150 seats. Choose a stop and a campaign action each turn. The opposing leader will compete for the headline and target close races.</p>
 <label>Starting Conditions<select value={scenario} onChange={e=>setScenario(e.target.value as Scenario)}>
 {(trial?betaScenarios:standardScenarios).map(id=><option key={id} value={id}>{scenarios[id].title}</option>)}</select></label>
 <div className="leaders career">{(['ALP','COA'] as const).map(p=>{
  const r=roles[p],s=load(p,scenario)
  return <div key={p} data-role={p} style={p==='COA'?{'--pc':'#245789'} as React.CSSProperties:undefined}>
  <Portrait person={portraits[p]} coalition={p==='COA'} badge={r.office} caption="National"
   traits={[r.strength,r.good+(trial?(p==='ALP'?' Summit −5 PP at ≤20% Unity.':' Blitz −5 PP at ≥75% Confidence.'):''),r.liability,r.bad]} label={!s?'Unreadable save · start again':s.orders.length===DAYS?'View Result':s.orders.length?'Resume Campaign':'Start Campaign'}
   choose={()=>{if(s||confirm('Replace this unreadable national save?'))record(s??fresh(p,scenario))}}/>
  </div>
 })}</div><p>Fictional 2028 scenarios. Each leader and starting condition has its own save.</p></div>
}

function Command({resumed,deal,save,record,warning,back}:{resumed:boolean,deal:boolean,save:Leadership,record:(s:Leadership)=>void,warning:string,back:()=>void}){
 const {party,orders,scenario}=save
 const {hq,officeDue,ground,receipts,previewTicket,reply,morning,base,baseFree,standing,standingHistory,tracks,pp,effects,result,reports,rival,issue,desk,polls,tour,trips,asking,nights,talks,promises}=useMemo(()=>leadership(save,d,window.ENGINE.count,defaults),[save])
 const r=profileOf(save),face=faceOf(save),turn=orders.length+1
 // Winning an election as someone who took the job lets you start as them from now on.
 useEffect(()=>{if(save.leader&&orders.length===DAYS&&(result.government===party||talks?.plan?.g===(party==='ALP'?0:1)))award(['led:'+save.leader,'country'],save.seed,r.home)},[orders.length,result.government,talks?.plan])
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
  if(name!==seat){if(pp)target(name);else inspect(name)}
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
 const goal=seatTargets[scenario]?.[party],hit=goal!==undefined&&seats>=goal.seats
 const outcome=!result.government?'Hung parliament':result.government===party?'Majority won':'Election lost'
 const betaOutcome=!result.government?'Hung Parliament':result.government===party?'Majority Won':'Election Lost'
 const [actionSlot,setActionSlot]=useState<HTMLElement|null>(null)
 const [view,setView]=useState(0)
 const [planned,report]=useState<{projection:Projection,queued:boolean}>()
 const gallery=useRef<HTMLDialogElement>(null),act=useRef<(j:number)=>void>(undefined)
 const commit=(order:Order)=>{setSpread(undefined);remember(undefined);holdStop(-1);chooseVenue(undefined);redirect(undefined);report(undefined);setView(0);const {use,borrow,peek,...rest}=save;record({...rest,orders:[...orders,{...order,play:{...order.play!,...(use?{use}:{}),...(borrow?{borrow}:{}),...(peek?{peek}:{})}}],review:orders.length+1<DAYS||!pp})}
 const [peeking,peekAt]=useState(false)
 // Election night: the bar follows the count, so it never gives the result away.
 const [counting,setCounting]=useState<{a:number,c:number,o:number,n:number}|null>(rival||archive?null:{a:0,c:0,o:0,n:0}),told_=counting?polls[orders.length-1]??result:result
 // Phase E. A question waits after the dispatch, and what it did shows once before the next morning.
 const [recap,setRecap]=useState<number>(),told=recap?nights[recap-1]:undefined
 const reply_=(pick:number)=>{if(!asking)return;const k=eventAt(asking.turn),list=Array.from({length:k+1},(_,j)=>save.answers?.[j]??[]);list[k]=[...list[k],pick];if(asking.kind==='question'||list[k].length===ROUNDS)setRecap(asking.turn);record({...save,answers:list})}
 /** One more action in tonight’s visit, built from this screen’s own state, so a second tap changes nothing. */
 const visit=(o:Office,m:Doing)=>{const k=visitOf(o.day)-1,office=(save.office??[]).slice();office[k]=[...(office[k]??[]),officeAct(o,m)];peekAt(false);if(m.type==='next')setView(0);record({...save,office})}
 if(pp){
  if(defaults&&orders.length===DEAL_DAY&&!save.review&&!save.ticket)return <div className="cdesk national">
   <HtvEvent national={{party,seats}} who={leaderGroups(party)} seat={r.home} front={htvFront(r.name,r.home)} defaults={defaults}
    power={pp.balance} unity={tracks.unity} follow={0} preview={ticket=>{
     const next=previewTicket(ticket)
     const changed=next.rows.filter((row,i)=>(row.winner===party)!==(result.rows[i].winner===party))
     const changes=changed.slice(0,3).map(row=>(row.winner===party?'Gain ':'Lose ')+row.name).join(', ')
     return {share:next.tally[party]??0,flows:{},changes:changes?changes+(changed.length>3?' and '+(changed.length-3)+' more':'')+'.':'No seats change hands for your party.'}
    }} commit={({deal,o})=>record({...save,ticket:{deal,o}})}/>
  </div>
  const last=turn===DAYS,hand=tour?.hand,due=tour?.hearing?.due
  const go=(n:number)=>{setView(n);document.querySelector('.s'+n)?.scrollIntoView({block:'nearest',behavior:'smooth'})}
  const threat=tour?.fresh?.intent
  const alerts:Alert[]=hand?[
   ...(threat?[{text:spoiled(hq)?'Your rival’s move does nothing today':threat.kind==='canvass'&&guarded(hq,turn)?threat.state+' is safe from your rival tonight':stateIntentWords(threat),act:()=>go(threat.kind==='canvass'?0:1)}]:[]),
   ...(hand.flat().some(c=>c.booked)?[{text:hand.flat().filter(c=>c.booked).map(c=>c.name).join(' and ')+' arrived as promised',act:()=>go(hand[1].some(c=>c.booked)?1:2)}]:[]),
   ...(due===turn?[{text:tour.hearing!.state+' hearing due this turn',act:()=>choose(tour.hearing!.seat)}]:[]),
   ...(hand[1].length===1?[{text:'Down to one Diary card',act:()=>go(1)}]:[]),
   ...(hand[2].length===1?[{text:'Down to one Crew card',act:()=>go(2)}]:[]),
   ...(!planned?.queued&&dilemmas(pp,tracks,turn).some(c=>!c.reason)?[{text:'Decision available today',act:()=>document.querySelector<HTMLElement>('.decisionToggle')?.click()}]:[]),
   ...(due&&due>turn?[{text:tour.hearing!.state+' hearing due by '+when(due),act:()=>choose(tour.hearing!.seat)}]:[])
  ]:[]
  const close=ranked[0]
  const baseState=base?baseCities[base].state:undefined
  const printNews=save.ticket&&reply&&morning?strategyName(save.ticket.deal)+' · Rival '+strategyName(reply)+' · '+polls[DEAL_DAY].tally[party]+' → '+morning.tally[party]+' seats overnight':''
  const night=nights[turn-2]
  const stories:Story[]=rival?[
   ...(night?[{tag:'Last Night',hot:true,line:eventLine(night),title:night.title,text:night.kind==='debate'?night.answer+'.':'Your answer: '+night.answer}]:[]),
   ...(turn===DEAL_DAY+1&&printNews?[{tag:'Preferences',hot:true,line:printNews,title:'How-to-vote cards printed',text:'Both campaigns have issued their national recommendations. Local agreements take priority.'}]:[]),
   {tag:'Today',hot:true,line:issue.title+'. '+(issue.focus?'Win the headline for an extra swing in '+issue.focus:'Win the headline to move every state'),title:issue.title,text:issue.focus?'The day’s headline moves every state, with an extra swing in '+issue.focus+'.':'The day’s headline moves every state.',effects:['The higher pitch wins the headline']},
   {tag:'Rival',hot:true,line:rival.mode+' in '+rival.seat+'. Meet them for +0.5 pitch',title:rival.mode+' in '+rival.seat,text:'Play their stop to take them on, at some risk.',effects:['Meet them +0.5 pitch','Meet them +12 risk points']},
   ...(ground&&(Object.keys(ground.teams).length||ground.story>=turn)?[{tag:'Yours',hot:true,line:[Object.keys(ground.teams).length&&'Teams in '+Object.keys(ground.teams).join(', '),ground.story>=turn&&'Story banked, +8 on a Media Diary today'].filter(Boolean).join(' · '),text:'A team stops one loss of Standing in its state, or carries half a visit’s gain to a second seat there.'}]:[]),
   {tag:'House',line:houseLine(result.tally,result.rows.length),text:(seats>=76?'You have a majority by '+(seats-75)+'.':'You need '+(76-seats)+' more for a majority.')+' 76 of 150 seats win.'+(goal?' Your goal is '+goal.seats+' seats: '+goal.aim.toLowerCase().replace('coalition','Coalition')+'.':'')},
   {tag:'Closest',line:close.name+', '+result.names[close.winner]+' by '+close.margin.toFixed(2)+' points',title:close.name+' is the closest seat',text:result.names[close.winner]+' leads '+result.names[close.runner]+' by '+close.margin.toFixed(2)+' points after preferences.'},
   ...promises.filter(t=>!t.done&&!t.missed).map(t=>({tag:'Promise',hot:t.by-turn<=2,line:t.name+': '+t.count+' of '+t.need+' by '+dayName(t.by),title:t.name,text:t.about+' You promised this to win the leadership.'})),
   ...diaryNews(turn)]:[]
  const sameState=result.rows.find(x=>x.name===tour?.origin)?.state===row.state
  const freeBase=!sameState&&baseFree&&row.state===baseState
  const rowStand=standing[row.state]??0
  const day={turn:save.review?turn-1:turn,over:!rival&&!save.review,due:tour?.hearing?[{turn:tour.hearing.due,name:tour.hearing.state+' hearing due'}]:[]}
  const foeParty=party==='ALP'?'COA':'ALP',dailySeats=(p:string)=>polls.slice(0,orders.length+1).map(q=>q.tally[p]??0)
  const wall:Wall={unit:'seats',you:{name:partyNames[party],party},foe:{name:partyNames[foeParty],party:foeParty},yours:dailySeats(party),theirs:dailySeats(foeParty),target:result.majority,stops:orders.map(o=>o.seat),map:{kind:'national',seats:result.rows,standing}}
  return <div className={'cdesk national'+(officeDue&&peeking?' peeking':'')+(rival&&!officeDue&&!asking?'':' noHand')+(save.review?' reviewing':'')} data-view={view}>
   <TopBar party={party} portrait={face} name={r.name} role={r.party+' · '+r.office} tracks={tracks} pp={pp} projection={planned?.projection} risk recent={effects.at(-1)} funds={rival?funds(desk):undefined} done={!rival} last={last}
    score={counting?{value:party==='ALP'?counting.a:counting.c,unit:'seats',note:'Counting · '+counting.n+' of 150',behind:false}:{value:seats,unit:'seats',note:seats>=76?'Majority by '+(seats-75):'Need '+(76-seats)+' more',behind:seats<76}}
    tally={counting?houseSlices({ALP:counting.a,COA:counting.c,OTH:counting.o},150,150-counting.n):houseSlices(result.tally,result.rows.length)}
    polls={[{id:'final',label:counting?'Final Poll':'Two-party',digits:1,unit:'%',slices:[{party:'ALP',value:told_.tpp},{party:'COA',value:100-told_.tpp}]},{id:'primary',label:'Primary',digits:1,unit:'%',slices:topSlices(told_.votes,'COA',['ALP','COA'])}]}
    seats={<HouseDetails head result={result} reports={reports} done={!rival}/>}
    actions={<div className="actionSlot" ref={setActionSlot}/>} clock={<DatePlate {...day} booked={milestones}/>} track={<DayTrack {...day} photo={face.src} party={party}/>}
    you={close=><div className="youPanel">
     <div className="youHead"><img src={'../'+face.src} alt="" data-party={party}/><div><h3>{r.name}</h3><p>{r.office} · {r.party}</p><p><b>Goal · Win 76 of 150 seats</b></p></div></div>
     <dl className="traits"><dt className="good">{r.strength}</dt><dd>{mods(r.good)}</dd><dt className="bad">{r.liability}</dt><dd>{mods(r.bad)}</dd></dl>
     {(!!promises.length||!!save.opening?.mods?.length)&&<section className="roomDebts"><h4>From the Party Room</h4>{promises.map(t=><p key={t.id} data-state={t.done?'kept':t.missed?'broken':'open'}><b>{t.name}</b> {t.done?'Kept on day '+t.done+'.':t.missed?'Broken. It cost you.':t.about+' '+t.count+' of '+t.need+', by '+dayName(t.by)+'.'}</p>)}{save.opening?.mods?.filter(m=>live(m,turn)).map(m=><p key={m.id}><b>{nameOf(m)}</b> {aboutOf(m)}</p>)}</section>}
     {printNews&&<p>{printNews}</p>}
     <details className="journal" open={reports.length>0}><summary>Campaign Journal · {reports.length}</summary>
      {reports.length?reports.map((item,i)=><button type="button" className="menuRow" key={i} onClick={()=>{close();review(i+1)}}>{daily?dayName(i+1):'Turn '+(i+1)} · {item.title}<small>{polls[i+1].tally[party]??0} seats{daily?'':' · '+item.date}</small></button>).reverse():<p>Your first turn will appear here.</p>}</details>
     <p className="fine">{scenarios[scenario].title} · Fictional 2028 · Own seat {r.home}{base?' · Base '+base+' ('+baseState+')':''}</p></div>}
    menu={close=><Menu close={close} leave={back} leaveLabel="Back to leaders" gallery={()=>gallery.current?.showModal()} rules={<>
     <p>Play one Venue, one Diary and one Crew card. Win 76 of 150 seats.</p>
     <p>On the evening of day 8, set your national how-to-vote order and decide whether to swap preferences.</p>
     <p>Changing states costs 1 stamina unless you take Volunteer Drivers, or it is your first trip of the week to your campaign base’s state. Successful visits build standing in that state from 0 to 3 (+0.08 points a step).</p>
     <p>You always draw three Venues. Party Unity sets your Crew cards and Public Confidence sets your Diary cards.</p>
     <p>The cheapest Diary cards run a volunteer drive. Media costing 3 or more buys an ad blitz when funds allow. Others hold a town hall. Funds recover by 2 each turn.</p>
     {hq&&<p>Campaign HQ opens every second evening. Perks work until the count, Advantages work once, and a Booking puts a card in tomorrow’s hand. You earn 10 Power each morning.</p>}
     <p>The higher pitch wins the day’s national headline. Pitch adds spending, reach and a random score from 0 to 6. Meeting the rival adds 0.5 pitch and 12 risk points. A backfire starts at −2.</p>
     <p>Media backfires cost 10 Confidence. At 30% or less, repeat visits add 8 risk points unless you listen. To keep a hearing promise, hold a forum or Listening Session in that state within two turns.</p>
     <p>Repeat visits within three turns halve the gain. From Tue 18 April at least one stop each day is a polling place, which counts in full. Other stops lose 4% of their effect that day and 4 points more each day after. On election day all three are polling places.</p></>}/>}/>
   {warning&&<p role="alert">{warning}</p>}
   {officeDue&&!save.review&&!archive&&(peeking?<button type="button" className="ofReturn" onClick={()=>peekAt(false)}>Back to Campaign HQ</button>:<OfficeOver name="Campaign HQ"><OfficeDesk office={officeDue} wall={wall} place="Campaign HQ" peek={()=>{setView(-1);peekAt(true);setTimeout(()=>document.querySelector<HTMLElement>('.modes button')?.click(),150)}} dispatch={m=>visit(officeDue,m)}/></OfficeOver>)}
   {!save.review&&!archive&&(asking||told)&&<NationalEvent key={(asking?.turn??0)+'-'+(asking?.kind==='debate'?asking.picks.length:0)+(told?'r':'')} asking={asking} recap={told} party={party} rivalName={roles[party==='ALP'?'COA':'ALP'].name} answer={reply_} close={()=>setRecap(undefined)}/>}
   {rival&&!officeDue&&<News turn={turn} stories={stories} pill={issue.focus||'Nationwide'} alerts={alerts}/>}
   {shown>0&&<Bulletin who={r} next={officeDue&&save.review?'Open Campaign HQ':asking&&save.review?asking.kind==='debate'?'To the Debate':'National Question':undefined} receipts={receipts[shown-1]} morning={morning} standingStep={standingHistory[shown-1]} effects={effects} resumed={resumed} party={party} turn={shown} polls={polls} reports={reports} trips={trips} archived={!save.review}
    close={()=>save.review?record({...save,review:false}):review(0)}/>}
   <main className="deskMain">
    <div className="mapColumn">
     {rival&&<div className="mapSearch">
      <input aria-label="Find a Seat or State" type="search" placeholder="Find a Seat" value={search} onChange={e=>filter(e.target.value)}
       onKeyDown={e=>{if(e.key==='Enter'&&matches.length){inspect(matches[0].name);filter('')}}}/>
      <select aria-label="Inspect Electorate" value={matches.includes(row)?seat:''} onChange={e=>inspect(e.target.value)}>
       {!matches.includes(row)&&<option disabled value="">{matches.length?matches.length+' match'+(matches.length===1?'':'es'):'No seats found'}</option>}
       {matches.map(x=><option key={x.name} value={x.name}>{x.name} · {x.state} · {x.winner} +{x.margin.toFixed(2)}</option>)}</select></div>}
     <Atlas smooth targeting open={view===-1} onStop={j=>act.current?.(j)} spread={spread} sites={rival?stops.map(c=>c.name):undefined} origin={tour?.origin} selected={venue} prior={orders.length===DEAL_DAY+1&&morning?morning:polls[orders.length-1]} final={!rival} seat={seat} projection={result} focus={focus} choose={name=>{target(name);if(innerWidth<=980)setView(-1)}} booth={-1} onPin={()=>{}}
      flightTrail={[r.home,...orders.map(o=>o.seat)].slice(-4)}
      rivalPlane={rival?{at:rival.seat,from:reports.at(-1)?.[party==='ALP'?'coalition':'labor'].seat,who:roles[party==='ALP'?'COA':'ALP'].name,mode:rival.mode,turn}:undefined}
      nationalBase={base&&baseState?{city:base,state:baseState,at:baseCities[base].at,free:baseFree}:undefined}
      stateStanding={standing} signParty={party}/>
     {rival&&!officeDue&&<div className="inspection"><div><b>{seat} <small>{row.state} · {row.region}</small></b><span>{row.winner} +{row.margin.toFixed(2)} vs {row.runner} · {sameState?'No travel cost':freeBase?'Free trip to '+base+' base':'+1 travel without drivers'}{rowStand>0?' · '+row.state+' standing '+rowStand+'/3 (+'+(rowStand*(ground?.08:.02)).toFixed(2)+' pts)':''}{ground?.teams[row.state]?' · Team in '+row.state:''}{desk.recent.includes(seat)?' · Repeat visit':''}{venue!==seat&&replace?' · Replaces '+replace.name:''}</span></div>
      <button type="button" className="zoomTo" aria-label={'Zoom to '+seat} onClick={()=>zoom(n=>n+1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.500 3a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11zM12.500 12.500L17 17M8.500 6v5M6 8.500h5"/></svg></button>
      <button type="button" disabled={venue===seat} onClick={()=>choose(seat)}>{venue===seat?'✓ In your plan':release?'Release pin and use':'Use this stop'}</button></div>}
    </div>
    {officeDue||asking?<section className="deskOutcome" aria-hidden="true"/>:rival&&tour?<TourHand lead={row=>leaderAt(save,turn,row)} seed={save.seed} choice={{use:save.use,borrow:save.borrow,peek:save.peek}} choose={c=>record({...save,...c})} link={{slot:actionSlot,view,setView,act,report}} restorePlan={(stop,pin)=>{
      redirect(route);chooseVenue(stop);holdStop(pin);remember(undefined)
      if(stop)target(stop)
     }} pp={pp} target={spread} setTarget={setSpread} tracks={tracks} previous={trips.at(-1)?.cards??[]} deal={deal} key={turn} tour={tour} poll={result} desk={desk} turn={turn} party={party} route={route} venue={venue} select={choose} heldStop={heldStop} holdStop={n=>{remember(undefined);holdStop(n)}} commit={commit}/>:
     <NationalNight campaign={coverageOf({reports,polls,nights,seed:save.seed})} party={party} leader={r.name} home={r.home} seed={save.seed} scenario={scenario} result={result} start={polls[0]} goal={goal} deal={save.ticket&&strategyName(save.ticket.deal)} verdict={save.review?'':seatVerdict(polls[0].tally[party],seats)} onCount={setCounting} talks={talks} offer={t=>{if(talks&&!talks.plan)record({...save,talks:[...(save.talks??[]),t]})}}
      rewards={!save.review&&orders.length===DAYS&&<Rewards leaderId={save.leader?'leader:'+save.leader:nationalId(party)} id={['national',party,scenario,save.seed,...(save.leader?[save.leader]:[])].join('/')} won={result.government===party} goal={hit} label="Seat target"/>} actions={<button type="button" onClick={()=>void playAgain(key(party,scenario,save.leader))}>New Campaign</button>}/>}
   </main>
   <Gallery national dialog={gallery}/>
  </div>
 }
 return <div className={'tabletop federal'+(rival?' liveBoard':'')}>
 <div className="strip"><button onClick={back}>‹ Leaders</button>
 <b className="identity"><img src={'../'+(save.leader?face:portraits[party].art).src} alt=""/>{r.name}</b><span>{rival?issue.date+' · Turn '+turn+'/20':'Election Night · 29 Apr'}</span>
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
 <TourHand lead={row=>leaderAt(save,turn,row)} restorePlan={(stop,pin)=>{
   redirect(route);chooseVenue(stop);holdStop(pin);remember(undefined)
   if(stop)inspect(stop)
  }} target={spread} setTarget={setSpread} previous={trips.at(-1)?.cards??[]} deal={deal} key={turn} tour={tour} poll={result} desk={desk} turn={turn} party={party} route={route} venue={venue} select={choose} heldStop={heldStop} holdStop={n=>{remember(undefined);holdStop(n)}}
  commit={commit}/>
 </div>
 <div className="strategy">
 <div className="mapColumn">
 <div className="mapSearch">
 <input aria-label="Find a Seat or State" type="search" placeholder="Seat or state…" value={search} onChange={e=>filter(e.target.value)}
 onKeyDown={e=>{if(e.key==='Enter'&&matches.length)inspect(matches[0].name)}}/>
 <select aria-label="Inspect Electorate" value={matches.includes(row)?seat:''} onChange={e=>inspect(e.target.value)}>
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
 <details><summary>Leader Traits and Campaign Rules</summary>
 <p>Play one per row. Keep one spare per row. Changing states costs one stamina unless you take drivers.</p>
 <p>{r.office} · {scenarios[scenario].title}</p><b>{r.strength}</b><p>{r.good}</p><b>{r.liability}</b><p>{r.bad}</p>
 <h2>Winning the Headline</h2>
 <p>A successful pitch adds spending, a reach modifier and a random score from 0 to 6. Challenging the rival adds 0.5 to a successful pitch and 12 points of risk. A backfire starts at −2. The higher pitch wins a national swing and a bonus in the featured area.</p>
 <p>Funds recover by 2 each turn. Expensive media events use a town hall if funds are low. Visits shift primary votes between Labor and the Coalition in one seat. Repeat visits within three turns halve gains. Early voting reduces changes from turn {lateFrom}.</p></details>
 </div></div></div>:<div className="brief">
 <small>Election Night · {r.party}</small><h1>{outcome}</h1>
 <p>{seats} of 150 seats · {result.local.name} won by {result.local.winner}. {result.government?'':'No party reached 76 seats. Government formation remains unresolved.'}</p>
 <button className="commit" onClick={()=>{target(r.home);redirect(undefined);record(fresh(party,scenario,undefined,save.leader?{leader:save.leader,opening:save.opening}:{}))}}>New Campaign</button>
 <Atlas targeting final seat={seat} projection={result} focus={focus} choose={inspect} booth={-1} onPin={()=>{}}/>
 </div>}
 {reports.length>0&&<details className="nationalJournal"><summary>Campaign Dispatches · {reports.length}</summary>
 {reports.map((report,i)=><button key={i} onClick={()=>review(i+1)}>{report.date} · {report.title} · {polls[i+1].tally[party]??0} seats</button>)}</details>}
 </div>
}

type History=Pick<ReturnType<typeof leadership>,'effects'|'reports'|'polls'|'trips'>
function Bulletin({who,next,receipts,morning,standingStep,effects,resumed,party,turn,polls,reports,trips,archived,close}:History&{/** The player's leader. */who?:Profile,next?:string,receipts?:NonNullable<ReturnType<typeof leadership>['receipts'][number]>,morning?:History['polls'][number],standingStep?:{state:string,before:number,after:number},resumed:boolean,party:Party,turn:number,archived:boolean,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  ref.current?.showModal();ref.current?.querySelector<HTMLButtonElement>('.commit')?.focus({preventScroll:true})
  if(trial&&!archived)land([...ref.current!.querySelectorAll<HTMLElement>('.reportCard .frame')])
 },[])
 const finish=()=>trial?leave(ref.current,close):close()
 const before=turn===DEAL_DAY+1&&morning?morning:polls[turn-1],after=polls[turn],report=reports[turn-1]
 const {flips}=useMemo(()=>nationalReport(before,after,report),[before,after,report])
 const winner=report.points>0?'ALP':'COA'
 const partySeats=after.tally[party]??0
 const share=(n:number)=>(party==='ALP'?n:100-n).toFixed(2)+'%'
 const trip=trips[turn-1]
 const player=party==='ALP'?report.labor:report.coalition
 const opponent=party==='ALP'?report.coalition:report.labor
 const form=opponent.traits?.find(t=>t.startsWith('Loose Campaign')||t.startsWith('Sharp Campaign'))
 const target=after.rows.find(x=>x.name===player.seat)!
 const {factor,controls,run,skip,soundOn}=usePlayback(archived||resumed)
 const [phase,setPhase]=useState(0)
 const step=factor?phase:7
 const combo=trip?.pair.name
 const slots=trip?.now?trip.now.paid.slots:trip?comboSlots(trip.cards):[]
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
 onKeyDown={e=>{if(e.code==='Space'&&factor&&(e.target as HTMLElement).closest('.commit')){e.preventDefault();skip(true)}}} aria-labelledby="dispatchTitle" onCancel={e=>{e.preventDefault();finish()}}>
 <div className="bulletinTop">
 <small>{archived?'Archive':'Campaign Dispatch'} · {daily?countdown(turn)+' · '+dayName(turn):'Turn '+turn+' · '+report.date}</small>
 <h2 id="dispatchTitle">{roles[winner].party} wins the headline</h2>
 <b>{report.title} · {roles[party].party} primary {minus(pts(sign*report.points))} nationally
 {report.focus&&' · '+minus(pts(sign*report.bonus))+' extra in '+report.focus}</b>
 </div>
 <div className="bulletinBody">
 <div className={'scoreboard '+(step<7?'waiting':crossed?'crossed':'settled')}>
 <div><small>{roles[party].party} seats</small><strong>{before.tally[party]??0} → {partySeats}</strong>
 {crossed?(partySeats>=76?'Majority gained':'Majority lost'):partySeats>=76?'Majority':'Need '+(76-partySeats)+' more'}</div>
 <div><small>Two-party vote</small><strong>{share(before.tpp)} → {share(after.tpp)}</strong>
 {roles[party].party}</div></div>
 {trip&&<div className="tourRecap">
 {trial?<div className="tripCards reportCards" key={run}>{trip.cards.map((c,i)=>
  <div key={i} className={'reportCard '+(step<=i?'waiting':'landed')+(step>=4&&slots[i]?' paired':'')}><div className="frame" data-row={i} data-tier="common">
   <PlayCard row={i} id={c.id} name={c.name} cost={c.cost} reach={c.reach} tag={tagName(c)} rules={[]} site=" "/><span className="sheen"/><span className="glare"/></div></div>)}</div>:
 <div className="tripCards" key={run}>{trip.cards.map((c,i)=>
  <div key={i} className={(step<=i?'waiting':'landed')+(step>=4&&slots[i]?' paired':'')}>
   <small>{['Venue','Diary','Crew'][i]}</small><b>{c.name}</b><span>+{c.reach} reach</span>
  </div>)}</div>}
 {combo&&<div className={step>=4?'comboLine':'waiting'}>★ {combo} · {trip.now?comboLine(trip.cards,trip.now.paid,true):(trip.pair.boost?'+'+trip.pair.boost+' reach':'')+(trip.pair.discount?' · −1 stamina':'')}</div>}
 {combo&&trip.now&&step>=4&&<div className="comboPops">{comboBadges(trip.cards,trip.now.paid,true,!player.backfire).map((b,k)=>(
  <span key={b.key} className="comboPop" data-kind={b.kind} style={{'--k':k} as React.CSSProperties}>
   <ModIcon of={b.kind==='calm'?'pressure':b.kind==='pp'?'power':b.kind==='stamina'?'stamina':b.kind==='unity'?'unity':b.kind==='support'?'confidence':b.kind==='shield'?'risk':'reach'}/>
   {b.label}
  </span>
 ))}</div>}
 <div>{mods(trip.reach+' reach'+(trip.pair.name?' including '+trip.pair.name+' +'+trip.pair.boost:'')+' · '+trip.spent+' stamina'+(trip.travel?' including 1 for travel':trip.baseTrip?' · free base trip':''))}</div>
 <div>{trial&&<ModIcon of="pitch"/>}Pitch modifier {trip.pitch>=0?'+':''}{minus(trip.pitch.toFixed(2))} {player.backfire?'(lost to backfire)':''}{turn<DAYS?' · Next turn '+trip.next+' stamina':''}</div>
 </div>}
 {!!player.traits?.length&&<div className={'traitLine '+(step<5?'waiting':'landed')}>
 <img src={'../'+(trial?who?portraitOf(who.name):barArt[party]:portraits[party].art).src} alt=""/><div><b>{(who??roles[party]).name}</b>{player.traits.map(t=><div key={t}>{mods(t)}</div>)}</div></div>}
 <div className={'riskLine '+(step<6?'waiting':player.backfire?'failed':'passed')}>
 {player.backfire?'Backfire':'Visit successful'} · {mods(player.risk+'% risk')} · {minus(pts(player.effect))} {roles[party].party} primary in {player.seat}</div>
 {step>=6&&standingStep&&standingStep.after>standingStep.before&&!receipts&&<p><b>{standingStep.state} standing ▲ {standingStep.after} of 3</b> · +{(standingStep.after*.02).toFixed(2)} pts on future visits in {standingStep.state}</p>}
 {step>=6&&!!receipts&&(receipts.length>0||!!player.reaches)&&<section className="onTheMap"><h3>On the Map</h3><Receipts of={[...(player.reaches??[]).map(x=>({mark:'gain' as const,source:x.why,text:x.seat+' '+minus(pts(x.effect))+' pts too'})),...receipts]}/></section>}
 {step>=6&&<Summary last={turn===DAYS} report={effects[turn-1]} animate={!!factor}/>}
 {step>=6&&player.hearing&&<p>{player.hearing}</p>}
 {step>=6&&player.decision&&<p><b>{player.decision} · {player.price??player.ppCost+' PP'}</b>{player.spread&&(player.decision==='Outer-Suburbs Digital Blitz'?' · 1 extra fund':'')+' · '+player.spread.seat+' '+pts(player.spread.effect)+' primary pts'}{player.boost&&' · '+player.boost.state+' '+pts(player.boost.points)+' pts statewide'}</p>}
 <SwingMap extra={player.spread?.seat} before={before} after={after} flips={flips} party={party} focus={player.seat} revealed={step>=7}/>
 {step>=6&&opponent.hearing&&<p>Rival · {opponent.hearing}</p>}
 {step>=6&&form&&<p>Rival · {form} a day</p>}
 {step>=6&&opponent.decision&&<p>Rival · {opponent.decision} · {opponent.price??opponent.ppCost+' PP'}{opponent.spread&&' · '+opponent.spread.seat+' '+pts(opponent.spread.effect)+' pts'}</p>}
 <p>National pitch · Labor {report.labor.pitch.toFixed(2)} / Coalition {report.coalition.pitch.toFixed(2)}</p>
 <FederalStops report={report} home={after.local.name}/>
 <p><b>{target.name}</b> · {target.winner} leads {target.runner} by {target.margin.toFixed(2)} points after preferences.</p>
 <b>{flips.length===1?'1 seat changed hands':flips.length?flips.length+' seats changed hands':'No seats changed hands'}</b>
 {flips.map(x=><div className="seatChange" key={x.name}><b>{x.name}</b><span>{x.from} → {x.to}</span><span>{x.margin.toFixed(2)} pts</span></div>)}
 </div>
 <footer>{controls}<button className="commit" onClick={finish}>{archived?'Close dispatch':turn===DAYS?'Election Night':next??'Next turn →'}</button></footer>
 </dialog>
}
