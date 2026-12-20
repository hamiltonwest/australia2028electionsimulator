import {daily,dayName} from './days'
import {Fragment,useEffect,useId,useRef,useState,type ReactNode} from 'react'
import {handSlots,labels,nextSlotAt,type Attributes} from './attributes'
import {income,type Treasury} from './politicalPower'
import type {EffectReport} from './campaignEffects'
import {cardArt} from './cardArt'
import {cardRules,names,tagName} from './cardRules'
import {printed} from './hand'
import {useTilt} from './deskMotion'
import {finishes,FullCard,rows,warmArt,type Tier} from './PlayCard'
import {animationPace,speeds,speedKey,speedPref,type Speed} from './motion'
import {playCue,saveSoundPref,soundPref} from './sound'
import {Ticker} from './Ticker'
import questions from './questions.json'
import {ModIcon,withIcons,type Modifier} from './Mod'
import './desk.css'

type PanelBody=ReactNode|((close:()=>void)=>ReactNode)
/** A button and the panel under it. The browser handles Escape, outside taps, focus return and one-at-a-time. */
export function Pop({label,className='',width=370,body,children,title}:{title?:string,label:string,className?:string,width?:number,body:PanelBody,children:ReactNode}){
 const id=useId(),button=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null)
 const [used,use]=useState(false)
 function place(){
  const box=button.current!.getBoundingClientRect(),bar=button.current!.closest('.topBar')?.getBoundingClientRect()??box
  const wide=Math.min(width,innerWidth-16)
  const left=innerWidth<700?8:Math.max(8,Math.min(box.left,innerWidth-wide-8))
  Object.assign(panel.current!.style,{top:bar.bottom+6+'px',left:left+'px',width:(innerWidth<700?innerWidth-16:wide)+'px',
   maxHeight:innerHeight-bar.bottom-18+'px',transformOrigin:Math.max(0,box.left+box.width/2-left)+'px 0'})
 }
 return <><button type="button" ref={button} className={className} popoverTarget={id} aria-label={title}>{children}</button>
  <div popover="auto" id={id} ref={panel} className="panel" role="dialog" aria-label={label} onBeforeToggle={e=>{
   if((e as unknown as ToggleEvent).newState==='open'){use(true);place()}
  }}>{used&&(typeof body==='function'?body(()=>panel.current?.hidePopover()):body)}</div></>
}

const ways={
 local:{unity:['Branch mentors at the rival’s stop, +10','Quiet preparation the turn after Full mobilisation, +10','Decisions · Branch mediation +20, or a free Team meeting +15 at 33% or less'],
  support:['Promise a return hearing and keep it, +10','Marathon rally when it succeeds, +10','Listening session at 33% or less, +10']},
 national:{unity:['Decisions · Backbench Peace Summit, +20','Branch mentors when a visit backfires, +10','Decisions · a free Team meeting +15 at 33% or less'],
  support:['Promise a state hearing and keep it, +10','Marathon rally when it succeeds, +10','Listening session on a repeat visit or at 33% or less, +10']}
}
export type Projection={success:EffectReport,backfire:EffectReport}|null|undefined
const path=(from:number,a:number,b:number)=>a===b?a===from?'No change':from+'% → '+a+'%':'Success '+from+'% → '+a+'% · Backfire '+from+'% → '+b+'%'

function TrackStat({track,tracks,projection,risk,last,recent}:{track:'unity'|'support',tracks:Attributes,projection:Projection,risk:boolean,last:boolean,recent?:EffectReport}){
 const value=tracks[track],name=labels[tracks.scope][track],short=name.split(' ')[1]
 const icon=short.toLowerCase() as Modifier
 const row=track==='unity'?'Crew':'Diary',slots=handSlots(tracks)[track==='unity'?1:0]
 const good=projection?.success.after[track]??value,bad=risk?projection?.backfire.after[track]??value:good
 const next=nextSlotAt(value),causes=recent?.changes.filter(c=>c[track])??[]
 return <Pop label={name} className="stat" body={<>
  <h3><span><ModIcon of={icon}/>{name}</span> <strong>{value}%</strong></h3>
  <div className="gauge" aria-hidden="true"><i style={{transform:`scaleX(${value/100})`}}/><u style={{left:'33.500%'}}/><u style={{left:'66.500%'}}/><u className="mark75" style={{left:'75%'}}/></div>
  <div className="gaugeKey" aria-hidden="true"><span>1 {row}</span><span>2 {row}</span><span>3 {row}</span></div>
  <dl>
   <dt>Now</dt><dd>Draw {slots} {row} card{slots===1?'':'s'} each turn{value<=30?'. Low '+short+' adds risk':value>=75?'. A 20-point action is open in Decisions':''}</dd>
   <dt>Next</dt><dd>{next?next-value+' more for another '+row+' card':value<75?75-value+' more opens a special action in Decisions':'You are at the highest level'}</dd>
   <dt>Your plan</dt><dd>{projection?path(value,good,bad):'Choose three cards to see the change'}</dd>
   <dt>Last turn</dt><dd>{causes.length?causes.map(c=>c.name+' '+(c[track]>0?'+':'−')+Math.abs(c[track])).join(' · '):'No change'}</dd>
  </dl>
  {!last&&<details><summary>How to raise {short}</summary><ul>{ways[tracks.scope][track].map(w=><li key={w}>{withIcons(w)}</li>)}</ul></details>}
 </>}>
  <span className="statName">{short} <span>· {slots} {row}</span></span>
  <span className="statValue"><ModIcon of={icon}/><Ticker value={value} suffix="%"/>
   {good!==value&&<span className="toward" key={good}><i aria-hidden="true">→</i><span className="srOnly">could become </span>{good}%</span>}</span>
 </Pop>
}

