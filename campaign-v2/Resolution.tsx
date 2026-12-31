import {Receipts} from './Receipts'
import {countdown,daily,DAYS} from './days'
import {ModIcon,mods} from './Mod'
import {Summary} from './EffectSummary'
import {SwingMap} from './SwingMap'
import {FederalStops} from './FederalStops'
import {nominees,type Nominee} from './nominees'
import {leaders,type Leader} from './calendar'
import {useLayoutEffect,useState,type CSSProperties} from 'react'
import {useEffect,useMemo,useRef} from 'react'
import {candidatePair,leaderPair,type TurnResult} from './cardRun'
import {Portrait} from './Leaders'
import {leaderService,memberService,partyOf,tierOf} from './service'
import {cardCode,standIns,isGuest} from './guests'
import {Cork} from './Cork'
import {portraitOf} from './data'
import {house,shareOf,type House,type Scenario} from './house'
import {sideOf,wordsOf} from './sides'
import {nationalTrail} from './national'
import {d} from './Local'
import {pts} from './trail'
import {
 abilityShowcases,buildScoringTimeline,classifyTurn,comboSlots,dispatchLines,
 fullDate,netReach,seatStatus,turnTotal,type AbilityShowcase
} from './verdict'
import {pressConsequence,turnStory,type DispatchScene} from './headlines'
import {comboBadges} from './newRules'
import {detectMilestones,nationalReport,type SeatFlip} from './milestones'
import {playCue,saveSoundPref,soundPref} from './sound'
import '../assets/css/campaign.css?card-front'
import './resolution.css'

import {usePlayback} from './Playback'
import {trial} from './beta'
import {PlayCard} from './PlayCard'
import {tagName} from './cardRules'
import {land,leave} from './deskMotion'
import {ledger,type Part} from './ledger'
import './dispatchTable.css'

