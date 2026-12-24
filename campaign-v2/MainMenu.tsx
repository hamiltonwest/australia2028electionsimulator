import {memo,useEffect,useRef,useState} from 'react'
import {loadShapes,useAlbum,albumArt} from './Build'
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

// Original stepped lettering with a brass year and a deep printed edge.
const letters:Record<string,string>={
 C:'M1 0H6V2H2V6H6V8H1V7H0V1H1Z',
 A:'M1 0H5V1H6V8H4V6H2V8H0V1H1ZM2 2V4H4V2Z',
 M:'M0 0H2V1H3V2H4V1H5V0H7V8H5V4H4V5H3V4H2V8H0Z',
 P:'M0 0H5V1H6V5H5V6H2V8H0ZM2 2V4H4V2Z',
 I:'M0 0H4V2H3V6H4V8H0V6H1V2H0Z',
 G:'M1 0H6V2H2V6H4V5H3V3.5H6V8H1V7H0V1H1Z',
 N:'M0 0H2V1H3V2.5H4V4H5V0H7V8H5V7H4V5.5H3V4H2V8H0Z',
 '’':'M0 0H2V2H1.4V3H0V2H.5V1.6H0Z',
 '2':'M0 0H5V1H6V4H5V5H2V6H6V8H0V4H1V3H4V2H0Z',
 '8':'M1 0H5V1H6V3.5H5V4.5H6V7H5V8H1V7H0V4.5H1V3.5H0V1H1ZM2 1.7V3.2H4V1.7ZM2 4.8V6.3H4V4.8Z'
}
function Wordmark(){
 return <div className="mmBrand">
  <div className="mmCrest"><i/>✦<Emblem/>✦<i/></div>
  <h1 aria-label="Campaign ’28">
   <svg aria-hidden="true" viewBox="-1 -1 71 11.5">
    <defs>{['ivory','brass'].map((id,i)=><linearGradient key={id} id={id} x2="0" y2="1">
     <stop stopColor={i?'#ffefa5':'#fffef1'}/><stop offset=".54" stopColor={i?'#ffce54':'#fff1cb'}/>
     <stop offset=".55" stopColor={i?'#edb336':'#ead5a7'}/><stop offset="1" stopColor={i?'#ffda72':'#fff3d2'}/>
    </linearGradient>)}</defs>
    {Array.from('CAMPAIGN’28',(letter,i)=><g key={i} transform={'translate('+[0,6.6,13.2,20.8,27.4,34,38.6,45.2,54.1,56.8,63.4][i]+' 0)'} fillRule="evenodd">
     <path d={letters[letter]} stroke="#180f07" strokeWidth="1" transform="translate(0 1.15)"/>
     <path d={letters[letter]} stroke="#180f07" strokeWidth="1" transform="translate(0 .45)"/>
     <path d={letters[letter]} fill={i<8?'#927046':'#a46012'} transform="translate(0 1)"/>
     <path d={letters[letter]} fill={'url(#'+(i<8?'ivory':'brass')+')'} stroke="#251808" strokeWidth=".2"/>
    </g>)}
   </svg>
  </h1>
  <div className="mmSub">Australian Federal Election</div>
  <div className="mmSplash">Every vote counts!</div>
 </div>
}

const icons={
 Play:'M5 2H8V4H11V6H14V8H17V12H14V14H11V16H8V18H5Z',
 Shop:'M3 2H17V4H18V7H19V10H16V9H14V10H11V9H9V10H6V9H4V10H1V7H2V4H3ZM3 11H5V16H9V12H13V16H15V11H17V18H3Z',
 Binder:'M4 2H17V18H4V16H2V14H4V11H2V9H4V6H2V4H4ZM7 4V16H8V4ZM10 5V8H15V5Z',
 Options:'M8 1H12V4H14V3H16V5H18V7H16V8H19V12H16V14H18V16H16V18H14V16H12V19H8V16H6V18H4V16H2V14H4V12H1V8H4V6H2V4H4V2H6V4H8ZM8 7V8H7V12H8V13H12V12H13V8H12V7Z',
 'Quit Game':'M2 2H11V5H5V15H11V18H2ZM12 5H14V7H16V9H18V11H16V13H14V15H12V12H7V8H12Z'
}
function Key({label,action}:{label:keyof typeof icons,action:()=>void}){
 return <button className="mmKey" onClick={action}>
  <svg viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d={icons[label]}/></svg>{label}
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
  <div className="mmFoot"><span>Campaign ’28 · Beta</span><span>Australia 2028 Election Simulator</span></div>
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
   {reduced&&<p>Reduced motion is enabled on this device.</p>}
   <button onClick={()=>options.current?.close()}>Done</button>
  </dialog>
 </div>
}
