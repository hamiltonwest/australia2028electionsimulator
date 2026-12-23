import {daily} from './days'
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {trial,minus} from './beta'
import {animationPace} from './motion'

import './decisions.css'
import './decisionBoard.css'
import {withIcons,ModIcon,type Modifier} from './Mod'

type Aim={label:string,empty:string,options:readonly string[]}
type Choice<T>={aim?:Aim,prompt?:string,price?:string,id:T,name:string,cost:number,gap:number,max:number,left:number,reason:string,detail:string}
type Props<T>={targets:string[],choices:Choice<T>[],queued?:T,balance:number,queue:(id?:T,target?:string)=>void}
export function Decisions<T extends string>(props:Props<T>){
 return trial?<Board {...props}/>:<Drawer {...props}/>
}
function Drawer<T extends string>({choices,queued,balance,queue,targets}:Props<T>){
 const [site,setSite]=useState('')
 const drawer=useRef<HTMLDialogElement>(null)
 const prompt=choices.find(c=>c.prompt)?.prompt
 const ready=choices.filter(c=>!c.reason).length
 return <>
  <button type="button" className={'decisionToggle'+(queued?' queued':'')} aria-haspopup="dialog" onClick={()=>drawer.current?.showModal()}>
   {queued?'Decision queued':'Decisions'}{!queued&&ready>0&&<i>{ready}<span className="srOnly"> ready</span></i>}
  </button>
  <dialog ref={drawer} className="decisionDrawer" aria-label="Campaign Decisions" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
   <div className="decisionHead"><strong>Decisions · {withIcons(balance+' PP')}</strong><button onClick={()=>drawer.current?.close()}>Close</button></div>
   <p>Queue one action. Pay when you end the turn.</p>
   {prompt&&<div className="dilemma"><b>Today Only</b><p>{prompt}</p>Choose a response or leave your plan unchanged.</div>}
   {[...choices].sort((a,b)=>Number(!!b.prompt)-Number(!!a.prompt)).map(c=><section key={c.id} className={c.prompt?'responseOption':''}>
    <strong>{c.name}<span className="price">{withIcons(c.price??(c.cost?c.cost+' PP':'Free'))}</span></strong>
    <p>{withIcons(c.detail)}</p>
    {c.max<20&&<small>{c.left} uses left · {c.gap} turns between uses</small>}
    {(c.id==='organisers'||c.id==='digital')&&!c.reason&&queued!==c.id&&<label>{c.id==='digital'?'Second electorate':daily?'Tomorrow’s stop':'Tomorrow’s booth'}
     <select value={site} onChange={e=>setSite(e.target.value)}>
      <option value="">{c.id==='digital'?'Choose an electorate':daily?'Choose a place':'Choose a booth'}</option>
      {targets.map(n=><option key={n}>{n}</option>)}
     </select>
    </label>}
    {c.reason&&<p className="reason">{withIcons(c.reason)}</p>}
    <button disabled={queued!==c.id&&(!!c.reason||(c.id==='organisers'||c.id==='digital')&&!targets.includes(site))} onClick={()=>{
     queue(queued===c.id?undefined:c.id,(c.id==='organisers'||c.id==='digital')&&queued!==c.id?site:undefined)
     drawer.current?.close()
    }}>{queued===c.id?'Undo':queued?'Replace with '+c.name:'Queue '+c.name}</button>
   </section>)}
  </dialog>
 </>
}

// ——— Beta: a decision board that slides over the map, and a button that counts what needs you ———
const paths:Record<string,string>={
 scales:'M7.200 1h1.600v11.600h3V15H4.200v-2.400h3zM1.500 3.800h13v1.400h-13zM3.500 5.200 1 10.200a2.500 2.200 0 0 0 5 0zm9 0-2.500 5a2.500 2.200 0 0 0 5 0z',
 flag:'M3 1h1.600v14H3zM4.600 2h9.200l-2.600 3.500 2.600 3.500H4.600z',
 clock:'M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm-.800 3v4.700l3.400 2 .8-1.300-2.600-1.500V4z',
 paper:'M1.500 2h10.500v12H3a1.500 1.500 0 0 1-1.500-1.500zM12 5h2.500v7.500A1.500 1.500 0 0 1 13 14h-1zM3.700 4.200v1.200h6V4.200zm0 2.600v1.200h6V6.800zm0 2.600v1.200h4V9.400z'
}
const Glyph=({of}:{of:string})=><svg className="di" viewBox="0 0 16 16" aria-hidden="true"><path d={paths[of]} fillRule="evenodd"/></svg>
const looks:Record<string,Modifier|string>={extra:'stamina',doorknock:'reach',release:'paper',shadow:'pressure',standby:'risk',barbecue:'unity',phonebank:'support',postal:'votes',fundraiser:'funds',adbuy:'reach',tour:'travel',debate:'pitch',preferences:'votes',prepoll:'clock',meeting:'unity',relief:'unity',mediation:'scales',summit:'scales',organisers:'flag',radio:'pitch',host:'support',hearing:'support',cover:'travel',digital:'reach'}
const Emblem=({id}:{id:string})=>{const l=looks[id]??'scales';return l in paths?<Glyph of={l}/>:<ModIcon of={l as Modifier}/>}
const Price=({c}:{c:{cost:number,price?:string}})=><span className="price">{c.price?withIcons(c.price):c.cost?<><ModIcon of="power"/>{c.cost}</>:'Free'}</span>
const parts=(detail:string)=>minus(detail).split(' · ').map((d,i)=><span className="effectChip" key={i}>{withIcons(d)}</span>)

