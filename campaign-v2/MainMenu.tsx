import {ProfilePanel} from './collection/ProfilePanel'
import {memo,useEffect,useMemo,useRef,useState} from 'react'
import {useAlbum} from './Build'
import {albumArt,loadShapes} from './Cork'
import {DeskMenu} from './DeskMenu'
import {cards} from './collection/catalogue'
import {cartSize,savedCart} from './collection/Store'
import {partyOf} from './service'
import {Wallet} from './collection/Wallet'
import type {Ticket} from './collection/store'
import {animationPace,speeds,speedKey,speedPref,type Speed} from './motion'
import {soundPref,saveSoundPref} from './sound'
import './mainMenu.css'

const mapKey='campaign_v2_menu_pan'
const paint:Record<string,string>={ALP:'#dc6859',NAT:'#479779',LIB:'#648cc4',GRN:'#8bbf52',ON:'#df883d',IND:'#69bfbd'}
const stops=[
 ['Melbourne',444.1,425.6],['Sydney',531.2,364.5],['Canberra',502.3,386.4],
 ['Newcastle',540.7,350.5],['Bendigo',433.2,408.6],['Ballarat',430.3,416.7],
 ['Wagga Wagga',478.5,385.5],['Dubbo',491.5,337.7],['Albury',464.8,398.7],
 ['Wollongong',528.4,373],['Geelong',437,431.2],['Port Macquarie',553,329.4]
] as const
// One static vector layer. Only its outer transform moves.
const Panorama=memo(function Panorama(){
 const [portrait,resize]=useState(()=>innerHeight>innerWidth)
 useEffect(()=>{
  const q=matchMedia('(orientation:portrait)')
  const update=()=>resize(q.matches)
  q.addEventListener('change',update)
  return ()=>q.removeEventListener('change',update)
 },[])
 const [shapes,show]=useState<Awaited<ReturnType<typeof loadShapes>>>([])
 useEffect(()=>{loadShapes().then(show).catch(()=>{})},[])
 return <div className="mmPan" aria-hidden="true">
  <svg viewBox={portrait?'403 291 176 189':'399 338 173 109'} preserveAspectRatio="xMidYMid slice">
   <defs>
    <pattern id="mmGrid" width="7" height="7" patternUnits="userSpaceOnUse">
     <path d="M0 7V0H7" fill="none" stroke="#fff9d9" strokeWidth=".13" opacity=".36"/>
    </pattern>
   </defs>
   <g stroke="#292728" strokeWidth=".18" strokeLinejoin="round">
    {shapes.map(s=><path key={s.name} d={s.d} fill={paint[partyOf(s.name)]??'#a99070'}/>)}
   </g>
   <path d="M355 300h270v200H355z" fill="url(#mmGrid)"/>
   {shapes.length>0&&<g fill="#fff6d6" stroke="#272219" paintOrder="stroke">
    <path d="M437 431Q438 427 444 425Q467 424 465 399Q463 380 478 385Q490 390 502 386Q525 390 531 364Q532 355 541 350Q557 344 553 329" fill="none" stroke="#ffe3a2" strokeWidth=".42" strokeDasharray="1.2 1"/>
    {stops.map(([name,x,y])=><g transform={`translate(${x} ${y})`} key={name}>
     <circle r=".68" strokeWidth=".6"/>
     <text x="1.6" y=".65" strokeWidth=".55" fontSize="2.25" fontWeight="700">{name}</text>
    </g>)}
   </g>}
  </svg>
 </div>
})

const front=<Panorama/>
export function MainMenu({play}:{play:(ticket?:Ticket)=>void}){
 const {album,refresh}=useAlbum()
 const update=()=>refresh(v=>v+1)
 const options=useRef<HTMLDialogElement>(null),open=useRef<{binder:()=>void,shop:()=>void}>(undefined)
 const [motion,pan]=useState(()=>{try{return localStorage.getItem(mapKey)!=='off'}catch{return true}})
 const [speed,change]=useState(speedPref)
 const [sound,audio]=useState(soundPref)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 useEffect(()=>{animationPace()},[])
 const all=useMemo(()=>cards.filter(c=>!c.hidden),[]),found=all.filter(c=>album?.owned.has(c.id)).length
 return <div className="cdesk mm" data-pan={motion}>
  <DeskMenu map={front} moving={motion&&!reduced} found={found} total={all.length} cart={cartSize(savedCart())} act={{play:()=>play(),binder:()=>open.current?.binder(),shop:()=>open.current?.shop(),options:()=>options.current?.showModal(),quit:()=>location.assign('../index.html')}}/>
  <Wallet value={album} render={albumArt} refresh={update} play={play} launcher={(binder,shop)=>{open.current={binder,shop};return null}}/>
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
