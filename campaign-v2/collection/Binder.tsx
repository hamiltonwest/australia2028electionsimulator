import {useState} from 'react'
import {cards,type Edition} from './catalogue'
import {favouritesKey,type Profile} from './profile'
import {packName} from './access'

const grades:Record<string,string>={V:'Legend',P:'Prism',A:'Holo Rare',B:'Gold',C:'Silver',D:'Bronze',E:'Common',F:'Unnumbered'}
const kinds:Record<string,string>={candidate:'Candidates',leader:'Party Leaders',vault:'Vault Legends'}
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
 const group=cards.filter(c=>!kind||c.kind===kind)
 const results=group.filter(c=>(!pool||c.pool===pool)&&(!grade||grade===c.grade)&&
  [c.name,c.pool,c.party,c.seat,c.number].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const count=results.filter(c=>album.owned.has(c.id)).length
 const shown=results.filter(c=>!filter||(filter==='stars'?stars.has(c.id):album.owned.has(c.id)===(filter==='owned')))
  .sort((a,b)=>Number(album.owned.has(b.id))-Number(album.owned.has(a.id)))
 return <div className="binder">
  <div className="binderKinds">{['',...Object.keys(kinds)].map(k=><button key={k} aria-pressed={kind===k}
   onClick={()=>{setKind(k);setPool('')}}>{kinds[k]??'All'}</button>)}</div>
  <div className="binderTools">
   <input type="search" aria-label="Search binder" placeholder="Name, seat or number" value={query} onChange={e=>search(e.target.value)}/>
   <select aria-label="Collection status" value={filter} onChange={e=>setFilter(e.target.value)}>
    <option value="">All cards</option><option value="owned">Collected</option><option value="missing">Missing</option><option value="stars">★ Favourites</option>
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
   const owned=album.owned.has(c.id)
   return <div key={c.id} className={'binderSlot '+(owned?'collected':'missing')} data-grade={c.grade}>
    <button className="binderFace" onClick={()=>inspect(shown,i)}>
     <span>{c.number} · {grades[c.grade]}</span>
     <img src={'../'+c.art.src} style={{objectPosition:c.art.pos}} alt="" loading="lazy"/>
     <b>{c.name}</b><span>{c.seat??(c.kind==='vault'?'Vault Legend':'Party Leader')}</span>
     <em>{owned?c.adapted?'Collected':'Classic only':packName(c)}</em>
    </button>
    <button className="binderStar" aria-label={'Favourite '+c.name} aria-pressed={stars.has(c.id)} onClick={()=>toggle(c.id)}>{stars.has(c.id)?'★':'☆'}</button>
   </div>
  })}</div>
 </div>
}
