import {useMemo,useRef,useState,type CSSProperties,type RefObject} from 'react'
import {type Edition} from './catalogue'
import {allFound,shelves,titles,stock,ticketFor} from './store'
import {PACK} from './rewards'
import type {Profile} from './profile'
import {Inspector,type Face} from './TradingCard'
import './store.css'

export const palette:Record<string,string>={ALP:'#a42539',LIB:'#144b9d',NAT:'#08714e',GRN:'#297139',ONP:'#b45a12',IND:'#565371',VIC:'#34317c',NSW:'#246892',QLD:'#873051',TAS:'#246757',NT:'#a24c28',WA:'#996e1b',ACT:'#355c91',SA:'#96333b',KAP:'#934229',DEM:'#bb6424'}
type Props={album:Profile,dialog:RefObject<HTMLDialogElement|null>,open:(key:string)=>void,face:(c:Edition)=>Face}
export function Store({album,dialog,open,face}:Props){
 const [code,choose]=useState('VIC')
 const [inspect,view]=useState<Edition>()
 const rail=useRef<HTMLDivElement>(null),list=useRef<HTMLDivElement>(null)
 const shelf=useMemo(()=>shelves.map(k=>stock(k,album)),[album])
 const current=shelf.find(g=>g.key===code)??shelf[0]
 const {key,editions,missing,playable}=current
 const ordered=[...playable,...missing.filter(c=>!playable.includes(c)),...editions.filter(c=>album.owned.has(c.id))]
 const done=allFound(album),short=album.tokens<PACK
 const alternative=shelf.filter(g=>g!==current&&g.missing.length).sort((a,b)=>b.playable.length-a.playable.length||b.missing.length-a.missing.length)[0]
 function select(next:string){
  choose(next)
  list.current?.scrollTo(0,0)
  const el=rail.current?.querySelector<HTMLElement>('[data-pack="'+next+'"]')
  if(el&&rail.current&&rail.current.scrollWidth>rail.current.clientWidth)el.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function status(c:Edition){
  if(album.owned.has(c.id))return 'Collected'
  const ticket=ticketFor(c,album)
  if(ticket)return 'party' in ticket?'National campaign':c.seat?'Ready · '+c.seat:'Ready with '+ticket.seat
  return c.seat?'Needs a compatible leader':'Needs a matching candidate'
 }
 const away=({TAS:1,ACT:2,NT:2} as Record<string,number>)[key]
 return <>
 <dialog className="storeDesk" ref={dialog} aria-labelledby="storeHeading">
  <div className="storeHeader">
   <h2 id="storeHeading">Pack Store</h2>
   <div><b>{album.tokens}</b> {album.tokens===1?'Token':'Tokens'} <i/> <b>{album.dust.toLocaleString()}</b> Dust</div>
   <button aria-label="Close store" onClick={()=>dialog.current?.close()}>×</button>
  </div>
  <div className="storeBody">
   <div className="storeShelf">
    <div className="storeRail" ref={rail}>{shelf.map(g=>
     <button key={g.key} data-pack={g.key} onClick={()=>select(g.key)} aria-pressed={key===g.key} aria-label={titles[g.key]+' · '+g.missing.length+' missing'}>
      <span className="foilPacket" style={{'--tint':palette[g.key]} as CSSProperties}>
       <small>AUSTRALIA</small><b>2028</b><strong>{g.key}</strong>
       <em>STATE PACK</em>
      </span>
      <span>{g.missing.length?g.missing.length+' missing':'✓ Complete'}</span>
     </button>)}</div>
    <div className="shelfNote">3 candidates and 1 leader · 40 Dust per pack · Duplicates add 50–360 Dust each</div>
   </div>
   <div role="region" className="storePreview" aria-label="Pack preview">
    <div className="stockHead" key={key}>
     <small>State Pack · {PACK} token</small>
     <h3>{titles[key]}</h3>
     <div className="stockProgress"><progress aria-label="Collected editions" value={editions.length-missing.length} max={editions.length}/><b>{editions.length-missing.length} / {editions.length}</b></div>
     <p>{done?'You have every card there is.':(away?(3-away)+' '+(away===2?'candidate':'candidates')+' from '+key+' and '+away+' from elsewhere':'Three '+key+' candidates')+', at least one of them new while any are missing. The leader is often from '+key+' too. Very rarely, something else takes their place.'}</p>
     {!!missing.length&&<p><b>{playable.length} of {missing.length} missing cards</b> can be played immediately.</p>}
     {!missing.length&&!done&&alternative&&<button className="storeSuggest" onClick={()=>select(alternative.key)}>Try {titles[alternative.key]} · {alternative.missing.length} missing →</button>}
     <button className="storeView" disabled={done||short||!!album.opening} onClick={()=>open(key)}>
      {done?'Collection Complete':album.opening?'Finish Your Open Pack':short?'Need '+(PACK-album.tokens)+' More Token':'View Pack · '+PACK+' token'}
     </button>
     {!done&&<div className="storeHint">{short?'Finish a campaign to earn at least 2 tokens.':'Tokens are spent when you tear the pack.'}</div>}
    </div>
    <div className="storeList" ref={list}>
     {ordered.map(c=><button key={c.id} data-edition={c.id} onClick={()=>view(c)}>
      <img loading="lazy" src={'../'+c.art.src} alt="" style={{objectPosition:c.art.pos}}/>
      <span><b>{c.name}</b><em className={playable.includes(c)?'usable':''}>{status(c)}</em></span>
      <span aria-hidden="true">{album.owned.has(c.id)?'✓':'›'}</span>
     </button>)}
    </div>
   </div>
  </div>
 </dialog>
 {inspect&&ordered.includes(inspect)&&<Inspector origin={i=>list.current?.children[i]?.querySelector('img')} cards={ordered.map(face)} album={album} start={ordered.indexOf(inspect)} close={()=>view(undefined)}/>}
 </>
}
