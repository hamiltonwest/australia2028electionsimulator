// The room around the campaign office: a monitor on a desk, or a phone lying on it. Pictures only. The working screen sits on top.
// Sizes keep to one scale, so the props match the monitor. Small screens lose the edges of the room first, never the words.
import {memo,useEffect,useState,type CSSProperties,type ReactNode} from 'react'
import * as scene from './officeScene'
import {Graph,Sheet,type Wall} from './OfficeWall'

type Layout={kind:'pc'|'phone'|'bare',w:number,h:number,u:number,x:number,y:number,sw:number,sh:number}
export function layoutFor(w:number,h:number):Layout{
 const u=h/900
 if(h<560)return {kind:'bare',w,h,u,x:0,y:0,sw:w,sh:h}
 if(w<960){const side=w<360?7:w>600?26:14,top=h<700?22:w>600?60:44,foot=h<700?10:16;return {kind:'phone',w,h,u,x:side,y:top,sw:w-side*2,sh:h-top-foot}}
 const sw=Math.round(Math.max(900*u,Math.min(900,w-128))),sh=Math.round(Math.max(640*u,Math.min(626,h-84)))
 return {kind:'pc',w,h,u,x:Math.round((w-sw)/2),y:Math.round(Math.min(42*u,(h-sh)/2)),sw,sh}
}
const read=()=>layoutFor(innerWidth,innerHeight)
export function useLayout(){
 const [at,set]=useState(read)
 useEffect(()=>{const go=()=>set(read());addEventListener('resize',go);return ()=>removeEventListener('resize',go)},[])
 return at
}
const Raw=({html,at}:{html:string,at?:string})=><g transform={at} dangerouslySetInnerHTML={{__html:html}}/>
const Pin=({x,y}:{x:number,y:number})=><><circle cx={x-2.5} cy={y+2.5} r="5" opacity=".35"/><circle cx={x} cy={y} r="5" fill="#8b8c80"/><circle cx={x-1.5} cy={y-1.5} r="1.6" fill="#fff" opacity=".8"/></>
/** A sheet of paper pinned square to the wall. */
const Hung=({x,y,w,h,children}:{x:number,y:number,w:number,h:number,children?:ReactNode})=><g transform={`translate(${x} ${y})`}><rect x="-6" y="5" width={w} height={h} opacity=".34" filter="url(#or-soft3)"/><rect x="-1" y="2" width={w} height={h} opacity=".4" filter="url(#or-soft2)"/><rect width={w} height={h} fill="#e3dabf"/><svg x="6" y="6" width={w-12} height={h-12}>{children}</svg><Pin x={w/2} y={5}/></g>

