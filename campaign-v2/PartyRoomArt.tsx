// The desk in Parliament House, drawn in code. Pictures only: every control is a real button on top.
import {memo} from 'react'
export type Hour='day'|'late'|'evening'|'night'|'dawn'|'ballot'
/** The light changes as the rounds go by. */
export const hourOf=(round:number,rounds:number):Hour=>(['day','late','evening','night','dawn','ballot'] as const)[Math.min(5,Math.floor((round-1)/Math.max(1,rounds-1)*5.001))]
const skies:Record<Hour,[string,string,string,string,number]>={// top, horizon, land, far hills, how dark the room is
 day:['#7fb0cf','#dce9e6','#5d7a55','#7d97a0',0],late:['#6c93b8','#f0d9a6','#586f4c','#7e8a93',.06],evening:['#33466b','#e08e58','#2f3d36','#4b5063',.22],night:['#0c1526','#22314d','#111a1c','#1a2536',.4],dawn:['#5b7396','#edc7ad','#3f5045','#6d7789',.16],ballot:['#9fb2bd','#dfe5e4','#61705f','#8a99a0',.05]}

/** Canberra from the hill: the lake, Black Mountain and its tower. */
function View({hour,id='pr-sky'}:{hour:Hour,id?:string}){
 const [a,b,land,far]=skies[hour],lit=hour==='night'||hour==='evening'
 return <g><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient></defs>
  <rect width="330" height="430" fill={`url(#${id})`}/>
  {hour==='night'&&[[40,50],[92,28],[150,74],[210,36],[270,62],[306,24],[24,120],[188,110]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.3" fill="#dfe8f5"/>)}
  {(hour==='day'||hour==='ballot')&&<g fill="#fff" opacity=".55"><ellipse cx="86" cy="80" rx="52" ry="11"/><ellipse cx="124" cy="70" rx="34" ry="10"/><ellipse cx="256" cy="124" rx="44" ry="8"/></g>}
  <path d="M0 262C50 236 92 246 128 226C160 204 190 196 222 214C262 236 292 240 330 246V430H0z" fill={far}/>
  <path d="M176 206l3-58h2l1.500-26 1.500 26h2l3 58z" fill="#c9cfd0"/><path d="M174 164h18l-3 7h-12zM176 152h14v6h-14z" fill="#aab2b5"/>{lit&&<circle cx="182.500" cy="121" r="2.500" fill="#ff6a55"/>}
  <path d="M0 296C70 280 120 288 180 282S290 284 330 276V430H0z" fill={land}/>
  <path d="M0 322C90 310 190 326 330 312V352C220 362 100 350 0 360z" fill={lit?'#26395a':'#a9c3cb'}/><path d="M20 334h90M150 330h70M240 340h64" stroke="#fff" strokeWidth="1.500" opacity={lit?.18:.45}/>
  <path d="M0 356C100 346 230 358 330 346V430H0z" fill={land} opacity=".95"/>
  {[[22,318],[52,316],[236,316],[262,314],[290,312],[88,320]].map(([x,y],k)=><g key={x}><rect x={x} y={y-(k%3)*5-14} width={18+k%2*8} height={14+(k%3)*5} fill={lit?'#1b2430':'#cfcabb'}/>{lit&&<path d={`M${x+3} ${y-9}h4m4 0h4`} stroke="#ffd98a" strokeWidth="3"/>}</g>)}
  {[14,46,76,118,166,214,250,300].map((x,k)=><ellipse key={x} cx={x} cy={372+k%3*9} rx={20+k%2*8} ry={17} fill={lit?'#0e1716':k%2?'#4c6a43':'#5b7a4c'}/>)}
 </g>
}

export const Phone=()=><g><ellipse cx="110" cy="150" rx="116" ry="12" fill="#000" opacity=".4"/>
 <path d="M22 148c2-34 24-62 46-72h84c22 10 44 38 46 72q0 8-10 8H32q-10 0-10-8z" fill="#1d1f20"/><path d="M26 146c4-30 24-56 44-66h80c20 10 40 36 44 66z" fill="#2b2e30"/>
 <path d="M70 80h80l6 8H64z" fill="#3e4245"/>
 <circle cx="110" cy="116" r="33" fill="#141516"/><circle cx="110" cy="115" r="30" fill="#c9a24b"/><circle cx="110" cy="115" r="27" fill="#efe6cf"/>
 {Array.from({length:10},(_,k)=>{const a=(k*28-150)*Math.PI/180;return <circle key={k} cx={110+20*Math.cos(a)} cy={115+20*Math.sin(a)} r="4.300" fill="#2b2e30"/>})}<circle cx="110" cy="115" r="9" fill="#c9a24b"/>
 <path d="M66 68c2-8 6-10 10-10m68 0c4 0 8 2 10 10" stroke="#1d1f20" strokeWidth="7" fill="none"/>
 <g className="prHandset"><path d="M14 62c-2-26 10-40 34-42 8-1 12 4 13 11 14-5 84-5 98 0 1-7 5-12 13-11 24 2 36 16 34 42-1 9-7 12-17 12h-20c-9 0-12-5-12-13v-5c-24-6-70-6-94 0v5c0 8-3 13-12 13H31c-10 0-16-3-17-12z" fill="#232627"/><path d="M20 54c1-18 11-28 28-29M61 34c20-5 78-5 98 0" stroke="#6d7376" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7"/></g>
 <path d="M24 132c-26 4-30 26-10 30" stroke="#1d1f20" strokeWidth="6" fill="none" strokeLinecap="round"/></g>
export const Laptop=({glow='#dfe9ee'}:{glow?:string})=><g><ellipse cx="120" cy="160" rx="130" ry="10" fill="#000" opacity=".4"/>
 <path d="M34 12q0-8 8-8h156q8 0 8 8v112H34z" fill="#3a3d40"/><rect x="42" y="12" width="156" height="104" rx="2" fill={glow}/>
 <rect x="42" y="12" width="156" height="15" fill="#1f3a34"/><path d="M50 19.500h34" stroke="#f3ecd8" strokeWidth="4"/>
 <path d="M52 98l22-16 20 7 24-26 22 10 28-30 20 8" stroke="#2f7d4f" strokeWidth="4" fill="none" strokeLinejoin="round"/><path d="M52 66l22 9 20-5 24 13 22 2 28 9 20-2" stroke="#7a6f8c" strokeWidth="4" fill="none" strokeLinejoin="round"/><path d="M50 108h136" stroke="#a8b6bc" strokeWidth="2"/>
 <path d="M34 124h172l26 28q2 6-6 6H14q-8 0-6-6z" fill="#8f9497"/><path d="M42 128h156l12 14H30z" fill="#4c5053"/><path d="M98 145h44l4 7H94z" fill="#787d80"/><path d="M8 153h224" stroke="#c7cbcd" strokeWidth="1.500"/></g>
export const Folder=()=><g><ellipse cx="110" cy="142" rx="112" ry="9" fill="#000" opacity=".35"/>
 <path d="M16 34h70l12 14h108v88H16z" fill="#8c6a35"/><path d="M26 28h158v100H26z" fill="#f5eeda" transform="rotate(-2 105 78)"/><path d="M40 48h110M40 60h126M40 72h92" stroke="#8d8676" strokeWidth="2.500" opacity=".7"/>
 <path d="M10 58h192l10 80H18z" fill="#b98f4c"/><path d="M10 58h192l1.500 8H11z" fill="#d1aa66"/><rect x="66" y="84" width="88" height="28" rx="2" fill="#f5eeda"/><path d="M76 94h68M76 102h46" stroke="#6b5a3a" strokeWidth="3"/></g>
export const Paper=()=><g><ellipse cx="112" cy="140" rx="112" ry="8" fill="#000" opacity=".35"/><g transform="rotate(-4 110 80)"><path d="M12 22h196v112H12z" fill="#e7dfcb"/><path d="M16 18h196v112H16z" fill="#f4eedf"/>
 <path d="M34 36h160" stroke="#1f2020" strokeWidth="11"/><path d="M34 47.500h160" stroke="#1f2020" strokeWidth="1.500"/><path d="M34 62h96M34 75h80" stroke="#2c2d2c" strokeWidth="8"/><rect x="142" y="56" width="54" height="42" fill="#9aa39d"/><circle cx="169" cy="70" r="8" fill="#5f6964"/><path d="M152 98c0-24 34-24 34 0z" fill="#5f6964"/>
 {[88,95,102,109,116].map(y=><path key={y} d={`M34 ${y}h44M86 ${y}h44${y>102?'M142 '+y+'h54':''}`} stroke="#8b877c" strokeWidth="2"/>)}</g></g>
export const Notebook=()=><g><ellipse cx="70" cy="110" rx="70" ry="7" fill="#000" opacity=".3"/><g transform="rotate(5 70 60)"><path d="M8 10h120v94H8z" fill="#1f3a34"/><path d="M12 6h118v94H12z" fill="#fbf5e3"/>{[26,40,54,68,82].map(y=><path key={y} d={`M22 ${y}h98`} stroke="#b9c6cc" strokeWidth="1.500"/>)}<path d="M24 24q14-8 24 0t26-2M24 38q20-6 44 0M24 52q10-6 34-1" stroke="#2a3a66" strokeWidth="2.500" fill="none"/>{[18,34,50,66,82].map(y=><circle key={y} cx="14" cy={y} r="3" fill="#8f9497"/>)}</g><path d="M96 98l42-62 6 4-42 62-8 4z" fill="#b98f4c"/><path d="M96 98l-2 8 8-4z" fill="#2b2e30"/></g>
export const Pass=()=><g><ellipse cx="46" cy="106" rx="42" ry="5" fill="#000" opacity=".3"/><path d="M30 6q16 24 32 0" stroke="#1f3a34" strokeWidth="5" fill="none"/><rect x="8" y="22" width="76" height="82" rx="6" fill="#fbf8f0" stroke="#c9c1ae"/><rect x="8" y="22" width="76" height="18" rx="6" fill="#1f3a34"/><rect x="18" y="48" width="26" height="32" fill="#aab4b0"/><circle cx="31" cy="59" r="6" fill="#6c7a74"/><path d="M20 80c0-16 22-16 22 0z" fill="#6c7a74"/><path d="M52 54h24M52 64h20M18 90h54" stroke="#8b877c" strokeWidth="3.500"/></g>
const Cup=({x,y,s=1}:{x:number,y:number,s?:number})=><g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="26" cy="56" rx="32" ry="6" fill="#000" opacity=".35"/><path d="M4 8h44l-5 46q-17 5-34 0z" fill="#f2ead8"/><path d="M4 8h44l-1.500 14H5.500z" fill="#7b4f2e" opacity=".85"/><ellipse cx="26" cy="8" rx="22" ry="5" fill="#fffaf0"/><ellipse cx="26" cy="8.500" rx="18" ry="3.600" fill="#3a2214"/></g>
const Clock=({round,rounds}:{round:number,rounds:number})=>{const h=(9+(round-1)/Math.max(1,rounds-1)*10)%12/12*360;return <g><circle r="52" fill="#000" opacity=".25" cx="4" cy="6"/><circle r="50" fill="#b08a45"/><circle r="44" fill="#fbf6e8"/>{Array.from({length:12},(_,k)=><path key={k} d="M0-40v6" stroke="#2b2a26" strokeWidth={k%3?2:4} transform={`rotate(${k*30})`}/>)}<path d="M0 6v-28" stroke="#1d1e1c" strokeWidth="5" strokeLinecap="round" transform={`rotate(${h})`}/><path d="M0 8v-42" stroke="#1d1e1c" strokeWidth="3" strokeLinecap="round" transform={`rotate(${round*137%360})`}/><circle r="4" fill="#1d1e1c"/></g>}

/** The whole room for a wide screen, 1440 by 900. */
export const Room=memo(function Room({hour,round,rounds}:{hour:Hour,round:number,rounds:number}){
 const dark=skies[hour][4],lamp=dark>.1
 return <svg className="prScene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="pr-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9d0b8"/><stop offset="1" stopColor="#c2b697"/></linearGradient><linearGradient id="pr-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b3a22"/><stop offset="1" stopColor="#331e10"/></linearGradient>
   <linearGradient id="pr-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a452a"/><stop offset=".5" stopColor="#53341e"/><stop offset="1" stopColor="#2d1a0d"/></linearGradient><linearGradient id="pr-leather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#274b3f"/><stop offset="1" stopColor="#193229"/></linearGradient>
   <radialGradient id="pr-lamp"><stop offset="0" stopColor="#ffe3a6" stopOpacity=".75"/><stop offset="1" stopColor="#ffd98a" stopOpacity="0"/></radialGradient></defs>
  <rect x="-600" width="2640" height="640" fill="url(#pr-wall)"/>
  {Array.from({length:14},(_,k)=><g key={k} transform={`translate(${-560+k*190} 0)`}><path d="M0 0v640" stroke="#a89a78" strokeWidth="2" opacity=".5"/></g>)}
  <rect x="-600" y="520" width="2640" height="130" fill="url(#pr-wood)"/><path d="M-600 520h2640" stroke="#8d6239" strokeWidth="5"/>{Array.from({length:15},(_,k)=><rect key={k} x={-580+k*180} y="540" width="156" height="92" fill="none" stroke="#24130a" strokeWidth="3" opacity=".7"/>)}
  <g transform="translate(24 44)"><rect x="-16" y="-16" width="262" height="446" fill="#4a2d18"/><rect x="-16" y="-16" width="262" height="446" fill="none" stroke="#7b5330" strokeWidth="4"/><svg x="0" y="0" width="230" height="414" viewBox="40 0 230 414"><View hour={hour}/></svg><path d="M115 0v414M0 150h230" stroke="#5b3a22" strokeWidth="9"/><path d="M0 0h30c6 140 2 290-8 414H0zM230 0h-30c-6 140-2 290 8 414h22z" fill="#2f5145" opacity=".95"/><path d="M10 0c4 150 2 290-2 414M22 0c4 150 0 290-6 414M220 0c-4 150-2 290 2 414M208 0c-4 150 0 290 6 414" stroke="#203a31" strokeWidth="2" fill="none"/></g>
  <g transform="translate(1326 112)"><Clock round={round} rounds={rounds}/></g>
  <g transform="translate(1290 200)"><path d="M96 0v440" stroke="#b08a45" strokeWidth="7"/><circle cx="96" cy="-6" r="9" fill="#d1aa66"/><path d="M92 8C60 40 26 60 8 190c-6 60 0 110 14 150 20-20 40-28 70-32z" fill="#1c2f63"/><path d="M92 8C70 40 58 70 54 116l38-10z" fill="#eef0ee"/><path d="M92 20C76 44 68 66 64 104M90 60L56 84" stroke="#b5202f" strokeWidth="7" fill="none"/><path d="M40 200l4 9 9 0-7 7 3 9-9-5-8 5 2-9-7-7 9 0zM66 160l3 6 6 0-5 5 2 6-6-3-5 3 1-6-5-5 6 0zM70 236l3 6 6 0-5 5 2 6-6-3-5 3 1-6-5-5 6 0z" fill="#fff"/><path d="M60 40C40 110 38 220 46 322" stroke="#0f1d42" strokeWidth="5" opacity=".5" fill="none"/></g>
  <path d="M-600 640H2040V900H-600z" fill="url(#pr-top)"/><path d="M-600 640H2040" stroke="#96683c" strokeWidth="4"/>{Array.from({length:18},(_,k)=><path key={k} d={`M${-600+k*37%300} ${656+k*14}c500 ${k%3*4-4} 1200 ${4-k%4*3} 2600 0`} stroke="#26150a" strokeWidth="1.500" opacity=".45" fill="none"/>)}
  <path d="M300 664H1140L1230 900H210z" fill="url(#pr-leather)"/><path d="M314 674H1126L1206 890H234z" fill="none" stroke="#c9a24b" strokeWidth="2.500" opacity=".8"/>
  {lamp&&<ellipse cx="1190" cy="690" rx="420" ry="190" fill="url(#pr-lamp)" opacity={.35+dark}/>}
  <g transform="translate(1156 498)"><ellipse cx="52" cy="190" rx="60" ry="10" fill="#000" opacity=".4"/><ellipse cx="52" cy="182" rx="46" ry="11" fill="#b08a45"/><ellipse cx="52" cy="179" rx="46" ry="10" fill="#d1aa66"/><path d="M52 178V72" stroke="#c9a24b" strokeWidth="8"/><path d="M-14 74q8-54 66-54t66 54z" fill="#1f6b52"/><path d="M-14 74q8-54 66-54t66 54z" fill={lamp?'#7fd3a8':'#000'} opacity={lamp?.35:.12}/><path d="M-16 74h136v7H-16z" fill="#d1aa66"/><path d="M12 32q14-8 34-8" stroke="#bfe6d2" strokeWidth="4" fill="none" opacity=".6" strokeLinecap="round"/></g>
  {Array.from({length:Math.min(4,Math.ceil(round/rounds*4))},(_,k)=><Cup key={k} x={[1108,1056,1290,268][k]} y={[796,828,740,690][k]} s={[1,.95,.86,.8][k]}/>)}
  {round>2&&<g opacity=".95"><path d="M618 836l116-14 8 60-116 14z" fill="#f4eedf"/><path d="M632 846l80-10M634 857l86-10M636 868l58-7" stroke="#9b9482" strokeWidth="2.500"/></g>}{round>4&&<path d="M560 860l104 6-4 54-104-6z" fill="#e9e1cd"/>}
  {dark>0&&<rect x="-600" width="2640" height="900" fill="#0a1020" opacity={dark*.62}/>}
  {lamp&&<g><ellipse cx="1208" cy="640" rx="300" ry="170" fill="url(#pr-lamp)" opacity={dark*1.3}/></g>}
 </svg>
})
/** The strip of window above the phone layout. */
export const Strip=memo(function Strip({hour}:{hour:Hour}){return <svg className="prStrip" viewBox="0 130 330 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><View hour={hour} id="pr-sky2"/><path d="M110 0v430M220 0v430" stroke="#4a2d18" strokeWidth="6"/></svg>})
export const Object_=({of,box}:{of:'phone'|'laptop'|'folder'|'paper'|'notes'|'pass',box?:string})=>{
 const A={phone:Phone,laptop:Laptop,folder:Folder,paper:Paper,notes:Notebook,pass:Pass}[of],view={phone:'0 12 222 152',laptop:'0 0 240 172',folder:'4 16 214 136',paper:'0 6 224 144',notes:'0 0 150 120',pass:'0 0 92 114'}[of]
 return <svg viewBox={box??view} aria-hidden="true"><A/></svg>
}
