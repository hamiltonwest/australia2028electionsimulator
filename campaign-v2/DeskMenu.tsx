// The title screen: a desk seen from above. The newspaper starts a campaign, the phone or laptop is the shop and the binder is the binder.
// Everything on it has real height, and one camera looks at all of it. Tapping something brings the camera down until that thing
// sits exactly where the next screen starts, so there is no cut.
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {measure} from './collection/Binder'
import {Boot,useWide} from './collection/Store'
import {leaveSeam} from './collection/seam'
import {animationPace} from './motion'
import {playCue,soundPref} from './sound'
import './deskMenu.css'

type Spot={x:number,y:number,w:number,h:number}
type Look={k:number,ix:number,iy:number,iz:number,cx:number,cy:number,rx:number,ry:number}
const DEPTH=1500,clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v))
const ease=(t:number)=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out=(t:number)=>1-(1-t)**4
/** Where the light comes from: a rainy night, a pink dawn, a bright day or late afternoon. */
const sky=()=>{const h=new Date().getHours();return h<6||h>=20?'night':h<9?'dawn':h<17?'day':'late'}

/** Where each thing goes. `u` is how many screen pixels one unit is when nothing is tilted. */
function arrange(vw:number,vh:number,laptop:boolean){
 const wide=vw>vh*1.05,u=wide?Math.min(vw/1280,vh/700):Math.min(vw/390,vh/640),W=vw/u,H=vh/u
 const b=measure().style as Record<string,string>,n=(k:string)=>parseFloat(b[k]),bw=n('--gap')/2+n('--pw')+n('--edge'),bh=n('--ph')+2*n('--edgeY')
 // What the shop will fill: a laptop lid on a computer, the screen under the top bar on a phone.
 const sw=laptop?Math.min(vw-96,1500):vw,sh=laptop?vh-104:vh-52
 const fit=(aw:number,ah:number,w:number,h:number)=>{const q=Math.min(aw/w,ah/h);return {w:w*q,h:h*q}}
 if(wide){
  const ph=Math.min(H-92,640),pw=ph*.79,px=W/2-pw/2-(laptop?30:0),bk=fit(px-96,H*.66,bw,bh),room=W-(px+pw)-84
  const d=laptop?fit(room,250,sw,sh):fit(room,H*.5,sw+26,sh+26)
  return {u,W,H,wide,bw,bh,sw,sh,paper:{x:px,y:(H-ph)/2-4,w:pw,h:ph},binder:{x:(px-bk.w)/2+4,y:(H-bk.h)/2+18,w:bk.w,h:bk.h},
   device:{x:px+pw+(W-px-pw-d.w)/2,y:laptop?H*.16:H*.12,w:d.w,h:d.h},notes:{x:W-272,y:laptop?H-104:H*.72},mug:laptop?{x:W-76,y:44}:{x:W-40,y:H-50},pen:{x:px+pw+34,y:H-58,r:-58}}
 }
 const ph=clamp(H*.445,270,370),pw=W-46,py=6,ry=py+ph+22,rh=H-ry-104,bk=fit(W*.5,rh,bw,bh),d=fit(W-bk.w-72,Math.min(rh,bk.h*1.1),sw+22,sh+22),gap=(W-bk.w-d.w)/3
 return {u,W,H,wide,bw,bh,sw,sh,paper:{x:23,y:py,w:pw,h:ph},binder:{x:gap-2,y:ry+(rh-bk.h)/2,w:bk.w,h:bk.h},
  device:{x:W-gap-d.w+2,y:ry+(rh-d.h)/2,w:d.w,h:d.h},notes:{x:26,y:H-82},mug:{x:W-44,y:H-46},pen:{x:W*.545,y:H-66,r:-28}}
}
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
  <Slices n={13} gap={5.5} of={i=><><b className={i>9?'rim':''}/>{i>1&&i<10&&<u/>}</>}/><span className="dkSlice" style={{transform:'translateZ(56px)'}}><em/></span>
  <span className="dkSteam" style={{transform:'translateZ(96px)'}}><s/><s/></span></div>
}
function Lamp(){
 return <div className="dkLamp" aria-hidden="true"><i className="dkFall round"/><i className="arm"/>
  <b className="dome" style={{transform:'translate3d(-104px,-104px,112px)'}}/><b className="cap" style={{transform:'translate3d(-18px,-18px,164px)'}}/></div>
}
const Pen=({r}:{r:number})=><div className="dkPen" style={{rotate:r+'deg'}} aria-hidden="true"><i className="dkFall"/><img src="../assets/img/spill/pen-above.webp" alt="" draggable={false}/></div>
function Directory(){
 return <div className="dkBook" aria-hidden="true"><i className="dkFall"/><Sides w={250} h={330} z={26} kind="pages"/><div className="face"><span>Canberra<em>2028 Edition</em></span><b>Parliament</b><b>House</b><b className="inv">Directory</b><svg viewBox="0 0 100 62"><path fill="currentColor" d="M50 0l7 4-7 3v8l15 21h10v4H25v-4h10l14-21zM18 42h64v3H18zm4 5h5v11h-5zm9 0h5v11h-5zm9 0h5v11h-5zm11 0h5v11h-5zm11 0h5v11h-5zm11 0h5v11h-5zM12 59h76v3H12z"/></svg><p>Every member. Every senator.<br/>Every extension.</p></div></div>
}

