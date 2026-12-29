// The checklist: every card with a box to tick, one picture for each leader series, and the odds.
import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {byId,pool} from './catalogue'
import {shelves,titles} from './store'
import {runOf,seriesCards,seriesList,tierOdds,type SeriesKey} from './series'
import {GUARANTEE,legendKinds,legends,pieceOf,type LegendKind} from './legends'
import type {Profile} from './profile'
import './checklist.css'

export type ChecklistPage='candidates'|'leaders'
const art='../assets/series/',vault='../assets/legends/'
/** The card that stands for each series. */
const cover:Record<SeriesKey,string>={cc:'cc-01',uh:'uh-01',lh:'lh-08',sh:'sh-09',gw:'gw-03',pe:'pe-02',cb:'cb-03',tb:'tb-10',bc:'bc-04',cn:'cn-02',ap:'ap-06',db:'db-01'}
const vaultColours:Record<LegendKind,string>={portrait:'#8a6217',signed:'#34317c',relic:'#5a3a24',spill:'#7a2430'}
const stateInk:Record<string,string>={VIC:'#34317c',NSW:'#246892',QLD:'#873051',WA:'#8a6217',SA:'#96333b',TAS:'#246757',ACT:'#355c91',NT:'#a24c28'}
const ink=(c:string)=>({'--c':c}) as CSSProperties
const Row=({got,no,name}:{got:boolean,no:string|number,name:string})=><li><i className={got?'on':undefined} role="img" aria-label={got?'Collected':'Missing'}/><em>{no}</em><span>{name}</span></li>
function Top({title,children}:{title:string,children:React.ReactNode}){return <header className="ckTop"><h2>{title}</h2><p>{children}</p></header>}
function Candidates({album}:{album:Profile}){
 return <><Top title="Candidates">3 in every pack, mostly from the pack’s state<br/>At least 1 is new while any are missing</Top>
  <div className="ckFill">{shelves.map(k=>{
   const list=[...pool('candidate',k)].sort((a,b)=>a.number.localeCompare(b.number))
   return <section key={k} className="ckState" style={ink(stateInk[k])}><h3 title={titles[k]}><b>{k}</b><small>{list.filter(c=>album.owned.has(c.id)).length}/{list.length}</small></h3>
    <ol style={{'--r3':Math.ceil(list.length/3),'--r2':Math.ceil(list.length/2)} as CSSProperties}>{list.map(c=><Row key={c.id} got={album.owned.has(c.id)} no={c.number.replace(/^\D+/,'')} name={c.name}/>)}</ol></section>
  })}</div></>
}
function Series({k,album}:{k:SeriesKey,album:Profile}){
 const s=seriesList.find(s=>s.key===k)!,list=seriesCards.filter(c=>c.series===s)
 return <section className={'ckSeries k-'+k} style={ink(s.colour)}><h3>{s.name}<small>{list.filter(c=>album.series.has(c.code)).length}/{list.length}</small></h3>
  <div className="ckIn"><img src={art+cover[k]+'.webp'} alt="" loading="lazy" draggable={false}/><ol style={{'--r2':Math.ceil(list.length/2)} as CSSProperties}>{list.map(c=><Row key={c.code} got={album.series.has(c.code)} no={c.order} name={c.who.map(p=>byId.get('leader:'+p)!.name).map(n=>c.who.length>1?n.split(' ').at(-1):n).join(' and ')}/>)}</ol></div>
  {s.tier==='starter'&&<p className="ckFree">Yours from the start</p>}</section>
}
function Tier({odds,name,keys,album,row}:{odds:string,name:string,keys:SeriesKey[],album:Profile,row:string}){
 return <div className={'ckTier '+row}><header><b>{odds}</b><span>{name}</span><small>Numbered out of {runOf({series:seriesList.find(s=>s.key===keys[0])!}).toLocaleString()}</small></header><div className="ckRow">{keys.map(k=><Series key={k} k={k} album={album}/>)}</div></div>
}
function Leaders({album}:{album:Profile}){
 return <><Top title="Leaders">1 in every pack<br/>A missing card is more likely</Top><div className="ckFill">
  <Tier odds="Most Packs" name="Everyday series" keys={['tb','bc','gw','pe','cb']} album={album} row="rowA"/>
  <Tier odds={'1 in '+tierOdds.fifth} name="Parliament series, often from the pack’s state" keys={['cc','uh','lh','sh']} album={album} row="rowB"/>
  <Tier odds={'1 in '+tierOdds.rare} name="Rare series" keys={['cn','ap','db']} album={album} row="rowC"/>
  <div className="ckTier ckVault"><header><b>Vault Legends</b><span>Take the leader’s place. Always one by the {GUARANTEE}th pack without. Names stay secret until found.</span></header><div className="ckRow">{(Object.keys(legendKinds) as LegendKind[]).map(k=>{
   const list=legends.filter(l=>l.kind===k),found=list.filter(l=>album.legends.has(l.key)),shown=found.at(-1),runs=[...new Set(list.map(l=>l.run))]
   return <section key={k} className="ckSeries" style={ink(vaultColours[k])}><h3>{legendKinds[k].name}<small>{found.length}/{list.length}</small></h3><div className="ckIn">
    {shown?<img src={vault+shown.key+(pieceOf(shown.key,album.legends.get(shown.key)!)??'')+'-flat.webp'} alt={shown.name} loading="lazy" draggable={false}/>:<b className="ckSecret" aria-label="Not found yet">?</b>}
    <div className="ckOdds"><b>1 in {legendKinds[k].odds}</b><span>Numbered out of {runs.join(' or ')}</span><p>{list.map(l=><i key={l.key} className={album.legends.has(l.key)?'on':undefined}/>)}</p></div></div></section>
  })}</div></div></div></>
}
/** One page of the checklist at its printed size, 1000 by 1380. */
export function Checklist({page,album}:{page:ChecklistPage,album:Profile}){
 return <div className={'ckSheet pg-'+page}>{page==='candidates'?<Candidates album={album}/>:<Leaders album={album}/>}</div>
}
/** The checklist held up close. On a phone it is laid out again to be read. */
export function ChecklistViewer({page,album,close}:{page:ChecklistPage,album:Profile,close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),[shown,show]=useState(page)
 useEffect(()=>{if(!dialog.current?.open)dialog.current?.showModal()},[])
 return <dialog ref={dialog} className="ckViewer" aria-label="Checklist" onClose={close} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
  <nav>{(['candidates','leaders'] as const).map(p=><button key={p} type="button" aria-pressed={shown===p} onClick={()=>{show(p);dialog.current?.scrollTo(0,0)}}>{p==='candidates'?'Candidates':'Leaders'}</button>)}<button type="button" className="ckClose" aria-label="Close checklist" onClick={()=>dialog.current?.close()}>×</button></nav>
  <Checklist page={shown} album={album}/>
 </dialog>
}
