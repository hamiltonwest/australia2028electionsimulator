// The title screen: a desk seen from above. The newspaper starts a campaign, the phone or laptop is the shop and the binder is the binder.
// Everything on it has real height, and one camera looks at all of it. Tapping something brings the camera down until that thing
// sits exactly where the next screen starts, so there is no cut.
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {measure} from './collection/Binder'
import {Boot,useWide} from './collection/Store'
import {FrontPage,GuidePage,LettersPage} from './DeskPaper'
import {leaveSeam} from './collection/seam'
import {animationPace} from './motion'
import {playCue,soundPref} from './sound'
import './deskMenu.css'

type Spot={x:number,y:number,w:number,h:number}
type Look={k:number,ix:number,iy:number,iz:number,cx:number,cy:number,rx:number,ry:number}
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
 const sw=laptop?Math.min(vw-96,1500):vw,sh=laptop?vh-104:vh-52
 const fit=(aw:number,ah:number,w:number,h:number)=>{const q=Math.min(aw/w,ah/h);return {w:w*q,h:h*q}}
 const pad=Math.min(vw,vh)>=600
 if(wide){
  const ph=Math.min(H-92,640),pw=ph*.7,px=W/2-pw/2-(laptop?30:0),bk=fit(Math.min(px-72,MM.binder*pw/MM.paper*1.04),H*.7,bw,bh),room=W-(px+pw)-84
  const mm=pw/MM.paper,d=laptop?fit(Math.min(room,MM.laptop*mm*1.04),260,sw,sh):fit(Math.min(room,(pad?MM.tablet:MM.phone)*mm*1.12),H*.5,sw+26,sh+26)
  return {u,W,H,wide,page:n('--pw'),bw,bh,bx,by,sw,sh,paper:{x:px,y:(H-ph)/2-4,w:pw,h:ph},binder:{x:(px-bk.w)/2+4,y:(H-bk.h)/2+4,w:bk.w,h:bk.h},
   device:{x:px+pw+(W-px-pw-d.w)/2,y:laptop?H*.16:H*.27,w:d.w,h:d.h},mm,notes:{x:W-MM.note[0]*mm-MM.note[1]*mm-52,y:laptop?H-MM.note[1]*mm-42:H*.7},mug:laptop?{x:W-76,y:44}:{x:W-40,y:H-50},pen:{x:px+pw+34,y:H-58,r:-58}}
 }
 const ph=clamp(H*.42,262,330),pw=W-46,py=6,ry=py+ph+31,rh=H-ry-MM.note[1]*pw/MM.paper-34,mm=pw/MM.paper,bk=fit(MM.binder*mm*.93,rh,bw,bh),dh=(pad?MM.tablet:MM.phone)*mm*(pad?.9:1.24),d=fit(W-bk.w-54,dh,sw+22,sh+22),gap=(W-bk.w-d.w)/3
 return {u,W,H,wide,page:n('--pw'),bw,bh,bx,by,sw,sh,paper:{x:23,y:py,w:pw,h:ph},binder:{x:gap-2,y:ry+(rh-bk.h)/2,w:bk.w,h:bk.h},
  device:{x:W-gap-d.w+2,y:ry+(rh-d.h)/2,w:d.w,h:d.h},mm,notes:{x:26,y:H-MM.note[1]*mm-18},mug:{x:W-44,y:H-46},pen:{x:W*.545,y:H-66,r:-28}}
}
/** The lamp is the only light. On a phone it stands just off the top left corner. */
const lamp=(wide:boolean)=>wide?[92,46]:[-70,-120]
/** Where a thing's shadow falls: straight away from the lamp, longer the taller it is and the further off it stands. `turn` is how far the thing itself is turned. */
const cast=(wide:boolean,x:number,y:number,z:number,turn=0)=>{const [lx,ly]=lamp(wide),dx=x-lx,dy=y-ly,d=Math.hypot(dx,dy)||1,far=z*(.8+d/1500),a=Math.atan2(dy,dx)-turn*Math.PI/180;return {'--sx':(Math.cos(a)*far).toFixed(1)+'px','--sy':(Math.sin(a)*far).toFixed(1)+'px'} as CSSProperties}
const at=(s:Partial<Spot>)=>({left:s.x,top:s.y,width:s.w,height:s.h}) as CSSProperties
/** Something drawn at the size it will reach on screen, then shrunk, so it is never blurry up close. */
const Real=({w,h,to,className='',children}:{w:number,h:number,to:number,className?:string,children:ReactNode})=><div className={'dkReal '+className} style={{width:w,height:h,transform:`scale(${to/w})`}}>{children}</div>
/** The four sides of a box standing on the desk. */
const Sides=({w,h,z,kind}:{w:number,h:number,z:number,kind:string})=><>{([['b',w,h],['t',w,0],['r',h,w],['l',h,0]] as const).map(([s,len,off])=>
 <i key={s} className={'dkSide '+kind+' '+s} style={{width:len,height:z,...(s==='b'||s==='t'?{left:0,top:off,transform:'rotateX(90deg)'}:{left:off,top:0,transform:'rotateZ(90deg) rotateX(90deg)'})}}/>)}</>
