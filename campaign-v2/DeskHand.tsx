import {Fragment,useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {labels,nextSlotAt,type Attributes} from './attributes'
import {PlayCard,Glyph,rows,type Tier} from './PlayCard'
import {launch,useDeal,useGlide,useTilt} from './deskMotion'
import {Ticker} from './Ticker'
import {ModIcon,withIcons,type Modifier} from './Mod'
import {CardReader} from './CardReader'
import type {Rule} from './cardRules'

export type Spot={id:string,name:string,cost:number,reach:number,tag:string,rules:Rule[],site?:string,tier?:Tier,hint?:string,
 fresh:boolean,carried:boolean,blocked:string,swap?:string}
const Pin=()=><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 2h6l-1 6 3 4H5l3-4ZM10 12v6"/></svg>

/** Explain an empty slot where the missing card would be. */
export function RowLimit({tracks,row,count,last,swapped,swap}:{tracks:Attributes,row:number,count:number,last:boolean,swapped:boolean,swap?:()=>void}){
 const track=row===1?'support':'unity',value=tracks[track]
 return <div className="rowLimit" style={{'--from':count} as CSSProperties}>
  <b>{rows[row]} {count} of 3</b>
  <span><ModIcon of={labels[tracks.scope][track].split(' ')[1].toLowerCase() as Modifier}/>{labels[tracks.scope][track].split(' ')[1]} {value}%</span>
  {!last&&<span>+{nextSlotAt(value)-value} for another card</span>}
  {swap&&<button type="button" className="hearingSwap" aria-pressed={swapped} onClick={swap}>{swapped?'Play the pinned card':'Swap for Listening session'}</button>}
 </div>
}

function Row({k,cards,selected,pinned,combo,last,limit,play,pin,read,peek}:{k:number,cards:Spot[],selected:number,pinned:number,combo:boolean,last:boolean,limit?:ReactNode,
 play:(j:number)=>void,pin:(j:number)=>void,read:(j:number)=>void,peek:(text?:string)=>void}){
 const halo=useGlide(selected)
 return <section className={'suit s'+k} aria-label={rows[k]}>
  <span className="suitTag"><Glyph row={k}/><small>{rows[k]}</small></span>
  <div className="slots">
  {selected>=0&&<span className="halo" ref={halo} aria-hidden="true" style={{'--at':selected} as CSSProperties}/>}
  {cards.map((c,j)=>{
   const on=selected===j,held=pinned===j
   return <div key={c.id+c.name} data-fresh={c.fresh||undefined} style={{'--at':j} as CSSProperties}
    className={'handSlot'+(on?' playing':'')+(held?' pinned':'')+(c.carried?' carried':'')+(on&&combo?' inCombo':'')}>
    <div className="frame" data-row={k} data-tier={c.tier??'common'} data-rival={c.tag==='Rival'||undefined}>
     <button type="button" data-card={c.id} aria-pressed={on} onClick={()=>play(j)}
      onPointerEnter={e=>{if(e.pointerType!=='touch')peek(on?undefined:c.swap)}} onPointerLeave={()=>peek()}
      onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))peek(on?undefined:c.swap)}} onBlur={()=>peek()}>
      <PlayCard row={k} id={c.id} name={c.name} cost={c.cost} reach={c.reach} tag={c.tag} rules={c.rules} site={c.site} tier={c.tier} hint={c.hint}/></button>
     <button type="button" className="readCard" aria-label={'Read card · '+c.name} onClick={()=>read(j)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.500 3.500h5v5M16.500 3.500l-6 6M8.500 16.500h-5v-5M3.500 16.500l6-6"/></svg></button>
     {on?<span className="pinState on">✓ Playing</span>:last&&!c.carried?null:c.blocked?<span className="pinState">{c.blocked}</span>:
      <button type="button" className="holdButton" aria-pressed={held} aria-label={(held?'Release ':'Pin for tomorrow · ')+c.name} onClick={()=>pin(j)}><Pin/>{held?'Pinned for tomorrow':'Pin for tomorrow'}</button>}
     <span className="sheen" aria-hidden="true"/><span className="glare" aria-hidden="true"/>
    </div></div>})}
  {limit}</div></section>
}

type Hand={hand:Spot[][],selected:number[],pins:number[],combo:boolean[],last:boolean,dealKey:number,
 stamina:{total:number,spent:number,next?:number,travel?:number},undo?:()=>void,tools?:ReactNode,
 limit:(k:number)=>ReactNode,play:(k:number,j:number)=>void,pin:(k:number,j:number)=>void,
 view:number,setView:(n:number)=>void,plan:Omit<PlanProps,'root'|'peek'>}
