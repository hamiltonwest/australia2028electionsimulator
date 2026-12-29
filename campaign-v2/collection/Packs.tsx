import {useRef,useState,useEffect,useLayoutEffect,type CSSProperties} from 'react'
import {palette,saveCart,savedCart,Store,type Cart} from './Store'
import {ticketFor,type Ticket} from './store'
import {byId,type Edition} from './catalogue'
import {canStage,PackStage,warmStage} from './PackStage'
import {tear,finishPack,type Profile} from './profile'
import {PACK} from './rewards'
import {legendKinds,legendOf} from './legends'
import {LegendCard,LegendViewer} from './LegendCard'
import {seriesOf} from './series'
import {SeriesCard,SeriesViewer} from './SeriesCard'
import {CARD_H,CARD_W,TradingCard,Inspector,type Face} from './TradingCard'
import '../../assets/css/campaign.css?pack-opening'
import './packs.css'

const strip=<span className="pk-strip-in"><span className="pk-crimp t"/><i>Tear here</i></span>
const star=<svg viewBox="22 19 76 76"><path d="M60 25L67.86 49.18L93.29 49.18L73 64L81 88L60 73L39 88L47 64L27 49L52 49Z"/></svg>
const locked=<T,>(action:()=>T)=>navigator.locks?navigator.locks.request('campaign-28-wallet',action):Promise.resolve().then(action)
type Props={launcher?:(show:()=>void)=>React.ReactNode,play:(ticket:Ticket)=>void,album:Profile,refresh:()=>void,face:(c:Edition)=>Face,binder:(fresh?:string[])=>void}
export function Packs({launcher,play,album,refresh,face,binder}:Props){
 const [selection,choose]=useState<{key:string}>({key:'VIC'}),[error,warn]=useState('')
 const [shown,show]=useState<number[]>([]),[up,rise]=useState(false)
 const [inspect,view]=useState<number>()
 const dialog=useRef<HTMLDialogElement>(null),overlay=useRef<HTMLDivElement>(null),row=useRef<HTMLDivElement>(null)
 const busy=useRef(false),drag=useRef<number|null>(null)
 const [shop,visit]=useState(false),[cart,fill]=useState<Cart>(savedCart),[queue,line]=useState<string[]>([]),[staged,stage]=useState<string[]>()
 // Quick taps land before the screen redraws, so each change builds on the latest cart, not the one on screen.
 const latest=useRef(cart)
 const setCart=(c:Cart|((now:Cart)=>Cart))=>{latest.current=typeof c==='function'?c(latest.current):c;fill(latest.current);saveCart(latest.current)}
 const receipt=album.opening
 useEffect(()=>{if(shop&&canStage())warmStage(Object.keys(cart))},[shop])
 const {key}=receipt??selection
 const price=PACK+' token'
 const items=receipt?.items??[],legend=legendOf.get(items[3]?.id??''),number=legend?album.legends.get(legend.key)??1:0
 const series=seriesOf(items[3]?.id??''),leader=byId.get(items[3]?.id??''),special=series&&series.series.tier!=='every',print=series&&album.series.get(series.code)
 const results=items.flatMap(i=>byId.get(i.id)??[])
 const [held,hold]=useState(false)
 const complete=items.length>0&&shown.length===items.length
 const serial=useRef(album.serial)
 useLayoutEffect(()=>{
  const fit=()=>{
   const el=overlay.current
   if(!el)return
   const phone=innerWidth<=760
   const spanW=!phone?CARD_W*4+60:CARD_W
   const availW=innerWidth-(phone?40:48)
   const availH=innerHeight-(phone?210:180)
   const cs=Math.max(.45,Math.min(1,availW/spanW,availH/CARD_H))
   el.style.setProperty('--cs',cs.toFixed(4))
  }
  fit()
  window.addEventListener('resize',fit)
  return ()=>window.removeEventListener('resize',fit)
 },[])
 useEffect(()=>{
  show([]);rise(false);view(undefined);hold(false)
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
  try{await locked(()=>tear(localStorage,key,serial.current));if(cart[key]){const {[key]:n,...rest}=cart;setCart(n>1?{...rest,[key]:n-1}:rest)}refresh()}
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
  const fresh=items.filter(i=>!i.dust).map(i=>i.id)
  dialog.current?.close();line([])
  if(toBinder||ticket)visit(false)
  if(toBinder)binder(legend||special&&fresh.includes(items[3].id)?[...fresh.slice(-1),...fresh.slice(0,-1)]:fresh)
  if(ticket)play(ticket)
 }
 /** The next pack from the same order slides onto the desk. */
 async function another(){
  if(busy.current||!receipt)return
  busy.current=true
  try{await locked(()=>finishPack(localStorage,receipt.serial));serial.current=receipt.serial;choose({key:queue[0]});line(queue.slice(1));refresh()}
  catch{warn('Could not save dismissal. Please retry.')}
  finally{busy.current=false}
 }
 const show3D=canStage()
 const launch=()=>visit(true)
 const used=(k:string)=>{const now=savedCart(),{[k]:n,...rest}=now;if(n)setCart(n>1?{...rest,[k]:n-1}:rest)}
 const best=legend||special?'A':results.some(c=>['P','A'].includes(c.grade))?'A':results.some(c=>c.grade==='B')?'B':'C'
 return <>
  {launcher?launcher(launch):<div className="packPick">
   <button onClick={launch}>Pack Store →</button>
  </div>}
  {shop&&<Store album={album} cart={cart} setCart={setCart} face={face} close={()=>visit(false)} binder={()=>binder()} open={keys=>{if(show3D)return stage(receipt?[receipt.key]:keys);if(!receipt)choose({key:keys[0]});line(keys.slice(1));open()}}/>}
  {staged&&<PackStage packs={staged} spent={used} refresh={refresh} leave={(how,opening)=>{
   stage(undefined)
   const got=opening?.items??[],fresh=got.filter(i=>!i.dust).map(i=>i.id)
   if(how==='binder'){visit(false);const special=fresh.includes(got[3]?.id??'')&&(legendOf.has(got[3].id)||seriesOf(got[3].id)?.series.tier!=='every');binder(special?[...fresh.slice(-1),...fresh.slice(0,-1)]:fresh)}
   else if(typeof how==='object'){const l=legendOf.get(how.build),c=byId.get(l?'leader:'+l.who[0]:how.build),ticket=c&&ticketFor(c,album);visit(false);if(ticket)play(ticket)}
  }}/>}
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
        <span className="pk-brand"><small>Australia</small><b>2028</b><em className="pk-ser">Campaign Series</em></span>
        <span className="pk-emb packSeal">{key}</span>
        <span className="pk-title"><b>State Pack</b><em>3 candidates + 1 leader</em></span>
        <span className="pk-odds">{price} · {album.tokens} available</span>
       </span>
       <span className="pk-strip" aria-hidden="true">{strip}<span className="pk-peel">{strip}</span><span className="pk-tearline"/></span>
      </button>
      {receipt&&<div className="pk-row" ref={row}>{items.map((item,i)=>{
       const visible=shown.includes(i),dust=item.dust,c=byId.get(item.id)
       return <div key={item.id} className={'pk-card r-'+(c?i===3&&special?'A':c.grade:'A isLegend')+(visible?' shown '+(dust?'dusted':'fresh-pull'):'')} style={{'--k':i} as CSSProperties}>
        <span className={'pk-new'+(dust?' dup dup-dust':'')} aria-hidden={!visible}>{dust?'Duplicate · +'+dust+' Dust':c?i===3&&special?series.series.name+'!':'New!':'Vault Legend!'}</span>
        <div className="pk-scale">
         <div className="pk-flip">
          <button className="pk-back" aria-label={'Reveal card '+(i+1)} disabled={visible||!up} onClick={()=>show(v=>v.includes(i)?v:[...v,i])}>
           <span className="pkb-in"><b>2028</b><small>Australia</small><em>{key} · {i===3?'Leader':'Candidate'}</em>{star}</span>
          </button>
          <div className="pk-front" inert={!visible}>{visible&&(i===3&&series&&c?<SeriesCard card={series} name={c.name} number={print} open={()=>hold(true)}/>:c?<TradingCard album={album} card={face(c)} open={()=>view(i)}/>:legend&&<LegendCard legend={legend} number={number} open={()=>hold(true)}/>)}</div>
         </div>
        </div>
       </div>
      })}</div>}
      <span className="pk-sparks">{Array.from({length:26},(_,i)=><i key={i} style={{'--a':i*360/26+'deg','--d':120+i%6*24+'px','--t':i%4*.05+'s'} as CSSProperties}/>)}</span>
     </div>
     <div className="packFoot">
      <div role="status">{error||(!receipt?'Swipe across the foil to open':complete?legend?legendKinds[legend.kind].name+' '+number+' of '+legend.run+' · '+legend.name+(legend.key==='katter'?' can now lead':' can now lead and stand'):items.filter(i=>!i.dust).length+' new · +'+receipt.total+' Dust including '+receipt.seal+' seal bonus':shown.length+' / 4 revealed · Tap each card')}</div>
      <div>
       <button onClick={()=>close()}>{complete?'Done':receipt?'Finish Later':'Cancel'}</button>
       {!receipt?<button onClick={spend}>Open · {price}</button>:complete?<>{queue.length>0&&album.tokens>=PACK&&<button onClick={another}>Next Pack · {queue.length} Left</button>}<button onClick={()=>close(true)}>Open Binder</button></>:<button disabled={!up} onClick={()=>show(items.map((_,i)=>i))}>Reveal All</button>}
      </div>
      {complete&&<div className="packPlay">{[...results,...(legend?legend.who.slice(0,1).flatMap(id=>byId.get('leader:'+id)??[]):[])].slice(-4).map((c,i)=>{
       const ticket=ticketFor(c,album)
       return ticket&&!items.find(x=>x.id===c.id)?.dust?<button key={c.id} onClick={()=>close(false,ticket)}>Build with {c.name} →</button>:null
      })}</div>}
      {receipt&&<div className="packSteps">{items.map((_,i)=><button key={i} onClick={()=>row.current?.children[i]?.scrollIntoView({block:'nearest',inline:'center'})}>{i+1}{shown.includes(i)?' ✓':''}</button>)}</div>}
     </div>
    </div>
   </div>
  </dialog>
  {inspect!==undefined&&results[inspect]&&<Inspector origin={i=>row.current?.querySelectorAll('.pk-front .interactiveCard')[i]} cards={results.filter((_,i)=>shown.includes(i)&&!(i===3&&series)).map(face)} album={album} start={shown.filter(i=>i<inspect).length} close={()=>view(undefined)}/>}
  {held&&series&&leader&&<SeriesViewer card={series} name={leader.name} number={print} close={()=>hold(false)}/>}
  {held&&legend&&<LegendViewer legend={legend} number={number} close={()=>hold(false)}/>}
 </>
}
