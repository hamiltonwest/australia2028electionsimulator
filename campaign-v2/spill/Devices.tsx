// The parts of the desk that have real depth. Everything here is lit by the desk lamp: camera.ts works out which way that is for each thing
// (--lx and --ly point away from the lamp, --hx is where along its back edge the light lands) and devices.css uses nothing else.
import {memo} from 'react'
const mix=(a:number[],b:number[],t:number)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join()+')'
type Slice={l:number,t:number,w:number,h:number,z:number,r:number,c:string,top?:boolean}
/** A rounded solid, built up in slices from the desk phone outwards. */
function solid(l:number,t:number,w:number,h:number,z0:number,z1:number,n:number,r:number,round:number,dark:number[],light:number[]):Slice[]{
 return Array.from({length:n},(_,k)=>{const q=k/(n-1),edge=q<.5?0:round*(1-Math.sqrt(Math.max(0,1-((q-.5)/.5)**2)));return {l:l+edge,t:t+edge,w:w-edge*2,h:h-edge*2,z:z0+(z1-z0)*q,r:Math.max(6,r-edge*.6),c:mix(dark,light,q**1.25),top:k===n-1}})
}
export const Handset=memo(({tall}:{tall:boolean})=>{
 const H=tall?326:256,body=[...solid(25,38,46,H-76,18,42,6,16,10,[13,14,12],[70,73,66]),...solid(3,0,90,76,4,40,8,30,15,[13,14,12],[78,81,73]),...solid(3,H-76,90,76,4,40,8,30,15,[13,14,12],[78,81,73])]
 return <div className="sp-hs" style={{height:H}}><b className="sp-hsh"/>{body.map((s,k)=><b key={k} className={s.top?'sp-top':''} style={{left:s.l,top:s.t,width:s.w,height:s.h,borderRadius:s.r,transform:`translateZ(${s.z.toFixed(1)}px)`,'--c':s.c} as React.CSSProperties}/>)}</div>
})
/** The body under the face: its front lip, its right side, and the wedge it stands on. */
export const PhoneBody=()=><><div className="sp-front"/><div className="sp-side_"/></>
export const Grille=()=><div className="sp-grille"/>
/** Shadows the keys throw on the face, on the same grid as the keys. */
export const KeyShades=()=><><div className="sp-pads sp-shades" aria-hidden="true">{Array.from({length:12},(_,k)=><i key={k}/>)}</div><div className="sp-fast sp-shades" aria-hidden="true"><em/><i/><i/></div></>
const rows=[Array(14).fill(1),[1.5,...Array(13).fill(1)],[1.8,...Array(11).fill(1),1.9],[2.3,...Array(10).fill(1),2.3],[1.1,1.1,1.1,1.3,6,1.3,1.1,1.1,1.1]] as number[][]
/** A laptop's keys, one by one, sunk into their tray. */
export const LaptopKeys=memo(()=>{
 const W=373,H=146,h=H/5,keys=rows.flatMap((ws,r)=>{const u=(W-12-(ws.length-1)*3)/ws.reduce((a,b)=>a+b);let x=6;return ws.map(q=>{const k={x,y:6+r*h*.955,w:u*q,h:h-7};x+=u*q+3;return k})})
 return <svg className="sp-kb" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sp-kc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#50534b"/><stop offset="1" stopColor="#292b27"/></linearGradient></defs><rect width={W} height={H} rx="7" fill="#191a18"/><g className="sp-kshade" fill="#000" opacity=".8">{keys.map((k,i)=><rect key={i} x={k.x} y={k.y+1} width={k.w} height={k.h+1} rx="3.500"/>)}</g><g fill="#0d0e0c">{keys.map((k,i)=><rect key={i} x={k.x} y={k.y+2.2} width={k.w} height={k.h} rx="3.500"/>)}</g><g fill="url(#sp-kc)" stroke="#666960" strokeWidth=".7">{keys.map((k,i)=><rect key={i} x={k.x} y={k.y} width={k.w} height={k.h} rx="3.500"/>)}</g></svg>
})
/** A sign-here flag. The clear, dotted end is stuck to the page with its arrow at the line, and the yellow tab hangs over the edge. `id` keeps two on one screen apart. */
export const SignFlag=({id}:{id:string})=><svg className="sp-signflag" viewBox="0 0 150 66" aria-hidden="true"><defs><pattern id={'sp-dots-'+id} width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.3" fill="#d8232a"/><circle cx="7.5" cy="7.5" r="1.3" fill="#d8232a"/></pattern><linearGradient id={'sp-tab-'+id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f2cf00"/><stop offset=".1" stopColor="#ffe100"/><stop offset="1" stopColor="#fdd900"/></linearGradient></defs>
 <path d="M87 4h64q3 0 3 3v60q0 3-3 3H87z" opacity=".2"/><path d="M1 1h83v64H1z" fill={`url(#sp-dots-${id})`} stroke="#0000001c"/><path d="M84 0h63q3 0 3 3v60q0 3-3 3H84z" fill={`url(#sp-tab-${id})`}/>
 <path d="M4 33C18 30 28 22 34 9v12h40v24H34v12C28 44 18 36 4 33z" fill="#ffe100" stroke="#d8232a" strokeWidth="3" strokeLinejoin="round"/><g fill="#d8232a" fontFamily="Arial,Helvetica,sans-serif" fontStyle="normal" fontWeight="900" textAnchor="middle"><text x="117" y="32" fontSize="24" textLength="54" lengthAdjust="spacingAndGlyphs">SIGN</text><text x="117" y="54" fontSize="19" textLength="50" lengthAdjust="spacingAndGlyphs">HERE</text></g></svg>
/** Markers and the duster. The loading screen's board has the same ones. */
export const Tray=()=><div className="sp-tray">{['#1c6b43','#23262a','#8d2f2a'].map(c=><i key={c} style={{'--c':c} as React.CSSProperties}/>)}<b/></div>