/** Round things are cut into slices, like a stack of coins. */
const Slices=({n,gap,from=0,of}:{n:number,gap:number,from?:number,of:(i:number)=>ReactNode})=><>{Array.from({length:n},(_,i)=><span key={i} className="dkSlice" style={{transform:`translateZ(${from+i*gap}px)`}}>{of(i)}</span>)}</>

function Mug(){
 return <div className="dkMug" aria-hidden="true"><i className="dkFall round"/>
  <Slices n={10} gap={7.3} of={i=><><b className={i>7?'rim':''}/>{i>1&&i<8&&<u/>}</>}/><span className="dkSlice" style={{transform:'translateZ(56px)'}}><em/></span>
  <span className="dkSteam" style={{transform:'translateZ(96px)'}}><s/><s/></span></div>
}
function Lamp(){
 return <div className="dkLamp" aria-hidden="true"><i className="arm"/>
  <b className="dome" style={{transform:'translate3d(-104px,-104px,112px)'}}/><b className="cap" style={{transform:'translate3d(-18px,-18px,164px)'}}/></div>
}
const Pen=({r}:{r:number})=><div className="dkPen" style={{rotate:r+'deg'}} aria-hidden="true"><i className="dkFall"/><img src="../assets/img/spill/pen-above.webp" alt="" draggable={false}/></div>
function Directory(){
 return <div className="dkBook" aria-hidden="true"><i className="dkFall"/><Sides w={250} h={330} z={26} kind="pages"/><div className="face"><span>Canberra<em>2028 Edition</em></span><b>Parliament</b><b>House</b><b className="inv">Directory</b><svg viewBox="0 0 100 62"><path fill="currentColor" d="M50 0l7 4-7 3v8l15 21h10v4H25v-4h10l14-21zM18 42h64v3H18zm4 5h5v11h-5zm9 0h5v11h-5zm9 0h5v11h-5zm11 0h5v11h-5zm11 0h5v11h-5zm11 0h5v11h-5zM12 59h76v3H12z"/></svg><p>Every member. Every senator.<br/>Every extension.</p></div></div>
}

