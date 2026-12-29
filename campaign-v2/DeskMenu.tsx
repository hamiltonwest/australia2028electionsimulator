// The title screen: a desk seen from above. The newspaper starts a campaign, the phone or laptop is the shop and the binder is the binder.
// Everything on it has real height, and one camera looks at all of it. Tapping something brings the camera down until that thing
// sits exactly where the next screen starts, so there is no cut.
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {measure} from './collection/Binder'
import {useWide} from './collection/Store'
import {FrontPage,GuidePage,LettersPage} from './DeskPaper'
import {leaveSeam} from './collection/seam'
import {animationPace} from './motion'
import {playCue,soundPref} from './sound'
import './deskMenu.css'

type Spot={x:number,y:number,w:number,h:number}
type Look={k:number,ix:number,iy:number,iz:number,cx:number,cy:number,rx:number,ry:number,/** Turned on the spot, to straighten something lying at an angle. */rz?:number}
const DEPTH=1500,clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
/** Quick to answer, slow to settle. */
const ease=(t:number)=>{const u=1-(1-t)**1.45;return u<.5?2*u*u:1-(-2*u+2)**2/2},out=(t:number)=>1-(1-t)**4
/** How dark the room is around the lamp. */
const sky=()=>{const h=new Date().getHours();return h<6||h>=20?'night':h<9?'dawn':h<17?'day':'late'}

/** How big things really are, in millimetres. The newspaper sets the scale: a broadsheet is 400 wide, and everything else is measured against it. */
const MM={paper:400,binder:270,laptop:312,phone:148,tablet:240,mug:86,pen:140,note:[127,76],directory:210}
/** Where each thing goes. `u` is how many screen pixels one unit is when nothing is tilted. */
function arrange(vw:number,vh:number,laptop:boolean){
 const wide=vw>vh*1.05,u=wide?Math.min(vw/1280,vh/700):Math.min(vw/390,vh/640),W=vw/u,H=vh/u
 const b=measure().style as Record<string,string>,n=(k:string)=>parseFloat(b[k]),bw=n('--gap')/2+n('--pw')+n('--edge'),bh=n('--ph')+2*n('--edgeY'),bx=n('--x'),by=n('--y')-n('--edgeY')
 // What the shop will fill: a laptop lid on a computer, the screen under the top bar on a phone.
 /** Everything is drawn this much bigger than its own units, then shrunk by the camera, so a big screen never stretches it. */
 const Z=Math.round(clamp(u*1.5/Math.min(devicePixelRatio||1,2),1.3,2.2)*20)/20
 const sw=laptop?Math.min(vw-96,1500):vw,sh=laptop?vh-104:vh-52
 const fit=(aw:number,ah:number,w:number,h:number)=>{const q=Math.min(aw/w,ah/h);return {w:w*q,h:h*q}}
 const pad=Math.min(vw,vh)>=600
 if(wide){
  const ph=Math.min(H-92,640),pw=ph*.7,px=W/2-pw/2-(laptop?30:0),bk=fit(Math.min(px-72,MM.binder*pw/MM.paper*1.04),H*.7,bw,bh),room=W-(px+pw)-84
  const mm=pw/MM.paper,d=laptop?fit(Math.min(room,MM.laptop*mm*1.04),260,sw,sh):fit(Math.min(room,(pad?MM.tablet:MM.phone)*mm*1.12),H*.5,sw+26,sh+26)
  return {u,Z,W,H,wide,page:n('--pw'),bw,bh,bx,by,sw,sh,paper:{x:px,y:(H-ph)/2-4,w:pw,h:ph},binder:{x:(px-bk.w)/2+4,y:(H-bk.h)/2+4,w:bk.w,h:bk.h},
   device:{x:px+pw+(W-px-pw-d.w)/2,y:laptop?H*.16:H*.27,w:d.w,h:d.h},mm,notes:{x:W-MM.note[0]*mm-MM.note[1]*mm-52,y:laptop?H-MM.note[1]*mm-42:H*.7},mug:laptop?{x:W-76,y:44}:{x:W-40,y:H-50},pen:{x:px+pw+34,y:H-58,r:-58}}
 }
 const ph=clamp(H*.42,262,330),pw=W-46,py=6,ry=py+ph+31,rh=H-ry-MM.note[1]*pw/MM.paper-34,mm=pw/MM.paper,bk=fit(MM.binder*mm*.93,rh,bw,bh),dh=(pad?MM.tablet:MM.phone)*mm*(pad?.9:1.24),d=fit(W-bk.w-54,dh,sw+22,sh+22),gap=(W-bk.w-d.w)/3
 return {u,Z,W,H,wide,page:n('--pw'),bw,bh,bx,by,sw,sh,paper:{x:23,y:py,w:pw,h:ph},binder:{x:gap-2,y:ry+(rh-bk.h)/2,w:bk.w,h:bk.h},
  device:{x:W-gap-d.w+2,y:ry+(rh-d.h)/2,w:d.w,h:d.h},mm,notes:{x:26,y:H-MM.note[1]*mm-18},mug:{x:W-44,y:H-46},pen:{x:W*.545,y:H-66,r:-28}}
}
/** The lamp is the only light. On a phone it stands just off the top left corner. */
const lamp=(wide:boolean)=>wide?[150,112]:[-70,-120]
/** Where a thing's shadow falls: straight away from the lamp, longer the taller it is and the further off it stands. `turn` is how far the thing itself is turned. */
const cast=(wide:boolean,x:number,y:number,z:number,turn=0)=>{const [lx,ly]=lamp(wide),dx=x-lx,dy=y-ly,d=Math.hypot(dx,dy)||1,far=z*(.8+d/1500),a=Math.atan2(dy,dx)-turn*Math.PI/180;return {'--sx':(Math.cos(a)*far).toFixed(1)+'px','--sy':(Math.sin(a)*far).toFixed(1)+'px'} as CSSProperties}
const at=(s:Partial<Spot>)=>({left:s.x,top:s.y,width:s.w,height:s.h}) as CSSProperties
/** Something drawn at the size it will reach on screen, then shrunk, so it is never blurry up close. */
const Real=({w,h,to,small,className='',children}:{w:number,h:number,to:number,/** Drawn small instead. Sharper from a distance, for things that get swapped for the real one on the way up. */small?:boolean,className?:string,children:ReactNode})=><div className={'dkReal '+className} style={{width:w,height:h,...(small?{zoom:to/w}:{transform:`scale(${to/w})`})}}>{children}</div>
/** Round things are cut into slices, like a stack of coins. */
const Slices=({n,gap,from=0,of}:{n:number,gap:number,from?:number,of:(i:number)=>ReactNode})=><>{Array.from({length:n},(_,i)=><span key={i} className="dkSlice" style={{transform:`translateZ(${from+i*gap}px)`}}>{of(i)}</span>)}</>