function Meter({from,to,factor,startMs,durationMs}:{from:number,to:number,factor:number,startMs:number,durationMs:number}){
 const [value,set]=useState(from)
 useEffect(()=>{
  if(!factor)return
  set(from)
  let frame=0
  const start=performance.now()
  function tick(now:number){
   const elapsed=(now-start)/factor
   const t=Math.min(1,Math.max(0,(elapsed-startMs)/durationMs))
   const eased=1-(1-t)*(1-t)
   set(from+(to-from)*eased)
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[factor,from,to,startMs,durationMs])
 return <b>{(factor?value:to).toFixed(2)}%</b>
}

function rarityName(grade:string):string{
 return grade==='V'?'Vault Legend':grade==='A'?'Holo Rare':grade==='B'?'Gold':grade==='C'?'Silver':grade==='D'?'Bronze':grade==='E'?'Common':'Local edition'
}

function SceneArt({scene}:{scene:DispatchScene}){
 return <svg className={`sceneSvg scene-${scene}`} aria-hidden="true" viewBox="0 0 120 68">
  <rect width="120" height="68" rx="5" fill="#18364a"/>
  {scene==='hall'&&<>
   <circle cx="96" cy="17" r="9" fill="#f3cf82" opacity=".85"/>
   <path d="M12 58V28l48-15 48 15v30Z" fill="#274c63"/>
   <rect x="49" y="31" width="22" height="27" fill="#f5dfb0"/>
   <path d="M22 58c3-7 11-7 14 0m10 0c3-8 13-8 16 0m10 0c3-7 11-7 14 0" stroke="#f7cf78" strokeWidth="2.4" fill="none"/>
  </>}
  {scene==='studio'&&<>
   <circle cx="24" cy="18" r="5" fill="#e04f5f"/>
   <rect x="33" y="13" width="34" height="10" rx="2" fill="#8f2431"/>
   <rect x="55" y="27" width="10" height="17" rx="5" fill="#f4d48e"/>
   <path d="M49 36a11 11 0 0022 0M60 47v11M47 58h26" stroke="#f4d48e" strokeWidth="2.5" fill="none"/>
   <path d="M84 26q10 10 0 20m8-25q15 15 0 30" stroke="#8dc5e0" strokeWidth="2" fill="none"/>
  </>}
  {scene==='station'&&<>
   <circle cx="95" cy="18" r="10" fill="#f7d58b"/>
   <path d="M0 54h120M10 59h100" stroke="#d9c39a" strokeWidth="2"/>
   <rect x="18" y="24" width="66" height="26" rx="5" fill="#eef3f5"/>
   <rect x="24" y="29" width="16" height="10" rx="1.5" fill="#244c66"/>
   <rect x="45" y="29" width="16" height="10" rx="1.5" fill="#244c66"/>
   <rect x="65" y="29" width="13" height="16" rx="1.5" fill="#9e2f3c"/>
  </>}
  {scene==='street'&&<>
   <circle cx="97" cy="16" r="9" fill="#f6d58e"/>
   <rect x="12" y="26" width="30" height="32" fill="#355f78"/>
   <rect x="44" y="20" width="34" height="38" fill="#46758f"/>
   <rect x="80" y="30" width="28" height="28" fill="#2d5268"/>
   <path d="M10 30h34l-3-7H13Zm33-6h36l-3-6H46Z" fill="#c79b4b"/>
   <rect x="22" y="40" width="10" height="18" fill="#f6e3b8"/>
   <rect x="56" y="38" width="11" height="20" fill="#9e2f3c"/>
  </>}
  {scene==='contest'&&<>
   <path d="M0 58h120" stroke="#c7a465" strokeWidth="2"/>
   <rect x="18" y="30" width="28" height="28" rx="2" fill="#9e2f3c"/>
   <rect x="74" y="30" width="28" height="28" rx="2" fill="#265a88"/>
   <path d="M55 15l7 15h-9l6 15-15-18h9Z" fill="#f7d27a"/>
  </>}
  {scene==='hq'&&<>
   <rect x="16" y="44" width="88" height="6" fill="#c7a465"/>
   <rect x="28" y="25" width="34" height="19" rx="2" fill="#eef4f7"/>
   <path d="M33 38l8-6 6 3 9-7" stroke="#9e2f3c" strokeWidth="2.4" fill="none"/>
   <path d="M84 44V22l-11 6" stroke="#f5d489" strokeWidth="2.5" fill="none"/>
   <circle cx="71" cy="29" r="4" fill="#f7d996"/>
  </>}
 </svg>
}

function TradingCardActivation({card,state,seat,nominee,leader}:{card:AbilityShowcase,state:'pending'|'firing'|'done',seat?:string,nominee?:Nominee,leader?:Leader}){
 if(trial){
  const isCand=card.key==='candidate'
  const cand=isCand&&nominee?nominees[nominee]:undefined
  const lead=!isCand&&leader?leaders[leader]:undefined
  const srv=isCand?(isGuest(nominee)?leaderService[nominee]:seat?memberService[seat]:undefined):(leader?leaderService[leader]:undefined)
  const person=cand??lead??{name:card.name,party:card.party,grade:card.grade,number:card.number,total:card.total,art:{src:card.art.src,pos:card.art.pos??'50% 16%',credit:card.art.credit}}
  const graded=srv?{...person,grade:tierOf(srv[1])}:person
  const traits=isCand&&nominee?[...candidatePair(nominee,true)]:!isCand&&leader&&lead?leaderPair(leader,true):[card.trait,card.effect,card.trait,card.effect]
  const former=isCand&&isGuest(nominee)?standIns[nominee]:undefined
  const code=former?cardCode(former[0]):isCand&&seat?partyOf(seat):leader==='campaign_manager'&&seat?partyOf(seat):undefined
  return <div className={`abilityCard state-${state} ${card.positive?'is-good':'is-bad'}`} data-ability={card.key}>
   <div className="abilityThumb" inert><Portrait person={graded} service={srv} code={code} badge={isCand?'Candidate':card.role} art={isCand&&seat?<Cork name={person.name} seat={seat} party={code??'ALP'} photo={'../'+portraitOf(person.name).src} fallback={person.art}/>:undefined} caption={isCand&&seat?seat:'Party-Wide'} traits={traits} label="" choose={()=>{}}/></div>
   <div className="abilityEffect">
    <small>{card.name} · {card.role}</small>
    <b>{card.positive?'+ ':'− '}{card.trait}</b>
    <span className="effectChip">{mods(card.effect)}</span>
   </div>
  </div>
 }
 return <div className={`abilityCard state-${state} ${card.positive?'is-good':'is-bad'}`} data-ability={card.key}>
  <div className={`cmp-ltile tcard miniCard r-${card.grade}`}>
   <span className="tc-3d"><span className="tc-flip"><span className="tc-face tc-front">
    <span className="tc-top">
     <b className="lt-name">{card.name}</b>
     {card.grade==='V'?<b>{card.party}</b>:<img className="crest" src="../assets/img/logos/alp.png" alt=""/>}
    </span>
    <span className="tc-art">
     <img className="lt-ph" src={'../'+card.art.src} alt="" style={{objectPosition:card.art.pos}}/>
     <i className="tc-holo"/>
     <span className="lt-badge ch">{card.role}</span>
    </span>
    <span className="tc-foot">
     <span>{card.number?'No. '+String(card.number).padStart(3,'0')+'/'+card.total:'Unnumbered'}</span>
     <span className="tc-rar">{rarityName(card.grade)}</span>
    </span>
   </span></span></span>
  </div>
  <div className="abilityEffect">
   <small>{card.name} · {card.role}</small>
   <b>{card.positive?'+ ':'− '}{card.trait}</b>
   <span className="effectChip">{mods(card.effect)}</span>
  </div>
 </div>
}

function FlipRow({flip}:{flip:SeatFlip}){
 const partyClass=flip.to==='ALP'?'p-alp':flip.to==='COA'?'p-coa':flip.to==='GRN'?'p-grn':'p-xb'
 return <li className={flip.isHome?'homeFlip':''}>
  <span className="flipSeat"><i className={`partySwatch ${partyClass}`} aria-hidden="true"/><b>{flip.name}</b> <small>{flip.state}</small></span>
  <span className="flipMove">{flip.fromName} → <b>{flip.toName}</b></span>
 </li>
}

type Props={
 nominee?:Nominee,leader?:Leader,turn:number,scenario:Scenario,seed:number,
 result:House,entry:TurnResult,next:string,resumed?:boolean,archived?:boolean,close:()=>void
}
const signed=(n:number)=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0'
const seatDelta=(n:number)=>n>0?'+'+n:n<0?'−'+Math.abs(n):'—'

export function Resolution({leader,nominee,turn,scenario,seed,result,entry,next,resumed=false,archived=false,close,cards:homeCards}:Props&{cards?:Record<number,unknown>}){
 const {factor:rate,controls,run,skip,soundOn}=usePlayback(archived||resumed)
 const seat=result.local.name
 const side=sideOf(seat),mine=wordsOf(seat)
 const before=useMemo(()=>house(d,window.ENGINE.count,seat,entry.start/100,nationalTrail(seed,turn-1,d,window.ENGINE.count,scenario).swing,scenario,homeCards,undefined,side),[seat,entry.start,turn,seed,scenario,homeCards])
 const column=useMemo(()=>seatStatus(before,result,side,mine.name),[before,result])
 const winner=result.names[result.local.winner]
 const deskStatus=column.flipped?seat+' moves to '+winner:winner+' leads by '+result.local.margin.toFixed(2)+' points'
 const headline=nationalTrail(seed,turn,d,window.ENGINE.count,scenario).reports.at(-1)??null
 const national=useMemo(()=>nationalReport(before,result,headline),[before,result,headline])
 const milestones=useMemo(()=>detectMilestones(entry,before,result,headline),[entry,before,result,headline])
 const timeline=useMemo(()=>buildScoringTimeline(entry,nominee,leader,column.flipped||milestones.length>0),[entry,nominee,leader,column.flipped,milestones.length])
 const factor=rate*(trial?(timeline.significant?2900:2400):(timeline.significant?1980:1600))/timeline.totalMs
 const [position,setPosition]=useState({run,index:0})
 const stepIdx=position.run===run?position.index:0

 useEffect(()=>{
  if(!factor){
   setPosition({run,index:timeline.steps.length-1})
   return
  }
  setPosition({run,index:0})
  const timers=timeline.steps.slice(1).map((step,idx)=>setTimeout(()=>setPosition({run,index:idx+1}),step.atMs*factor))
  timers.push(setTimeout(()=>skip(true),timeline.totalMs*factor))
  return ()=>{for(const id of timers)clearTimeout(id)}
 },[factor,timeline,run])

 const old=side==='ALP'?before.local.trace.at(-1)!.t[0]:shareOf(before.local,side),now=side==='ALP'?result.local.trace.at(-1)!.t[0]:shareOf(result.local,side)
 const shift=Math.round(now*100)-Math.round(old*100)
 // H1: the day's change in Labor's first preferences, shown before the after-preferences figure.
 const primaryShift=(result.local.primary[side]??0)-(before.local.primary[side]??0)
 const verdict=classifyTurn(entry)

 useEffect(()=>{
  if(!factor||!soundOn)return
  const step=timeline.steps[stepIdx]
  if(!step)return
  if(step.key==='card-0'||step.key==='card-1'||step.key==='card-2')playCue(step.key,true)
  else if(step.key==='combo')playCue('combo',true)
  else if(step.key==='issue')playCue('issue',true)
  else if(step.key==='repeat')playCue('repeat',true)
  else if(step.key==='candidate')playCue('candidate',true)
  else if(step.key==='leader')playCue('leader',true)
  else if(step.key==='risk')playCue(entry.success?'risk-ok':'risk-bad',true)
  else if(step.key==='rival')playCue('rival',true)
  else if(step.key==='poll')playCue(shift>=0?'poll-up':'poll-down',true)
  else if(step.key==='consequence'){
   const badMilestone=milestones.some(m=>m.tone==='bad')
   const goodMilestone=milestones.some(m=>m.tone!=='bad')||verdict.rank>=2
   if(badMilestone&&!goodMilestone)playCue('milestone-bad',true)
   else if(goodMilestone)playCue('milestone-good',true)
  }
 },[stepIdx,factor,soundOn,timeline,entry.success,shift,milestones,verdict.rank])

 const ref=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  ref.current?.showModal();ref.current?.querySelector<HTMLButtonElement>('.advance')?.focus({preventScroll:true})
  if(trial&&!archived)land([...ref.current!.querySelectorAll<HTMLElement>('.reportCard .frame')])
 },[])
 const finish=()=>trial?leave(ref.current,close):close()

 const {cards,assessment:a}=entry
 const base=cards[0].reach+cards[1].reach+cards[2].reach
 const finalReach=netReach(entry)
 const total=turnTotal(entry)
 const slots=a.now?a.now.paid.slots:comboSlots(cards)
 const story=useMemo(()=>turnStory(entry,seat,nominee,leader),[entry,seat,nominee,leader])
 const lines=useMemo(()=>dispatchLines(entry,nominee,leader),[entry,nominee,leader])
 const showcases=useMemo(()=>abilityShowcases(entry,nominee,leader),[entry,nominee,leader])

 const currentStep=factor?timeline.steps[Math.min(stepIdx,timeline.steps.length-1)]:null
 const shownReach=currentStep?currentStep.reach:finalReach
 const keyIndex=useMemo(()=>{
  const map=new Map<string,number>()
  timeline.steps.forEach((s,idx)=>map.set(s.key,idx))
  return map
 },[timeline])

 function stateOf(key:string):'pending'|'firing'|'done'{
  if(!factor)return 'done'
  const idx=keyIndex.get(key)
  if(idx===undefined)return 'done'
  return stepIdx<idx?'pending':stepIdx===idx?'firing':'done'
 }

 const comboState=a.pair.name?stateOf('combo'):'pending'
 const pollStarted=!factor||stepIdx>=(keyIndex.get('poll')??0)
 const consequenceState=stateOf('consequence')
 const arrow=shift>0?'▲':shift<0?'▼':'—'
 const natArrow=national.tppDelta>0?'▲':national.tppDelta<0?'▼':'—'
 const visibleFlips=national.flips.slice(0,6)
 const extraFlips=national.flips.slice(6)

 const book=useMemo(()=>ledger(entry,nominee,leader),[entry,nominee,leader])
 if(trial){
  const scale=Math.max(book.gained,book.given,1)
  const open=(key:string)=>stateOf(key)!=='pending'
  const width=(n:number,on:boolean)=>({'--w':(on?Math.abs(n)/scale*100:0)+'%'}) as CSSProperties
  const seg=(p:Part)=><span key={p.key+p.label} className="seg" data-tone={p.tone} data-state={stateOf(p.key)} style={width(p.value,open(p.key))} title={p.label+' '+signed(p.value)}>
   <b>{signed(p.value)}</b>{!p.tone.startsWith('card')&&<small>{p.short}</small>}</span>
  const gap=<span className="gap" data-on={pollStarted||undefined} style={width(book.net,pollStarted)}><b>Net {signed(book.net)}</b></span>
  const row=(p:Part)=><li key={p.key+p.label} data-tone={p.tone} data-state={stateOf(p.key)}><i aria-hidden="true"/><span>{p.label}</span><b>{signed(p.value)}</b></li>
  const ribbon=verdict.tier==='gold'||verdict.tier==='green'||verdict.tier==='lightgreen'?'up':verdict.tier==='neutral'?'flat':'down'
  return <dialog ref={ref} className={`resolution table tier-${verdict.tier}`+(factor?' scoring':'')} style={{'--pace':factor} as CSSProperties}
  onClick={e=>{if(!(e.target as HTMLElement).closest('button,select,label,summary,details'))skip(true)}}
  onKeyDown={e=>{if(e.code==='Space'&&factor&&!(e.target instanceof HTMLElement&&e.target.closest('summary'))&&!(e.target instanceof HTMLSelectElement)&&!(e.target as HTMLElement).classList.contains('soundToggle')){e.preventDefault();skip(true)}}}
  aria-labelledby="reportTitle" onCancel={e=>{e.preventDefault();finish()}}>
  <div className="felt reportBody" tabIndex={0} aria-label="Campaign Details">
   <div className="mast">
    <span className="verdictRibbon" data-tone={ribbon}>{verdict.label}</span>
    <small className="kicker">Campaign Dispatch{archived?' · Archive':''} · {fullDate(entry.date)} · {daily?countdown(turn):'Turn '+turn}</small>
   </div>
   <h2 id="reportTitle">{story.headline}</h2>
   <p className="subhead">{story.subhead}</p>
   {verdict.tier==='darkred'&&<div className="disasterAlert" role="note">Special bulletin · Heavy losses across the electorate after a costly misstep.</div>}

   <div key={run} className={'reportCards fan'+(a.pair.name?' hasCombo':'')} data-tier={a.now?.paid.tier||(a.pair.name?2:undefined)}>
    {a.pair.name&&comboState!=='pending'&&<svg className="comboArc" viewBox="0 0 360 46" aria-hidden="true">
     {slots[0]&&slots[1]&&<path d="M 54 34 Q 117 6 180 28"/>}
     {slots[1]&&slots[2]&&<path d="M 180 28 Q 243 6 306 34"/>}
     {slots[0]&&!slots[1]&&slots[2]&&<path d="M 54 34 Q 180 2 306 34"/>}
    </svg>}
    {cards.map((c,k)=>{
     const cardState=stateOf('card-'+k)
     const inCombo=slots[k]&&comboState!=='pending'
     return <div key={c.id} className={`reportCard cardStep state-${cardState}`+(inCombo?' in-combo':'')+(slots[k]&&comboState==='firing'?' combo-firing':'')}>
      <span className="reachChip" data-tone={'card'+k}>{signed(c.reach)}</span>
      <div className="frame" data-row={k} data-tier="common" data-tilt={[-3,0,3][k]}>
       <PlayCard row={k} id={c.id} name={c.name.replace(/ \(.*\)$/,'')} cost={c.cost} reach={c.reach} tag={tagName(c)} rules={[]} site=" "/><span className="sheen"/><span className="glare"/>
      </div>
     </div>
    })}
    {a.pair.name&&<div className="comboShelf" data-state={comboState}>
     <span className="comboTag" data-state={comboState}>★ {a.pair.name}{a.now?' · x'+a.now.paid.tier:' combo '+(a.convert?'· +10 Support':a.pair.boost?'+'+a.pair.boost:'')}</span>
     {a.now&&<div className="comboPops">{comboBadges(cards,a.now.paid,false,entry.success).map((b,k)=>(
      <span key={b.key} className="comboPop" data-kind={b.kind} style={{'--k':k} as CSSProperties}>
       <ModIcon of={b.kind==='calm'?'pressure':b.kind==='pp'?'power':b.kind==='stamina'?'stamina':b.kind==='unity'?'unity':b.kind==='support'?'support':b.kind==='shield'?'risk':'reach'}/>
       {b.label}
      </span>
     ))}</div>}
    </div>}
   </div>

   <section className="tally" aria-labelledby="tallyTitle">
    <header>
     <h3 id="tallyTitle">How Today Added Up</h3>
     <b className={`runningReach ${shownReach>0?'pos':shownReach<0?'neg':''}`}><ModIcon of="reach"/>{currentStep?'Reach so far':'Net Reach'} {signed(shownReach)}</b>
    </header>
    <p className="sentence" data-on={pollStarted||undefined}>{book.sentence}</p>
    <div className="lanes" aria-hidden="true">
     <span className="laneName">Won</span><div className="track">{book.won.map(seg)}{book.net<0&&gap}</div><b className="laneTotal up">+{book.gained}</b>
     <span className="laneName">Lost</span><div className="track">{book.lost.map(seg)}{book.net>0&&gap}</div><b className="laneTotal down">{signed(-book.given)}</b>
    </div>
    <div className="legend">
     <ul aria-label="Won">{book.won.map(row)}</ul>
     <ul aria-label="Lost">{book.lost.map(row)}</ul>
    </div>
    {book.hint&&<p className="hint" data-on={pollStarted||undefined}>{book.hint}</p>}
    <div className="netRow" data-on={pollStarted||undefined}>
     <span>Net reach <b>{signed(book.net)}</b></span>
     <span>{mine.adj} primary in {seat} <b>{pts(total)} pts</b></span>
    </div>
    {book.notes.length>0&&<p className="notes">{book.notes.join(' · ')}</p>}
   </section>

   {!!entry.receipts?.length&&pollStarted&&<section className="onTheMap"><h3>On the Map</h3><Receipts of={entry.receipts}/></section>}
   <h3 className="papersHead">Also Today</h3>
   {pollStarted&&<Summary last={turn===DAYS} report={entry.effects} animate={!!factor}/>}
   {showcases.length>0&&<div className="abilityStage betaAbilityStage cmp" aria-label="Triggered Politician Cards">
    {showcases.map(card=><TradingCardActivation key={card.key} card={card} state={stateOf(card.key)} seat={seat} nominee={nominee} leader={leader}/>)}
   </div>}
   {milestones.length>0&&<div className={`milestoneList state-${consequenceState}`} aria-label="Campaign Milestones">
    {milestones.map(m=><div key={m.id} className={`milestoneCard tone-${m.tone}`} data-milestone={m.id}>
     <div className="milestoneHead"><span className="milestoneIcon" aria-hidden="true">{m.tone==='bad'?'⚑':'★'}</span><small>{m.badge}</small></div>
     <b>{m.title}</b><p>{m.detail}</p>
    </div>)}
   </div>}
   {leader&&<SwingMap before={before} after={result} flips={national.flips} party="ALP" focus={seat} revealed={pollStarted}/>}
   {leader&&<details className="nationalReport">
    <summary>National Report · {national.flips.length} {national.flips.length===1?'seat changes':'seats change'} hands</summary>
    {national.headline&&<><div className="nationalHead"><small>{national.headline.title} · Labor {pts(national.headline.points)} nationally</small></div>
    <FederalStops report={national.headline} home={seat}/></>}
    <div className="natTppRow"><span>Estimated Labor TPP</span><b>{national.tppFrom.toFixed(2)}% → {national.tppTo.toFixed(2)}%</b></div>
    {visibleFlips.length>0?<div className="seatFlips"><ul>{national.flips.map(f=><FlipRow key={f.name} flip={f}/>)}</ul></div>:<div className="noFlips">No House seats changed hands this turn.</div>}
    <div className={`govProjection proj-${national.projectionTone}`}>{national.projection}</div>
   </details>}
   <div className="costline">Stamina spent {a.cost}/{entry.stamina}{turn<DAYS?' · Next day '+a.next:''}{factor>0?' · Tap to skip':''}</div>
  </div>
  <footer>
   <div className="result" aria-live="off">
    <Meter from={old} to={now} factor={factor} startMs={timeline.pollAtMs} durationMs={timeline.pollDurationMs}/>
    <div>
     <span>{entry.applied&&<>Primary <em className={primaryShift>0?'up':primaryShift<0?'down':'flat'}>{primaryShift>0?'▲':primaryShift<0?'▼':'—'} {Math.abs(primaryShift).toFixed(2)}</em> · </>}<em className={shift>0?'up':shift<0?'down':'flat'}>{arrow} {Math.abs(shift/100).toFixed(2)}</em> after preferences, was {old.toFixed(2)}%</span>
     <span><b className={`seatColumn ${column.flipped?'flipped':''}`}>{deskStatus}</b> · Labor {national.labor.to} seats ({seatDelta(national.labor.delta)})<span className="wide">, {result.government?result.names[result.government]+' majority':turn===DAYS?'hung parliament':'no majority'}</span></span>
    </div>
   </div>
   {controls}
   <button className="advance" autoFocus onClick={finish}>{next} →</button>
  </footer>
  </dialog>
 }

 return <dialog ref={ref} className={`resolution tier-${verdict.tier}`+(factor?' scoring':'')} style={{'--pace':factor} as CSSProperties}
 onClick={e=>{if(!(e.target as HTMLElement).closest('button,select,label,summary,details'))skip(true)}}
 onKeyDown={e=>{if(e.code==='Space'&&factor&&!(e.target instanceof HTMLElement&&e.target.closest('summary'))&&!(e.target instanceof HTMLSelectElement)&&!(e.target as HTMLElement).classList.contains('soundToggle')){e.preventDefault();skip(true)}}}
 aria-labelledby="reportTitle" onCancel={e=>{e.preventDefault();finish()}}>
 <div className="mast">
  <div><small className="kicker">Campaign Dispatch{archived?' · Archive':''}</small><strong>{daily?countdown(turn):'Turn '+String(turn).padStart(2,'0')+' / 20'} · {fullDate(entry.date)}</strong></div>
  <span className={`verdictPill pill-${verdict.tier}`}>{verdict.label}</span>
 </div>
 <div className="poll pinnedPoll">
  <div className="verdictBanner"><small>{seat} · {mine.name} after preferences</small>
   <span className={`pollDelta ${shift>0?'up':shift<0?'down':'flat'}`}>{arrow} {Math.abs(shift/100).toFixed(2)} pts</span>
  </div>
  <div className="pollNumbers">
   <span>{old.toFixed(2)}%</span><span className="pollArrow" aria-hidden="true">→</span>
   <Meter from={old} to={now} factor={factor} startMs={timeline.pollAtMs} durationMs={timeline.pollDurationMs}/>
   <span className={`seatColumn ${column.flipped?'flipped':''} ${column.favorable?'alp':'opp'}`}>{trial?deskStatus:column.text}</span>
  </div>
  <div className="pollTrack" aria-hidden="true">
   <i className="pollFill" style={{width:Math.max(4,Math.min(96,pollStarted?now:old))+'%',transitionDuration:factor?Math.round(timeline.pollDurationMs*factor)+'ms':'0ms'}}/>
   <i className="pollMid" title="50% threshold"/>
  </div>
  <div className="housePulse">
   <b>Labor {national.labor.to} seats ({seatDelta(national.labor.delta)})</b>
   <span>{result.government?result.names[result.government]+' majority':turn===DAYS?trial?'Hung Parliament':'Hung parliament':'No majority'}</span>
  </div>
 </div>
 <div className="paper reportBody" tabIndex={0} aria-label="Campaign Details">
 <div className="headlineLead">
  <SceneArt scene={story.scene}/>
  <div className="headlineCopy">
   <small className="eyebrow">{seat} electorate · {cards[0].name} · {story.sceneLabel}</small>
   <h2 id="reportTitle">{story.headline}</h2>
   <p className="subhead">{story.subhead}</p>
  </div>
 </div>
 {verdict.tier==='darkred'&&<div className="disasterAlert" role="note">⚑ Special bulletin · Heavy losses across the electorate after a costly campaign misstep.</div>}

 <div key={run} className={'played'+(trial?' reportCards':'')}>{cards.map((c,k)=>{
  const cardState=stateOf('card-'+k)
  const inCombo=slots[k]&&comboState!=='pending'
  const comboFiring=slots[k]&&comboState==='firing'
  if(trial)return <div key={c.id} className={`reportCard cardStep state-${cardState}`+(inCombo?' in-combo paired':'')+(comboFiring?' combo-firing':'')}><div className="frame" data-row={k} data-tier="common">
   <PlayCard row={k} id={c.id} name={c.name.replace(/ \(.*\)$/,'')} cost={c.cost} reach={c.reach} tag={tagName(c)} rules={[]} site=" "/><span className="sheen"/><span className="glare"/></div></div>
  return <div key={c.id} className={`cardStep state-${cardState}`+(inCombo?' in-combo':'')+(comboFiring?' combo-firing':'')}>
   <small>{['Venue','Diary','Crew'][k]} · {c.contested||c.id==='rival'?'contest':c.tag}{inCombo?' ★':''}</small>
   <b>{c.name}</b>
   <strong>+{c.reach}</strong>
  </div>
 })}</div>

 {showcases.length>0&&<div className="abilityStage cmp" aria-label="Triggered Politician Cards">
  {showcases.map(card=><TradingCardActivation key={card.key} card={card} state={stateOf(card.key)}/>)}
 </div>}

 <div className="tallyBar" aria-live="off">
  <span className="stepCaption">{currentStep?`Step ${currentStep.phase}/9 · ${currentStep.caption}`:'Campaign scoring breakdown'}</span>
  <b className={`runningReach ${shownReach>0?'pos':shownReach<0?'neg':''}`}>{trial&&<ModIcon of="reach"/>}{trial&&!currentStep?'Net Reach':'Reach'} {signed(shownReach)}</b>
 </div>

 {pollStarted&&<Summary last={turn===DAYS} report={entry.effects} animate={!!factor}/>}
 <details className="scoreDetails">
 <summary>Scoring breakdown <b>{pts(total)} local primary pts</b></summary>
 <div className="breakdown">
  <div className={`baseReach row-${stateOf('card-2')}`}><span>Base Campaign Reach</span><b>{mods('+'+base+' reach')}</b></div>
  {lines.map(line=>{
   const rowState=stateOf(line.key)
   return <div key={line.key} className={`line-${line.kind} row-${rowState}`+(line.art?' activation':'')}>
    <span className="lineLabel">
     <i className="mark" aria-hidden="true">{line.mark}</i>
     {line.art&&<img src={'../'+line.art.src} alt="" style={{objectPosition:line.art.pos}}/>}
     <span>{line.label}</span>
    </span>
    {line.value&&<b>{mods(line.value)}</b>}
   </div>
  })}
  <div className={`net row-${stateOf('rival')}`}>
   <span>Net campaign reach {signed(finalReach)}{a.early?' · Early Voting (×'+a.scale+')':''}</span>
   <b>{pts(total)} primary pts</b>
  </div>
 </div>

 </details>
 {milestones.length>0&&<div className={`milestoneList state-${consequenceState}`} aria-label="Campaign Milestones">
  {milestones.map(m=><div key={m.id} className={`milestoneCard tone-${m.tone}`} data-milestone={m.id}>
   <div className="milestoneHead">
    <span className="milestoneIcon" aria-hidden="true">{m.tone==='bad'?'⚑':'★'}</span>
    <small>{m.badge}</small>
   </div>
   <b>{m.title}</b>
   <p>{m.detail}</p>
  </div>)}
 </div>}

 {leader&&<SwingMap before={before} after={result} flips={national.flips} party="ALP" focus={seat} revealed={pollStarted}/>}
 {leader&&<details className="nationalReport">
  <summary>National Report · {national.flips.length} {national.flips.length===1?'seat changes':'seats change'} hands</summary>
  <div className="nationalHead">
   {national.headline&&<small>{national.headline.title} · Labor {pts(national.headline.points)} nationally{national.headline.focus?` (${pts(national.headline.bonus)} in ${national.headline.focus})`:''}</small>}
  </div>
  {national.headline&&<FederalStops report={national.headline} home={seat}/>}
  <div className="natTppRow">
   <span>Estimated Labor TPP</span>
   <b>{national.tppFrom.toFixed(2)}% → {national.tppTo.toFixed(2)}%</b>
   <em className={national.tppDelta>0?'up':national.tppDelta<0?'down':'flat'}>{natArrow} {Math.abs(national.tppDelta/100).toFixed(2)}</em>
  </div>
  <div className="natSeats">
   <div><span><i className="partySwatch p-alp" aria-hidden="true"/>Labor</span><b>{national.labor.from} → {national.labor.to}</b><em className={national.labor.delta>0?'up':national.labor.delta<0?'down':''}>{seatDelta(national.labor.delta)}</em></div>
   <div><span><i className="partySwatch p-coa" aria-hidden="true"/>Coalition</span><b>{national.coalition.from} → {national.coalition.to}</b><em className={national.coalition.delta>0?'up':national.coalition.delta<0?'down':''}>{seatDelta(national.coalition.delta)}</em></div>
   <div><span><i className="partySwatch p-xb" aria-hidden="true"/>Crossbench</span><b>{national.crossbench.from} → {national.crossbench.to}</b><em>{seatDelta(national.crossbench.delta)}</em></div>
  </div>
  {visibleFlips.length>0?<div className="seatFlips">
   <small>Seats Changing Hands ({national.flips.length})</small>
   <ul>{visibleFlips.map(f=><FlipRow key={f.name} flip={f}/>)}</ul>
   {extraFlips.length>0&&<details className="moreFlips"><summary>+{extraFlips.length} more {extraFlips.length===1?'seat':'seats'} changing hands</summary>
    <ul>{extraFlips.map(f=><FlipRow key={f.name} flip={f}/>)}</ul>
   </details>}
  </div>:<div className="noFlips">No House seats changed hands this turn.</div>}
  <div className={`govProjection proj-${national.projectionTone}`}>{national.projection}</div>
 </details>}

 <div className="costline">Stamina spent {a.cost}/{entry.stamina}{turn<DAYS?' · Next turn stamina '+a.next:''} · Poll includes national movement{factor>0?' · Click or Space to skip':''}</div>
 </div>
 <footer>
 {controls}
 <button className="advance" autoFocus onClick={finish}>{next} →</button></footer>
 </dialog>
}