const Back=memo(function Back({at:{w,h,u,x,y,sw,sh},wall,open}:{at:Layout,wall?:Wall,open:()=>void}){
 const left=x-50*u,right=x+sw+48*u,foot=y+sh+70*u,mid=x+sw/2,drop=Math.max(0,foot-752*u)
 const L=`translate(${left-220*u} 0) scale(${u})`,R=`translate(${right-1218*u} 0) scale(${u})`,C=`translate(${mid-720*u} 0) scale(${u})`,F=`translate(${mid-720*u} ${drop}) scale(${u})`
 // The case is drawn to fit the screen inside it.
 const t=y-34*u,q=30*u,path=`M${left+q+4*u} ${t}H${right-q-4*u}q${q} 0 ${q} ${q}L${right+4*u} ${foot-46*u}q${2*u} ${42*u} ${-38*u} ${44*u}L${right-58*u} ${foot}H${left+58*u}L${left+34*u} ${foot-2*u}q${-40*u}-${2*u} ${-38*u} ${-44*u}L${left+4*u} ${t+q}q0 ${-q} ${q} ${-q}z`
 const inset=(n:number,r:number,fill:string)=><rect x={x-n*u} y={y-n*.86*u} width={sw+2*n*u} height={sh+1.72*n*u} rx={r*u} fill={fill}/>
 return <svg className="roomBack" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><defs dangerouslySetInnerHTML={{__html:scene.defs+'<linearGradient id="or-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#20292a"/><stop offset="1" stop-color="#2b3331"/></linearGradient>'}}/>
  <rect width={w} height={h} fill="url(#or-wall)"/><ellipse cx={mid} cy={390*u} rx={820*u} ry={480*u} fill="url(#or-scr)" opacity=".55"/>
  <Raw html={scene.right} at={R}/>
  <rect width={left+20*u} height={640*u} fill="#060a0b" opacity=".3"/><g transform={L} className="roomWall" onClick={wall?open:undefined}>{wall?<><Hung x={6} y={34} w={208} h={294}><Sheet wall={wall}/></Hung><Hung x={36} y={372} w={147} h={208}><Graph wall={wall}/></Hung></>:<><Hung x={6} y={34} w={208} h={294}/><Hung x={36} y={372} w={147} h={208}/></>}</g>
  <Raw html={scene.desk} at={C}/><Raw html={scene.glow} at={R}/><Raw html={scene.lamp} at={R}/>
  <Raw html={scene.cables} at={F}/>
  <g transform={F}><ellipse cx="672" cy="798" rx="400" ry="20" opacity=".62" filter="url(#or-soft)"/><ellipse cx="706" cy="787" rx="268" ry="14" opacity=".7" filter="url(#or-soft3)"/><ellipse cx="720" cy="782" rx="262" ry="17" fill="#1b1c1a"/><ellipse cx="720" cy="777" rx="262" ry="16" fill="#3a3b37"/><path d="M560 740H880L908 778H532z" fill="#2a2b28"/></g>
  <path d={path} fill="url(#or-case)" stroke="#161715" strokeWidth="2"/><path d={path} fill="url(#or-side)"/><path d={`M${left+38*u} ${t+4*u}H${right-38*u}`} stroke="#a4a698" strokeWidth={2.5*u} opacity=".8"/><path d={`M${right-2*u} ${t+60*u}L${right+1*u} ${foot-60*u}`} stroke="#e8b96a" strokeWidth={3*u} opacity=".55"/>
  {inset(24,28,'url(#or-well)')}{inset(15,22,'#11120f')}{inset(8,18,'#050605')}
  <g transform={`translate(${mid-720*u} ${foot-752*u}) scale(${u})`}>
   {[-430,-248].map(g=><g key={g} fill="#131412">{Array.from({length:72},(_,k)=><circle key={k} cx={720+g+k%18*9} cy={716+Math.floor(k/18)*8} r="2.3"/>)}</g>)}
   <rect x="664" y="713" width="112" height="24" rx="3" fill="#23241f"/><rect x="664" y="712" width="112" height="23" rx="3" fill="#565850"/><text x="720" y="728" fontSize="13" fontWeight="700" letterSpacing="1" textAnchor="middle" fill="#f3efdd" fontFamily="Verdana,sans-serif">TALLY PRO</text>
   {[0,1,2,3].map(k=><g key={k}><rect x={948+k*36} y="719" width="26" height="12" rx="5" fill="#1b1c1a"/><rect x={948+k*36} y="717" width="26" height="12" rx="5" fill="#5c5e56"/></g>)}
   <circle cx="1140" cy="723" r="13" fill="#5c5e56" stroke="#1b1c1a" strokeWidth="1.500"/><path d="M1140 716v6M1135 719a6 6 0 1 0 10 0" stroke="#e9e5d2" strokeWidth="1.800" fill="none" strokeLinecap="round"/><circle cx="1166" cy="723" r="9" fill="#7be39b" opacity=".28"/><circle cx="1166" cy="723" r="3.400" fill="#8ff0ad"/></g></svg>
})
const Front=memo(function Front({w,h,u,x,y,sw,sh}:Layout){
 const drop=Math.max(0,y+sh+70*u-752*u),left=x-50*u,right=x+sw+48*u
 return <svg className="roomFront" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><path d={`M${x} ${y}h${sw*.27}L${x+sw*.07} ${y+sh*.42} ${x} ${y+sh*.56}z`} fill="#fff" opacity=".045"/><rect x={x} y={y} width={sw} height={sh} rx={12*u} fill="none" stroke="#000" strokeOpacity=".4" strokeWidth={5*u}/>
  <Raw html={scene.front} at={`translate(${x+sw/2-720*u} ${drop}) scale(${u})`}/><Raw html={scene.box} at={`translate(${left-220*u} 0) scale(${u})`}/><Raw html={scene.mug} at={`translate(${right-1218*u} 0) scale(${u})`}/><rect width={w} height={h} fill="url(#or-vig)"/></svg>
})
const PhoneBack=memo(function PhoneBack({w,h,x,y,sw,sh}:Layout){
 const s=Math.max(w/390,h/844),r=w<360?30:46
 return <svg className="roomBack" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><defs dangerouslySetInnerHTML={{__html:scene.defs}}/><Raw html={scene.phone} at={`translate(${w-390*s} 0) scale(${s})`}/>
  <rect x={x-19} y={y+8} width={sw+14} height={sh+12} rx={r} opacity=".5" filter="url(#or-soft)"/><rect x={x-11} y={y+1} width={sw+14} height={sh+12} rx={r} opacity=".65" filter="url(#or-soft3)"/>
  {[[0,124,30],[0,178,54],[0,246,54],[1,192,84]].map(([side,top,tall])=><rect key={side+'-'+top} x={side?x+sw+3:x-10} y={y+top} width="7" height={tall} rx="3" fill="#8b8d86"/>)}
  <rect x={x-7} y={y-7} width={sw+14} height={sh+14} rx={r} fill="#232321" stroke="#8b8d86" strokeWidth="2"/></svg>
})
/** Everything but the working screen, which goes in as children. */
export function OfficeRoom({wall,open,children}:{wall?:Wall,open:()=>void,children:ReactNode}){
 const at=useLayout()
 return <div className="officeRoom" data-kind={at.kind}>
  {at.kind==='pc'?<Back at={at} wall={wall} open={open}/>:at.kind==='phone'&&<PhoneBack {...at}/>}
  <div className="roomScreen" style={{left:at.x,top:at.y,width:at.sw,height:at.sh,'--z':Math.min(1.3,Math.max(1,at.u))} as CSSProperties}>{children}</div>
  {at.kind==='pc'&&<Front {...at}/>}</div>
}
