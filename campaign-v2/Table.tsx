import {Budget,PinLabel,RowLimit,RowPicker} from './HandTools'
import {CardFace} from './CardFace'
import {Decisions} from './Decisions'
import {localHand,localChoices,type Action} from './localDecisions'
import {applySwap,hearingSwap} from './hand'
import {previewEffects,hearing} from './campaignEffects'
import {Preview,Summary} from './EffectSummary'
import {Resources,trial} from './Resources'
import {redrawPrice} from './politicalPower'
import {Compare} from './Compare'
import {compare,nextHand,outlook} from './compare'
import {BoardViews} from './BoardViews'
import {playCue,soundPref} from './sound'
import {Resolution,PressResult} from './Resolution'
import {classifyTurn,turnTotal,comboSlots} from './verdict'
import {turnStory} from './headlines'
import {house,scenarios,type Scenario,type Round} from './house'
import {nationalTrail} from './national'
import {HouseBoard} from './HouseBoard'
import {useHandMotion} from './motion'
import {useMemo} from 'react'
import {eligible,homes,progress,recordSeat,type SeatName} from './progress'
import {localTraits,nominees,type Nominee} from './nominees'
import {tactic} from './rival'
import {useState,useEffect} from 'react'
import {leaders,calendar,type Leader} from './calendar'
import {Leaders,slot} from './Leaders'
import {organiserSites,effects,assess,begin as start,commit,play,reply,type CardSave} from './cardRun'
import {type Pick3,type Card,type Keep,isForum,atRival,holdBlock,combinations,combo,cost} from './hand'
import {Dispatch} from './Campaign'
import {d,parties,venues} from './Local'
import {primary} from './game'
import {briefing,pts} from './trail'
import {imageOf,results} from './data'
import Atlas from './Atlas'
import './table.css'


