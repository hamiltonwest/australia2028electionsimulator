import {ProfilePanel} from './collection/ProfilePanel'
import {memo,useEffect,useRef,useState} from 'react'
import {useAlbum} from './Build'
import {albumArt,loadShapes} from './Cork'
import {Emblem} from './Emblem'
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

function Wordmark(){
 return <div className="mmBrand">
  <div className="mmCrest" aria-hidden="true"><i/><Emblem/><i/></div>
  <h1>Campaign ’28</h1>
  <div className="mmSub">Australian Federal Election</div>
 </div>
}

const icons={
 Play:<path fill="currentColor" strokeWidth="1" d="M6 4.9a1.5 1.5 0 0 1 2.27-1.28l12 7.1a1.5 1.5 0 0 1 0 2.56l-12 7.1A1.5 1.5 0 0 1 6 19.1Z"/>,
 Shop:<path d="M3 10v10a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V10M2 8l2.3-5h15.4L22 8v.5a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0ZM7 8.5 8 3m4 5.5V3m5 5.5L16 3M9 21v-6h6v6"/>,
 Binder:<><rect x="5" y="2.5" width="15" height="19" rx="2.5"/><path d="M2.5 7H7m-4.5 5H7m-4.5 5H7m3-14v18M13 7h4"/></>,
 Options:<><path d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></>,
 'Quit Game':<path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5m-1-9h12m-5-5 5 5-5 5"/>
}
function Key({label,action}:{label:keyof typeof icons,action:()=>void}){
 return <button className="mmKey" onClick={action}>
  <svg viewBox="0 0 24 24" aria-hidden="true">{icons[label]}</svg>{label}
 </button>
}

export function MainMenu({play}:{play:(ticket?:Ticket)=>void}){
 const {album,refresh}=useAlbum()
 const update=()=>refresh(v=>v+1)
 const options=useRef<HTMLDialogElement>(null)
 const [motion,pan]=useState(()=>{try{return localStorage.getItem(mapKey)!=='off'}catch{return true}})
 const [speed,change]=useState(speedPref)
 const [sound,audio]=useState(soundPref)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 useEffect(()=>{animationPace()},[])
 return <div className="cdesk mm" data-pan={motion}>
  <Panorama/>
  <div className="mmShade"/>
  <div className="mmInner">
   <Wordmark/>
   <nav className="mmKeys" aria-label="Main Menu">
    <Key label="Play" action={()=>play()}/>
    <Wallet value={album} render={albumArt} refresh={update} play={play} launcher={(binder,shop)=><>
     <Key label="Shop" action={shop}/>
     <Key label="Binder" action={binder}/>
    </>}/>
    <div className="mmPair">
     <Key label="Options" action={()=>options.current?.showModal()}/>
     <Key label="Quit Game" action={()=>location.assign('../index.html')}/>
    </div>
   </nav>
  </div>
  <div className="mmFoot"><span>Campaign ’28 · Beta</span><span className="mmMotto">Every vote counts!</span><span>Australia 2028 Election Simulator</span></div>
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
   }}>Moving Map <span>{motion&&speed!=='Instant'?'On':'Off'}</span></button>
   <button aria-pressed={sound} onClick={()=>{audio(!sound);saveSoundPref(!sound)}}>Sound Effects <span>{sound?'On':'Off'}</span></button>
   <ProfilePanel album={album} refresh={update}/>
   {reduced&&<p>Reduced motion is enabled on this device.</p>}
   <button onClick={()=>options.current?.close()}>Done</button>
  </dialog>
 </div>
}
