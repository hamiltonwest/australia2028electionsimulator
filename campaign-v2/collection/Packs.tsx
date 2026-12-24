import {useRef,useState,useEffect,type CSSProperties} from 'react'
import {cards,pool,byId,type Edition} from './catalogue'
import {tear,finishPack,type Profile,type Regular} from './profile'
import {costs} from './rewards'
import {TradingCard,Inspector,type Face} from './TradingCard'
import '../../assets/css/campaign.css?pack-opening'
import './packs.css'

const groups=(['candidate','leader'] as const).flatMap(kind=>
 [...new Set(cards.filter(c=>c.kind===kind).map(c=>c.pool))].sort().map(key=>({kind,key})))
const strip=<span className="pk-strip-in"><span className="pk-crimp t"/><i>Tear here</i></span>
const star=<svg viewBox="22 19 76 76"><path d="M60 25L67.86 49.18L93.29 49.18L73 64L81 88L60 73L39 88L47 64L27 49L52 49Z"/></svg>
const locked=<T,>(action:()=>T)=>navigator.locks?navigator.locks.request('campaign-28-wallet',action):Promise.resolve().then(action)
const palette:Record<string,string>={ALP:'#a42539',LIB:'#144b9d',NAT:'#08714e',GRN:'#297139',ONP:'#b45a12',IND:'#565371',VIC:'#34317c',NSW:'#246892',QLD:'#873051',TAS:'#246757',NT:'#a24c28',WA:'#996e1b',ACT:'#355c91',SA:'#96333b'}
type Props={album:Profile,refresh:()=>void,face:(c:Edition)=>Face,binder:()=>void}
export function Packs({album,refresh,face,binder}:Props){
 const [choice,choose]=useState('VIC'),[error,warn]=useState('')
 const [shown,show]=useState<number[]>([]),[up,rise]=useState(false)
 const [inspect,view]=useState<number>()
 const dialog=useRef<HTMLDialogElement>(null),row=useRef<HTMLDivElement>(null)
 const busy=useRef(false),drag=useRef<number|null>(null)
 const selection=groups.find(g=>g.key===choice)!
 const receipt=album.opening
 const {kind,key}=receipt??selection
 const cost=costs[kind],price=cost+' token'+(cost===1?'':'s')
 const results=receipt?.items.map(i=>byId.get(i.id)!)??[]
 const complete=shown.length===3
 const name=(k:Regular)=>k==='candidate'?'Candidate':'Leadership'
 const missing=(k:Regular,code:string)=>pool(k,code).filter(c=>!album.owned.has(c.id)).length
 const available=missing(kind,key)
 const serial=useRef(album.serial)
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
  const overlay=dialog.current?.querySelector('.pk-ov')
  if(overlay)overlay.scrollLeft=0
 }
 async function spend(){
  if(receipt||busy.current)return
  busy.current=true
  try{await locked(()=>tear(localStorage,kind,key,serial.current));refresh()}
  catch(e){warn(e instanceof Error?e.message:'Could not open pack.');refresh()}
  finally{busy.current=false}
 }
 async function close(toBinder=false){
  if(busy.current)return
  if(receipt&&complete){
   busy.current=true
   try{await locked(()=>finishPack(localStorage,receipt.serial));refresh()}
   catch{warn('Could not save dismissal. Please retry.');return}
   finally{busy.current=false}
  }
  dialog.current?.close()
  if(toBinder)binder()
 }
 const best=results.some(c=>['P','A'].includes(c.grade))?'A':results.some(c=>c.grade==='B')?'B':'C'
 return <>
  <div className="packPick">
   {!receipt&&<select aria-label="Choose a pack" value={choice} onChange={e=>choose(e.target.value)}>
    {groups.map(g=><option key={g.key} value={g.key}>{g.key} {name(g.kind)} · {missing(g.kind,g.key)} missing</option>)}
   </select>}
   <button onClick={open} disabled={!receipt&&(!available||cost>album.tokens)}>{receipt?'Resume '+key+' Pack':!available?'Pack Complete':cost>album.tokens?'Requires '+price:'View Pack · '+price}</button>
  </div>
  <dialog className="packDialog cmp" ref={dialog} aria-label="Open campaign pack" onCancel={e=>{e.preventDefault();close()}}>
   <div className={'pk-ov pk3 r-'+best+(receipt?' torn':'')+(up?' out up':'')+(complete?' revealed':'')} style={{'--packColour':palette[key]} as CSSProperties}>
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
        <span className="pk-title"><b>{name(kind)} Pack</b><em>3 cards + 40 Dust</em></span>
        <span className="pk-odds">{price} · {album.tokens} available</span>
       </span>
       <span className="pk-strip" aria-hidden="true">{strip}<span className="pk-peel">{strip}</span><span className="pk-tearline"/></span>
      </button>
      {receipt&&<div className="pk-row" ref={row}>{results.map((c,i)=>{
       const visible=shown.includes(i),dust=receipt.items[i].dust
       return <div key={c.id} className={'pk-card r-'+c.grade+(visible?' shown '+(dust?'dusted':'fresh-pull'):'')} style={{'--k':i} as CSSProperties}>
        <span className={'pk-new'+(dust?' dup dup-dust':'')} aria-hidden={!visible}>{dust?'Duplicate · +'+dust+' Dust':'New!'}</span>
        <div className="pk-flip">
         <button className="pk-back" aria-label={'Reveal card '+(i+1)} disabled={visible||!up} onClick={()=>show(v=>v.includes(i)?v:[...v,i])}>
          <span className="pkb-in"><b>2028</b><small>Australia</small><em>{key} · {name(kind)}</em>{star}</span>
         </button>
         <div className="pk-front" inert={!visible}>{visible&&<TradingCard album={album} card={face(c)} open={()=>view(i)}/>}</div>
        </div>
       </div>
      })}</div>}
      <span className="pk-sparks">{Array.from({length:26},(_,i)=><i key={i} style={{'--a':i*360/26+'deg','--d':120+i%6*24+'px','--t':i%4*.05+'s'} as CSSProperties}/>)}</span>
     </div>
     <div className="packFoot">
      <div role="status">{error||(!receipt?'Swipe across the foil to open':complete?results.filter((_,i)=>!receipt.items[i].dust).length+' new · +'+receipt.total+' Dust including '+receipt.seal+' seal bonus':shown.length+' / 3 revealed · Tap each card')}</div>
      <div>
       <button onClick={()=>close()}>{complete?'Done':receipt?'Finish Later':'Cancel'}</button>
       {!receipt?<button onClick={spend}>Open · {price}</button>:complete?<button onClick={()=>close(true)}>Open Binder</button>:<button disabled={!up} onClick={()=>show([0,1,2])}>Reveal All</button>}
      </div>
      {receipt&&<div className="packSteps">{results.map((c,i)=><button key={i} onClick={()=>row.current?.children[i]?.scrollIntoView({block:'nearest',inline:'center'})}>{i+1}{shown.includes(i)?' ✓':''}</button>)}</div>}
     </div>
    </div>
   </div>
  </dialog>
  {inspect!==undefined&&results[inspect]&&<Inspector cards={results.filter((_,i)=>shown.includes(i)).map(face)} album={album} start={shown.filter(i=>i<inspect).length} close={()=>view(undefined)}/>}
 </>
}
