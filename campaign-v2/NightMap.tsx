// Election night map (beta): the seat's own illustrated map with its real border. The camera flies to each of the
// first booths as they report, pulls back for the rest, then zooms straight out to the nation while every seat is declared.
// Everything is drawn on one canvas the size of the window, so there is a single camera and nothing can slip or tear.
// Coordinates are longitude and Mercator latitude in degrees, so the local map and the national seats line up.
import {memo,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {official,partyNames} from './partyColours'
import {cities,loadArt,type Art} from './mapArt'
import {nightPicture} from './artStudio'
import type {Booth} from './night'

export const FIRST=8
const Y=(lat:number)=>-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI
type Box=[number,number,number,number]
type Seat={name:string,fine:Path2D,coarse:Path2D,box:Box,mid:[number,number]}
type Nation={seats:Seat[],by:Map<string,Seat>}
let national:Promise<Nation>|undefined
/** Every seat as ready-made paths: a fine one for close views and a light one for the whole country. */
export function loadNation(){
 national??=fetch('../campaign-geography/seats-light.geojson').then(r=>r.json()).then((g:{features:{properties:{name:string},geometry:{type:string,coordinates:number[][][]|number[][][][]}}[]})=>{
  const seats=g.features.map(f=>{
   const polys=(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates) as number[][][][]
   const box:Box=[1e9,1e9,-1e9,-1e9];let most=0,mid:[number,number]=[0,0]
   const at=(gap:number)=>{
    const path=new Path2D()
    for(const p of polys){
     const ring=p[0];let last:number[]|null=null,n=0,sub=new Path2D(),sx=0,sy=0,w=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9
     ring.forEach(([x,lat],i)=>{const y=Y(lat)
      if(last&&Math.abs(x-last[0])<gap&&Math.abs(y-last[1])<gap&&i<ring.length-1)return
      if(last){const c=last[0]*y-x*last[1];w+=c;sx+=(last[0]+x)*c;sy+=(last[1]+y)*c}
      if(n++)sub.lineTo(x,y);else sub.moveTo(x,y)
      last=[x,y];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)})
     if(n<4&&gap>.01)continue
     sub.closePath();path.addPath(sub)
     box[0]=Math.min(box[0],x0);box[1]=Math.min(box[1],y0);box[2]=Math.max(box[2],x1);box[3]=Math.max(box[3],y1)
     if(Math.abs(w)>most){most=Math.abs(w);mid=[sx/(3*w),sy/(3*w)]}
    }
    return path
   }
   const fine=at(.003),coarse=at(.03)
   return {name:f.properties.name,fine,coarse,box,mid}
  })
  return {seats,by:new Map(seats.map(s=>[s.name,s]))}
 })
 national.catch(()=>{national=undefined})
 return national
}
// The seat's streets are painted once in the background: the whole map, plus a sharper tile over the town.
type Picture=CanvasImageSource&{width:number,height:number}
type Tile={picture:Picture,box:Box}
type Local={tiles:Tile[],line:Path2D,place:Box}
const painted=new Map<string,Promise<Local>>()
function paintLocal(seat:string,booths:readonly Booth[]){
 if(!painted.has(seat)){
  const job=loadArt(seat).then(async(art:Art)=>{
   const [[la0,ln0],[la1,ln1]]=art.bounds,y0=Y(la1),y1=Y(la0),limit=innerWidth<700?2400:3600
   const paths=art.paths as Record<string,string>,X=(ln:number)=>(ln-ln0)/(ln1-ln0)*art.w,V=(la:number)=>(Y(la)-y0)/(y1-y0)*art.h
   const world=(x:number,y:number):[number,number]=>[ln0+x/art.w*(ln1-ln0),y0+y/art.h*(y1-y0)]
   const shoot=async(s:number,x:number,y:number,w:number,h:number):Promise<Tile>=>({picture:await nightPicture(paths,[s,x,y,w,h,w===art.w&&h===art.h?.1:0]) as Picture,box:[...world(x,y),...world(x+w,y+h)]})
   const big=Math.min(1,limit/Math.max(art.w,art.h)),jobs=[shoot(big,0,0,art.w,art.h)]
   const at=booths.filter(b=>b.kind==='booth'&&b.at).map(b=>[X(b.at![1]),V(b.at![0])])
   if(at.length){
    const xs=at.map(p=>p[0]).sort((a,b)=>a-b),ys=at.map(p=>p[1]).sort((a,b)=>a-b),q=(v:number[],f:number)=>v[Math.round((v.length-1)*f)]
    // The middle of the town, where most of the booths and the closest views are.
    const px=(q(xs,.9)-q(xs,.1))*.3+60,py=(q(ys,.9)-q(ys,.1))*.3+60
    const x=Math.max(0,q(xs,.1)-px),y=Math.max(0,q(ys,.1)-py),w=Math.min(art.w,q(xs,.9)+px)-x,h=Math.min(art.h,q(ys,.9)+py)-y
    const s=Math.min(3,limit/Math.max(w,h))
    if(s>big*1.25)jobs.push(shoot(s,x,y,w,h))
   }
   const line=new Path2D();line.addPath(new Path2D(paths.seat),new DOMMatrix([(ln1-ln0)/art.w,0,0,(y1-y0)/art.h,ln0,y0]))
   return {tiles:await Promise.all(jobs),line,place:[ln0,y0,ln1,y1] as Box}
  })
  job.catch(()=>painted.delete(seat))
  painted.set(seat,job)
 }
 return painted.get(seat)!
}
export const prepareNight=(seat:string,booths:readonly Booth[])=>Promise.all([paintLocal(seat,booths),loadNation()])