/** The keys, as [legend, width]. Every row adds up to 15. */
const keys:[string,number][][]=[
 [['esc',1.5],...Array.from({length:12},(_,i)=>['F'+(i+1),1] as [string,number]),['',1.5]],
 [...[...'`1234567890-='].map(k=>[k,1] as [string,number]),['delete',2]],
 [['tab',1.5],...[...'QWERTYUIOP[]'].map(k=>[k,1] as [string,number]),['\\',1.5]],
 [['caps',1.8],...[...'ASDFGHJKL;\u2019'].map(k=>[k,1] as [string,number]),['return',2.2]],
 [['shift',2.35],...[...'ZXCVBNM,./'].map(k=>[k,1] as [string,number]),['shift',2.65]],
 [['fn',1],['ctrl',1],['alt',1],['cmd',1.25],[' ',5.5],['cmd',1.25],['alt',1]]]
/** The laptop's deck, 1500 across: keyboard in its well, speakers either side, trackpad in front. */
function Deck({tall}:{tall:number}){
 const U=76,X=180,Y=58,row=[40,66,66,66,66,66],gap=8,pad=Y+row.reduce((a,b)=>a+b)+44,ph=tall-pad-34
 const key=(x:number,y:number,w:number,h:number,k:string,id:string)=><g key={id}><rect x={x} y={y} width={w} height={h} rx="8" fill="#0c0e0d"/><rect x={x} y={y} width={w} height={h-3} rx="8" fill="url(#dkKey)"/>{k.trim()&&<text x={k.length>1&&!/^F/.test(k)?x+(x>900?w-9:9):x+w/2} y={k.length>1&&!/^F/.test(k)?y+h-14:y+h/2+(k.length>1?6:9)} textAnchor={k.length>1&&!/^F/.test(k)?x>900?'end':'start':'middle'} fontSize={k.length>1?16:26}>{k}</text>}</g>
 let y=Y
 return <svg viewBox={'0 0 1500 '+tall} preserveAspectRatio="none">
  <defs><linearGradient id="dkKey" x2="0" y2="1"><stop stopColor="#2f3331"/><stop offset="1" stopColor="#212423"/></linearGradient><linearGradient id="dkPad" x2="1" y2="1"><stop stopColor="#a4aba6"/><stop offset="1" stopColor="#7e8580"/></linearGradient><pattern id="dkHoles" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="5.5" cy="5.5" r="2.5" fill="#3c413e"/></pattern></defs>
  <rect x="150" width="1200" height="15" rx="4" fill="#1b1e1c"/>
  <rect x={X-13} y={Y-11} width={U*15+18} height={row.reduce((a,b)=>a+b)+17} rx="14" fill="#171a18" stroke="#c9cec9" strokeOpacity=".35" strokeWidth="2"/>
  <rect x="56" y={Y} width="77" height={352} fill="url(#dkHoles)"/><rect x="1367" y={Y} width="77" height={352} fill="url(#dkHoles)"/>
  <g fill="#e3e8e4" fontFamily="Inter Variable,Arial,sans-serif" fontWeight="500">{keys.map((line,j)=>{let x=X;const top=y,h=row[j]-gap;y+=row[j];const out=line.map(([k,w],i)=>{const at=x;x+=w*U;return key(at,top,w*U-gap,h,k,j+'-'+i)})
   // The arrows: three along the bottom, one above the middle, all half height.
   if(j===5)out.push(...([[0,1],[1,0],[1,1],[2,1]] as const).map(([a,b],i)=><g key={'a'+i}>{key(x+a*U,top+b*(h/2+1),U-gap,h/2-1,'','k'+i)}<path d={['M-5 0l8-6v12z','M0-5l7 9h-14z','M0 5l7-9h-14z','M5 0l-8-6v12z'][i]} transform={`translate(${x+a*U+(U-gap)/2} ${top+b*(h/2+1)+h/4-2})`}/></g>))
   return out})}</g>
  <rect x="490" y={pad} width="520" height={ph} rx="16" fill="url(#dkPad)" stroke="#4e5551" strokeOpacity=".75" strokeWidth="3"/><path d={`M506 ${pad+3}H994`} stroke="#4e5551" strokeOpacity=".5" strokeWidth="3"/>
  <path d={`M650 ${tall}q6-13 22-13h156q16 0 22 13z`} fill="#59605b"/>
 </svg>
}
/** The body of something with height, in flat layers. Upright walls would make the browser cut up whatever else crosses their line. */
const Body=({w,h,z,n,kind}:{w:number,h:number,z:number,n:number,kind:string})=><Slices n={n} gap={z/n} from={.8} of={i=><b className={'dkSide '+kind+(i<n*.15?' foot':i>=n*.82?' head':'')} style={{width:w,height:h}}/>}/>
/** The mug and lamp are pictures, drawn as they look from the camera's resting place and laid on the desk. art-source/desk/props.py makes them. */
function Mug({wide,turn}:{wide:boolean,/** Which way its shadow falls. */turn:number}){
 return <div className="dkMug" aria-hidden="true"><i className="cast" style={{rotate:turn+"deg"}}/>{wide?<img src="../assets/menu/mug-w.webp" alt="" draggable={false} style={{left:-50,top:-92,width:158}}/>:<img src="../assets/menu/mug-p.webp" alt="" draggable={false} style={{left:-50,top:-52,width:126}}/>}
  <span className="dkSteam" style={wide?{translate:'32px -34px'}:undefined}><s/><s/></span></div>
}
const Lamp=()=><div className="dkLamp" aria-hidden="true"><i className="dkFall round"/><i className="glow"/><img src="../assets/menu/lamp.webp" alt="" draggable={false} style={{left:-186,top:-134,width:252}}/></div>
const Pen=({r}:{r:number})=><div className="dkPen" style={{rotate:r+'deg'}} aria-hidden="true"><i className="dkFall"/><img src="../assets/img/spill/pen-above.webp" alt="" draggable={false}/></div>
function Directory(){
 return <div className="dkBook" aria-hidden="true"><i className="dkFall"/><Body w={250} h={330} z={26} n={11} kind="pages"/><div className="face"><span>Canberra<em>2028 Edition</em></span><b>Parliament</b><b>House</b><b className="inv">Directory</b><svg viewBox="0 0 100 62"><path fill="currentColor" d="M50 0l7 4-7 3v8l15 21h10v4H25v-4h10l14-21zM18 42h64v3H18zm4 5h5v11h-5zm9 0h5v11h-5zm9 0h5v11h-5zm11 0h5v11h-5zm11 0h5v11h-5zm11 0h5v11h-5zM12 59h76v3H12z"/></svg><p>Every member. Every senator.<br/>Every extension.</p></div></div>
}

