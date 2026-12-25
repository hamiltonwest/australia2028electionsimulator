import {useRef,useState,useEffect,useLayoutEffect,type CSSProperties} from 'react'
import {Store,palette} from './Store'
import {ticketFor,type Ticket} from './store'
import {byId,type Edition} from './catalogue'
import {tear,finishPack,type Profile,type PackKind} from './profile'
import {costs} from './rewards'
import {CARD_H,CARD_W,TradingCard,Inspector,type Face} from './TradingCard'
import '../../assets/css/campaign.css?pack-opening'
import './packs.css'

const strip=<span className="pk-strip-in"><span className="pk-crimp t"/><i>Tear here</i></span>
const star=<svg viewBox="22 19 76 76"><path d="M60 25L67.86 49.18L93.29 49.18L73 64L81 88L60 73L39 88L47 64L27 49L52 49Z"/></svg>
const locked=<T,>(action:()=>T)=>navigator.locks?navigator.locks.request('campaign-28-wallet',action):Promise.resolve().then(action)
type Props={launcher?:(show:()=>void)=>React.ReactNode,play:(ticket:Ticket)=>void,album:Profile,refresh:()=>void,face:(c:Edition)=>Face,binder:()=>void}
export function Packs({launcher,play,album,refresh,face,binder}:Props){
 const [selection,choose]=useState<{kind:PackKind,key:string}>({kind:'candidate',key:'VIC'}),[error,warn]=useState('')
 const [shown,show]=useState<number[]>([]),[up,rise]=useState(false)
 const [inspect,view]=useState<number>()
 const dialog=useRef<HTMLDialogElement>(null),overlay=useRef<HTMLDivElement>(null),row=useRef<HTMLDivElement>(null)
 const busy=useRef(false),drag=useRef<number|null>(null)
 const store=useRef<HTMLDialogElement>(null)
 const receipt=album.opening
 const {kind,key}=receipt??selection
 const vault=kind==='vault',cost=costs[kind],price=vault?cost.toLocaleString('en-AU')+' Dust':cost+' token'+(cost===1?'':'s')
 const results=receipt?.items.map(i=>byId.get(i.id)!)??[]
 const complete=results.length>0&&shown.length===results.length
 const name=(k:PackKind)=>k==='candidate'?'Candidate':k==='vault'?'Vault':'Leadership'
 const serial=useRef(album.serial)
 useLayoutEffect(()=>{
  const fit=()=>{
   const el=overlay.current
   if(!el)return
   const phone=innerWidth<=760
   const spanW=!phone&&!vault?CARD_W*3+40:CARD_W
   const availW=innerWidth-(phone?40:48)
   const availH=innerHeight-(phone?210:180)
   const cs=Math.max(.45,Math.min(1,availW/spanW,availH/CARD_H))
   el.style.setProperty('--cs',cs.toFixed(4))
  }
  fit()
  window.addEventListener('resize',fit)
  return ()=>window.removeEventListener('resize',fit)
 },[vault])
 useEffect(()=>{
  show([]);rise(false);view(undefined)
  if(!receipt)return
  const timer=setTimeout(()=>rise(true),document.documentElement.dataset.pace==='0'?0:170)
  return ()=>clearTimeout(timer)
 },[receipt?.serial])
 function open(){
  serial.current=album.serial
  warn('');drag.current=null
  dialog.current?.showModal()
  if(overlay.current)overlay.current.scrollLeft=0
 }
 async function spend(){
  if(receipt||busy.current)return
  busy.current=true
  try{await locked(()=>tear(localStorage,kind,key,serial.current));refresh()}
  catch(e){warn(e instanceof Error?e.message:'Could not open pack.');refresh()}
  finally{busy.current=false}
 }
 async function close(toBinder=false,ticket?:Ticket){
  if(busy.current)return
  if(receipt&&complete){
   busy.current=true
   try{await locked(()=>finishPack(localStorage,receipt.serial));refresh()}
   catch{warn('Could not save dismissal. Please retry.');return}
   finally{busy.current=false}
  }
  dialog.current?.close()
  if(toBinder||ticket||!complete&&receipt)store.current?.close()
  if(toBinder)binder()
  if(ticket)play(ticket)
 }
 const launch=()=>receipt?open():store.current?.showModal()
 const best=vault?'A':results.some(c=>['P','A'].includes(c.grade))?'A':results.some(c=>c.grade==='B')?'B':'C'
 return <>
  {launcher?launcher(launch):<div className="packPick">
   <button onClick={launch}>{receipt?'Resume '+key+' Pack':'Pack Store →'}</button>
  </div>}
  <Store dialog={store} album={album} face={face} open={(kind,key)=>{choose({kind,key});open()}}/>
  <dialog className="packDialog cmp" ref={dialog} aria-label="Open campaign pack" onCancel={e=>{e.preventDefault();close()}}>
   <div ref={overlay} className={'pk-ov pk3 r-'+best+(receipt?' torn':'')+(up?' out up':'')+(complete?' revealed':'')} style={{'--packColour':palette[key]} as CSSProperties}>
    <div className="pk-stage">
     <div className="pk-slot">
      <span className="pk-glow"/><span className="pk-rays"/>
      <button type="button" className="pk-pack" aria-label={'Tear '+key+' pack for '+price} disabled={!!receipt}
       onClick={e=>{if(e.detail===0)spend()}}
       onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0)return
        drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)
       }}
       onPointerMove={e=>{
        const el=e.currentTarget,r=el.getBoundingClientRect()
        el.style.setProperty('--px',(e.clientX-r.left)*100/r.width+'%')
        if(drag.current===null||!e.isPrimary)return
        const dx=e.clientX-drag.current,f=Math.min(1,Math.abs(dx)/(.78*r.width))
        const s=el.querySelector<HTMLElement>('.pk-strip')!
        s.classList.remove('springing');s.classList.toggle('dir-l',dx<0);s.classList.add('tearing')
        s.style.setProperty('--tear',String(f));s.style.setProperty('--fly',dx<0?'-1':'1')
        if(f>=.64){drag.current=null;spend()}
       }}
       onLostPointerCapture={e=>{
        drag.current=null
        const s=e.currentTarget.querySelector<HTMLElement>('.pk-strip')!
        s.classList.add('springing');s.style.setProperty('--tear','0')
       }}>
       <span className="pk-light"/><span className="pk-body">
        <span className="pk-foil"/><span className="pk-seam l"/><span className="pk-seam r"/><span className="pk-crimp b"/><span className="pk-perf"/>
        <span className="pk-brand"><small>Australia</small><b>2028</b><em className="pk-ser">{name(kind)} Series</em></span>
        <span className="pk-emb packSeal">{key}</span>
        <span className="pk-title"><b>{name(kind)} Pack</b><em>{vault?'1 new Legend':'3 cards + 40 Dust'}</em></span>
        <span className="pk-odds">{price} · {vault?album.dust.toLocaleString()+' Dust':album.tokens} available</span>
       </span>
       <span className="pk-strip" aria-hidden="true">{strip}<span className="pk-peel">{strip}</span><span className="pk-tearline"/></span>
      </button>
      {receipt&&<div className="pk-row" ref={row}>{results.map((c,i)=>{
       const visible=shown.includes(i),dust=receipt.items[i].dust
       return <div key={c.id} className={'pk-card r-'+c.grade+(visible?' shown '+(dust?'dusted':'fresh-pull'):'')} style={{'--k':i} as CSSProperties}>
        <span className={'pk-new'+(dust?' dup dup-dust':'')} aria-hidden={!visible}>{dust?'Duplicate · +'+dust+' Dust':'New!'}</span>
        <div className="pk-scale">
         <div className="pk-flip">
          <button className="pk-back" aria-label={'Reveal card '+(i+1)} disabled={visible||!up} onClick={()=>show(v=>v.includes(i)?v:[...v,i])}>
           <span className="pkb-in"><b>2028</b><small>Australia</small><em>{key} · {name(kind)}</em>{star}</span>
          </button>
          <div className="pk-front" inert={!visible}>{visible&&<TradingCard album={album} card={face(c)} open={()=>view(i)}/>}</div>
         </div>
        </div>
       </div>
      })}</div>}
      <span className="pk-sparks">{Array.from({length:26},(_,i)=><i key={i} style={{'--a':i*360/26+'deg','--d':120+i%6*24+'px','--t':i%4*.05+'s'} as CSSProperties}/>)}</span>
     </div>
     <div className="packFoot">
      <div role="status">{error||(!receipt?'Swipe across the foil to open':vault?(complete?'Vault Legend collected · '+album.dust.toLocaleString()+' Dust left':'Tap to reveal your Legend'):complete?results.filter((_,i)=>!receipt.items[i].dust).length+' new · +'+receipt.total+' Dust including '+receipt.seal+' seal bonus':shown.length+' / 3 revealed · Tap each card')}</div>
      <div>
       <button onClick={()=>close()}>{complete?'Done':receipt?'Finish Later':'Cancel'}</button>
       {!receipt?<button onClick={spend}>Open · {price}</button>:complete?<button onClick={()=>close(true)}>Open Binder</button>:<button disabled={!up} onClick={()=>show(results.map((_,i)=>i))}>{vault?'Reveal Legend':'Reveal All'}</button>}
      </div>
      {complete&&<div className="packPlay">{results.map((c,i)=>{
       const ticket=ticketFor(c,album)
       return ticket&&!receipt?.items[i].dust?<button key={c.id} onClick={()=>close(false,ticket)}>Build with {c.name} →</button>:null
      })}</div>}
      {receipt&&!vault&&<div className="packSteps">{results.map((c,i)=><button key={i} onClick={()=>row.current?.children[i]?.scrollIntoView({block:'nearest',inline:'center'})}>{i+1}{shown.includes(i)?' ✓':''}</button>)}</div>}
     </div>
    </div>
   </div>
  </dialog>
  {inspect!==undefined&&results[inspect]&&<Inspector origin={i=>row.current?.querySelectorAll('.pk-front .interactiveCard')[i]} cards={results.filter((_,i)=>shown.includes(i)).map(face)} album={album} start={shown.filter(i=>i<inspect).length} close={()=>view(undefined)}/>}
 </>
}