export type DeskActions={play:()=>void,shop?:()=>void,binder?:()=>void,options:()=>void,quit:()=>void}
export function DeskMenu({close,moving,found,total,cart,act}:{/** The tightest seats at the last election, printed on page 3. */close:{name:string,margin:number}[],moving:boolean,found:number,total:number,cart:number,act:DeskActions}){
 const laptop=useWide(),[size,resize]=useState(()=>[innerWidth,innerHeight]),[going,go]=useState<''|'paper'|'device'|'binder'>(''),[landed,land]=useState(false)
 const L=useMemo(()=>arrange(size[0],size[1],laptop),[size,laptop]),pace=animationPace(),light=useMemo(sky,[])
 const cam=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),page=useRef<HTMLDivElement>(null),busy=useRef(false)
 const now=useRef(L),seen=useRef(false);now.current=L
 useEffect(()=>{const f=()=>{if(!busy.current)resize([innerWidth,innerHeight])};window.addEventListener('resize',f);return ()=>window.removeEventListener('resize',f)},[])

 // ——— The camera ———
 const tilt=L.wide?19:15,rest=():Look=>{const l=now.current;return {k:l.u*(l.wide?.955:.95),ix:l.W/2,iy:l.H/2,iz:0,cx:innerWidth/2,cy:innerHeight/2-(l.wide?4:13),rx:tilt,ry:0}}
 const look=useRef<Look>(undefined),flight=useRef<Animation>(undefined),lean=useRef({x:0,y:0,tx:0,ty:0}),clock=useRef(0)
 const pose=(l:Look,sx=0,sy=0)=>{
  const vw=innerWidth,vh=innerHeight
  return `translate(${vw/2}px,${vh/2}px) rotateX(${(l.rx+sx).toFixed(3)}deg) rotateY(${(l.ry+sy).toFixed(3)}deg) translate(${(l.cx-vw/2).toFixed(2)}px,${(l.cy-vh/2).toFixed(2)}px) scale3d(${l.k},${l.k},${l.k}) translate3d(${-l.ix}px,${-l.iy}px,${-l.iz}px)`
 }
 /** How far the idle drift and your finger have it leaning. */
 const swayX=()=>(clock.current?Math.cos(clock.current*.31)*.9:0)-lean.current.y*2.4,swayY=()=>Math.sin(clock.current*.23)*2.1+lean.current.x*3.4
 /** Zooming goes straight for the one point that doesn't move, so nothing swings wide on the way. */
 const between=(a:Look,b:Look,t:number):Look=>{
  const k=a.k*(b.k/a.k)**t,mix=(x:number,y:number)=>x+(y-x)*t,near=Math.abs(b.k/a.k-1)<.05
  const fix=(i0:number,c0:number,i1:number,c1:number)=>{const x=(c1-c0+a.k*i0-b.k*i1)/(a.k-b.k);return {x,f:c0+a.k*(x-i0)}}
  const p=near?undefined:fix(a.ix,a.cx,b.ix,b.cx),q=near?undefined:fix(a.iy,a.cy,b.iy,b.cy)
  return {k,ix:p?p.x:mix(a.ix,b.ix),cx:p?p.f:mix(a.cx,b.cx),iy:q?q.x:mix(a.iy,b.iy),cy:q?q.f:mix(a.cy,b.cy),iz:mix(a.iz,b.iz),rx:mix(a.rx,b.rx),ry:mix(a.ry,b.ry)}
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
 const home=()=>{go('');land(false);const a=look.current??rest();look.current=undefined;travel(a,rest(),.8,ease,e=>e).then(()=>{busy.current=false})}
 const pointer=(e:React.PointerEvent)=>{lean.current.tx=e.clientX/innerWidth*2-1;lean.current.ty=e.clientY/innerHeight*2-1}

 // ——— What each thing does ———

 function open(what:'device'|'binder',launch?:()=>void){
  if(busy.current||!launch)return
  if(!pace){leaveSeam(undefined);return launch()}
  busy.current=true;playCue(what==='binder'?'thud':'magnet',soundPref());go(what)
  // Where the next screen will be is known already, so the camera leaves at once and the screen is built on the way.
  const l=now.current,phone={...l.device,x:l.device.x+BEZEL*l.device.w,y:l.device.y+BEZEL*l.device.w,w:l.device.w*(1-2*BEZEL)}
  const there=what==='binder'?{left:l.bx,top:l.by,width:l.bw}:{left:(innerWidth-l.sw)/2,top:laptop?64:52,width:l.sw}
  const trip=what==='binder'?bring(l.binder,BINDER,there,.86):bring(laptop?l.device:phone,laptop?LID:PHONE,there,.86)
  leaveSeam({arrive:()=>trip.then(()=>{if(what==='binder')land(true);else setTimeout(()=>land(true),500*pace)}),back:home})
  setTimeout(launch,70)
 }
 async function play(){
  if(busy.current)return
  if(!pace)return act.play()
  busy.current=true;playCue('page',soundPref());go('paper')
  const p=page.current!.querySelector<HTMLElement>('.dkPlate')!;let x=0,y=0,e:HTMLElement|null=p;while(e&&e!==stage.current){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent as HTMLElement|null}
  await new Promise(ok=>setTimeout(ok,200*pace));await bring({x,y,w:p.offsetWidth,h:p.offsetHeight},(L.wide?4:8)-2.5,{left:0,top:0,width:innerWidth},1.05)
  // The printed page is now the whole screen. Hold it there while the real one is built underneath, then let it go.
  const cover=document.createElement('div');cover.className='dkCover';cover.innerHTML=`<img alt="" src="${plate}">`;document.body.append(cover);act.play()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{cover.animate([{opacity:1},{opacity:0}],{duration:420*pace,delay:280*pace,easing:'ease',fill:'both'}).finished.finally(()=>cover.remove())}))
 }
 const plate='../assets/menu/build-'+(size[0]>=981?'w':'p')+'.webp',shot='../assets/menu/shop-'+(laptop?'w':'p')+'.webp'
 useEffect(()=>{for(const src of [plate,plate.replace('.webp','-print.webp'),shot])new Image().src=src},[plate,shot])
 const {paper:P,binder:B,device:D}=L,ratio=size[0]/size[1],plateW=L.wide?Math.min(P.w*.916,P.h*.5*ratio):Math.min(P.w*.46,(P.h-P.w*.165)*ratio),thick=L.wide?4:8
 const mid=(s:Spot,z:number,turn=0)=>cast(L.wide,s.x+s.w/2,s.y+s.h/2,z,turn),spot=(x:number,y:number,z:number,turn=0)=>({left:x,top:y,...cast(L.wide,x,y,z,turn)}) as CSSProperties
 const note=(i:number)=>({'--nw':MM.note[i]*L.mm+'px','--nh':MM.note[1]*L.mm+'px'}) as CSSProperties
 // The open lid stands up from its hinge, so its shadow leans away from the lamp.
 const lidUp=D.h*Math.sin(34*Math.PI/180),lidFlat=D.h*Math.cos(34*Math.PI/180),[lx,ly]=lamp(L.wide),lidFar=Math.hypot(D.x+D.w-lx,D.y+D.h-ly),lidX=(D.x+D.w-lx)/lidFar*lidUp*.62,lidY=(D.y+D.h-ly)/lidFar*lidUp*.62
 const k=Math.max(1,.82/L.u)
 return <div className={'dkView '+(L.wide?'wide':'tall')+' '+light+(going?' going to-'+going:'')+(landed?' landed':'')} data-moving={moving} style={{'--k':k,'--pace':pace,'--thick':thick,'--pw':L.page+'px','--mug':MM.mug*L.mm/84,'--pen':MM.pen*L.mm/176,'--book':MM.directory*L.mm/250} as CSSProperties} onPointerMove={pointer} onPointerLeave={()=>{lean.current.tx=lean.current.ty=0}}>
  <div className="dkCam" ref={cam}><div className="dkStage" ref={stage} style={{width:L.W,height:L.H}}>
   <img className="dkWood" src="../assets/img/spill/desk-above.webp" alt="" draggable={false}/><i className="dkSun" style={{left:lamp(L.wide)[0],top:lamp(L.wide)[1]}}/>
   {L.wide&&<div className="dkSpot" style={spot(-86,L.H-150,26,7)}><Directory/></div>}
   <button className="mmKey dkItem dkPaper" aria-label="Play" onClick={play} style={{...at(P),...mid(P,thick+3,-1.2)}}>
    <i className="dkFall"/><Sides w={P.w} h={P.h} z={thick} kind="news"/>
    <i className="dkSheet"/>
    <div className="dkPage inside" ref={page}><GuidePage whole={L.wide} close={close} plate={<div className="dkPlate" style={{width:plateW,height:plateW/ratio}}><Real w={size[0]} h={size[1]} to={plateW}><img src={plate} alt="" draggable={false}/><img className="ink" src={plate.replace('.webp','-print.webp')} alt="" draggable={false}/></Real></div>}/></div>
    <div className="dkLeaf"><div className="dkFace"><div className="dkPage front"><FrontPage whole={L.wide}/><i className="turnShade"/></div><span className="dkGo">Play<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h13M9.500 1.500 14 6l-4.500 4.500" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span></div><div className="dkPage behind"><LettersPage whole={L.wide}/><i className="turnShade"/></div></div>
   </button>
   <button className={'mmKey dkItem dkDevice'+(laptop?' onLap':'')} aria-label="Shop" onClick={()=>open('device',act.shop)} style={{...at(D),...mid(D,PHONE+3,3)}}>
    {laptop?<><i className="dkFall base" style={{top:D.h-2,width:D.w,height:D.w*.6}}/><i className="dkFall lid" style={{width:D.w,height:lidFlat,top:D.h-lidFlat,transform:`translateZ(.5px) skewX(${-Math.atan2(lidX,lidFlat-lidY)}rad) scaleY(${1-lidY/lidFlat})`}}/><div className="dkBase" style={{top:D.h-2,width:D.w,height:D.w*.6}}><Sides w={D.w} h={D.w*.6} z={LID} kind="alu"/><div className="top"><u/><s/></div></div>
      <div className="dkLid"><Real w={L.sw} h={L.sh} to={D.w} className="laptop"><div className="shopLid"><i className="shopCam"/><div className="shopScreen dkScreen"><img src={shot} alt="" draggable={false}/><div className="dkBoot"><Boot/></div></div></div></Real><span className="dkBuy">Shop Now</span></div></>:
     <><i className="dkFall" style={{borderRadius:D.w*.13}}/><Slices n={5} gap={PHONE/5} of={i=><b className="dkSlab" style={{width:D.w,height:D.h,borderRadius:D.w*.13,'--i':i} as CSSProperties}/>}/>
      <div className="dkPhone" style={{borderRadius:D.w*.13,transform:`translateZ(${PHONE}px)`}}><div className="glass" style={{inset:BEZEL*D.w,borderRadius:D.w*.095}}><Real w={L.sw} h={L.sh} to={D.w*(1-2*BEZEL)} className="dkScreen"><img src={shot} alt="" draggable={false}/><div className="dkBoot"><Boot/></div></Real><i className="shine"/><span className="dkBuy">Shop</span></div></div></>}
    {cart>0&&<span className="dkCount" aria-hidden="true">{cart}</span>}
   </button>
   <button className="mmKey dkItem dkBinder" aria-label="Binder" onClick={()=>open('binder',act.binder)} style={{...at(B),...mid(B,BINDER,-3.5)}}>
    <i className="dkFall"/><Sides w={B.w} h={B.h} z={BINDER} kind="cloth"/>
    <div className="dkTop" style={{transform:`translateZ(${BINDER}px)`}}><Real w={L.bw} h={L.bh} to={B.w}><div className="outside dkOut"><b>Campaign ’28</b><span>Card Binder</span></div></Real><span className="dkFoil">Open</span></div>
   </button>
   <button className="mmKey dkItem dkNote" onClick={act.options} style={{...spot(L.notes.x,L.notes.y,5,-5),...note(0)}}><i className="dkFall"/><span>Options</span></button>
   <button className="mmKey dkItem dkNote pink" aria-label="Quit Game" onClick={act.quit} style={{...spot(L.notes.x+MM.note[0]*L.mm+16,L.notes.y+3,5,4),...note(1)}}><i className="dkFall"/><span>Quit</span></button>
   <div className="dkSpot" style={spot(L.pen.x,L.pen.y,8,L.pen.r)}><Pen r={L.pen.r}/></div>
   <div className="dkSpot" style={spot(L.mug.x,L.mug.y,68)}><Mug/></div>
   {L.wide&&<div className="dkSpot" style={{left:92,top:46}}><Lamp/></div>}
  </div></div>
  <div className="dkAir"/><p className="srOnly">{found} of {total} cards collected</p>
 </div>
}
const BINDER=20,PHONE=9,LID=9,BEZEL=.032