export type DeskActions={play:()=>void,/** Puts the real build screen on the page, unseen. */ready:()=>Promise<HTMLElement>,shop?:()=>void,binder?:()=>void,options:()=>void,quit:()=>void}
export function DeskMenu({close,moving,found,total,cart,act}:{/** The tightest seats at the last election, printed on page 3. */close:{name:string,margin:number}[],moving:boolean,found:number,total:number,cart:number,act:DeskActions}){
 const laptop=useWide(),[size,resize]=useState(()=>[innerWidth,innerHeight]),[going,go]=useState<''|'paper'|'device'|'binder'>(''),[landed,land]=useState(false)
 const L=useMemo(()=>arrange(size[0],size[1],laptop),[size,laptop]),pace=animationPace(),light=useMemo(sky,[])
 const cam=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),page=useRef<HTMLDivElement>(null),busy=useRef(false),held=useRef<Animation[]>([])
 const now=useRef(L),seen=useRef(false);now.current=L
 useEffect(()=>{const f=()=>{if(!busy.current)resize([innerWidth,innerHeight])};window.addEventListener('resize',f);return ()=>window.removeEventListener('resize',f)},[])

 // ——— The camera ———
 const tilt=L.wide?19:15,rest=():Look=>{const l=now.current;return {k:l.u*(l.wide?.955:.95),ix:l.W/2,iy:l.H/2,iz:0,cx:innerWidth/2,cy:innerHeight/2-(l.wide?4:13),rx:tilt,ry:0}}
 const look=useRef<Look>(undefined),flight=useRef<Animation>(undefined),lean=useRef({x:0,y:0,tx:0,ty:0}),clock=useRef(0)
 const pose=(l:Look,sx=0,sy=0)=>{
  const vw=innerWidth,vh=innerHeight
  return `translate(${vw/2}px,${vh/2}px) rotateX(${(l.rx+sx).toFixed(3)}deg) rotateY(${(l.ry+sy).toFixed(3)}deg) translate(${(l.cx-vw/2).toFixed(2)}px,${(l.cy-vh/2).toFixed(2)}px) rotateZ(${(l.rz??0).toFixed(4)}deg) scale3d(${l.k},${l.k},${l.k}) translate3d(${-l.ix}px,${-l.iy}px,${-l.iz}px) scale3d(${1/now.current.Z},${1/now.current.Z},${1/now.current.Z})`
 }
 /** How far the idle drift and your finger have it leaning. */
 const swayX=()=>(clock.current?Math.cos(clock.current*.31)*.9:0)-lean.current.y*2.4,swayY=()=>Math.sin(clock.current*.23)*2.1+lean.current.x*3.4
 /** Zooming goes straight for the one point that doesn't move, so nothing swings wide on the way. */
 const between=(a:Look,b:Look,t:number):Look=>{
  const k=a.k*(b.k/a.k)**t,mix=(x:number,y:number)=>x+(y-x)*t,near=Math.abs(b.k/a.k-1)<.05
  const fix=(i0:number,c0:number,i1:number,c1:number)=>{const x=(c1-c0+a.k*i0-b.k*i1)/(a.k-b.k);return {x,f:c0+a.k*(x-i0)}}
  const p=near?undefined:fix(a.ix,a.cx,b.ix,b.cx),q=near?undefined:fix(a.iy,a.cy,b.iy,b.cy)
  return {k,ix:p?p.x:mix(a.ix,b.ix),cx:p?p.f:mix(a.cx,b.cx),iy:q?q.x:mix(a.iy,b.iy),cy:q?q.f:mix(a.cy,b.cy),iz:mix(a.iz,b.iz),rx:mix(a.rx,b.rx),ry:mix(a.ry,b.ry),rz:mix(a.rz??0,b.rz??0)}
 }
 /** Every trip is worked out before it starts and handed to the browser whole, so it plays smoothly even while the shop or binder is being built. */
 const travel=(a:Look,b:Look,len:number,curve:(t:number)=>number,sway:(e:number)=>number)=>{
  const n=Math.max(24,Math.round(len*44)),sx=swayX(),sy=swayY(),frames=Array.from({length:n+1},(_,i)=>{const e=curve(i/n),w=sway(e);return {transform:pose(between(a,b,e),w*sx,w*sy)}})
  // The shop can go straight on to a campaign, and then there's no desk to come back to.
  if(!cam.current)return Promise.resolve()
  const old=flight.current,f=cam.current.animate(frames,{duration:len*1000*pace,easing:'linear',fill:'both'});flight.current=f;old?.cancel()
  return f.finished.then(()=>{if(flight.current!==f||!cam.current)return;cam.current.style.transform=frames[n].transform;f.cancel();flight.current=undefined},()=>{})
 }
 useLayoutEffect(()=>{
  if(!pace){flight.current?.cancel();if(!busy.current)cam.current!.style.transform=pose(rest());return}
  // Arriving: straight down over the front page, then back until everything stands up.
  if(!seen.current){seen.current=true;const r=rest(),p=now.current.paper;travel({...r,k:r.k*1.34,ix:p.x+p.w/2,iy:p.y+p.h*.42,cy:innerHeight*.45,rx:0,ry:-4},r,1.5,out,e=>e)}
  let raf=0,last=0
  const step=(t:number)=>{
   raf=requestAnimationFrame(step);const dt=Math.min(.05,(t-last)/1000||0);last=t
   if(document.hidden||flight.current||busy.current)return
   if(moving)clock.current+=dt
   const m=lean.current;m.x+=(m.tx-m.x)*(1-Math.exp(-dt*5));m.y+=(m.ty-m.y)*(1-Math.exp(-dt*5))
   cam.current!.style.transform=pose(rest(),swayX(),swayY())
  }
  raf=requestAnimationFrame(step);return ()=>cancelAnimationFrame(raf)
 },[L,moving,pace])
 /** Brings a thing on the desk to a place on screen, square on. `z` is how high its face stands. */
 const bring=(s:Spot,z:number,to:{left:number,top:number,width:number},len:number)=>{const b={k:to.width/s.w,ix:s.x,iy:s.y,iz:z,cx:to.left,cy:to.top,rx:0,ry:0};look.current=b;return travel(rest(),b,len,ease,e=>Math.max(0,1-e*1.3))}
 const home=()=>{const h=held.current;held.current=[];h.forEach(m=>{m.reverse();m.finished.then(()=>m.cancel(),()=>{})});go('');land(false);const a=look.current??rest();look.current=undefined;travel(a,rest(),.8,ease,e=>e).then(()=>{busy.current=false})}
 const pointer=(e:React.PointerEvent)=>{lean.current.tx=e.clientX/innerWidth*2-1;lean.current.ty=e.clientY/innerHeight*2-1}

 // ——— What each thing does ———