type Bar={party:'ALP'|'COA',portrait:{src:string,pos:string},name:string,role:string,you:PanelBody,
 score:{label:string,value:number,digits?:number,suffix?:string,unit?:string,note:string,behind?:boolean,aside?:string},seats:ReactNode,
 tracks:Attributes,projection:Projection,risk:boolean,recent?:EffectReport,pp:Treasury,funds?:number,done:boolean,last:boolean,
 actions?:ReactNode,clock:ReactNode,menu:PanelBody}
export function TopBar({party,portrait,name,role,you,score,seats,tracks,projection,risk,recent,pp,funds,done,last,actions,clock,menu}:Bar){
 useEffect(()=>{warmArt();animationPace()},[])
 const gain=Math.min(100-pp.balance,income(pp,tracks)),entry=pp.entries.at(-1)!
 return <header className="topBar">
  <Pop label="Your campaign" className="you" width={400} body={you} title={'Your campaign · '+name}>
   <img src={'../'+portrait.src} alt="" style={{objectPosition:portrait.pos}} data-party={party}/>
   <span><b>{name}</b><small>{role}</small></span></Pop>
  <Pop label="House forecast" className="score" width={560} body={seats}>
   <span className="statName">{score.label}</span>
   <span className="statValue"><Ticker value={score.value} digits={score.digits} suffix={score.suffix}/>{score.unit&&<span className="phoneUnit">{score.unit}</span>}<span className={'scoreNote'+(score.behind?' behind':'')}>{score.note}</span></span></Pop>
  {score.aside&&<span className="aside"><span className="statName">House</span><span className="statValue">{score.aside}</span></span>}
  <div className="stats">
   <TrackStat track="unity" {...{tracks,projection,risk,last,recent}}/>
   <TrackStat track="support" {...{tracks,projection,risk,last,recent}}/>
   <Pop label="Political Power" className="stat" body={<>
    <h3><span><ModIcon of="power"/>Political Power</span> <strong>{pp.balance}</strong></h3>
    <div className="gauge" aria-hidden="true"><i style={{transform:`scaleX(${pp.balance/100})`}}/></div>
    <dl><dt>Now</dt><dd>{pp.balance} of 100. Spend it in Decisions{tracks.scope==='local'?' or on one redraw each turn':''}</dd>
     <dt>Next</dt><dd>{last||done?'No more income':'+'+gain+' next turn at your current Unity'}</dd>
     <dt>Last entry</dt><dd>{daily?dayName(entry.turn):'Turn '+entry.turn} · {entry.source} · {entry.change>0?'+':''}{entry.change}</dd></dl>
   </>}><span className="statName">Power{!last&&!done&&<span> · +{gain}</span>}</span><span className="statValue"><ModIcon of="power"/><Ticker value={pp.balance}/></span></Pop>
   {funds!==undefined&&<Pop label="Campaign funds" className="stat" body={<>
    <h3><span><ModIcon of="funds"/>Campaign funds</span> <strong>{funds}</strong></h3>
    <dl><dt>Now</dt><dd>{funds} of 8 to spend on this visit</dd><dt>Next</dt><dd>+2 each turn, up to 8</dd>
     <dt>Costs</dt><dd>Volunteer drive 1 · Town hall 2 · Ad blitz 4</dd></dl></>}>
    <span className="statName">Funds<span> · +2</span></span><span className="statValue"><ModIcon of="funds"/><Ticker value={funds}/></span></Pop>}
  </div>
  {!done&&<div className="actions">{actions}</div>}
  {clock}
  <Pop label="Menu" className="menuButton" width={340} body={menu} title="Menu"><span aria-hidden="true">Menu</span></Pop>
 </header>
}

