import {leaders,type Leader} from '../calendar'
import {candidatePair,leaderPair} from '../cardRun'
import type {Ticket} from './store'
import {Packs} from './Packs'
import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import {backup,restore,type Profile} from './profile'
import {known,type Edition} from './catalogue'
import {Inspector,type Face} from './TradingCard'
import {leaderService,memberService} from '../service'
import {PACK,income} from './rewards'
import {Binder} from './Binder'
import type {Nominee} from '../nominees'
import {leaderDossiers} from './leaderDossiers'
import {pastElections} from '../wikiArchive'
import {wikiViews,type WikiView} from '../wikiViews'
import './wallet.css'

const Reader=lazy(()=>import('../WikiReader'))

function archiveFace(c:Edition,render:(c:Edition)=>React.ReactNode):Face{
 const local=c.kind==='candidate'
 const id=c.person as Leader
 const leader=!local?leaders[id]:undefined
 const traits=leader?leaderPair(id,true):[...candidatePair(c.id.slice(10) as Nominee,true)]
 return {id:c.id,person:{...c,number:+c.number||0,total:116},traits,
  badge:c.standing??(c.home?'Former Member':local?'Candidate':c.pool==='IND'?'Campaign Adviser':'Party Leader'),
  caption:c.seat??c.home??leaderDossiers[id]?.[0]??'Party-Wide',code:local?(c.party==='ONP'?'ON':c.party):c.pool==='ONP'?'ON':c.pool,
  service:c.seat?memberService[c.seat]:leaderService[id],art:local?render(c):undefined}
}
export function Wallet({launcher,value,render,refresh,play}:{launcher?:(binder:()=>void,shop:()=>void)=>React.ReactNode,play:(ticket:Ticket)=>void,refresh:()=>void,value:Profile|null,render:(c:Edition)=>React.ReactNode}){
 const [inspect,show]=useState<{items:Edition[],index:number}>()
 const [binder,setBinder]=useState<string[]|false>(false)
 const [selection,select]=useState('')
 const cards=known(value?.owned??new Set()),owned=cards.filter(c=>value?.owned.has(c.id))

 const dialog=useRef<HTMLDialogElement>(null),papers=useRef<HTMLDialogElement>(null)
 const [reading,read]=useState(false),[view,look]=useState<WikiView>('past'),[finished,recount]=useState(0)
 // Escape pressed inside the article reaches the window, not the dialog around it.
 useEffect(()=>{
  if(!reading)return
  papers.current?.showModal()
  const leave=(e:KeyboardEvent)=>{if(e.key==='Escape')papers.current?.close()}
  window.addEventListener('keydown',leave)
  return ()=>window.removeEventListener('keydown',leave)
 },[reading])
 const [message,report]=useState('')
 function download(){
  try{
   const file=new Blob([backup(localStorage)],{type:'application/json'})
   const link=document.createElement('a')
   link.href=URL.createObjectURL(file)
   link.download='campaign-28-collection.json'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }catch{report('Could not read this collection. Check browser storage.')}
 }
 async function recover(file?:File){
  if(!file)return
  try{
   if(file.size>2_000_000)throw Error('This file is too large for a collection backup.')
   const text=await file.text()
   if(!confirm('Restore this collection and reload the campaign builder?'))return
   restore(localStorage,text)
   location.reload()
  }catch(e){report(e instanceof Error?e.message:'Could not restore this collection.')}
 }
 const open=()=>{try{recount(pastElections(localStorage).length)}catch{}dialog.current?.showModal()}
 // The binder has the desk to itself. Anything just pulled from a pack slides into its sleeve.
 const openBinder=(fresh:string[]=[])=>value?setBinder(fresh):open()
 const contents=(shop?:()=>void)=><>
  {launcher?launcher(()=>openBinder(),shop??(()=>openBinder())):<button className="albumBalance" aria-label="My collection and balances" onClick={()=>{report('');open()}}>
   <b>Campaign ’28</b><span>{value?<>{value.owned.size} cards <i/> {value.tokens} {value.tokens===1?'token':'tokens'} <i/> {value.dust.toLocaleString()} Dust</>:'My Collection'} <strong>›</strong></span>
  </button>}
  <dialog className="albumWallet" ref={dialog} aria-labelledby="albumTitle">
   <header className="albumTop">
    <h2 id="albumTitle">My Collection<small>Campaign ’28</small></h2>
    <button className="albumX" onClick={()=>dialog.current?.close()} aria-label="Close collection"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m3 3 10 10M13 3 3 13"/></svg></button>
    {value&&<div className="albumTotals"><div><b>{value.owned.size} / {cards.length}</b>Cards</div>{value.legends.size>0&&<div><b>{value.legends.size}</b>Vault {value.legends.size===1?'Legend':'Legends'}</div>}<div><b>{value.tokens.toLocaleString()}</b>Pack {value.tokens===1?'Token':'Tokens'}</div><div><b>{value.dust.toLocaleString()}</b>Card Dust</div></div>}
   </header>
   <div className="albumInside">
   <div className="albumNav">
   {value&&<button className="albumSwitch" onClick={()=>openBinder()}>Card Binder</button>}
   {value&&(shop?<div className="packPick"><button onClick={shop}>Pack Store</button></div>:
    <Packs play={ticket=>{dialog.current?.close();play(ticket)}} album={value} refresh={refresh} face={c=>archiveFace(c,render)} binder={openBinder}/>)}
   </div>
   {value?<><div className="albumRows">
    {(['candidate','leader'] as const).map((kind,i)=>{
     const group=cards.filter(c=>c.kind===kind),n=group.filter(c=>value.owned.has(c.id)).length
     return <div className="albumRow" key={kind}><b>{['Candidates','Party Leaders'][i]}</b><span>{n} / {group.length}</span><progress value={n} max={group.length}/></div>
    })}</div>
    {owned.length>0&&<div className="albumBrowse">
     <select aria-label="Collected edition" value={selection||owned[0].id} onChange={e=>select(e.target.value)}>
      {owned.map(c=><option key={c.id} value={c.id}>{c.number} · {c.name}</option>)}
     </select>
     <button onClick={()=>show({items:owned,index:Math.max(0,owned.findIndex(c=>c.id===selection))})}>Inspect</button>
    </div>}
    {finished>0&&<button className="albumPast" onClick={()=>{look('past');read(true)}}>Past Elections<span>{finished} ›</span></button>}
    <details className="payGuide">
     <summary>Earn Tokens and Dust</summary>
     <div><span>Finish a campaign</span><b>{income.tokens} tokens · {income.finish} Dust</b></div>
     <div><span>Retain the seat or win a majority</span><b>+{income.winTokens} tokens · {income.win} Dust</b></div>
     <div><span>Meet your target</span><b>+{income.goalTokens} tokens · {income.goal} Dust</b></div>
     <p>Reach the margin goal where shown, otherwise retain your seat. National campaigns use the seat target. Start a new campaign to earn again. Replays and developer skips are practice.</p>
     <p>A pack costs {PACK} token and holds three candidates and a leader. Each gives 40 Dust, plus 50–360 per duplicate.</p>
    </details>
    <details className="payGuide">
     <summary>Back Up Your Collection</summary>
     <p>Restore a JSON backup into an empty profile. To merge progress across devices, use Save / Load Profile in Options.</p>
     <div className="albumActions"><button onClick={download}>Save Backup</button>
      <label>Restore Backup<input type="file" accept=".json" onChange={e=>{recover(e.target.files?.[0]);e.target.value=''}}/></label></div>
    </details></>:
    <p role="alert">Collection unavailable. Your stored records have been left untouched.</p>}
   {message&&<p role="alert">{message}</p>}
   <a className="albumOld" href="../index.html">Classic Collection and Simulator ↗</a>
   </div>
  </dialog>
  {reading&&<dialog className="pastDialog" ref={papers} aria-label="Past Elections" onClose={()=>read(false)}>
   <nav>{wikiViews.map(v=><button key={v.id} type="button" aria-pressed={view===v.id} onClick={()=>look(v.id)}>{v.tab}</button>)}<button type="button" className="pastX" onClick={()=>papers.current?.close()}>Close</button></nav>
   <Suspense fallback={<p>Opening the article…</p>}><Reader view={view} go={look}/></Suspense></dialog>}
  {value&&binder&&<Binder album={value} face={c=>archiveFace(c,render)} refresh={refresh} focus={binder} close={()=>setBinder(false)} shop={shop}/>}
  {inspect&&<Inspector origin={()=>dialog.current?.querySelector('.albumBrowse button')} cards={inspect.items.map(c=>archiveFace(c,render))} start={inspect.index} album={value} close={()=>show(undefined)}/>}
 </>
 // From the title screen, the store and binder are sibling dialogs sharing one pack transaction.
 return launcher&&value?<Packs launcher={contents} play={play} album={value} refresh={refresh} face={c=>archiveFace(c,render)} binder={openBinder}/>:contents()
}