const colour=(code:string)=>official[code]??official.OTH
const coalition=new Set(['COA','LIB','NAT','LNP','CLP'])
export type House={a:number,c:number,o:number,n:number,cross:string[]}
export const countHouse=(list:readonly {winner:string}[]):House=>{const cross=list.filter(r=>r.winner!=='ALP'&&!coalition.has(r.winner)).map(r=>r.winner).sort(),a=list.filter(r=>r.winner==='ALP').length;return {a,c:list.length-a-cross.length,o:cross.length,n:list.length,cross}}
type Row={name:string,winner:string,state:string}
type Cam={x:number,y:number,w:number}
const ease=(q:number)=>q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2
/** The smooth zoom of van Wijk and Nuij: it pulls back, travels and closes in at a steady apparent speed. */
function route(a:Cam,b:Cam){
 const rho=1.25,dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,d=Math.sqrt(d2)
 if(d<a.w*1e-4){const S=Math.log(b.w/a.w)/rho;return {length:Math.abs(S),at:(t:number):Cam=>({x:a.x+t*dx,y:a.y+t*dy,w:a.w*Math.exp(rho*t*S)})}}
 const r=(v:number)=>Math.log(Math.sqrt(v*v+1)-v)
 const r0=r((b.w*b.w-a.w*a.w+rho**4*d2)/(2*a.w*rho*rho*d)),r1=r((b.w*b.w-a.w*a.w-rho**4*d2)/(2*b.w*rho*rho*d)),S=(r1-r0)/rho
 return {length:Math.abs(S),at:(t:number):Cam=>{const s=t*S,c=Math.cosh(r0),u=a.w/(rho*rho*d)*(c*Math.tanh(rho*s+r0)-Math.sinh(r0));return {x:a.x+u*dx,y:a.y+u*dy,w:a.w*c/Math.cosh(rho*s+r0)}}}
}
const stateNames:Record<string,string>={NSW:'New South Wales',ACT:'Australian Capital Territory',VIC:'Victoria',TAS:'Tasmania',QLD:'Queensland',SA:'South Australia',NT:'Northern Territory',WA:'Western Australia'}
const running=['NSW','ACT','VIC','TAS','QLD','SA','NT','WA']
const LAND:Box=[112.6,Y(-9.8),154,Y(-43.9)],EAST:Box=[137.5,Y(-24),154,Y(-44)]
const insets=cities.map(([name,[[s,w],[n,e]]])=>({name,box:[w,Y(n),e,Y(s)] as Box}))

type Props={seat:string,booths:readonly Booth[],k:number,rival:string,phase:'wait'|'count'|'nation'|'settled',nation?:readonly Row[],names:Record<string,string>,won:boolean,
 onReady:()=>void,onNation:()=>void,onHouse:(h:House)=>void,pace:number}