/** What the camera does to a point on the desk, as a transform for something lying flat on the screen. */
 const onScreen=(view:string,lie:DOMMatrix)=>{
  const vw=innerWidth,vh=innerHeight,z=now.current.Z,lens=new DOMMatrix();lens.m34=-1/DEPTH
  const m=new DOMMatrix().translate(vw/2,vh/2).multiply(lens).translate(-vw/2,-vh/2).multiply(new DOMMatrix(view)).scale(z,z,z).multiply(lie)
  m.m13=m.m23=m.m43=m.m31=m.m32=m.m34=0;m.m33=1;return m
 }
 /** Rides between the desk (0) and something close up (1), and moves everything else along with it. All of it is worked out beforehand and starts together, so nothing drifts apart. */
 const ride=(to:Look,len:number,curve:(t:number)=>number)=>{
  const n=Math.round(len*60),a=rest(),sx=swayX(),sy=swayY(),q=Array.from({length:n+1},(_,i)=>curve(i/n)),views=q.map(e=>{const s=Math.max(0,1-e*1.3);return pose(between(a,to,e),s*sx,s*sy)})
  const timing={duration:len*1000*pace,easing:'linear',fill:'both'} as const,cams=cam.current!.animate(views.map(transform=>({transform})),timing),old=flight.current
  flight.current=cams;old?.cancel()
  const t0=document.timeline.currentTime;if(t0!==null)cams.startTime=t0
  const done=cams.finished.then(()=>{if(flight.current!==cams||!cam.current)return;cam.current.style.transform=views[n];cams.cancel();flight.current=undefined},()=>{})
  return {done,with:(el:Element,frame:(e:number,view:string,i:number)=>string)=>{const m=el.animate(q.map((e,i)=>({transform:frame(e,views[i],i)})),timing);if(t0!==null)m.startTime=t0;return m}}
 }
 function open(what:'device'|'binder',launch?:()=>void){
  if(busy.current||!launch)return
  if(!pace){leaveSeam(undefined);return launch()}
  busy.current=true;playCue(what==='binder'?'thud':'magnet',soundPref());go(what)
  // Where the next screen will be is known already, so the camera leaves at once and the screen is built on the way.
  const l=now.current
  if(what==='binder'){const trip=bring(l.binder,BINDER,{left:l.bx,top:l.by,width:l.bw},.86);leaveSeam({arrive:()=>trip.then(()=>land(true)),back:home})}
  else{
   // The shop itself rides up on the laptop's own screen, so there is nothing to swap when it gets here.
   const D=l.device,item=stage.current!.querySelector<HTMLElement>('.dkDevice')!,lid=item.querySelector<HTMLElement>('.dkLid'),b0=lid?0:BEZEL*D.w,w=D.w-2*b0,h0=lid?LID:PHONE
   const full=l.wide?2:3,m0=new DOMMatrix(getComputedStyle(item).transform),turn=Math.atan2(m0.m12,m0.m11)*180/Math.PI,lift=clamp(28*(1-turn/full),0,14)
   const to:Look={k:l.sw/w,ix:D.x+b0,iy:D.y+b0,iz:h0,cx:(innerWidth-l.sw)/2,cy:lid?64:52,rx:0,ry:0};look.current=to
   const go3=(len:number,curve:(t:number)=>number,up:number,rz:number)=>{
    const r=ride(to,len,curve),mine=[r.with(item,e=>`translateZ(${up*(1-e)}px) rotateZ(${rz*(1-e)}deg)`)];if(lid)mine.push(r.with(lid,e=>`translateZ(${LID}px) rotateX(${-34*(1-e)}deg)`))
    const shop=(el:HTMLElement)=>{
     const box=el.getBoundingClientRect(),off=new DOMMatrix().translate(-box.left,-box.top);el.style.transformOrigin='0 0'
     return r.with(el,(e,view)=>{
      if(e>.99999)return 'none'
      const lie=new DOMMatrix().translate(D.x+D.w/2,D.y+D.h/2,up*(1-e)).rotate(0,0,rz*(1-e)).translate(-D.w/2,-D.h/2)
      return off.multiply(onScreen(view,(lid?lie.translate(D.w/2,D.h,LID).rotate(-34*(1-e),0,0).translate(-D.w/2,-D.h):lie.translate(b0,b0,PHONE)).scale(w/l.sw))).toString()
     })
    }
    const before=held.current;held.current=mine;before.forEach(m=>m.cancel());return {done:r.done,shop}
   }
   const trip=go3(.95,ease,lift,turn),corner=lid?'':`${l.sw*.1}px`;let gone=false
   leaveSeam({
    arrive:async el=>{
     const m=trip.shop(el);el.animate([{opacity:0},{opacity:1}],{duration:160*pace,easing:'ease-out'});if(corner)el.animate([{borderRadius:corner},{borderRadius:corner,offset:.6},{borderRadius:'0'}],{duration:800*pace})
     await m.finished.catch(()=>{});await trip.done;land(true);m.cancel()
    },
    leave:async el=>{
     if(innerWidth!==size[0]||innerHeight!==size[1])return
     gone=true;const back=go3(.85,t=>1-ease(t),0,full),m=back.shop(el);go('');land(false);if(corner)el.animate([{borderRadius:'0'},{borderRadius:corner,offset:.3},{borderRadius:corner}],{duration:850*pace})
     el.animate([{opacity:1},{opacity:1,offset:.75},{opacity:0}],{duration:850*pace,fill:'both'});await Promise.all([m.finished.catch(()=>{}),back.done])
    },
    back:()=>{if(gone){look.current=undefined;held.current.forEach(m=>m.cancel());held.current=[];busy.current=false;resize([innerWidth,innerHeight])}else home()}})
  }
  requestAnimationFrame(()=>requestAnimationFrame(launch))
 }
 async function play(){
  if(busy.current)return
  if(!pace)return act.play()
  busy.current=true;playCue('page',soundPref());go('paper')
  const wait=(ms:number)=>new Promise(ok=>setTimeout(ok,ms)),beat=()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))),began=performance.now(),l=now.current,P=l.paper,vw=innerWidth
  // While the page turns, the real build screen is set up out of sight.
  await beat();const screen=await act.ready();await beat()
  await Promise.race([Promise.all([...screen.querySelectorAll('img')].slice(0,14).map(m=>m.decode().catch(()=>{}))),wait(300)])
  await wait(Math.max(0,360*pace-(performance.now()-began)))
  // Its own entrances are done, and anything that loops holds still until it lands.
  const loops=screen.getAnimations({subtree:true}).filter(a=>{const end=a.effect?.getComputedTiming().endTime;if(end===Infinity){a.pause();return true}a.finish();return false})
  // Where the printed screen lies: from its own full size, onto the plate, onto the turned paper, onto the desk.
  const p=page.current!.querySelector<HTMLElement>('.dkPlate')!,f=page.current!.offsetWidth/P.w,w=p.offsetWidth/f;let x=0,y=0,e:HTMLElement|null=p;while(e&&e!==page.current){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent as HTMLElement|null}
  const z=(l.wide?4:8)-2.5,lie=new DOMMatrix().translate(P.x+P.w/2,P.y+P.h/2).rotate(PAPER).translate(x/f-P.w/2,y/f-P.h/2,z).scale(w/vw),corner=lie.transformPoint(new DOMPoint(0,0))
  const len=1.02,trip=ride({k:vw/w,ix:corner.x,iy:corner.y,iz:z,cx:0,cy:0,rx:0,ry:0,rz:-PAPER},len,ease),shot=trip.with(screen,(e,view)=>e>.99999?'none':onScreen(view,lie).toString())
  // It starts as ink on the page and gets its colour back on the way up.
  screen.animate([{opacity:0},{opacity:1}],{duration:150*pace,easing:'ease-out',fill:'both'})
  screen.animate([{filter:'grayscale(1) contrast(.86) brightness(1.16)'},{filter:'grayscale(1) contrast(.88) brightness(1.13)',offset:.2},{filter:'grayscale(0) contrast(1) brightness(1)'}],{duration:len*960*pace,easing:'cubic-bezier(.45,.05,.55,.95)',fill:'both'})
  await shot.finished.catch(()=>{})
  // The menu goes and the screen settles in the same frame, so nothing shows in between.
  act.play();for(const g of screen.getAnimations())g.cancel()
  for(const g of loops)try{g.play()}catch{}
 }
 const plate='../assets/menu/build-'+(size[0]>=981?'w':'p')+'-print.webp',shot='../assets/menu/shop-'+(laptop?'w':'p')+'.webp'
 useEffect(()=>{for(const src of [plate,shot])new Image().src=src},[plate,shot])
 const {paper:P,binder:B,device:D}=L,ratio=size[0]/size[1],plateW=L.wide?Math.min(P.w*.916,P.h*.5*ratio):Math.min(P.w*.46,(P.h-P.w*.165)*ratio),thick=L.wide?4:8,/** Page 3 is drawn bigger than it lies, so its words hold up as the camera nears. */sharp=2
 const mid=(s:Spot,z:number,turn=0)=>cast(L.wide,s.x+s.w/2,s.y+s.h/2,z,turn),spot=(x:number,y:number,z:number,turn=0)=>({left:x,top:y,...cast(L.wide,x,y,z,turn)}) as CSSProperties
 const note=(i:number)=>({'--nw':MM.note[i]*L.mm+'px','--nh':MM.note[1]*L.mm+'px'}) as CSSProperties
 // The open lid stands up from its hinge, so its shadow leans away from the lamp.
 const lidUp=D.h*Math.sin(34*Math.PI/180),lidFlat=D.h*Math.cos(34*Math.PI/180),[lx,ly]=lamp(L.wide),lidFar=Math.hypot(D.x+D.w-lx,D.y+D.h-ly),lidX=(D.x+D.w-lx)/lidFar*lidUp*.62,lidY=(D.y+D.h-ly)/lidFar*lidUp*.62
 const k=Math.max(1,.82/L.u)
 return <div className={'dkView '+(L.wide?'wide':'tall')+' '+light+(going?' going to-'+going:'')+(landed?' landed':'')} data-moving={moving} style={{'--k':k,'--pace':pace,'--thick':thick,'--pw':L.page+'px','--mug':MM.mug*L.mm/84,'--pen':MM.pen*L.mm/176,'--book':MM.directory*L.mm/250} as CSSProperties} onPointerMove={pointer} onPointerLeave={()=>{lean.current.tx=lean.current.ty=0}}>
  <div className="dkCam" ref={cam}><div className="dkStage" ref={stage} style={{width:L.W,height:L.H,zoom:L.Z}}>
   <img className="dkWood" src="../assets/img/spill/desk-above.webp" alt="" draggable={false}/><i className="dkSun" style={{left:lamp(L.wide)[0],top:lamp(L.wide)[1]}}/>
   {L.wide&&<div className="dkSpot" style={spot(-86,L.H-150,26,7)}><Directory/></div>}
   <button className="mmKey dkItem dkPaper" aria-label="Play" onClick={play} style={{...at(P),...mid(P,thick+3,-1.2)}}>
    <i className="dkFall"/><Body w={P.w} h={P.h} z={thick-2} n={L.wide?1:3} kind="news"/>
    <i className="dkSheet"/>
    <div className="dkPage inside" ref={page} style={{width:P.w*sharp,height:P.h*sharp,'--in':1/sharp} as CSSProperties}><GuidePage whole={L.wide} close={close} plate={<div className="dkPlate" style={{width:plateW*sharp,height:plateW*sharp/ratio}}><img src={plate} alt="" draggable={false}/></div>}/></div>
    <div className="dkLeaf"><div className="dkFace"><div className="dkPage front"><FrontPage whole={L.wide}/><i className="turnShade"/></div><span className="dkGo">Play<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h13M9.500 1.500 14 6l-4.500 4.500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span></div><div className="dkPage behind"><LettersPage whole={L.wide}/><i className="turnShade"/></div></div>
   </button>
   <button className={'mmKey dkItem dkDevice'+(laptop?' onLap':'')} aria-label="Shop" onClick={()=>open('device',act.shop)} style={{...at(D),...mid(D,PHONE+3,3)}}>
    {laptop?<><i className="dkFall base" style={{top:D.h-2,width:D.w,height:D.h}}/><i className="dkFall lid" style={{width:D.w,height:lidFlat,top:D.h-lidFlat,transform:`translateZ(.5px) skewX(${-Math.atan2(lidX,lidFlat-lidY)}rad) scaleY(${1-lidY/lidFlat})`}}/><div className="dkBase" style={{top:D.h-2,width:D.w,height:D.h}}><Slices n={6} gap={1.55} of={i=><b className="dkSlab alu" style={{width:D.w,height:D.h,'--i':i} as CSSProperties}/>}/><div className="top"><Deck tall={1500*D.h/D.w}/></div></div>
      <div className="dkLid"><Real w={L.sw} h={L.sh} to={D.w} small className="laptop"><div className="shopLid"><i className="shopCam"/><div className="shopScreen dkScreen"><img src={shot} alt="" draggable={false}/></div></div></Real><span className="dkBuy">Shop Now</span></div></>:
     <><i className="dkFall" style={{borderRadius:D.w*.13}}/><Slices n={5} gap={PHONE/5} of={i=><b className="dkSlab" style={{width:D.w,height:D.h,borderRadius:D.w*.13,'--i':i} as CSSProperties}/>}/>
      <div className="dkPhone" style={{borderRadius:D.w*.13,transform:`translateZ(${PHONE}px)`}}><div className="glass" style={{inset:BEZEL*D.w,borderRadius:D.w*.095}}><Real w={L.sw} h={L.sh} to={D.w*(1-2*BEZEL)} small className="dkScreen"><img src={shot} alt="" draggable={false}/></Real><i className="shine"/><span className="dkBuy">Shop</span></div></div></>}
    {cart>0&&<span className="dkCount" aria-hidden="true">{cart}</span>}
   </button>
   <button className="mmKey dkItem dkBinder" aria-label="Binder" onClick={()=>open('binder',act.binder)} style={{...at(B),...mid(B,BINDER,-3.5)}}>
    <i className="dkFall"/><Body w={B.w} h={B.h} z={BINDER} n={9} kind="cloth"/>
    <div className="dkTop" style={{transform:`translateZ(${BINDER}px)`}}><Real w={L.bw} h={L.bh} to={B.w}><div className="outside dkOut"><b>Campaign ’28</b><span>Card Binder</span></div></Real><Real w={L.bw} h={L.bh} to={B.w} small className="far"><div className="outside dkOut"><b>Campaign ’28</b><span>Card Binder</span></div></Real><span className="dkFoil">Open</span></div>
   </button>
   <button className="mmKey dkItem dkNote" onClick={act.options} style={{...spot(L.notes.x,L.notes.y,5,-5),...note(0)}}><i className="dkFall"/><span>Options</span></button>
   <button className="mmKey dkItem dkNote pink" aria-label="Quit Game" onClick={act.quit} style={{...spot(L.notes.x+MM.note[0]*L.mm+16,L.notes.y+3,5,4),...note(1)}}><i className="dkFall"/><span>Quit</span></button>
   <div className="dkSpot" style={spot(L.pen.x,L.pen.y,8,L.pen.r)}><Pen r={L.pen.r}/></div>
   <div className="dkSpot" style={spot(L.mug.x,L.mug.y,68)}><Mug wide={L.wide} turn={Math.atan2(L.mug.y-lamp(L.wide)[1],L.mug.x-lamp(L.wide)[0])*180/Math.PI}/></div>
   {L.wide&&<div className="dkSpot" style={spot(lamp(true)[0]+.1,lamp(true)[1]+.1,0)}><Lamp/></div>}
  </div></div>
  <div className="dkAir"/><p className="srOnly">{found} of {total} cards collected</p>
 </div>
}
const PAPER=-1.2,BINDER=20,PHONE=9,LID=9,BEZEL=.032
