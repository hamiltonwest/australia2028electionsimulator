import {ProfilePanel} from './collection/ProfilePanel'
import {useEffect,useMemo,useRef,useState} from 'react'
import {rows,useAlbum} from './Build'
import {homeReady} from './collection/access'
import type {SeatName} from './progress'
import {albumArt} from './Cork'
import {DeskMenu} from './DeskMenu'
import {cards} from './collection/catalogue'
import {cartSize,savedCart} from './collection/Store'
import {Wallet} from './collection/Wallet'
import type {Ticket} from './collection/store'
import type {Profile} from './collection/profile'
import {animationPace,speeds,speedKey,speedPref,type Speed} from './motion'
import {soundPref,saveSoundPref} from './sound'
import './mainMenu.css'

const mapKey='campaign_v2_menu_pan'
const close=[...rows].sort((a,b)=>a.margin-b.margin).slice(0,5)
export function MainMenu({play,ready}:{play:(ticket?:Ticket)=>void,/** Puts a fresh build screen behind the menu and hands it over. */ready:()=>Promise<HTMLElement>}){
 const {album,refresh}=useAlbum()
 const update=()=>refresh(v=>v+1)
 const options=useRef<HTMLDialogElement>(null),open=useRef<{binder:()=>void,shop:()=>void}>(undefined)
 const [motion,pan]=useState(()=>{try{return localStorage.getItem(mapKey)!=='off'}catch{return true}})
 const [speed,change]=useState(speedPref)
 const [sound,audio]=useState(soundPref)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 useEffect(()=>{animationPace()},[])
 // The next screen is built and drawn while nobody is waiting for it. A changed collection needs a new one.
 const next=useRef<{album:Profile|null,screen:Promise<{el:HTMLElement,loops:Animation[]}>}>(undefined)
 const warm=()=>{
  if(!next.current||next.current.album!==album)next.current={album,screen:ready().then(async el=>{
   await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
   // Its entrances are over before anyone sees it, and anything that loops holds still until it lands.
   const loops=el.getAnimations({subtree:true}).filter(a=>{if(a.effect?.getComputedTiming().endTime===Infinity){a.pause();return true}a.finish();return false})
   await Promise.race([Promise.all([...el.querySelectorAll('img')].slice(0,14).map(m=>m.decode().catch(()=>{}))),new Promise(ok=>setTimeout(ok,300))])
   return {el,loops}
  })}
  return next.current.screen.then(s=>s.el)
 }
 const leave=(ticket?:Ticket)=>{play(ticket);if(!ticket)next.current?.screen.then(s=>s.loops.forEach(a=>{try{a.play()}catch{}}))}
 const all=useMemo(()=>cards.filter(c=>!c.hidden),[]),found=all.filter(c=>album?.owned.has(c.id)).length
 const collection={
  candidates:cards.filter(c=>c.kind==='candidate'&&album?.owned.has(c.id)).length,
  leaders:cards.filter(c=>c.kind==='leader'&&album?.owned.has(c.id)).length,
  seats:rows.filter(row=>row.ready&&homeReady(album,row.name as SeatName)).length
 }
 return <div className="cdesk mm" data-pan={motion}>
  <DeskMenu collection={collection} close={close} moving={motion&&!reduced} found={found} total={all.length} cart={cartSize(savedCart())} act={{play:()=>leave(),ready:warm,binder:()=>open.current?.binder(),shop:()=>open.current?.shop(),options:()=>options.current?.showModal(),quit:()=>location.assign('../index.html')}}/>
  <Wallet value={album} render={albumArt} refresh={update} play={leave} launcher={(binder,shop)=>{open.current={binder,shop};return null}}/>
  <dialog className="mmOptions" ref={options} aria-labelledby="mmHeading">
   <h2 id="mmHeading">Options</h2>
   <label>Animation Speed<select disabled={reduced} value={speed} onChange={e=>{
    const next=e.target.value as Speed
    change(next)
    try{localStorage.setItem(speedKey,next)}catch{}
    animationPace()
   }}>{Object.keys(speeds).map(k=><option key={k}>{k}</option>)}</select></label>
   <button disabled={reduced||speed==='Instant'} aria-pressed={motion&&speed!=='Instant'} onClick={()=>{
    pan(!motion);try{localStorage.setItem(mapKey,motion?'off':'on')}catch{}
   }}>Moving Camera <span>{motion&&speed!=='Instant'?'On':'Off'}</span></button>
   <button aria-pressed={sound} onClick={()=>{audio(!sound);saveSoundPref(!sound)}}>Sound Effects <span>{sound?'On':'Off'}</span></button>
   <ProfilePanel album={album} refresh={update}/>
   {reduced&&<p>Reduced motion is enabled on this device.</p>}
   <button onClick={()=>options.current?.close()}>Done</button>
  </dialog>
 </div>
}
