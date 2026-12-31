import {NextTag} from './DeckViewer'
import type {RowAhead} from './officeEffects'
import {Fragment,useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode,type RefObject} from 'react'
import {labels,nextSlotAt,type Attributes} from './attributes'
import {CardTab,HandCard,Glyph,rows,type Tier} from './PlayCard'
import {launch,useDeal,useTilt} from './deskMotion'
import {Ticker} from './Ticker'
import {ModIcon,withIcons,type Modifier} from './Mod'
import {CardReader} from './CardReader'
import {MapToggle,PairSheet,Tray,useHold,usePhone,useSwipe} from './PhoneHand'
import {fromTray,toTray} from './deskMotion'
import type {Delta,PairGap,PairPlan} from './compare'
import type {Rule} from './cardRules'
import type {ComboBadge} from './newRules'

export type Spot={id:string,name:string,cost:number,reach:number,tag:string,rules:Rule[],rival?:boolean,site?:string,tier?:Tier,hint?:string,hintTier?:number,
 fresh:boolean,carried:boolean,blocked:string,swap?:string,delta?:Delta}
const Pin=()=><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 2h6l-1 6 3 4H5l3-4ZM10 12v6"/></svg>

/** One cell of stamina. It goes dark when it is spent. */
const Cell=()=><svg viewBox="0 0 20 20"><polygon points="10,1 17.800,5.500 17.800,14.500 10,19 2.200,14.500 2.200,5.500"/><path d="M11.300 4.500 6.300 11h2.900l-.9 4.500L13.700 9h-3z"/></svg>

/** Explain an empty slot where the missing card would be. */
export function RowLimit({tracks,row,count,last,swapped,swap}:{tracks:Attributes,row:number,count:number,last:boolean,swapped:boolean,swap?:()=>void}){
 const track=row===1?'support':'unity',value=tracks[track]
 return <div className="rowLimit" style={{'--from':count} as CSSProperties}>
  <b>{count} of 3<span className="srOnly"> {rows[row]} cards</span></b>
  <span><ModIcon of={labels[tracks.scope][track].split(' ')[1].toLowerCase() as Modifier}/>{labels[tracks.scope][track].split(' ')[1]} {value}%</span>
  {!last&&<span>+{nextSlotAt(value)-value} for another</span>}
  {swap&&<button type="button" className="hearingSwap" aria-pressed={swapped} onClick={swap}>{swapped?'Play the pinned card':'Swap for Listening Session'}</button>}
 </div>
}

function Row({k,cards,selected,pinned,combo,last,phone,limit,next,partners,play,pin,read,peek}:{partners:ReadonlySet<number>,phone:boolean,k:number,cards:Spot[],selected:number,pinned:number,combo:boolean,last:boolean,limit?:ReactNode,next?:ReactNode,
 play:(j:number)=>void,pin:(j:number)=>void,read:(j:number)=>void,peek:(j:number,text?:string)=>void}){
 const hold=useHold(read)
 return <section className={'suit s'+k} aria-label={rows[k]}>
  {next?<div className="suitHead"><span className="suitTag"><Glyph row={k}/>{rows[k]}{selected>=0&&<i aria-label="chosen">✓</i>}</span>{next}</div>:<span className="suitTag"><Glyph row={k}/>{rows[k]}{selected>=0&&<i aria-label="chosen">✓</i>}</span>}
  <div className="slots">
  {cards.map((c,j)=>{
   const on=selected===j,held=pinned===j,canPin=!on&&!last&&!c.carried&&!c.blocked
   return <div key={c.id+c.name} data-fresh={c.fresh||undefined} style={{'--at':j} as CSSProperties} data-at={j}
    className={'handSlot'+(on?' playing':'')+(held?' pinned':'')+(c.carried?' carried':'')+(on&&combo?' inCombo':'')} data-partner={!on&&(partners.has(j)||!!c.hint)?(c.hintTier===3?'3':'2'):undefined}>
    <div className="frame" data-row={k} data-tier={c.tier??'common'} data-rival={c.rival||c.tag==='Rival'||undefined}>
     <button type="button" data-card={c.id} aria-pressed={on} onClick={()=>play(j)} {...hold(j)}
      onPointerEnter={e=>{if(e.pointerType!=='touch')peek(j,on?undefined:c.swap)}} onPointerLeave={()=>peek(-1)}
      onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))peek(j,on?undefined:c.swap)}} onBlur={()=>peek(-1)}>
      <HandCard row={k} id={c.id} name={c.name} cost={c.cost} reach={c.reach} tag={c.tag} rules={c.rules} rival={c.rival} site={c.site} tier={c.tier} hint={c.hint??(c.carried&&!on?'Kept for today':undefined)} delta={phone&&!on&&!c.delta?.block?c.delta:undefined}/></button>
     <span className="sheen" aria-hidden="true"/><span className="glare" aria-hidden="true"/>
    </div>
    <CardTab hint={c.hint??(c.carried&&!on?'Kept for today':undefined)} delta={phone&&!on&&!c.delta?.block?c.delta:undefined}/>
    <span className="coin token" aria-hidden="true">{c.cost}</span>
    <span className="cardTools">{canPin&&<button type="button" className="holdButton" aria-pressed={held} aria-label={(held?'Release ':'Pin for tomorrow · ')+c.name} title={held?'Release pin':'Pin for tomorrow'} onClick={()=>pin(j)}><Pin/></button>}
     <button type="button" className="readCard" aria-label={'Read Card · '+c.name} title="Read Card" onClick={()=>read(j)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.500 3.500h5v5M16.500 3.500l-6 6M8.500 16.500h-5v-5M3.500 16.500l6-6"/></svg></button></span>
   </div>})}
  {limit}
  {cards.map((c,j)=>{
   const on=selected===j,partner=!on&&(partners.has(j)||!!c.hint)?(c.hintTier===3?'3':'2'):undefined,aura=on&&combo?'combo':partner
   return aura?<div key={'aura-'+c.id+c.name} aria-hidden="true" style={{'--at':j} as CSSProperties} data-at={j} data-aura={aura}
    className={'comboAura'+(on?' playing':'')+(on&&combo?' inCombo':'')}/>:null
  })}</div></section>
}