/** A pointy-topped hexagon about a centre, like the stamina tokens. */
const hexPoints=(x:number,y:number,r:number)=>[0,60,120,180,240,300].map(a=>(x+r*Math.sin(a*Math.PI/180)).toFixed(2)+','+(y-r*Math.cos(a*Math.PI/180)).toFixed(2)).join(' ')
/** A brass token, or an orange one for a question that ends today. */
function Hex({kind}:{kind:string}){
 const due=kind==='due',id='hex'+kind
 return <svg viewBox="0 0 26 29" aria-hidden="true"><defs>
  <linearGradient id={id+'Rim'} x1="0" y1="0" x2="1" y2="1">{(due?['#ffd2b0','#e0702a','#7a2e08']:['#fff1c4','#e3b956','#8a6018']).map((c,i)=><stop key={c} offset={i/2} stopColor={c}/>)}</linearGradient>
  <linearGradient id={id+'Face'} x1="0" y1="0" x2="0" y2="1">{(due?['#f6a066','#d35d1c']:['#f2d27c','#c99a3a']).map((c,i)=><stop key={c} offset={i} stopColor={c}/>)}</linearGradient></defs>
  <polygon points={hexPoints(13,14.500,13)} fill="#2a1f0c"/><polygon points={hexPoints(13,14.500,11.800)} fill={'url(#'+id+'Rim)'}/><polygon points={hexPoints(13,14.500,9.300)} fill={'url(#'+id+'Face)'}/></svg>
}
/** A count on the button. It pops in, bumps when it grows and shrinks away when it clears. */
function Count({n,kind,label}:{n:number,kind:string,label:string}){
 const [shown,show]=useState(0),was=useRef(0),el=useRef<HTMLElement>(null),next=useRef<string>('')
 useEffect(()=>{
  const before=was.current;was.current=n
  if(n===before)return
  if(n>0){next.current=before===0?'in':n>before?'up':'down';show(n);return}
  const pace=animationPace(),badge=el.current
  if(!pace||!badge){show(0);return}
  next.current=''
  const out=badge.animate([{scale:1,opacity:1},{scale:1.35,opacity:1,offset:.3},{scale:0,opacity:0}],{duration:300*pace,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'})
  badge.parentElement?.querySelector<HTMLElement>('.burst[data-kind='+kind+']')?.animate([{scale:.4,opacity:.9},{scale:2.2,opacity:0}],{duration:420*pace,easing:'ease-out'})
  out.onfinish=()=>show(0)
  return ()=>out.cancel()
 },[n,kind])
 useLayoutEffect(()=>{
  const badge=el.current,how=next.current,pace=animationPace()
  next.current=''
  if(!badge||!how||!pace)return
  if(how==='in')badge.animate([{scale:0,opacity:0},{scale:1.3,opacity:1,offset:.6},{scale:1}],{duration:380*pace,easing:'cubic-bezier(.2,.9,.3,1.3)'})
  else{
   badge.animate([{scale:1},{scale:1.45,offset:.35},{scale:1}],{duration:340*pace,easing:'ease-out'})
   badge.querySelector('b')?.animate([{translate:'0 '+(how==='up'?'80%':'-80%'),opacity:0},{translate:'0 0',opacity:1}],{duration:260*pace,easing:'ease-out'})
  }
 },[shown])
 return <>{shown>0&&<i ref={el} className="count hex" data-kind={kind}><Hex kind={kind}/><b>{kind==='due'?'!':shown}</b><span className="srOnly"> {label}</span></i>}
  <span className="burst" data-kind={kind} aria-hidden="true"><svg viewBox="0 0 26 29"><polygon points={hexPoints(13,14.500,12)}/></svg></span></>
}

function Board<T extends string>({choices,queued,balance,queue,targets}:Props<T>){
 const [site,setSite]=useState('')
 const drawer=useRef<HTMLDialogElement>(null)
 const responses=choices.filter(c=>c.prompt),prompt=responses[0]?.prompt
 const others=choices.filter(c=>!c.prompt),ready=others.filter(c=>!c.reason),later=others.filter(c=>c.reason)
 const due=responses.length&&!queued?1:0,count=queued?0:ready.length
 const picked=choices.find(c=>c.id===queued)
 const open=()=>{
  const d=drawer.current!,news=document.querySelector('.cdesk .news')
  d.style.setProperty('--top',(innerWidth>980&&news?news.getBoundingClientRect().top:0)+'px')
  d.showModal()
 }
 const act=(c:Choice<T>)=>{
  const aimed=!!c.aim||c.id==='organisers'||c.id==='digital'
  queue(queued===c.id?undefined:c.id,aimed&&queued!==c.id?site:undefined)
  drawer.current?.close()
 }
 const label=(c:Choice<T>)=>queued===c.id?'Undo':queued?'Swap':'Queue'
 const aimed=(c:Choice<T>)=>(!!c.aim||c.id==='organisers'||c.id==='digital')&&!c.reason&&queued!==c.id
 const pool=(c:Choice<T>)=>c.aim?.options??targets
 const tile=(c:Choice<T>,body:ReactNode)=><section key={c.id} className={'tile'+(queued===c.id?' chosen':'')}>
  <span className="emblem"><Emblem id={c.id}/></span><div className="tileText"><b>{c.name}</b>{body}</div>
  <div className="tileSide"><Price c={c}/><button type="button" aria-label={label(c)+' '+c.name} disabled={queued!==c.id&&aimed(c)&&!pool(c).includes(site)} onClick={()=>act(c)}>{label(c)}</button></div></section>
 return <>
  <button type="button" className={'decisionToggle'+(queued?' queued':'')} aria-haspopup="dialog" onClick={open}
   aria-label={queued?'Decisions. '+picked?.name+' queued':'Decisions'+(due?'. One for today only':'')+(count?'. '+count+' ready':'')}>
   <Glyph of="scales"/><span className="dtText" aria-hidden="true">{queued?'Queued':'Decisions'}</span>
   {queued&&<svg className="dtTick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500l3.200 3.200L13 4.800"/></svg>}
   <span className="counts" aria-hidden="true"><Count n={due} kind="due" label="today only"/><Count n={count} kind="ready" label="ready"/></span>
  </button>
  <dialog ref={drawer} className="decisionDrawer board" aria-label="Campaign Decisions" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
   <header><span className="boardName"><Glyph of="scales"/>Decisions</span><span className="balance"><ModIcon of="power"/>{balance}<span className="srOnly"> Power</span></span>
    <button type="button" className="boardClose" aria-label="Close" onClick={()=>drawer.current?.close()}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.500 3.500l9 9M12.500 3.500l-9 9"/></svg></button></header>
   {prompt&&<section className="todayOnly"><span className="ends"><Glyph of="clock"/>Today Only · ends tonight</span><h3>{prompt}</h3>
    <div className="answers">{responses.map(c=><button type="button" key={c.id} aria-pressed={queued===c.id} disabled={!!c.reason} onClick={()=>act(c)}>
     <b>{c.name}</b><span className="chips">{parts(c.detail)}</span><em>{queued===c.id?'Chosen · tap to undo':'Free'}</em></button>)}</div></section>}
   <h4>Ready <span>{ready.length}</span></h4>
   {ready.length?ready.map(c=>tile(c,<>
    <p>{withIcons(minus(c.detail))}</p>
    {aimed(c)&&<label>{c.aim?.label??(c.id==='digital'?'Second electorate':daily?'Tomorrow’s stop':'Tomorrow’s booth')}
     <select value={pool(c).includes(site)?site:''} onChange={e=>setSite(e.target.value)}><option value="">{c.aim?.empty??(c.id==='digital'?'Choose an electorate':daily?'Choose a place':'Choose a booth')}</option>{pool(c).map(n=><option key={n}>{n}</option>)}</select></label>}
    {c.max<20&&<small className="uses"><span className="pips">{Array.from({length:c.max},(_,n)=><i key={n} data-on={n<c.left}/>)}</span>{c.left} of {c.max} left · every {c.gap} days</small>}</>))
    :<p className="none">Nothing to queue today. Locked decisions say what they need.</p>}
   {later.length>0&&<details className="later" open={!ready.length}><summary>Not yet <span>{later.length}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></summary>
    {later.map(c=><section key={c.id} className="locked"><span className="emblem"><Emblem id={c.id}/></span><div><b>{c.name}</b><span>{withIcons(minus(c.reason))}</span></div><Price c={c}/></section>)}</details>}
   <footer>Queue one. You pay when you end the turn.</footer>
  </dialog>
 </>
}