export type Alert={text:string,act?:()=>void}
/** One line for today's issue, the rival's plan and the most urgent alert. */
export function Today({issue,rival,alerts}:{issue:ReactNode,rival:ReactNode,alerts:Alert[]}){
 const [first]=alerts,[open,show]=useState(false)
 return <div className="today" data-open={open}><p><b>Today</b> {issue}</p><p><b>Rival</b> {rival}</p>
  <button type="button" className="todayMore" aria-expanded={open} aria-label={open?'Show less':'Show today’s issue and the rival’s plan in full'} onClick={()=>show(!open)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5"/></svg></button>
  {first&&<button type="button" className="alert" key={first.text} disabled={!first.act} onClick={first.act}>
   <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l9 9-9 9-9-9zM10 5.500v5.500M10 13.500v.600"/></svg>{first.text}{alerts.length>1&&<i>+{alerts.length-1}</i>}</button>}
 </div>
}

function Playback(){
 const [speed,change]=useState(speedPref),[sound,hear]=useState(soundPref)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 return <div className="menuSettings">
  <div role="group" aria-label="Animation speed"><span>Animation</span>{Object.keys(speeds).map(k=><button key={k} type="button" disabled={reduced} aria-pressed={speed===k} onClick={()=>{
   change(k as Speed)
   try{localStorage.setItem(speedKey,k)}catch{}
   animationPace()
  }}>{k}</button>)}</div>
  <div role="group" aria-label="Sound"><span>Sound</span>{[true,false].map(on=><button key={String(on)} type="button" aria-pressed={sound===on} onClick={()=>{
   hear(on);saveSoundPref(on)
   if(on)playCue('card-2',true)
  }}>{on?'On':'Off'}</button>)}</div>
 </div>
}

const samples:Tier[]=['common','uncommon','rare','legendary']
/** Every campaign card at full size with its photo credit, and the four finishes waiting for the rarity stage. */
export function Gallery({dialog,national=false}:{dialog:React.RefObject<HTMLDialogElement|null>,national?:boolean}){
 const body=useRef<HTMLDivElement>(null)
 useTilt(body)
 const face=(c:(typeof printed)[number][number],k:number,tier?:Tier)=><FullCard row={k} id={c.id} name={names[k].find(([id])=>id===c.id)![1]} cost={c.cost} reach={c.reach} tag={tagName(c)} rules={cardRules({card:c,row:k,national})} tier={tier}/>
 return <dialog ref={dialog} className="gallery" aria-label="Cards and photo credits" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
  <div className="galleryHead"><h2>Cards and photo credits</h2><button type="button" onClick={()=>dialog.current?.close()}>Close</button></div>
  <div className="galleryBody" ref={body}>
   {printed.map((cards,k)=><section key={k}><h3>{rows[k]} <small>{cards.length} cards</small></h3><div className="creditGrid">{cards.map(c=><figure key={c.id}>
    {face(c,k)}<figcaption>{cardArt[c.id].credit}</figcaption></figure>)}</div></section>)}
   <h3>Finishes</h3><p>Every card in this beta is Common. Silver, gold and holo arrive with the rarity stage.</p>
   <div className="creditGrid">{samples.map(tier=><figure key={tier}>{face(printed[1][0],1,tier)}<figcaption>{finishes[tier]}</figcaption></figure>)}</div>
   <h3>Newspaper photos</h3><p>The newspapers, ads and events are fictional. These photos are shown in black and white.</p>
   <ul className="newsCredits">{Object.values(questions).map(q=><li key={q.title}><b>{q.title}</b> {q.photo.credit.replace(/^Photo: /,'')}</li>)}</ul>
   <p>Photos are cropped. Licence terms are at creativecommons.org/licenses.</p>
  </div></dialog>
}
const key:[Modifier,string,string][]=[['stamina','Stamina','What a card costs. Resets each turn'],['reach','Reach','Voters a card gets to'],['unity','Unity','Sets how many Crew cards you draw'],['support','Support','Local. Sets how many Diary cards you draw'],['confidence','Confidence','National. Sets how many Diary cards you draw'],
 ['power','Power','Pays for Decisions'],['funds','Funds','Pays for national visits'],['risk','Risk','Chance the visit backfires'],['pitch','Pitch','Helps win the national headline'],['pressure','Pressure','What the rival gains if you leave them alone'],['travel','Travel','Crossing a state border'],['votes','Points','Change in the vote'],['pair','Pair','A bonus for playing cards together']]
export function Menu({rules,leave,leaveLabel,gallery,close}:{rules:ReactNode,leave:()=>void,leaveLabel:string,gallery:()=>void,close:()=>void}){
 return <><h3>Menu</h3><Playback/>
  <details className="rules"><summary>Rules</summary>{rules}</details>
  <details className="rules"><summary>Icons</summary><dl className="iconKey">{key.map(([of,name,text])=><Fragment key={of}><dt><ModIcon of={of}/>{name}</dt><dd>{text}</dd></Fragment>)}</dl></details>
  <button type="button" className="menuRow" onClick={()=>{close();gallery()}}>Cards and photo credits</button>
  <button type="button" className="menuRow" onClick={()=>{close();leave()}}>{leaveLabel}<small>Your campaign is saved</small></button></>
}