type Hand={/** C3: tomorrow's draw for each row. */ahead?:RowAhead[],hand:Spot[][],selected:number[],pins:number[],combo:boolean[],comboTier?:0|2|3,last:boolean,dealKey:number,
 stamina:{total:number,spent:number,next?:number,travel?:number},undo?:()=>void,tools?:ReactNode,
 limit:(k:number)=>ReactNode,play:(k:number,j:number)=>void,unplay:(k:number)=>void,pairs:PairPlan[],gaps:PairGap[],pin:(k:number,j:number)=>void,
 view:number,setView:(n:number)=>void,act:RefObject<((j:number)=>void)|undefined>,plan:Omit<PlanProps,'root'|'peek'>}
export function DeskHand({ahead,hand,selected,pins,combo,comboTier,last,dealKey,stamina,undo,tools,limit,play:commitPlay,unplay,pairs,gaps,pin,view,setView,act,plan}:Hand){
 const root=useRef<HTMLDivElement>(null)
 const [peek,setPeek]=useState<string>(),[at,look]=useState<readonly [number,number]>()
 // The cards that would make a pair with the one under the pointer. Signature pairs come first.
 const partners=[0,1,2].map(()=>new Set<number>())
 if(at){
  const mine=pairs.filter(p=>p.slots[at[0]]&&p.cards[at[0]]===at[1]),best=mine.filter(p=>p.named)
  for(const p of best.length?best:mine)p.cards.forEach((j,k)=>{if(k!==at[0]&&p.slots[k])partners[k].add(j)})
 }
 const [reading,read]=useState<[number,number]>()
 useDeal(root,dealKey)
 useTilt(root)
 const left=stamina.total-stamina.spent
 const phone=usePhone(),full=selected.every(j=>j>=0)
 const card=(k:number,j:number)=>root.current?.querySelectorAll<HTMLElement>('.s'+k+' .handSlot')[j]
 const rise=useRef<[number,number]>(undefined)
 /** Show a row. Rows come in from the side they sit on. */
 function go(k:number){
  if(k===view)return
  root.current?.style.setProperty('--dir',k>view?'46px':'-46px')
  if(selected[k]>=0)rise.current=[k,selected[k]]
  setView(k)
 }
 useLayoutEffect(()=>{
  const at=rise.current
  rise.current=undefined
  if(at&&phone)fromTray(card(...at),at[0])
 },[view])
 function play(k:number,j:number){
  if(!phone)return commitPlay(k,j)
  const old=selected[k]
  if(old===j){fromTray(card(k,j),k);return unplay(k)}
  toTray(card(k,j),k)
  if(old>=0)fromTray(card(k,old),k)
  commitPlay(k,j)
  // Move on only while the plan is being filled. A player who came back to change a card stays put.
  const next=[1,2].map(n=>(k+n)%3).find(n=>selected[n]<0)
  if(old<0&&next!==undefined){
   root.current?.style.setProperty('--dir',next>k?'46px':'-46px')
   setView(next)
  }
 }
 // A numbered pin on the map plays its card.
 act.current=j=>{if(selected[0]===j)go(0);else if(phone)play(0,j);else{go(0);commitPlay(0,j)}}
 const swipe=useSwipe(step=>{const k=view+step;if(view>=0&&k>=0&&k<3)go(k)})
 return <>
 <div className="handArea" ref={root} data-row={view} data-full={full||undefined} data-combo-tier={comboTier||undefined}>
  <div className={'staminaBar'+(left<0?' short':'')}>
   <span className="meter"><span className="segments" aria-hidden="true">{Array.from({length:stamina.total},(_,n)=><i key={n} data-lit={n<left} style={{'--n':n} as CSSProperties}><Cell/></i>)}</span>
   <span className="staminaText" aria-live="polite"><span className="srOnly">Stamina </span>{phone&&stamina.spent>0&&<>{stamina.spent} used · </>}<strong>{left<0?-left:<Ticker value={left}/>}</strong>{left<0?' short':' left'}<span className="srOnly"> of {stamina.total}</span></span>
   <span className="nextStamina">{stamina.travel?<><ModIcon of="travel"/>Travel +1 · </>:''}{last?'Final turn':stamina.next===undefined?'':'Next '+stamina.next}</span></span>
   <span className="mapTools">
   {pairs.length+gaps.length>0&&<PairSheet pairs={pairs} gaps={gaps} hand={hand} selected={selected} apply={cards=>{
    cards.forEach((j,k)=>{if(selected[k]!==j){if(phone)toTray(card(k,j),k);commitPlay(k,j)}})}}/>}
   {tools}<button type="button" className="planUndo" disabled={!undo} onClick={undo} aria-label="Undo Last Card or Pin">{phone?<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4L3 8l4 4M3.500 8H12a4.500 4.500 0 0 1 0 9H8"/></svg>:<><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4L3 8l4 4M3.500 8H12a4.500 4.500 0 0 1 0 9H8"/></svg>Undo</>}</button>
   <MapToggle view={view} setView={setView}/></span>
   <span className="deckPoint" aria-hidden="true"/>
  </div>
  <div className="handRows" {...phone?swipe:{}}>{hand.map((cards,k)=><Row key={k} {...{k,cards,last,phone}} selected={selected[k]} pinned={pins[k]} combo={combo[k]}
   limit={limit(k)} next={ahead&&<NextTag k={k} ahead={ahead[k]} deck={ahead}/>} play={j=>play(k,j)} pin={j=>pin(k,j)} read={j=>read([k,j])} partners={partners[k]} peek={(j,text)=>{look(j<0?undefined:[k,j]);setPeek(text)}}/>)}</div>
 </div>
 <PlanBar {...plan} phone={phone} root={root} peek={phone?undefined:peek} tray={phone&&<Tray {...{hand,selected,pins,combo,view}} open={go}/>}/>
 {reading&&hand[reading[0]][reading[1]]&&<CardReader card={hand[reading[0]][reading[1]]} row={reading[0]} from={()=>root.current?.querySelectorAll<HTMLElement>('.s'+reading[0]+' .handSlot')[reading[1]]??null}
  playing={selected[reading[0]]===reading[1]} pinned={pins[reading[0]]===reading[1]} last={last}
  play={()=>play(...reading)} pin={()=>pin(...reading)} close={()=>read(undefined)}/>}</>
}