function begin(seed:number,leader?:Leader,nominee?:Nominee):CardSave{
 const save=start(seed,leader,nominee)
 return trial&&leader?{...save,experiment:true}:save
}
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const locations=(seat:SeatName)=>seat==='Dickson'?venues.filter(n=>!n.includes('Brisbane City')):results(seat).b.filter(b=>b[4]===1&&b[0]!=null&&b[1]!=null).map(b=>b[5]).sort()
function load(scenario:Scenario,seat:SeatName,leader?:Leader,nominee?:Nominee):CardSave|null{
 try{
  const raw=localStorage.getItem(slot(leader,nominee,seat,scenario))
  if(!raw)return begin(random(),leader,nominee)
  const save=JSON.parse(raw)
  if(save.leader!==leader||save.nominee!==nominee)return null
  play(save,locations(seat))
  return save
 }catch{return null}
}
const abilityHints:Record<string,string>={
 forum:'Keep a hearing or promise a return.',
 rally:'−10 Unity. +10 Support on success.',
 listen:'Keep a hearing or recover 10 low Support.',
 prep:'After mobilisation, restore 10 Unity.',
 mentors:'Contest the rival for +10 Unity. No repeats.',
 blitz:'−10 Unity. Prevent new rival pressure.'
}
const marks=['M12 22S4 13 4 9a8 8 0 1116 0c0 4-8 13-8 13ZM15 9a3 3 0 11-6 0 3 3 0 016 0Z','M4 5H20V21H4ZM4 10H20M8 2V7M16 2V7M8 14H16M8 17H13','M14 8a4 4 0 11-8 0 4 4 0 018 0ZM2 21a8 8 0 0116 0M17 4q6 4 0 8M18 14q4 2 4 7']
export function Table({initial,back}:{initial:string,back:()=>void}){
 const [scenario,setScenario]=useState<Scenario>('tight')
 const [seat,setSeat]=useState<SeatName>(Object.hasOwn(homes,initial)?initial as SeatName:'Dickson')
 const [nominee,setNominee]=useState<Nominee>()
 const [id,choose]=useState<Leader|'old'|null>(null)
 if(!id)return <Leaders scenario={scenario} setScenario={setScenario} seat={seat} change={setSeat} open={(id,n)=>{
  if(id==='old')setSeat('Dickson')
  else if(!n||!eligible(progress(localStorage),seat,n,id))return
  setNominee(n);choose(id);window.scrollTo(0,0)
 }} back={back}/>
 return <Session scenario={scenario} seat={seat} key={id} nominee={nominee} leader={id==='old'?undefined:id} back={()=>choose(null)}/>
}
function Session({scenario,seat,leader,nominee,back}:{scenario:Scenario,seat:SeatName,nominee?:Nominee,leader?:Leader,back:()=>void}){
 const [fresh]=useState(()=>{
  try{return !localStorage.getItem(slot(leader,nominee,seat,scenario))}catch{return false}
 })
 const [save,set]=useState(()=>load(scenario,seat,leader,nominee))
 const [error,warn]=useState(false)
 useEffect(()=>{
  if(save)try{localStorage.setItem(slot(leader,nominee,seat,scenario),JSON.stringify(save));warn(false)}catch{warn(true)}
 },[save])
 if(!save)return <section>Could not read this campaign. <button onClick={()=>set(begin(random(),leader,nominee))}>Replace with a new game</button><button onClick={back}>Back</button></section>
 return <Board fresh={fresh} scenario={scenario} seat={seat} save={save} record={set} back={back} error={error}/>
}
function Board({fresh,scenario,seat,save,record,back,error}:{fresh:boolean,scenario:Scenario,seat:SeatName,save:CardSave,record:(s:CardSave)=>void,back:()=>void,error:boolean}){
 const sites=locations(seat)
 const [unlockFailed,failUnlock]=useState(false)
 const [pins,pin]=useState<number[]>([-1,-1,-1])
 const [selection,select]=useState<number[]>([-1,-1,-1])
 const [inspected,inspect]=useState(-1)
 const [booth,locate]=useState(-1)
 const [focus,zoom]=useState(0)
 const [archive,setArchive]=useState<{turn:number,kind:'turn'|'press'}|null>(null)
 const [undo,setUndo]=useState<()=>void>()
 function snapshot(){
  if(pp)setUndo(()=>()=>{
   select(selection);pin(pins);locate(booth);setTrade(trade);setPledge(pledge);setSwap(swap);setUndo(undefined)
  })
 }
 const [trade,setTrade]=useState(false)
 const [pledge,setPledge]=useState(false)
 const [swap,setSwap]=useState(false)
 const {g,due,pp,previous,current:dealt,stamina,promise,journal,pending,history}=play(save,sites)
 const canSwap=!!pp&&!!dealt&&!!hearingSwap(dealt)
 const rawHand=dealt&&canSwap&&swap?applySwap(dealt,true):dealt
 const adjusted=rawHand?localHand(rawHand,g.tracks,g.orders.length+1,save.seed,previous,selection,save.queued):null
 const current=adjusted?.hand
 const selected=current?.map((row,k)=>row[selection[k]])
 const targets=pp&&selected?.every(Boolean)?organiserSites(g,selected as Pick3,current?.[0][pins[0]]?.name):[]
 const choices=pp&&current?[...(adjusted?.offers??[]),...localChoices(pp,g.tracks,g.orders.length+1,g.rivalPressure,current[1][selection[1]],current[0][selection[0]]?.name===briefing(g).target,targets.length>0)]:[]
 const queued=choices.find(c=>c.id===save.queued)
 if(queued?.id==='organisers'&&!targets.includes(save.target??''))queued.reason='Choose a valid booth or undo'
 const queue=(queued?:Action,target?:string)=>{setUndo(undefined);setTrade(false);record({...save,queued,target})}
 const canRedraw=save.queued!=='host'&&save.queued!=='relief'&&g.power-(queued?.cost??0)>=(pp?redrawPrice:1)
 const redrawCost=pp?redrawPrice:1
 const dates=calendar(save),leader=save.leader,nominee=save.nominee
 const i=g.orders.length,done=i===dates.length,last=i===dates.length-1
 const [resumed,setResumed]=useState(!!save.review)
 const [dealNumber,dealNext]=useState(fresh&&leader?1:0)
 function reveal(){dealNext(n=>n+1)}
 function closeReview(){
  setResumed(false)
  if(current&&!pending&&!done)reveal()
  record({...save,review:undefined})
 }
 const rival=leader&&current?tactic(g):null
 const picked=(selected??[]).filter(Boolean) as Card[]
 const all=picked.length===3?picked as Pick3:null
 const canPledge=!!pp&&!due&&i<18&&all?.[1].id==='forum'
 const followup=pp&&all?hearing(i+1,due,all[1],canPledge&&pledge):undefined
 const canTrade=!!pp&&!!due&&g.tracks.support<90&&!!all&&combo(all).name==='Packed hall'
 const convert=canTrade&&trade
 const a=all?assess(g,all,previous,save.queued,convert):null
 const {plans,pace}=useHandMotion(dealNumber,leader&&a?.pair.name?all:null)
 const keep:Keep=pins.map((slot,k)=>{
  const c=current?.[k][slot]
  return c?{slot,id:c.id,name:c.name}:null
 })
 const projection=pp&&all?previewEffects(g.tracks,all,previous,followup,save.queued,false,convert):null
 const tomorrow=nextHand(pp?g.tracks:undefined,projection,!!a&&a.odds<100,keep.map(Boolean)),held=tomorrow.held
 const replaceable=(c:Card)=>!c.carried&&!atRival(c)
 const redrawCount=current?.flat().filter(replaceable).length??0
 const suggestions=new Map<Card,ReturnType<typeof combo>>()
 if(leader&&current&&picked.length){
  for(const p of combinations(current)){
   const pair=combo(p)
   if(!pair.name||cost(p)-Number(leader==='anthony_albanese'&&!p[2].meeting&&p[2].id==='volunteers')>stamina)continue
   const slots=comboSlots(p)
   p.forEach((c,k)=>{
    if(!slots[k]||!p.some((other,n)=>n!==k&&slots[n]&&picked.includes(other)))return
    if(p.some((other,n)=>n!==k&&selection[n]>=0&&current[n][selection[n]]!==other))return
    if(pair.boost>(suggestions.get(c)?.boost??0))suggestions.set(c,pair)
   })
  }
 }
 const price=(c:Card)=>c.cost-Number(leader==='anthony_albanese'&&!c.meeting&&c.id==='volunteers')
 const spent=a?.cost??picked.reduce((s,c)=>s+price(c),0)
 const over=spent>stamina
 const swaps=leader&&current&&all?compare(current,all,stamina,last,plan=>{
  const isBase=plan===all
  const converted=isBase&&convert
  const t=assess(g,plan,previous,save.queued,converted)
  const future=hearing(i+1,due,plan[1],canPledge&&pledge&&plan[1]===all[1])
  const blocked=all.some((c,k)=>c.original&&plan[k]!==c)||
   save.queued==='radio'&&(t.covered||plan[1].tag!=='media')||
   save.queued==='organisers'&&!organiserSites(g,plan,keep[0]?.name).includes(save.target??'')
  const details=pp?[t.local.note,t.trait.note,t.pair.name,queued?.name,future.note,
   convert&&!isBase&&'Resets conversion',outlook(previewEffects(g.tracks,plan,previous,future,save.queued,false,converted),100-t.odds,last)].filter(Boolean):[]
  return {spent:t.cost,risk:100-t.odds,next:t.next,combo:t.pair.name,gain:t.swing(true),loss:t.swing(false),
   block:blocked?'Undo decision first':'',
   context:[t.covered?'Contested':'Unopposed',promise&&(isForum(plan[1])?'Hearing kept':'Promise broken'),...details,'Before events'].filter(Boolean).join(' · ')}
 },pp?pins:undefined):null
 const federal=useMemo(()=>{
  if(!leader)return null
  const {reports,swing,upcoming}=nationalTrail(save.seed,i,d,window.ENGINE.count,scenario)
  return {reports,upcoming,result:house(d,window.ENGINE.count,seat,g.shift/100,swing,scenario)}
 },[scenario,leader,seat,g.shift,save.seed,i])
 const result=federal?.result
 const archivedResult=useMemo(()=>{
  if(!leader||!archive||archive.kind!=='turn'||!history[archive.turn-1])return null
  const entry=history[archive.turn-1]
  return house(d,window.ENGINE.count,seat,entry.finish/100,nationalTrail(save.seed,archive.turn,d,window.ENGINE.count,scenario).swing,scenario)
 },[archive,history,leader,save.seed,scenario,seat])
 const local=result?.local
 const trace:Round[]=local?.trace??[]
 const classic=local?null:window.ENGINE.count(primary(g),1,1,d,{coaON:d.coaON,dLG:0,dCoa:0},false,8,trace)
 const alp=local?local.trace.at(-1)!.t[0]:classic!.t[0]
 const won=local?local.winner==='ALP':alp>classic!.t[1]
 const pair=local&&result?[local.winner,local.runner].map((id,k)=>result.names[id]+' '+(50+(k?-1:1)*local.margin).toFixed(2)+'%').join(' · '):'Labor '+alp.toFixed(2)+'% · Coalition '+classic!.t[1].toFixed(2)+'%'
 const earned=!trial&&done&&won&&nominee===homes[seat]
 useEffect(()=>{
  if(earned&&nominee)try{recordSeat(localStorage,seat,nominee,true)}catch{failUnlock(true)}
 },[earned,seat,nominee])
 function choose(k:number,j:number){
  snapshot()
  setTrade(false)
  if(k===1)setPledge(false)
  if(k===0)inspect(-1)
  if(!current)return
  if(leader&&selection[k]!==j)playCue(suggestions.has(current[k][j])?'combo':(['card-0','card-1','card-2'] as const)[k],soundPref())
  pin(prior=>prior.map((x,row)=>row===k&&x===j?-1:x))
  select(prior=>prior.map((x,row)=>row===k?j:x))
  if(k===0)locate(results(seat).b.findIndex(b=>b[5]===current[0][j].name))
 }
 function redraw(){
  setUndo(undefined)
  setTrade(false)
  inspect(-1)
  if(!current||save.redraw||!canRedraw)return
  if(!leader){reset({...save,redraw:true});return}
  const retained=selection.map((j,k)=>j>=0&&!replaceable(current[k][j])?j:-1)
  if(retained[0]<0)locate(-1)
  reveal()
  setPledge(false)
  select(retained)
  pin([-1,-1,-1])
  record({...save,redraw:true})
 }
 function reset(s:CardSave){
  setTrade(false)
  setUndo(undefined)
  setPledge(false)
  setSwap(false)
  inspect(-1)
  if(s.leader&&!s.orders.length)reveal()
  pin([-1,-1,-1])
  setArchive(null);select([-1,-1,-1]);locate(-1);zoom(f=>f+1);record(s)
 }
 const summary=!a?'Choose one card from each row':over?'Over budget by '+(spent-stamina):[
  save.queued==='radio'?'Radio · +8 risk':'',a.scrutiny?'Low support · +8 risk':'',a.local.note,a.reaction,a.trait.note,convert?'Packed hall · +10 Support':a.pair.name?a.pair.name+' +'+a.pair.boost+' reach':'Mixed plan',a.pair.discount?'−1 cost':'',a.matched?'Issue bonus':'',a.repeat?'Repeat penalty':'',
  a.covered?'Rival contested':'Rival unopposed',leader&&!last&&save.queued!=='radio'?'Next rival penalty '+(a.nextPressure?'−'+a.nextPressure:'0'):''
 ].filter(Boolean).join(' · ')
 return <div className={'tabletop'+(leader&&current?' liveBoard':'')}>
 <div className="strip">
 <button onClick={back}>‹ Cards</button>
 <b>{done?'Election night':dates[i]+' 2028 · Turn '+(i+1)+'/'+dates.length}</b>
 {pp&&current&&<Decisions targets={targets} choices={choices} balance={pp.balance} queued={save.queued} queue={queue}/>}
 {pp?<Resources tracks={g.tracks} pp={pp} done={done}/>:<span>Power <b>{g.power}</b></span>}
 <span>{seat} · Labor <b>{alp.toFixed(2)}%</b> {done?'final':'estimate'}</span>
 </div>
 {federal&&<HouseBoard {...federal} done={done}/>}
 {error&&<p role="alert">Storage unavailable. This game is in memory only.</p>}
 {save.review==='press'&&history[i-1]?.response?<PressResult seat={seat} entry={history[i-1]} close={closeReview}/>:
 save.review==='turn'&&result&&history.length>0?<Resolution resumed={resumed} nominee={nominee} leader={leader} turn={i} scenario={scenario} seed={save.seed} result={result} entry={history[i-1]} next={pending?'Answer the press':done?'Election night':'Next turn'} close={closeReview}/>:
 pending?<Dispatch seat={seat} card={pending} date={dates[i-1]} respond={n=>reset({...reply(save,sites,n),review:leader?'press':undefined})}/>:
 archive?.kind==='press'&&history[archive.turn-1]?.response?<PressResult archived seat={seat} entry={history[archive.turn-1]} close={()=>setArchive(null)}/>:
 archive?.kind==='turn'&&archivedResult&&history[archive.turn-1]?<Resolution archived nominee={nominee} leader={leader} turn={archive.turn} scenario={scenario} seed={save.seed} result={archivedResult} entry={history[archive.turn-1]} next="Close dispatch" close={()=>setArchive(null)}/>:null}
 {leader&&current&&<BoardViews key={i}/>}
 <div className="board" data-venue={selection[0]}>
 <div ref={plans} className="plans" data-motion={leader&&pace?true:undefined}>
 {current&&<>
 <div className="bank">{pp?<Budget total={stamina} spent={spent} last={last} next={a?.next} undo={undo}/>:<><div><small>Stamina</small> <strong>{stamina-spent}</strong> / {stamina}</div>
 <div className="pips">{Array.from({length:stamina},(_,n)=><i key={n} className={n<stamina-spent?'lit':''}/>)}</div>
 <b>{last?'Final turn':'Next turn '+(a?a.next:'—')}</b></>}</div>
 <div className={leader?"agenda localAgenda morning":"morning"}>
 <b>{briefing(g).headline} {leader&&('· +9 '+(briefing(g).issue?'media':'local'))}</b>
 {due>0&&<b>Hearing by turn {due} · Forum or Listening session</b>}
 <button className="redraw" disabled={save.redraw||!canRedraw} onClick={redraw}>{save.redraw?'Redrawn':'Redraw '+(leader?redrawCount+' ':'')+'· '+redrawCost+(pp?' PP':' power')+(pp&&held?' · clears pins':'')}</button></div>
 {!leader&&<>  <div className="localEvents">
 {rival&&<div className="rivalNotice"><b>{rival.name} · Pressure −{g.rivalPressure}</b> {rival.hint}</div>}
 {promise&&<div className="due">{promise} · {all?(isForum(all[1])?'Hearing kept +0.09':'Promise broken −0.28'):'Choose a forum or listening session this turn.'}</div>}
 </div>
</>}
 {pp&&<RowPicker key={i} selected={selection} pins={pins} counts={current.map(row=>row.length)}/>}
 {current.map((row,k)=><div key={k} className={'suit s'+k}>
 {pp&&k>0&&row.length<3&&<RowLimit tracks={g.tracks} row={k} count={row.length} last={last} swapped={swap}
  swap={k===1&&canSwap?()=>{snapshot();setTrade(false);setSwap(!swap);select(prior=>prior.map((x,n)=>n===1?0:x))}:undefined}/>}
 <div className="suitname"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d={marks[k]}/></svg><small>{['Venue','Diary','Crew'][k]}</small></div>
 {row.map((c,j)=>{
 const selected=selection[k]===j,pinned=pins[k]===j
 const reason=holdBlock(c,i)
 const pair=suggestions.get(c)
 return <div key={c.id} data-fresh={!c.carried&&(!save.redraw||replaceable(c))?true:undefined} className={'handSlot'+(pinned?' pinned':'')+(c.carried?' carried':'')+(pair?' linked':'')}>
 <button data-card={c.id} data-swap={swaps?.options.find(o=>o.id===c.id)?.changes} aria-pressed={selection[k]===j} onClick={()=>choose(k,j)}>
 {pp?<> <CardFace card={c} row={k} slot={j} last={last} previous={previous} selected={selected} price={price(c)} seat={seat} turn={i+1}/>
 {pair&&(!selected||all)&&<span className="linkHint">★ {all&&selected?'':'Possible · '}{pair.name} +{selected&&convert?'10 Support':pair.boost}{pair.discount?' / −1 cost':''}</span>}</>:<>
 <span className="edge"><span className="coin" aria-label={price(c)+' stamina'}>{price(c)}</span>
 <span>{atRival(c)?'⚑ Rival':c.tag}</span>
 {selection[k]===j&&<b>✓</b>}</span>
 <b>{k===0?(j+1)+' · ':''}{c.name}</b><span className="hint">{pp&&!c.meeting&&!(c.id==='forum'&&i>=18)?abilityHints[c.id]??c.text:c.text}</span>
 {pair&&(!selected||all)&&<span className="linkHint">★ {all&&selected?'':'Possible · '}{pair.name} +{selected&&convert?'10 Support':pair.boost}{pair.discount?' / −1 cost':''}</span>}
 {c.relief&&<b>Emergency −{c.relief} stamina</b>}
 <strong className="reach">{c.reach} reach{price(c)<c.cost?' · −1 cost':''}</strong>
 {c.next!==0&&!last&&<span className={c.next>0?'positive':'negative'}>{c.next>0?'+':''}{c.next} next turn</span>}
  </>}
 </button>
 {leader&&(!last||c.carried)&&(reason||selected?
 <span className="pinState">{c.swap?'Swapped in':c.carried?'Kept · use now':selected?'Playing':reason}</span>:
 <button className="holdButton" aria-label={(pinned?'Release ':pp?'Pin for tomorrow · ':'Keep ')+c.name} aria-pressed={pinned}
 onClick={()=>{
  snapshot()
  playCue(pinned?'release':'pin',soundPref())
  pin(old=>old.map((x,n)=>n===k?(x===j?-1:j):x))
 }}>
 {pp?<PinLabel pinned={pinned}/>:pinned?'Keeping':'Keep'}</button>)}
 </div>})}</div>)}
 <div className={'resolve'+(over?' over':'')} aria-live="polite">
 <div>{leader&&!last&&<div className="pinCount">{held} {pp?'pinned':'kept'} · {tomorrow.fresh} {pp?'fresh':'new'} next turn{tomorrow.notes.map(note=>' · '+note).join('')}</div>}<b>{summary}{swaps?.fix&&' · Try '+swaps.fix.name+' for '+swaps.fix.from}</b><div>{a&&!over?((a.odds<100?a.odds+'% for '+pts(a.swing(true))+' / risk '+pts(a.swing(false)):pts(a.swing(true)))+' pts before events'): 'Unused stamina expires each turn.'}</div>
 {queued&&<div><strong>{queued.name} {save.target} · {'price' in queued?queued.price:queued.cost+' PP'} reserved</strong> {queued.reason||queued.detail} <button onClick={()=>queue()}>Undo</button></div>}
 {canTrade&&<label><input type="checkbox" checked={trade} onChange={e=>setTrade(e.target.checked)}/> Packed hall · trade 9 reach for 10 Candidate Support. Keep the stamina discount.</label>}
 {canPledge&&<label><input type="checkbox" checked={pledge} onChange={e=>setPledge(e.target.checked)}/> Promise a hearing by turn {i+3} · +10 Support if kept, −10 if missed</label>}
 {pp&&a&&all&&!over&&<Preview convert={convert} action={save.queued} hearingEffect={followup} tracks={g.tracks} cards={all} previous={previous} risk={a.odds<100}/>}</div>
 <button disabled={!all||over||!!queued?.reason} onClick={()=>{if(all&&!over&&!queued?.reason)reset({...commit(save,all,held?keep:undefined,canPledge&&pledge,convert),review:leader?'turn':undefined})}}>{last?'Count votes':'End turn'} →</button>
 {swaps&&<Compare data={swaps} apply={choose}/>}
 </div></>}
 {done&&<div className="outcome"><small>{seat} · 29 April 2028</small><h1>{won?'Seat retained':'Seat lost'}</h1>
 <h2>{pair}</h2>
 {trial&&done&&<p>Playtest results do not grant collection unlocks.</p>}
 {earned&&<p role="status">{unlockFailed?'Could not save this unlock.':nominees[nominee].name+' is now available as a candidate in every seat.'}</p>}
 <h3>First preferences</h3>{local&&result?Object.entries(local.primary).sort((a,b)=>b[1]-a[1]).map(([id,v])=><div key={id}>{result.names[id]} · {v.toFixed(2)}%</div>):trace[0].t.slice(0,5).map((n,j)=><div key={j}>{parties[j]} · {n.toFixed(2)}%</div>)}
 <h3>Preference count</h3>{trace.slice(1).filter(t=>trace[0].t[t.ex]>0).map(t=><p key={t.ex}>{local&&result?result.names[local.codes[t.ex]]:parties[t.ex]} excluded · Labor {t.t[0].toFixed(2)}%</p>)}
 <button onClick={()=>reset(begin(random(),leader,nominee))}>New campaign</button>
 <button onClick={()=>reset({...begin(save.seed,leader,nominee),revision:save.revision})}>Replay seed {save.seed}</button></div>}
 </div>
 <div className="intel">
 <div className="boardNotes">
 <div className="hero"><img src={nominee?'../'+nominees[nominee].art.src:imageOf('Ali France')} alt=""/><div><small>ALP · Defend {seat}</small><h2>{nominee?nominees[nominee].name:'Ali France'}</h2>{leader?scenarios[scenario].title:'Local campaign'} · Fictional 2028</div></div>
 {nominee&&<details className="localRole"><summary>Candidate · {localTraits[nominee][0]} / {localTraits[nominee][2]}</summary>
 <p>{localTraits[nominee][1]} {localTraits[nominee][3]}</p>
 {nominee!=='ali_france'&&nominee!==leader&&<p>Inactive leadership traits · {leaders[nominee].strength} / {leaders[nominee].liability}. Only the selected party leader supplies these effects.</p>}
 {nominee===leader&&<p>You hold both roles. Your local and leadership traits are active.</p>}</details>}
 {leader&&<details className="activeLeader"><summary><img src={'../'+leaders[leader].art.src} alt="" style={{objectPosition:leaders[leader].art.pos}}/><span>Party leader<br/><b>{leaders[leader].name}</b></span></summary>
 <p>{leaders[leader].strength} · {effects[leader][0]}</p>
 <p>{leaders[leader].liability} · {effects[leader][1]}</p></details>}
 {g.log.length>0&&<div className="report"><div className="reportHead"><small>Last turn</small>
 {leader&&history.length>0&&<span className="journalActions">
  <button type="button" onClick={()=>setArchive({turn:history.length,kind:'turn'})}>View dispatch</button>
  {history.at(-1)?.response&&<button type="button" onClick={()=>setArchive({turn:history.length,kind:'press'})}>Press outcome</button>}
 </span>}</div>
 <div>{g.log.at(-1)}</div>
 {journal.filter(m=>m.startsWith(dates[i-1]+' ·')).map(m=><div key={m}>{m}</div>)}</div>}
 <details><summary>Rules & combinations</summary><p>Win over 50% after preferences. Stamina resets to 10 plus last turn’s effects, capped at 7–15. Redraw once per turn for {redrawCost} political power. Some press replies earn more power.</p>
 {leader&&<p>Pressure grows by 4 after an unanswered stop, up to 12. Challenge at the rival stop with a non-rest diary to clear it next turn. Keep one unused card per row for free. Each replaces one new draw. Use it next turn or lose it. Redrawing protects carried cards and the rival location but clears new pins. A rival visiting a kept venue adds contest risk without changing its cost or combos.</p>}
 {leader&&<p>Two local or two media diary cards in a row give the rival a 70% chance to target that approach next turn. Redrawing keeps their tactic. Reach affects the swing before risk and early voting.</p>}
 <p>Match local or media tags across diary and crew for a boost. Three matching local or media cards also save 1 stamina. Rival + forum + volunteers gives the strongest boost. Contests and media can backfire. Media crews reduce risk.</p>
 {leader&&<p>Special pairs replace the usual combo. Try station + greetings, town hall + hearing, TV studio + late debate, office + letters or photo opportunity + camera operator. Each saves 1 stamina and adds 9–11 reach.</p>}
 <p>Repeating a diary card loses impact. Cards that change stamina sit out the next turn. Early voting cuts the final {leader?4:2} swings by 40%. Map locations use AEC booth names. Campaign settings and effects are fictional.</p></details>
 <details className="campaignJournal"><summary>Campaign journal ({history.length}) · Seed {save.seed}</summary>
 {leader?history.slice().reverse().map((entry,rev)=>{
  const n=history.length-1-rev
  const v=classifyTurn(entry)
  const net=turnTotal(entry)
  const story=turnStory(entry,seat,nominee,leader)
  return <div key={n} className="journalEntry">
   <div className="journalTop">
    <b>Turn {n+1} · {entry.date}</b>
    <span className={`verdictPill pill-${v.tier}`}>{v.label}</span>
   </div>
   <div className="journalHeadline">{story.headline}</div>
   <div className="journalSummary">{entry.cards.map(c=>c.name).join(' · ')} · <b>{pts(net)} pts</b></div>
   <Summary last={n===19} report={entry.effects}/>
   {journal.filter(j=>j.startsWith(dates[n]+' ·')).map(j=><div key={j} className="journalNote">{j}</div>)}
   <div className="journalActions">
    <button type="button" onClick={()=>setArchive({turn:n+1,kind:'turn'})}>Open dispatch</button>
    {entry.response&&<button type="button" onClick={()=>setArchive({turn:n+1,kind:'press'})}>Open press report</button>}
   </div>
  </div>
 }):g.log.map((m,n)=><div key={n}><p>{m}</p>{journal.filter(j=>j.startsWith(dates[n]+' ·')).map(j=><p key={j}>{j}</p>)}</div>)}
 </details>
 </div>
 <div className="mapColumn">
 {leader&&current&&<>  <div className="localEvents">
 {rival&&<div className="rivalNotice"><b>{rival.name} · Pressure −{g.rivalPressure}</b> {rival.hint}</div>}
 {promise&&<div className="due">{promise} · {all?(isForum(all[1])?'Hearing kept +0.09':'Promise broken −0.28'):'Choose a forum or listening session this turn.'}</div>}
 </div>
</>}
 <Atlas projection={result} final={done} stops={current?.[0].map(c=>c.name)} seat={seat} choose={()=>{locate(-1);zoom(f=>f+1)}} focus={focus} booth={booth} onPin={n=>{
  const j=current?.[0].findIndex(c=>c.name===results(seat).b[n][5])??-1
  if(j>=0&&!leader)choose(0,j)
  else {inspect(j);locate(n)}
 }}/>
 {leader&&current&&inspected>=0&&<div className="inspection"><b>{current[0][inspected].name}</b>
 <button onClick={()=>choose(0,inspected)}>{pins[0]===inspected?'Release pin & use':'Use this stop'}</button></div>}
 </div>
 </div></div></div>
}