export function NightMap({seat,booths,k,rival,phase,nation,names,won,onReady,onNation,onHouse,pace}:Props){
 const box=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),tag=useRef<HTMLSpanElement>(null),hint=useRef<HTMLSpanElement>(null)
 const [ready,setReady]=useState(false),[view,setView]=useState<'seat'|'nation'>('seat'),[travel,setTravel]=useState(false),[state,setState]=useState('')
 // Everything the painter needs lives outside React, so drawing a frame never re-renders the page.
 const g=useRef({cam:{x:0,y:0,w:1} as Cam,size:[0,0],dpr:1,local:undefined as Local|undefined,land:undefined as Nation|undefined,shown:new Map<string,number>(),pins:[] as number[],flight:0,frame:0,dirty:false,drawn:'',beat:0,closed:false,winners:new Map<string,string>()}).current
 const speed=useRef(pace);speed.current=pace
 const live=useRef({k,phase,booths,rival,view});live.current={k,phase,booths,rival,view}
 const geo=booths.filter(b=>b.kind==='booth'&&b.at)
 const bounds=(q=0):Box=>{const xs=geo.map(b=>b.at![1]).sort((a,b)=>a-b),ys=geo.map(b=>Y(b.at![0])).sort((a,b)=>a-b),i=(n:number,f:number)=>Math.round((n-1)*f);return [xs[i(xs.length,q)],ys[i(ys.length,q)],xs[i(xs.length,1-q)],ys[i(ys.length,1-q)]]}
 const roomy=()=>g.size[0]>=640
 /** The camera that fits a box inside the window, clear of the station tag and the ticker. */
 const fit=(b:Box,pad=1.12):Cam=>{
  const [W,H]=g.size,right=roomy()&&(b===LAND)?insetWidth()+16:0,top=roomy()?20:44,foot=52,free=[Math.max(80,W-right),Math.max(80,H-top-foot)]
  const w=Math.max((b[2]-b[0])*pad*W/free[0],(b[3]-b[1])*pad*W/free[1]),deg=w/W
  return {w,x:(b[0]+b[2])/2+right/2*deg,y:(b[1]+b[3])/2+(foot-top)/2*deg}
 }
 const insetWidth=()=>Math.round(Math.max(92,Math.min(168,(g.size[1]-70)/5-10)))
 const seatView=()=>{const b=bounds(),w=(b[2]-b[0])||.3,h=(b[3]-b[1])||.3,m=Math.max(w,h)*.04+.004;return fit([b[0]-m,b[1]-m*2,b[2]+m,b[3]+m])}
 const nationView=()=>fit(LAND,1.03)
 const draw=()=>{
  const c=canvas.current,x=c?.getContext('2d'),[W,H]=g.size
  if(!c||!x||!W)return
  const now=performance.now(),{cam,dpr}=g,deg=cam.w/W,sc=1/deg,x0=cam.x-cam.w/2,y0=cam.y-H/2*deg,{phase,booths,k,rival}=live.current
  const px=(lon:number,y:number):[number,number]=>[(lon-x0)*sc,(y-y0)*sc]
  // The streets hand over to the national map as the camera leaves the seat, whatever the speed.
  const [l0,m0,l1,m1]=g.local?.place??[0,0,1,1],span=(l1-l0)*sc/W,streets=g.local?Math.max(0,Math.min(1,(span-.3)/.45)):0
  let busy=false
  // While the camera is still, only the seats being declared are painted again, not the whole country.
  const same=[cam.x,cam.y,cam.w,W,H,dpr,phase].join()
  const only=phase==='nation'&&streets===0&&same===g.drawn?new Set([...g.shown].filter(([,t])=>now-t<520).map(([n])=>n)):undefined
  g.drawn=same
  if(!only){x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#6aa5d4';x.fillRect(0,0,W,H)}
  const country=(sx:number,sy:number,s:number,x1:number,y1:number,x2:number,y2:number,thick:number)=>{
   // Draw the seats in one part of the country, at one scale, in map degrees.
   x.setTransform(dpr*s,0,0,dpr*s,dpr*sx,dpr*sy);x.lineJoin='round'
   const near=g.land!.seats.filter(q=>q.box[0]<x2&&q.box[2]>x1&&q.box[1]<y2&&q.box[3]>y1&&(!only||only.has(q.name))),light=s<55
   for(const q of near){
    const t=g.shown.get(q.name),path=light?q.coarse:q.fine,winner=g.winners.get(q.name)
    x.fillStyle=t===undefined||!winner?'#e9edf0':colour(winner);x.fill(path)
    if(t!==undefined&&now-t<420){busy=true;x.globalAlpha=1-(now-t)/420;x.fillStyle='#fff';x.fill(path);x.globalAlpha=1}
   }
   x.strokeStyle='#fff';x.lineWidth=thick/s
   for(const q of near)x.stroke(light?q.coarse:q.fine)
  }
  const place=g.local?.place,edge=(l1-l0)*.1,inside=!!place&&x0>l0+edge&&x0+cam.w<l1-edge&&y0>m0+edge&&y0+H*deg<m1-edge
  if(g.land&&(streets<1||!inside))country(-x0*sc,-y0*sc,sc,x0,y0,x0+cam.w,y0+H*deg,sc<12?.8:1.1)
  if(g.local&&streets>0){
   x.setTransform(dpr,0,0,dpr,0,0);x.globalAlpha=streets;x.imageSmoothingQuality='high'
   // The sharp town picture comes in only once the wide one runs out of detail, so its edges never show.
   const base=g.local.tiles[0],worn=(base.box[2]-base.box[0])*sc*dpr/base.picture.width
   for(const t of g.local.tiles){
    const show=t===base?1:Math.max(0,Math.min(1,(worn-1)/.5))
    if(!show)continue
    x.globalAlpha=streets*show
    const [a,b]=px(t.box[0],t.box[1]),w=(t.box[2]-t.box[0])*sc,h=(t.box[3]-t.box[1])*sc
    // Only the part on screen is copied. Browsers slow right down scaling a large picture that is mostly hidden.
    const cx=Math.max(0,-a),cy=Math.max(0,-b),cw=Math.min(w-cx,W-a-cx),ch=Math.min(h-cy,H-b-cy)
    if(cw>0&&ch>0){const kx=t.picture.width/w,ky=t.picture.height/h;x.drawImage(t.picture,cx*kx,cy*ky,cw*kx,ch*ky,a+cx,b+cy,cw,ch)}
   }
   x.globalAlpha=streets
   x.setTransform(dpr*sc,0,0,dpr*sc,-dpr*x0*sc,-dpr*y0*sc);x.lineJoin='round'
   x.strokeStyle='#ffffffb3';x.lineWidth=8/sc;x.stroke(g.local.line);x.strokeStyle='#101820';x.lineWidth=3.4/sc;x.stroke(g.local.line)
   x.globalAlpha=1
  }
  // The player's seat keeps its gold outline and a beacon, so it can be found from any height.
  const home=g.land?.by.get(seat)
  if(home&&streets<1&&phase!=='count'){
   x.globalAlpha=1-streets;x.setTransform(dpr*sc,0,0,dpr*sc,-dpr*x0*sc,-dpr*y0*sc)
   x.strokeStyle='#101820';x.lineWidth=5/sc;x.stroke(home.fine);x.strokeStyle='#f3d58a';x.lineWidth=2.6/sc;x.stroke(home.fine);x.globalAlpha=1
  }
  x.setTransform(dpr,0,0,dpr,0,0)
  if(streets>0){
   x.globalAlpha=streets;x.lineJoin='round'
   booths.slice(0,k).forEach((b,i)=>{
    if(b.kind!=='booth'||!b.at)return
    const [a,c0]=px(b.at[1],Y(b.at[0]))
    if(a<-30||a>W+30||c0<-10||c0>H+50)return
    const age=speed.current?(now-(g.pins[i]??-1e9))/460:9,t=Math.min(1,age),r=(i===k-1&&phase==='count'?11:i<FIRST?8.5:6.5)*(roomy()?1.12:1),drop=t<1?-(1-t)*(1-t)*46:0
    const shade=colour(b.v>=50?'ALP':rival)
    if(age<2){busy=true;const u=age/2;x.strokeStyle=shade;x.globalAlpha=streets*(1-u);x.lineWidth=2.5;x.beginPath();x.arc(a,c0,4+u*30,0,7);x.stroke();x.globalAlpha=streets}
    x.globalAlpha=streets*Math.min(1,age*3)
    const y=c0+drop,cy=y-r*1.75
    x.fillStyle='#10182038';x.beginPath();x.ellipse(a,c0,r*.55,r*.24,0,0,7);x.fill()
    x.beginPath();x.moveTo(a,y);x.quadraticCurveTo(a-r*.25,y-r*.7,a-r*.86,cy+r*.5);x.arc(a,cy,r,Math.PI*.83,Math.PI*2.17);x.quadraticCurveTo(a+r*.25,y-r*.7,a,y);x.closePath()
    x.fillStyle=shade;x.strokeStyle='#fff';x.lineWidth=2;x.stroke();x.fill()
    x.fillStyle='#fff';x.beginPath();x.arc(a,cy,r*.34,0,7);x.fill()
    x.globalAlpha=streets
   })
   x.globalAlpha=1
  }
  // City boxes: most of the seats are here, and too small to see on the country itself.
  const far=roomy()&&g.land&&live.current.view==='nation'?Math.max(0,Math.min(1,(cam.w-18)/14)):0
  if(far>0){
   const size=insetWidth()
   insets.forEach((city,i)=>{
    const left=W-size-10,top=(roomy()?58:10)+i*((H-58-44)/5),high=(H-58-44)/5-8,[a,b,c1,d]=city.box,s=Math.max(size/(c1-a),high/(d-b)),ox=left+size/2-(a+c1)/2*s,oy=top+high/2-(b+d)/2*s
    x.save();x.setTransform(dpr,0,0,dpr,0,0);x.globalAlpha=far;x.beginPath();x.roundRect(left,top,size,high,4);x.fillStyle='#6aa5d4';if(!only)x.fill();x.save();x.clip()
    country(ox,oy,s,(left-ox)/s,(top-oy)/s,(left+size-ox)/s,(top+high-oy)/s,.9)
    if(home){x.strokeStyle='#101820';x.lineWidth=4/s;x.stroke(home.fine);x.strokeStyle='#f3d58a';x.lineWidth=2/s;x.stroke(home.fine)}
    x.restore();x.setTransform(dpr,0,0,dpr,0,0);x.globalAlpha=far
    x.fillStyle='#101820';x.font="800 11px 'Source Sans 3',sans-serif";const w=x.measureText(city.name.toUpperCase()).width+12;x.fillRect(left,top,w,17);x.fillStyle='#fff';x.textBaseline='middle';x.fillText(city.name.toUpperCase(),left+6,top+9.5)
    x.strokeStyle='#101820';x.lineWidth=1.5;x.beginPath();x.roundRect(left,top,size,high,4);x.stroke();x.restore()
   })
  }
  if(tag.current&&home){
   const [a,b]=px(...home.mid),on=streets<.5&&phase!=='count'&&a>0&&a<W&&b>0&&b<H
   tag.current.style.opacity=on?'1':'0'
   if(on)tag.current.style.transform=`translate(${Math.round(Math.max(60,Math.min(W-60,a)))}px,${Math.round(b)}px)`
  }
  if(busy)repaint()
 }
 const repaint=()=>{if(g.dirty||g.closed)return;g.dirty=true;g.frame=requestAnimationFrame(()=>{g.dirty=false;draw()})}
 const halt=()=>{cancelAnimationFrame(g.flight);g.flight=0}
 /** Fly to a view. The time follows the distance, so short hops are quick and the long pull out has room to read. */
 const fly=(to:Cam,base:number,done?:()=>void)=>{
  halt()
  if(!base||!speed.current){g.cam=to;repaint();done?.();return}
  const way=route(g.cam,to),length=Math.max(.35,Math.min(1.35,way.length/2.4))*base
  let last=performance.now(),q=0
  const step=(t:number)=>{
   // Speed changes apply in mid-flight. A dropped frame never becomes a jump.
   q=Math.min(1,q+Math.min(34,t-last)/(length*Math.max(.05,speed.current)));last=t
   g.cam=q===1?to:way.at(ease(q));cancelAnimationFrame(g.frame);g.dirty=false;draw()
   if(q<1)g.flight=requestAnimationFrame(step);else{g.flight=0;done?.()}
  }
  g.flight=requestAnimationFrame(step)
 }
 const measure=()=>{
  const el=box.current,c=canvas.current
  if(!el||!c||!el.clientWidth)return false
  const W=el.clientWidth,H=el.clientHeight,dpr=Math.min(2,devicePixelRatio||1)
  if(g.size[0]===W&&g.size[1]===H&&g.dpr===dpr)return false
  g.size=[W,H];g.dpr=dpr;c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);return true
 }
 const rest=()=>live.current.view==='nation'?nationView():seatView()
 useLayoutEffect(()=>{
  g.closed=false;g.dirty=false;measure();g.cam=seatView();draw()
  const watch=new ResizeObserver(()=>{if(measure()){if(!g.flight)g.cam=rest();draw()}})
  watch.observe(box.current!)
  let alive=true
  Promise.allSettled([paintLocal(seat,booths).then(l=>{if(alive){g.local=l;repaint()}}),loadNation().then(n=>{if(alive){g.land=n;repaint()}})]).then(()=>{if(alive)setReady(true)})
  return ()=>{alive=false;g.closed=true;watch.disconnect();halt();cancelAnimationFrame(g.frame)}
 },[seat])
 useEffect(()=>{if(ready)onReady()},[ready])
 useEffect(()=>{g.winners=new Map((nation??[]).map(r=>[r.name,r.winner]));repaint()},[nation])
 // Count: be at each of the first booths as it is declared, then pull back to the whole seat.
 useEffect(()=>{
  if(phase!=='count')return
  if(k)g.pins[k-1]=performance.now()
  setTravel(false);repaint()
  const next=booths[k],town=bounds(.12),close=Math.max((town[2]-town[0])*.5,seatView().w/7)
  // Stay on a booth while its result is up. The card leaves first, then the camera moves on.
  let timer=0
  const go=(to:Cam,base:number)=>{const start=()=>{setTravel(true);fly(to,base)};if(k&&speed.current)timer=window.setTimeout(start,1150*speed.current);else start()}
  if(k<FIRST&&next?.kind==='booth'&&next.at){const deg=close/g.size[0];go({x:next.at[1],y:Y(next.at[0])+(roomy()?18:34)*deg,w:close},850)}
  else if(k===FIRST)go(seatView(),1300)
  else if(k>FIRST&&!g.flight&&g.cam.w<seatView().w*.9)fly(seatView(),1300)
  return ()=>clearTimeout(timer)
 },[k,phase])
 useEffect(()=>{
  if(phase==='settled'){
   if(!nation||!g.land)return
   for(const r of nation)if(!g.shown.has(r.name))g.shown.set(r.name,-1e9)
   onHouse(countHouse(nation));setState('');repaint();return
  }
  if(phase!=='nation'||!nation||!ready)return
  let stop=false,timer=0
  const wait=(ms:number)=>new Promise<void>(done=>{timer=window.setTimeout(done,ms*speed.current)})
  ;(async()=>{
   // Your seat first, in its colour. Then straight out from it.
   g.shown.set(seat,performance.now());setView('nation');live.current.view='nation'
   await new Promise<void>(done=>fly(roomy()?nationView():fit(EAST),2300,done));if(stop)return
   const order=[...nation].sort((a,b)=>running.indexOf(a.state)-running.indexOf(b.state)||a.name.localeCompare(b.name)),done:Row[]=[]
   let at=''
   for(const r of order){
    if(r.state!==at){
     at=r.state;setState(stateNames[at]??at)
     if(at==='QLD'&&!roomy())fly(nationView(),1700)
     await wait(360);if(stop)return
    }
    done.push(r);if(r.name!==seat)g.shown.set(r.name,performance.now());repaint()
    if(done.length%3===0||done.length===order.length)onHouse(countHouse(done))
    await wait(58);if(stop)return
   }
   setState('');await wait(1300);if(!stop)onNation()
  })()
  return ()=>{stop=true;clearTimeout(timer)}
 },[phase,ready])
 useEffect(()=>{if(phase==='settled'&&ready)fly(rest(),pace?800:0)},[view,phase,ready])
 // Once the night is over the map is the player's: wheel to zoom, drag to look around, point at a seat for its result.
 useEffect(()=>{
  const el=box.current
  if(phase!=='settled'||!ready||!el)return
  let target:Cam|undefined,glide=0,last=0,drag:{x:number,y:number,cam:Cam,moved:boolean}|undefined
  const point=(e:MouseEvent)=>{const r=el.getBoundingClientRect(),[W,H]=g.size,deg=g.cam.w/W,x=e.clientX-r.left,y=e.clientY-r.top;return {x,y,lon:g.cam.x+(x-W/2)*deg,lat:g.cam.y+(y-H/2)*deg}}
  const step=(t:number)=>{
   if(!target){glide=0;return}
   const f=1-Math.exp(-Math.min(50,t-last)/85),c=g.cam,done=Math.abs(Math.log(target.w/c.w))<.003,w=done?target.w:c.w*Math.pow(target.w/c.w,f),q=Math.abs(target.w-c.w)<1e-9?1:(w-c.w)/(target.w-c.w)
   last=t;g.cam={w,x:c.x+(target.x-c.x)*q,y:c.y+(target.y-c.y)*q};cancelAnimationFrame(g.frame);g.dirty=false;draw()
   if(done){glide=0;target=undefined}else glide=requestAnimationFrame(step)
  }
  const wheel=(e:WheelEvent)=>{
   if(innerWidth<=980)return
   e.preventDefault();halt();leave()
   const all=nationView(),from=target??g.cam,p=point(e),px=e.deltaY*(e.deltaMode===1?33:1),w=Math.max(.02,Math.min(all.w,from.w*Math.pow(2,Math.max(-1.2,Math.min(1.2,px*(e.ctrlKey?.012:.0055))))))
   const [W,H]=g.size;let x=p.lon-(p.x-W/2)*w/W,y=p.lat-(p.y-H/2)*w/W
   if(w>from.w){const t=Math.max(0,Math.min(1,1-Math.log2(all.w/w)/1.6)),s=t*t*(3-2*t);x+=(all.x-x)*s;y+=(all.y-y)*s}
   target={x,y,w};if(!glide){last=performance.now();glide=requestAnimationFrame(step)}
  }
  const down=(e:PointerEvent)=>{if(e.pointerType==='touch'||(e.target as Element).closest('button'))return;halt();target=undefined;drag={x:e.clientX,y:e.clientY,cam:g.cam,moved:false};el.setPointerCapture(e.pointerId)}
  const move=(e:PointerEvent)=>{
   if(drag){const deg=drag.cam.w/g.size[0];if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>3)drag.moved=true;g.cam={...drag.cam,x:drag.cam.x-(e.clientX-drag.x)*deg,y:drag.cam.y-(e.clientY-drag.y)*deg};el.classList.add('drag');repaint();return}
   if(e.pointerType!=='touch')tell(e)
  }
  const up=()=>{drag=undefined;el.classList.remove('drag')}
  const probe=document.createElement('canvas').getContext('2d')!
  const tell=(e:PointerEvent)=>{
   const h=hint.current,p=point(e)
   if(!h)return
   let text=''
   const span=g.cam.w
   if(span<3){const deg=span/g.size[0],b=booths.find(b=>b.kind==='booth'&&b.at&&Math.hypot((b.at[1]-p.lon)/deg,(Y(b.at[0])-14*deg-p.lat)/deg)<13);if(b)text=b.name+' · '+(b.v>=50?(names.ALP??'Labor')+' '+b.v.toFixed(1):(names[rival]??rival)+' '+(100-b.v).toFixed(1))+'%'}
   if(!text&&nation){const s=g.land?.seats.find(s=>s.box[0]<=p.lon&&s.box[2]>=p.lon&&s.box[1]<=p.lat&&s.box[3]>=p.lat&&probe.isPointInPath(s.fine,p.lon,p.lat)),w=s&&g.winners.get(s.name);if(s&&w)text=s.name+' · '+(partyNames[w]??names[w]??w)}
   h.style.opacity=text?'1':'0'
   if(text){h.textContent=text;h.style.transform=`translate(${Math.min(g.size[0]-200,p.x+14)}px,${Math.max(6,p.y-34)}px)`}
  }
  const leave=()=>{if(hint.current)hint.current.style.opacity='0'}
  el.addEventListener('wheel',wheel,{passive:false});el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',leave)
  return ()=>{cancelAnimationFrame(glide);el.removeEventListener('wheel',wheel);el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('pointerleave',leave)}
 },[phase,ready])
 const last=k?booths[k-1]:undefined,showCall=phase==='count'&&last&&(k<=FIRST?!travel:last.kind!=='booth')
 const lead=won?'ALP':rival
 return <div className={'nZoom'+(phase==='settled'?' free':'')} ref={box}>
  <canvas ref={canvas} role="img" aria-label={view==='nation'?'Map of Australia with every seat in its winner’s colour':'Map of '+seat+' with a pin for each booth counted'}/>
  <span className="nHome" ref={tag} aria-hidden="true"><b style={{background:colour(lead)}}>{seat}</b></span>
  <span className="nHint" ref={hint} aria-hidden="true"/>
  {!ready&&<span className="nZWait">Loading the map…</span>}
  <div className="nBug" aria-hidden="true"><span className="nLiveBug">{phase==='settled'?'FINAL':'LIVE'}</span>{phase!=='settled'&&<span className="nBugName">Election ’28</span>}</div>
  {last&&<div className={'nZCall'+(showCall?' in':'')} aria-live="polite"><div className="nL3Top"><small>{last.kind==='booth'?'Booth declared':last.kind==='postal'?'Postal votes':'Pre-poll centre'}</small><b>{last.kind==='postal'?'Postal votes':last.name}</b></div>
   <div className="nL3Res"><em style={{background:colour('ALP')}}>{names.ALP??'Labor'} <b>{last.v.toFixed(1)}%</b></em><em style={{background:colour(rival)}}>{names[rival]??rival} <b>{(100-last.v).toFixed(1)}%</b></em></div></div>}
  <div className={'nZCall nState'+(phase==='nation'&&state?' in':'')} aria-live="polite"><div className="nL3Top"><small>Now declaring</small><b>{state||'Australia'}</b></div></div>
  <Wire seat={seat} phase={phase} items={wireItems()}/>
  {phase==='settled'&&nation&&<div className="nZToggle" role="group" aria-label="Map view">
   <button type="button" aria-pressed={view==='seat'} onClick={()=>view==='seat'?fly(seatView(),800):setView('seat')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-10.5A6 6 0 0 1 18 10.5C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>{seat}</button>
   <button type="button" aria-pressed={view==='nation'} onClick={()=>view==='nation'?fly(nationView(),800):setView('nation')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 5 8l3-1 1-2 3 1 2-2 2 2 1 3 3 2 1 3-1 3-3 2-2-1-2 1-2-1-3 1-2-2 1-2-3-1z"/></svg>Nation</button></div>}
 </div>
 function wireItems(){
  if(phase==='nation'||phase==='settled'){
   const call=seat+' called: '+(won?(names.ALP??'Labor')+' retains':(names[rival]??rival)+' wins')
   if(phase==='nation')return [call,state?'Counting now in '+state:'National count under way']
   const h=countHouse(nation??[]);return [call,...(nation?['House: '+h.a+' '+(names.ALP??'Labor')+', '+h.c+' '+(names.COA??'Coalition')+', '+h.o+' others']:[]),...booths.slice(-4).map(line)]
  }
  return k?booths.slice(Math.max(0,k-5),k).reverse().map(line):['Polls have closed','Counting under way in '+seat]
 }
 function line(b:Booth){return (b.kind==='postal'?'Postal votes':b.name)+': '+(b.v>=50?(names.ALP??'Labor')+' '+b.v.toFixed(1):(names[rival]??rival)+' '+(100-b.v).toFixed(1))+'%'}
}
/** The ticker takes new headlines only as it wraps round, at a steady reading speed. Changing it mid-run made it jump. */
function Wire({seat,phase,items}:{seat:string,phase:string,items:string[]}){
 const next=useRef(items);next.current=items
 const [run,setRun]=useState({items,n:0}),text=run.items.join('  ◆  ')+'  ◆'
 useEffect(()=>{setRun(r=>({items:next.current,n:r.n+1}))},[phase,seat])
 return <div className="nTick" aria-hidden="true"><b>{phase==='nation'?'NATIONAL':phase==='settled'?'RESULT':'LATEST'}</b>
  <div><span key={run.n} style={{animationDuration:Math.round((text.length*8.6+(innerWidth>980?innerWidth*.6:260))/85)+'s'}} onAnimationEnd={()=>setRun(r=>({items:next.current,n:r.n+1}))}>{text}</span></div></div>
}

// The House as the sandbox draws it, in the Australian way: the Speaker at one end, the government bench along the
// bottom, the opposition across the table at the top, and the crossbench round the curve between them.
const SZ=11,ST=14.5,GAP=26,ROWS=5,COLS=8,ARC=[8,11,13,16,19]
const colX=(k:number)=>58+k*ST+Math.floor(k/4)*5
const CX=58+COLS*ST+Math.floor((COLS-1)/4)*5+4,CY=GAP+ROWS*ST+30
const PATH:[number,number][]=(()=>{const p:[number,number][]=[]
 for(let k=0;k<COLS;k++)for(let r=0;r<ROWS;r++)p.push([colX(k),CY+GAP+r*ST])
 const arc:[number,number,number,number][]=[];ARC.forEach((n,r)=>{const rad=GAP+SZ/2+r*ST;for(let i=0;i<n;i++){const t=(i+.5)/n*Math.PI;arc.push([CX+rad*Math.sin(t)-SZ/2,CY+rad*Math.cos(t)-SZ/2,t,r])}})
 arc.sort((a,b)=>a[2]-b[2]||a[3]-b[3]).forEach(q=>p.push([q[0],q[1]]))
 for(let k=COLS-1;k>=0;k--)for(let r=0;r<ROWS;r++)p.push([colX(k),CY-GAP-SZ-r*ST])
 return p})()
const TX=colX(3)+SZ/2
export const Chamber=memo(function Chamber({house,gov}:{house:House,gov:'ALP'|'COA'}){
 const g=gov==='ALP'?house.a:house.c,o=gov==='ALP'?house.c:house.a,opp=gov==='ALP'?'COA':'ALP'
 const fill:string[]=new Array(PATH.length).fill('')
 for(let k=0;k<Math.max(0,g-2)&&k<PATH.length;k++)fill[k]=colour(gov)
 for(let k=0;k<Math.max(0,o-1);k++){const q=PATH.length-1-k;if(q>=0&&!fill[q])fill[q]=colour(opp)}
 let q=Math.max(0,g-2);for(const c of house.cross){while(q<PATH.length&&fill[q])q++;if(q<PATH.length)fill[q++]=colour(c)}
 const W=CX+GAP+ARC.length*ST+10,H=CY*2
 return <svg className="nChamber" viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`} aria-label={`House: ${house.a} Labor, ${house.c} Coalition, ${house.o} others`}>
  <rect x={TX-ST*2.3} y={CY-4} width={ST*4.6} height="8" rx="1" className="nTable"/>
  <rect x="18" y={CY-SZ/2} width={SZ} height={SZ} rx="2" style={{fill:g>0?colour(gov):undefined}}/>
  <rect x={TX-SZ/2} y={CY+7} width={SZ} height={SZ} rx="2" style={{fill:g>1?colour(gov):undefined}}/>
  <rect x={TX-SZ/2} y={CY-7-SZ} width={SZ} height={SZ} rx="2" style={{fill:o>0?colour(opp):undefined}}/>
  {PATH.map((p,k)=><rect key={k} x={p[0].toFixed(1)} y={p[1].toFixed(1)} width={SZ} height={SZ} rx="2" style={{fill:fill[k]||undefined}}/>)}
 </svg>
})
