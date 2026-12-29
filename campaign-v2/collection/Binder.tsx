import {useState} from 'react'
import {known,type Edition} from './catalogue'
import {Face} from '../Face'
import {legendKinds,legends,type Legend} from './legends'
import {LegendCard,LegendViewer} from './LegendCard'
import {favouritesKey,type Profile} from './profile'
import {progress} from './mastery'
import {packName} from './access'

const grades:Record<string,string>={P:'Prism',A:'Holo Rare',B:'Gold',C:'Silver',D:'Bronze',E:'Common',F:'Unnumbered'}
const kinds:Record<string,string>={candidate:'Candidates',leader:'Party Leaders'}
function favourites(){
 try{return new Set<string>(JSON.parse(localStorage.getItem(favouritesKey)??'[]'))}catch{return new Set<string>()}
}
export function Binder({album,inspect}:{album:Profile,inspect:(items:Edition[],index:number)=>void}){
 const [kind,setKind]=useState(''),[filter,setFilter]=useState(''),[query,search]=useState('')
 const [pool,setPool]=useState(''),[grade,setGrade]=useState('')
 const [stars,setStars]=useState(favourites),[error,warn]=useState(false)
 function toggle(id:string){
  const next=favourites()
  if(next.has(id))next.delete(id)
  else next.add(id)
  try{
   if(next.size)localStorage.setItem(favouritesKey,JSON.stringify([...next]))
   else localStorage.removeItem(favouritesKey)
   setStars(next);warn(false)
  }catch{warn(true)}
 }
 const cards=known(album.owned),group=cards.filter(c=>!kind||c.kind===kind)
 const results=group.filter(c=>(!pool||c.pool===pool)&&(!grade||grade===c.grade)&&
  [c.name,c.pool,c.party,c.seat,c.number].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const count=results.filter(c=>album.owned.has(c.id)).length
 const shown=results.filter(c=>{
  if(filter==='stars')return stars.has(c.id)
  if(filter==='played')return !!album.mastery[c.id]
  if(filter==='mastered')return progress(album.mastery[c.id]).stars===5
  return !filter||album.owned.has(c.id)===(filter==='owned')
 })
  .sort((a,b)=>Number(album.owned.has(b.id))-Number(album.owned.has(a.id)))
 const found=legends.filter(l=>album.legends.has(l.key)),chase=kind==='legend',[held,hold]=useState<Legend>()
 return <div className="binder">
  <details className="masteryNote"><summary>Card Mastery</summary>
   Earn a point for finishing, winning and meeting your target. Stars appear at 1, 3, 6, 10 and 15 points. They don’t change card effects.
  </details>
  <details className="masteryNote"><summary>Photo Credits</summary>
   <ul className="photoCredits">{[...new Map(cards.map(c=>[c.name+c.art.credit,c])).values()].map(c=><li key={c.id}><b>{c.name}</b> {c.art.credit}</li>)}</ul>
  </details>
  <div className="binderKinds">{['',...Object.keys(kinds),...(found.length?['legend']:[])].map(k=><button key={k} aria-pressed={kind===k}
   onClick={()=>{setKind(k);setPool('')}}>{k==='legend'?'Vault Legends':kinds[k]??'All'}</button>)}</div>
  {chase&&<div className="legendGrid">{found.map(l=><figure key={l.key}><LegendCard legend={l} number={album.legends.get(l.key)!} open={()=>hold(l)}/><figcaption><b>{l.name}</b>{legendKinds[l.kind].name} · {album.legends.get(l.key)} of {l.run}</figcaption></figure>)}</div>}
  {held&&<LegendViewer legend={held} number={album.legends.get(held.key)!} close={()=>hold(undefined)}/>}
  {!chase&&<><div className="binderTools">
   <input type="search" aria-label="Search binder" placeholder="Name, seat or number" value={query} onChange={e=>search(e.target.value)}/>
   <select aria-label="Collection status" value={filter} onChange={e=>setFilter(e.target.value)}>
    <option value="">All cards</option><option value="owned">Collected</option><option value="missing">Missing</option><option value="stars">★ Favourites</option>
    <option value="played">Played</option><option value="mastered">Mastered</option>
   </select>
   <select aria-label="Pack group" value={pool} onChange={e=>setPool(e.target.value)}><option value="">All packs</option>
    {[...new Set(group.map(c=>c.pool))].sort().map(k=><option key={k}>{k}</option>)}</select>
   <select aria-label="Rarity" value={grade} onChange={e=>setGrade(e.target.value)}><option value="">All rarities</option>
    {Object.entries(grades).map(([id,name])=><option value={id} key={id}>{name}</option>)}</select>
  </div>
  <div className="albumRow"><b aria-live="polite">{shown.length} shown</b><span>{count} / {results.length} collected</span><progress max={results.length||1} value={count}/></div>
  {error&&<p role="alert">Could not save favourite.</p>}
  {!shown.length&&<p>No matching cards. Try another filter.</p>}
  <div className="binderGrid">{shown.map((c,i)=>{
   const owned=album.owned.has(c.id),rank=progress(album.mastery[c.id])
   return <div key={c.id} className={'binderSlot '+(owned?'collected':'missing')} data-grade={c.grade}>
    <button className="binderFace" onClick={()=>inspect(shown,i)}>
     <span>{c.number} · {grades[c.grade]}</span>
     {c.home?<Face name={c.name} src={'../'+c.art.src} loading="lazy"/>:<img src={'../'+c.art.src} style={{objectPosition:c.art.pos}} alt="" loading="lazy"/>}
     <b>{c.name}</b><span>{c.seat??c.home??'Party Leader'}</span>
     {owned?<em className="binderRank"><span aria-label={rank.stars+' of 5 mastery stars'}>{'★'.repeat(rank.stars)}{'☆'.repeat(5-rank.stars)}</span> {rank.next?rank.points+'/'+rank.next:'Mastered'}</em>:<em>{packName(c)}</em>}
    </button>
    <button className="binderStar" aria-label={'Favourite '+c.name} aria-pressed={stars.has(c.id)} onClick={()=>toggle(c.id)}>{stars.has(c.id)?'★':'☆'}</button>
   </div>
  })}</div>
  </>}
 </div>
}