export type PlanProps={phone?:boolean,short?:string,tray?:ReactNode,root:React.RefObject<HTMLDivElement|null>,peek?:string,lead:string,leadNote?:string,combo?:{tier:0|2|3,badges:ComboBadge[]},star?:boolean,reach?:number,cost?:{spent:number,of:number,lines:[string,string][]},why?:string,ready?:string[],outcome:string,tone?:'over'|'ready',
 fix?:{label:string,act:()=>void},chips?:ReactNode,tomorrow:string,notes:string[],lines?:[string,string][],more?:ReactNode,compare?:ReactNode,
 end:{label:string,disabled:boolean,act:()=>void}}
export function PlanBar({phone,short,tray,root,peek,lead,leadNote,combo,star,reach,cost,why,ready=[],outcome,tone,fix,chips,tomorrow,notes,lines,more,compare,end}:PlanProps){
 const [open,toggle]=useState(false),busy=useRef(false)
 const bar=useRef<HTMLElement>(null)
 useEffect(()=>{
  if(!open)return
  const shut=(e:Event)=>{if(e instanceof KeyboardEvent?e.key==='Escape':!bar.current?.contains(e.target as Node))toggle(false)}
  document.addEventListener('pointerdown',shut);document.addEventListener('keydown',shut)
  return ()=>{document.removeEventListener('pointerdown',shut);document.removeEventListener('keydown',shut)}
 },[open])
 return <footer ref={bar} className={'planBar'+(tone?' '+tone:'')} aria-live="polite">
  <div className="planDetails" data-open={open} inert={!open}><div>
   {(phone||outcome.length>130)&&<p><b>{withIcons(outcome)}</b></p>}
   {why&&<p className="pairWhy">★ {withIcons(why)}</p>}
   {cost&&<><h3>What It Costs</h3><dl>{cost.lines.map(([name,n])=><Fragment key={name}><dt>{name}</dt><dd><ModIcon of={/travel/i.test(name)?'travel':'stamina'}/>{n}</dd></Fragment>)}</dl></>}
   {lines&&<><h3>Where the Reach Comes From</h3><dl>{lines.map(([name,n])=><Fragment key={name}><dt>{name}</dt><dd>{/fund/.test(n)?withIcons(n):<><ModIcon of={/pitch/.test(name)?'pitch':'reach'}/>{n}</>}</dd></Fragment>)}</dl></>}
   {more}<p>{withIcons(tomorrow+notes.map(n=>' · '+n).join(''))}</p></div></div>
  <div className="planMain">
   {tray}
   <button type="button" className="planLead" aria-expanded={open} disabled={!lines&&!more} onClick={()=>toggle(!open)}>
    <b key={lead}>{star&&<span aria-hidden="true">★ </span>}{lead}{combo&&combo.tier>0&&<span className="leadTier">x{combo.tier}</span>}{leadNote&&!combo?.tier&&<span className="leadNote"> · {withIcons(leadNote)}</span>}</b>
    {combo&&combo.badges.length>0&&<span className="planPops" key={combo.tier+combo.badges.map(b=>b.key).join()}>{combo.badges.map((b,k)=>(
     <span key={b.key} className="planPop" data-kind={b.kind} style={{'--k':k} as CSSProperties}>
      <ModIcon of={b.kind==='calm'?'pressure':b.kind==='pp'?'power':b.kind==='stamina'?'stamina':b.kind==='unity'?'unity':b.kind==='support'?'support':b.kind==='shield'?'risk':'reach'}/>
      {b.label}
     </span>
    ))}</span>}
    <span className="planOutcome">{peek?<span className="peek">If You Switch · {withIcons(peek.replace(/-(?=\d)/g,'−'))}</span>:<>{cost&&!phone&&<><ModIcon of="stamina"/>{cost.spent} stamina · </>}{reach!==undefined&&<><ModIcon of="reach"/><Ticker value={reach}/> {phone?'':'reach '}· </>}{!cost&&ready.length?'★ Ready · '+ready.join(', '):withIcons(phone&&short||outcome)}</>}</span></button>
   {fix&&<button type="button" className="fix" onClick={fix.act}>{fix.label}</button>}
   {chips&&<div className="chips">{chips}</div>}
   <div className="planNext"><b className="pinCount">{tomorrow}</b><span>{notes.join(' · ')}</span></div>
   {compare}
   <button type="button" className="endTurn" disabled={end.disabled} onClick={()=>{
    if(busy.current)return
    busy.current=true
    launch(root.current).then(end.act).finally(()=>{busy.current=false})
   }}>{end.label}<span aria-hidden="true"> →</span></button>
  </div></footer>
}
export function Chip({on,label,detail,change}:{on:boolean,label:string,detail:string,change:(on:boolean)=>void}){
 return <label className="chip" title={detail}><input type="checkbox" checked={on} onChange={e=>change(e.target.checked)}/><span>{label}<small>{withIcons(detail)}</small></span></label>
}