export type DeskActions={play:()=>void,shop?:()=>void,binder?:()=>void,options:()=>void,quit:()=>void}
export function DeskMenu({map,moving,found,total,cart,act}:{/** The live electoral map, printed on the front page. */map:ReactNode,moving:boolean,found:number,total:number,cart:number,act:DeskActions}){
 const laptop=useWide(),[size,resize]=useState(()=>[innerWidth,innerHeight]),[going,go]=useState<''|'paper'|'device'|'binder'>(''),[landed,land]=useState(false)
 const L=useMemo(()=>arrange(size[0],size[1],laptop),[size,laptop]),pace=animationPace(),light=useMemo(sky,[])
 const cam=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),page=useRef<HTMLDivElement>(null),busy=useRef(false)
 const now=useRef(L);now.current=L
 useEffect(()=>{const f=()=>{if(!busy.current)resize([innerWidth,innerHeight])};window.addEventListener('resize',f);return ()=>window.removeEventListener('resize',f)},[])

 // ——— The camera ———
 const tilt=L.wide?19:15,rest=():Look=>{const l=now.current;return {k:l.u*(l.wide?.955:.95),ix:l.W/2,iy:l.H/2,iz:0,cx:innerWidth/2,cy:innerHeight/2-(l.wide?4:13),rx:tilt,ry:0}}
 const look=useRef<Look>(undefined),trip=useRef<{a:Look,b:Look,t:number,len:number,curve:(t:number)=>number,done?:()=>void}>(undefined),lean=useRef({x:0,y:0,tx:0,ty:0}),still=useRef(false)
 const aim=(l:Look,sx=0,sy=0)=>{
  const vw=innerWidth,vh=innerHeight
  if(cam.current)cam.current.style.transform=`translate(${vw/2}px,${vh/2}px) rotateX(${(l.rx+sx).toFixed(3)}deg) rotateY(${(l.ry+sy).toFixed(3)}deg) translate(${(l.cx-vw/2).toFixed(2)}px,${(l.cy-vh/2).toFixed(2)}px) scale3d(${l.k},${l.k},${l.k}) translate3d(${-l.ix}px,${-l.iy}px,${-l.iz}px)`
 }
 /** Zooming goes straight for the one point that doesn't move, so nothing swings wide on the way. */
 const between=(a:Look,b:Look,t:number):Look=>{
  const k=a.k*(b.k/a.k)**t,mix=(x:number,y:number)=>x+(y-x)*t,near=Math.abs(b.k/a.k-1)<.05
  const fix=(i0:number,c0:number,i1:number,c1:number)=>{const x=(c1-c0+a.k*i0-b.k*i1)/(a.k-b.k);return {x,f:c0+a.k*(x-i0)}}
  const p=near?undefined:fix(a.ix,a.cx,b.ix,b.cx),q=near?undefined:fix(a.iy,a.cy,b.iy,b.cy)
  return {k,ix:p?p.x:mix(a.ix,b.ix),cx:p?p.f:mix(a.cx,b.cx),iy:q?q.x:mix(a.iy,b.iy),cy:q?q.f:mix(a.cy,b.cy),iz:mix(a.iz,b.iz),rx:mix(a.rx,b.rx),ry:mix(a.ry,b.ry)}
 }
 useLayoutEffect(()=>{
  let raf=0,last=0,time=0
  const step=(t:number)=>{
   raf=requestAnimationFrame(step);const dt=Math.min(.05,(t-last)/1000||0);last=t
   if(document.hidden||still.current)return
   const v=trip.current,m=lean.current;let l=look.current??rest(),loose=1
   if(v){v.t=Math.min(1,v.t+dt/v.len);const e=v.curve(v.t);l=between(v.a,v.b,e);loose=busy.current?Math.max(0,1-e*1.4):Math.min(1,e);if(v.t===1){trip.current=undefined;look.current=busy.current?v.b:undefined;if(busy.current)still.current=true;v.done?.()}}
   if(moving&&pace)time+=dt
   m.x+=(m.tx-m.x)*(1-Math.exp(-dt*5));m.y+=(m.ty-m.y)*(1-Math.exp(-dt*5))
   aim(l,loose*(Math.cos(time*.31)*.9*(time?1:0)-m.y*2.4),loose*(Math.sin(time*.23)*2.1+m.x*3.4))
  }
  if(!pace){aim(rest());return}
  // Arriving: straight down over the front page, then back until everything stands up.
  if(!look.current&&!trip.current){const r=rest(),p=now.current.paper;trip.current={a:{...r,k:r.k*1.34,ix:p.x+p.w/2,iy:p.y+p.h*.42,cy:innerHeight*.45,rx:0,ry:-4},b:r,t:0,len:1.7,curve:out}}
  raf=requestAnimationFrame(step);return ()=>cancelAnimationFrame(raf)
 },[L,moving,pace])
 const travel=(b:Look,len:number,curve=ease)=>new Promise<void>(done=>{still.current=false;trip.current={a:look.current??(trip.current?between(trip.current.a,trip.current.b,trip.current.curve(trip.current.t)):rest()),b,t:0,len:len*pace,curve,done}})
 /** Brings a thing on the desk to a place on screen, square on. `z` is how high its face stands. */
 const bring=(s:Spot,z:number,to:{left:number,top:number,width:number},len:number)=>{const k=to.width/s.w;return travel({k,ix:s.x,iy:s.y,iz:z,cx:to.left,cy:to.top,rx:0,ry:0},len)}
 const home=()=>{go('');land(false);busy.current=true;travel(rest(),.85).then(()=>{});busy.current=false}
 const pointer=(e:React.PointerEvent)=>{lean.current.tx=e.clientX/innerWidth*2-1;lean.current.ty=e.clientY/innerHeight*2-1}

 // ——— What each thing does ———

 function open(what:'device'|'binder',launch?:()=>void){
  if(busy.current||!launch)return
  if(!pace){leaveSeam(undefined);return launch()}
  busy.current=true;playCue(what==='binder'?'thud':'magnet',soundPref())
  leaveSeam({arrive:to=>{go(what);const l=now.current;if(what==='binder')return bring(l.binder,BINDER,to,.82).then(()=>land(true));const s=laptop?l.device:{...l.device,x:l.device.x+BEZEL*l.device.w,y:l.device.y+BEZEL*l.device.w,w:l.device.w*(1-2*BEZEL)};return bring(s,laptop?LID:PHONE,to,.82).then(()=>{setTimeout(()=>land(true),500*pace)})},back:home})
  launch()
 }
 async function play(){
  if(busy.current)return
  if(!pace)return act.play()
  busy.current=true;playCue('page',soundPref());go('paper')
  const p=page.current!.querySelector<HTMLElement>('.dkPlate')!;let x=0,y=0,e:HTMLElement|null=p;while(e&&e!==stage.current){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent as HTMLElement|null}
  await new Promise(ok=>setTimeout(ok,170*pace));await bring({x,y,w:p.offsetWidth,h:p.offsetHeight},1.5,{left:0,top:0,width:innerWidth},1.02)
  // The printed page is now the whole screen. Hold it there while the real one is built underneath, then let it go.
  const cover=document.createElement('div');cover.className='dkCover';cover.innerHTML=`<img alt="" src="${plate}">`;document.body.append(cover);act.play()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{cover.animate([{opacity:1},{opacity:0}],{duration:420*pace,delay:280*pace,easing:'ease',fill:'both'}).finished.finally(()=>cover.remove())}))
 }
 const plate='../assets/menu/build-'+(size[0]>=981?'w':'p')+'.webp',shot='../assets/menu/shop-'+(laptop?'w':'p')+'.webp'
 useEffect(()=>{for(const src of [plate,shot])new Image().src=src},[plate,shot])
 const {paper:P,binder:B,device:D}=L,plateH=P.h*.8,plateW=Math.min(P.w*.93,plateH*size[0]/size[1]),flush=plateW>P.w*.8
 const tag=(text:string,gold='')=><span className={'dkTag '+gold}>{text}</span>,k=Math.max(1,.82/L.u)
 return <div className={'dkView '+(L.wide?'wide':'tall')+' '+light+(going?' going to-'+going:'')+(landed?' landed':'')} data-moving={moving} style={{'--k':k,'--pace':pace} as CSSProperties} onPointerMove={pointer} onPointerLeave={()=>{lean.current.tx=lean.current.ty=0}}>
  <div className="dkCam" ref={cam}><div className="dkStage" ref={stage} style={{width:L.W,height:L.H}}>
   <div className="dkWood"/><div className="dkSun"/>
   {L.wide&&<div className="dkSpot" style={{left:-86,top:L.H-150}}><Directory/></div>}
   <button className="mmKey dkItem dkPaper" aria-label="Play" onClick={play} style={at(P)}>
    <i className="dkFall"/><Sides w={P.w} h={P.h} z={4} kind="news"/>
    <div className="dkPage inside" ref={page}><header><b>Candidate Guide</b><span>Page 3</span></header>
     <div className={'dkCols'+(flush?' flush':'')}>{!flush&&<p>Pick a seat you know. Every one of the 150 has its own streets, its own grudges and its own margin.</p>}
      <div className="dkPlate" style={{width:plateW,height:plateW*size[1]/size[0]}}><Real w={size[0]} h={size[1]} to={plateW}><img src={plate} alt="" draggable={false}/></Real></div>{!flush&&<p>Then bring a candidate, a leader and a plan. Polls open in three weeks. Nobody is ready.</p>}</div>{flush&&<><h2>How to Win a Seat in Three Weeks</h2><footer><p>Pick one you know. Every seat has its own streets, its own grudges and its own margin.</p><p>Bring a candidate, a leader and a plan. Then bring a second plan.</p><p>Knock on doors. Smile at dogs. Never promise a car park in writing.</p></footer></>}</div>
    <div className="dkLeaf"><div className="dkPage front" style={{'--w':P.w,'--hd':Math.min(1,P.h/P.w*1.12)} as CSSProperties}>
      <h1>Campaign ’28</h1><header><span>Australian Federal Election</span><span>Every Vote Counts</span></header>
      <h2>The Country Is Waiting. Where Will You Run?</h2><div className="dkPhoto">{map}</div>{L.wide&&<footer><p>One hundred and fifty seats. Three weeks. The writs are out and the corflutes are already crooked.</p><p>Both sides say they are quietly confident. Neither side has been quiet.</p></footer>}
     </div><div className="dkPage behind"><header><span>Page 2</span><b>Letters</b></header><p>I have voted at the same primary school for forty years and the sausages have never been this political.</p><p>Could someone tell the candidate for our street that it is a cul-de-sac. He has driven past four times.</p></div></div>
    {tag('Play','gold')}
   </button>
   <button className={'mmKey dkItem dkDevice'+(laptop?' onLap':'')} aria-label="Shop" onClick={()=>open('device',act.shop)} style={at(D)}>
    {laptop?<><i className="dkFall base" style={{top:D.h}}/><div className="dkBase" style={{top:D.h-2,width:D.w,height:D.w*.6}}><Sides w={D.w} h={D.w*.6} z={LID} kind="alu"/><div className="top"><u/><s/></div></div>
      <div className="dkLid"><Real w={L.sw} h={L.sh} to={D.w} className="laptop"><div className="shopLid"><i className="shopCam"/><div className="shopScreen dkScreen"><img src={shot} alt="" draggable={false}/><div className="dkBoot"><Boot/></div></div></div></Real></div></>:
     <><i className="dkFall"/><Slices n={5} gap={PHONE/5} of={i=><b className="dkSlab" style={{width:D.w,height:D.h,borderRadius:D.w*.13,'--i':i} as CSSProperties}/>}/>
      <div className="dkPhone" style={{borderRadius:D.w*.13,transform:`translateZ(${PHONE}px)`}}><div className="glass" style={{inset:BEZEL*D.w,borderRadius:D.w*.095}}><Real w={L.sw} h={L.sh} to={D.w*(1-2*BEZEL)} className="dkScreen"><img src={shot} alt="" draggable={false}/><div className="dkBoot"><Boot/></div></Real><i className="isle"/></div><i className="shine"/></div></>}
    {cart>0&&<span className="dkCount" aria-hidden="true">{cart}</span>}{tag('Shop')}
   </button>
   <button className="mmKey dkItem dkBinder" aria-label="Binder" onClick={()=>open('binder',act.binder)} style={at(B)}>
    <i className="dkFall"/><Sides w={B.w} h={B.h} z={BINDER} kind="cloth"/>
    <div className="dkTop" style={{transform:`translateZ(${BINDER}px)`}}><Real w={L.bw} h={L.bh} to={B.w}><div className="outside dkOut"><b>Campaign ’28</b><span>Card Binder</span></div></Real></div>{tag('Binder')}
   </button>
   <button className="mmKey dkItem dkNote" onClick={act.options} style={{left:L.notes.x,top:L.notes.y}}><i className="dkFall"/><span>Options</span></button>
   <button className="mmKey dkItem dkNote pink" aria-label="Quit Game" onClick={act.quit} style={{left:L.notes.x+126,top:L.notes.y+4}}><i className="dkFall"/><span>Quit</span></button>
   <div className="dkSpot" style={{left:L.pen.x,top:L.pen.y}}><Pen r={L.pen.r}/></div>
   <div className="dkSpot" style={{left:L.mug.x,top:L.mug.y}}><Mug/></div>
   {L.wide&&<div className="dkSpot" style={{left:92,top:46}}><Lamp/></div>}
  </div></div>
  <div className="dkAir"/><p className="srOnly">{found} of {total} cards collected</p>
 </div>
}
const BINDER=20,PHONE=9,LID=9,BEZEL=.032