export function PressResult({seat='Dickson',entry,archived=false,close}:{seat?:string,entry:TurnResult,archived?:boolean,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const finish=()=>trial?leave(ref.current,close):close()
 const [missing,failed]=useState(false)
 const [soundOn,setSoundOn]=useState(soundPref)
 const response=entry.response!
 const {card,option}=response
 const outcome=useMemo(()=>pressConsequence(response,seat),[response,seat])
 useEffect(()=>{
  ref.current?.showModal()
  ref.current?.querySelector<HTMLButtonElement>('.advance')?.focus({preventScroll:true})
  if(!archived&&soundOn)playCue(outcome.stampTone==='bad'?'risk-bad':'press',true)
 },[])
 function toggleSound(){
  const nextVal=!soundOn
  setSoundOn(nextVal)
  saveSoundPref(nextVal)
  if(nextVal)playCue('press',true)
 }
 return <dialog className="resolution dispatch pressResult" ref={ref} onCancel={e=>{e.preventDefault();finish()}} aria-labelledby="pressTitle">
 <div className="mast">
  <div><small className="kicker">Event Consequences{archived?' · Archive':''} · {fullDate(entry.date)}</small><strong>{card.title}</strong></div>
  <span className={`verdictPill ${outcome.stampTone==='good'?'pill-green':outcome.stampTone==='bad'?'pill-red':outcome.stampTone==='pledge'?'pill-gold':'pill-neutral'}`}>{outcome.stamp}</span>
 </div>
 <div className="banner">
  {!missing?<figure><img src={'../'+card.photo.src} alt={card.photo.alt} style={{objectPosition:card.photo.pos}} onError={()=>failed(true)}/><figcaption>{card.photo.credit}</figcaption></figure>:
  <div className="photoFallback" aria-hidden="true"><SceneArt scene="studio"/></div>}
 </div>
 <div className="paper">
  <div className="decisionBox">
   <small className="eyebrow">Your Decision</small>
   <b>{card.options[option].label}</b>
  </div>
  {!trial&&<div className={`checkBanner tone-${outcome.stampTone}`}>{outcome.stamp}</div>}
  <h2 id="pressTitle">{outcome.headline}</h2>
  <p className="subhead">{outcome.summary}</p>
  <div className="breakdown consequenceList">
   {outcome.deltas.map(d=><div key={d.label} className={d.dir==='up'?'line-good':d.dir==='down'?'line-bad':'line-info'}>
    <span className="lineLabel">
     <i className="mark" aria-hidden="true">{d.dir==='up'?'▲':d.dir==='down'?'▼':'•'}</i>
     <span>{d.label}</span>
    </span>
    {d.value&&<b>{mods(d.value)}</b>}
   </div>)}
  </div>
  {outcome.commitmentNote&&<div className="commitmentCard" role="note">
   <strong>⚑ New commitment created</strong>
   <p>{outcome.commitmentNote}</p>
  </div>}
 </div>
 <footer>
  <div className="footerControls">
   <button type="button" className="soundToggle" aria-pressed={soundOn} onClick={toggleSound}>Sound: {soundOn?'On':'Off'}</button>
   <span className="footerNote">{archived?'Archived event record':`${seat} · Consequences applied`}</span>
  </div>
  <button className="advance" onClick={finish}>{archived?'Close':'Continue'} →</button>
 </footer>
 </dialog>
}