export function DeskHand({hand,selected,pins,combo,last,dealKey,stamina,undo,tools,limit,play,pin,view,setView,plan}:Hand){
 const root=useRef<HTMLDivElement>(null)
 const [peek,setPeek]=useState<string>()
 const [reading,read]=useState<[number,number]>()
 useDeal(root,dealKey)
 useTilt(root)
 const left=stamina.total-stamina.spent
 return <>
 <nav className="tabs" aria-label="Show cards" style={{'--tab':view+1} as CSSProperties}>
  {['Map',...rows].map((label,i)=><button type="button" key={label} aria-pressed={view===i-1} onClick={()=>setView(i-1)}>
   {label}{i>0&&<span> {selected[i-1]>=0?'✓':hand[i-1].length}</span>}{pins[i-1]>=0&&<i aria-label="pinned card"/>}</button>)}</nav>
 <div className="handArea" ref={root} data-row={view}>
  <div className={'staminaBar'+(left<0?' short':'')}>
   <span className="staminaText" aria-live="polite"><ModIcon of="stamina"/>Stamina <strong>{left<0?-left+' short':<><Ticker value={left}/> of {stamina.total}</>}</strong></span>
   <span className="segments" aria-hidden="true">{Array.from({length:stamina.total},(_,n)=><i key={n} data-lit={n<left} style={{'--n':n} as CSSProperties}/>)}</span>
   <span className="nextStamina">{stamina.travel?<><ModIcon of="travel"/>Travel +1 · </>:''}{last?'Final turn':stamina.next===undefined?'':'Next '+stamina.next}</span>
   {tools}<button type="button" className="planUndo" disabled={!undo} onClick={undo} aria-label="Undo last card or pin">Undo</button>
   <span className="deckPoint" aria-hidden="true"/>
  </div>
  <div className="handRows">{hand.map((cards,k)=><Row key={k} {...{k,cards,last}} selected={selected[k]} pinned={pins[k]} combo={combo[k]}
   limit={limit(k)} play={j=>play(k,j)} pin={j=>pin(k,j)} read={j=>read([k,j])} peek={setPeek}/>)}</div>
 </div>
 <PlanBar {...plan} root={root} peek={peek}/>
 {reading&&hand[reading[0]][reading[1]]&&<CardReader card={hand[reading[0]][reading[1]]} row={reading[0]} from={()=>root.current?.querySelectorAll<HTMLElement>('.s'+reading[0]+' .handSlot')[reading[1]]??null}
  playing={selected[reading[0]]===reading[1]} pinned={pins[reading[0]]===reading[1]} last={last}
  play={()=>play(...reading)} pin={()=>pin(...reading)} close={()=>read(undefined)}/>}</>
}

export type PlanProps={root:React.RefObject<HTMLDivElement|null>,peek?:string,lead:string,leadNote?:string,star?:boolean,reach?:number,outcome:string,tone?:'over'|'ready',
 fix?:{label:string,act:()=>void},chips?:ReactNode,tomorrow:string,notes:string[],lines?:[string,string][],more?:ReactNode,compare?:ReactNode,
 end:{label:string,disabled:boolean,act:()=>void}}
export function PlanBar({root,peek,lead,leadNote,star,reach,outcome,tone,fix,chips,tomorrow,notes,lines,more,compare,end}:PlanProps){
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
   {lines&&<><h3>Where the reach comes from</h3><dl>{lines.map(([name,n])=><Fragment key={name}><dt>{name}</dt><dd>{/fund/.test(n)?withIcons(n):<><ModIcon of={/pitch/.test(name)?'pitch':'reach'}/>{n}</>}</dd></Fragment>)}</dl></>}
   {more}<p>{withIcons(tomorrow+notes.map(n=>' · '+n).join(''))}</p></div></div>
  <div className="planMain">
   <button type="button" className="planLead" aria-expanded={open} disabled={!lines&&!more} onClick={()=>toggle(!open)}>
    <b key={lead}>{star&&<span aria-hidden="true">★ </span>}{lead}{leadNote&&<span className="leadNote"> · {withIcons(leadNote)}</span>}</b>
    <span className="planOutcome">{peek?<span className="peek">If you switch · {withIcons(peek.replace(/-(?=\d)/g,'−'))}</span>:<>{reach!==undefined&&<><ModIcon of="reach"/><Ticker value={reach}/> reach · </>}{withIcons(outcome)}</>}</span></button>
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
