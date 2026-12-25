import {useMemo,useRef,useState,type CSSProperties,type RefObject} from 'react'
import {type Edition} from './catalogue'
import {shelves,titles,stock,ticketFor} from './store'
import {costs} from './rewards'
import {vaultStatus,type Profile} from './profile'
import {Inspector,type Face} from './TradingCard'
import './store.css'

export const palette:Record<string,string>={ALP:'#a42539',LIB:'#144b9d',NAT:'#08714e',GRN:'#297139',ONP:'#b45a12',IND:'#565371',VIC:'#34317c',NSW:'#246892',QLD:'#873051',TAS:'#246757',NT:'#a24c28',WA:'#996e1b',ACT:'#355c91',SA:'#96333b',KAP:'#934229',DEM:'#bb6424'}
type Kind=keyof typeof shelves
const names={candidate:'Candidates',leader:'Party Leaders',vault:'Vault Legends'}
type Props={album:Profile,dialog:RefObject<HTMLDialogElement|null>,open:(kind:Kind,key:string)=>void,face:(c:Edition)=>Face}
export function Store({album,dialog,open,face}:Props){
 const [kind,tab]=useState<Kind>('candidate'),[code,choose]=useState('VIC')
 const [inspect,view]=useState<Edition>()
 const rail=useRef<HTMLDivElement>(null),list=useRef<HTMLDivElement>(null)
 const shelf=useMemo(()=>shelves[kind].map(k=>stock(kind,k,album)),[kind,album])
 const current=shelf.find(g=>g.key===code)??shelf[0]
 const {key,editions,missing,playable,archival}=current
 const ordered=[...playable,...missing.filter(c=>!playable.includes(c)),...editions.filter(c=>album.owned.has(c.id))]
 const vault=kind==='vault',complete=!missing.length,cost=costs[kind]
 const gates=vault?vaultStatus(album.owned,album.allSeries):undefined
 const locked=gates&&!gates[key].unlocked
 const required=gates?.[key].gate?.filter(k=>!gates[k].done).map(k=>titles[k]).join(', ')
 const price=vault?cost.toLocaleString('en-AU')+' Dust':cost+' token'+(cost===1?'':'s')
 const alternative=shelf.filter(g=>g!==current&&g.missing.length&&(!gates||gates[g.key].unlocked)).sort((a,b)=>b.playable.length-a.playable.length||b.missing.length-a.missing.length)[0]
 function select(next:string){
  choose(next)
  list.current?.scrollTo(0,0)
  const el=rail.current?.querySelector<HTMLElement>('[data-pack="'+next+'"]')
  if(el&&rail.current&&rail.current.scrollWidth>rail.current.clientWidth)el.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function status(c:Edition){
  if(album.owned.has(c.id))return 'Collected'
  if(vault)return 'Vault Legend · Local campaigns'
  if(!c.adapted)return 'Classic only'
  const ticket=ticketFor(c,album)
  if(ticket)return 'party' in ticket?'National campaign':c.seat?'Ready · '+c.seat:'Ready with '+ticket.seat
  return c.seat?'Needs a compatible leader':'Needs a matching candidate'
 }
 const split=kind==='candidate'&&['ACT','NT','TAS'].includes(key)
 const outside=key==='TAS'?1:2
 return <>
 <dialog className="storeDesk" ref={dialog} aria-labelledby="storeHeading">
  <div className="storeHeader">
   <h2 id="storeHeading">Pack Store</h2>
   <div><b>{album.tokens}</b> {album.tokens===1?'Token':'Tokens'} <i/> <b>{album.dust.toLocaleString()}</b> Dust</div>
   <button aria-label="Close store" onClick={()=>dialog.current?.close()}>×</button>
  </div>
  <div className="storeBody">
   <div className="storeShelf">
    <nav aria-label="Pack type">{(Object.keys(names) as Kind[]).map(k=><button key={k} aria-pressed={kind===k} onClick={()=>{
     tab(k);choose(shelves[k][0]);rail.current?.scrollTo(0,0);list.current?.scrollTo(0,0)
    }}>{names[k]}</button>)}</nav>
    <div className="storeRail" ref={rail}>{shelf.map(g=>
     <button key={g.key} data-pack={g.key} onClick={()=>select(g.key)} aria-pressed={key===g.key} aria-label={titles[g.key]+' · '+g.missing.length+' missing'}>
      <span className="foilPacket" style={{'--tint':palette[g.key]} as CSSProperties}>
       <small>AUSTRALIA</small><b>2028</b><strong>{g.key}</strong>
       <em>{vault?'LEGEND':kind==='leader'?'LEADER':'CANDIDATE'}</em>
      </span>
      <span>{gates&&!gates[g.key].unlocked?'Locked':g.missing.length?g.missing.length+' missing':'✓ Complete'}</span>
     </button>)}</div>
    <div className="shelfNote">{vault?'One missing Legend per pack · No duplicates':'3 cards · 40 Dust per pack · Duplicates add 50–360 Dust each'}</div>
   </div>
   <div role="region" className="storePreview" aria-label="Pack preview">
    <div className="stockHead" key={kind+key}>
     <small>{names[kind]} · {price}</small>
     <h3>{titles[key]}</h3>
     <div className="stockProgress"><progress aria-label="Collected editions" value={editions.length-missing.length} max={editions.length}/><b>{editions.length-missing.length} / {editions.length}</b></div>
     <p>{complete?'You own every card in this pack.':locked?'Complete these Vault groups first · '+required:vault?'One new Legend for local campaigns. Also added to Classic.':
      split?(3-outside)+' from '+key+' and '+outside+' from elsewhere. At least one new '+key+' card.':'At least one new card from this pack.'}</p>
     {!vault&&!complete&&<p><b>{playable.length} of {missing.length} missing cards</b> can be played immediately.{archival.length>0&&<> {archival.length} {archival.length===1?'is':'are'} Classic only.</>}</p>}
     {complete&&alternative&&<button className="storeSuggest" onClick={()=>select(alternative.key)}>Try {titles[alternative.key]} · {alternative.missing.length} missing →</button>}
     <button className="storeView" disabled={locked||complete||cost>(vault?album.dust:album.tokens)||!!album.opening} onClick={()=>open(kind,key)}>
      {complete?'Collection Complete':locked?'Vault Locked':album.opening?'Finish Your Open Pack':vault?(album.dust<cost?'Need '+(cost-album.dust).toLocaleString('en-AU')+' More Dust':'View Pack · '+price):cost>album.tokens?'Need '+(cost-album.tokens)+' More Token'+(cost-album.tokens===1?'':'s'):'View Pack · '+price}
     </button>
     {vault&&!locked&&!complete&&<div className="storeHint">{album.dust<cost?"Earn Dust from campaigns and regular packs.":"Dust is spent when you tear the pack."}</div>}
     {!vault&&!complete&&<div className="storeHint">{cost>album.tokens?'Finish a campaign to earn at least 2 tokens.':'Tokens are spent when you tear the pack.'}</div>}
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
