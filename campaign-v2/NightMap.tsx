import {abbr,change,closing,type Item} from './broadcast'
import {ballotParty} from './sides'
import type {CSSProperties} from 'react'
// Election night map (beta): the seat's own illustrated map with its real border. The camera flies to each of the
// first booths as they report, pulls back for the rest, then zooms straight out to the nation while every seat is declared.
// The country and the streets are painted in the background as finished pictures, each sharp at one height. A frame only
// slides and scales the right ones, so nothing is drawn while the camera moves. Pins are small elements above, and their drop runs in the stylesheet.
// Coordinates are longitude and Mercator latitude in degrees, so the local map and the national seats line up.
import {memo,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {official,partyNames} from './partyColours'
import {cities,easel,loadArt,type Art} from './mapArt'
import {Studio,type Picture} from './artStudio'
import type {Booth} from './night'

export const FIRST=8
const Y=(lat:number)=>-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI
type Box=[number,number,number,number]
type Seat={name:string,fine:Path2D,coarse:Path2D,box:Box,mid:[number,number],rings:Float64Array[]}
type Nation={seats:Seat[],by:Map<string,Seat>,studio:Studio}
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
   const rings=polys.map(p=>{const o=new Float64Array(p[0].length*2);p[0].forEach(([x,lat],i)=>{o[i*2]=x;o[i*2+1]=Y(lat)});return o})
   return {name:f.properties.name,fine,coarse,box,mid,rings}
  })
  return {seats,by:new Map(seats.map(s=>[s.name,s])),studio:new Studio({nightLand:seats.map(s=>s.rings)})}
 })
 national.catch(()=>{national=undefined})
 return national
}
/** A finished picture and the part of the map it shows. */
type Tile={picture:HTMLCanvasElement,box:Box,cut?:boolean,key?:string,born:number}
type Local={base:Tile,trim:Promise<Tile>,place:Box,studio:Studio,unit:number,world:(x:number,y:number)=>[number,number],size:[number,number]}
/** `open` pictures can be drawn on later. The rest go straight to the screen uncopied. */
const hold=(p:Picture,open=false)=>{
 const {width,height}=p;let c:HTMLCanvasElement
 if(open){c=document.createElement('canvas');c.width=width;c.height=height;c.getContext('2d')!.drawImage(p,0,0);if('close' in p)p.close()}
 else{const e=easel('');e.put(p);c=e.canvas}
 c.dataset.w=String(width);c.style.width=width+'px';c.style.height=height+'px';return c
}
const painted=new Map<string,Promise<Local>>()
function paintLocal(seat:string){
 if(!painted.has(seat)){
  const job=loadArt(seat).then(async(art:Art)=>{
   const [[la0,ln0],[la1,ln1]]=art.bounds,y0=Y(la1),y1=Y(la0),studio=new Studio({nightStreets:{paths:art.paths,chunks:art.chunks}})
   const world=(x:number,y:number):[number,number]=>[ln0+x/art.w*(ln1-ln0),y0+y/art.h*(y1-y0)]
   const s=Math.min(1,(innerWidth<700?1500:2200)/Math.max(art.w,art.h)),w=Math.round(art.w*s),h=Math.round(art.h*s)
   const whole=async(cut:boolean):Promise<Tile>=>({picture:hold(await studio.take({w,h,px:1,s,x:0,y:0,grow:.9,line:.8,cut,soft:cut?0:.1})),box:[...world(0,0),...world(art.w,art.h)] as Box,cut,born:-1e9})
   const base=await whole(false)
   return {base,trim:whole(true),place:[ln0,y0,ln1,y1] as Box,studio,unit:art.w/(ln1-ln0),world,size:[art.w,art.h] as [number,number]}
  })
  job.catch(()=>painted.delete(seat))
  painted.set(seat,job)
 }
 return painted.get(seat)!
}
export const prepareNight=(seat:string)=>Promise.all([paintLocal(seat),loadNation()])

const colour=(code:string)=>official[code]??official.OTH
const pale=(hex:string,by:number)=>'#'+[1,3,5].map((i,k)=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-by)+[238,241,243][k]*by).toString(16).padStart(2,'0')).join('')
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

type Props={/** The national campaign's night: the ticker is about the country. */country?:boolean,me:string,seat:string,booths:readonly Booth[],k:number,rival:string,phase:'wait'|'count'|'nation'|'settled',nation?:readonly Row[],names:Record<string,string>,won:boolean,
 onReady:()=>void,onNation:()=>void,onHouse:(h:House)=>void,pace:number}

export function NightMap({country,me,seat,booths,k,rival,phase,nation,names,won,onReady,onNation,onHouse,pace}:Props){
 const box=useRef<HTMLDivElement>(null),stack=useRef<HTMLDivElement>(null),over=useRef<HTMLDivElement>(null),tag=useRef<HTMLSpanElement>(null),hint=useRef<HTMLSpanElement>(null)
 const [ready,setReady]=useState(false),[view,setView]=useState<'seat'|'nation'>('seat'),[travel,setTravel]=useState(false),[state,setState]=useState(''),[calls,setCalls]=useState<Row[]>([]),[here,setHere]=useState('')
 // Everything the painter needs lives outside React, so drawing a frame never re-renders the page.
 const g=useRef({cam:{x:0,y:0,w:1} as Cam,size:[0,0],dpr:1,local:undefined as Local|undefined,land:undefined as Nation|undefined,
  live:undefined as Tile|undefined,wide:[] as Tile[],crisp:undefined as Tile|undefined,streets:[] as Tile[],trim:undefined as Tile|undefined,city:undefined as HTMLCanvasElement|undefined,
  told:new Set<string>(),pins:[] as HTMLElement[],flight:0,frame:0,dirty:false,trimmed:0,trimAt:0,asked:'',later:0,at:'',closed:false,winners:new Map<string,string>()}).current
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
 const sharp=()=>g.dpr
 /** The whole country in one picture, clear at the height the count is watched from. Seats are coloured on it as they are declared. */
 const liveView=():[Cam,number]=>{const all=nationView();return roomy()?[all,1]:[all,all.w/fit(EAST).w]}
 /** Party colours are soft close to the seat, where they fill the screen, and reach full strength as the camera pulls out. */
 const calm=(w:number)=>.58*Math.max(0,Math.min(1,1-Math.log(w/seatView().w)/Math.log(9)))
 const fills=(all:boolean)=>g.land!.seats.map(s=>{const w=g.winners.get(s.name);return w&&(all||s.name===seat||g.told.has(s.name))?colour(w):'#e9edf0'})
 /** `more` widens the picture past the window, and `zoom` paints it finer than the window needs. */
 const landPicture=async(cam:Cam,more:number,all:boolean,soft:number,zoom=1,open=false):Promise<Tile>=>{
  const [W,H]=g.size,l=g.local,k=sharp()*zoom,w=Math.round(W*sharp())+2*Math.round(W*(more-1)*sharp()/2),h=Math.round(H*sharp())+2*Math.round(H*(more-1)*sharp()/2),scale=Math.round(W*sharp())/cam.w*zoom,W2=Math.round(w*zoom),H2=Math.round(h*zoom),x0=cam.x-W2/scale/2,y0=cam.y-H2/scale/2
  return {picture:hold(await g.land!.studio.take({w:W2,h:H2,px:1,x:x0*scale,y:y0*scale,scale,fills:fills(all).map(c=>pale(c,calm(cam.w))),line:(scale/k<12?.8:1.1)*k,soft,home:g.land!.seats.findIndex(q=>q.name===seat),near:!!l&&(l.place[2]-l.place[0])/cam.w>.75}),open),box:[x0,y0,x0+W2/scale,y0+H2/scale],born:performance.now()}
 }
 /** Pictures of the country from the top down to the seat, each three times closer than the last. */
 const paintLand=async(all:boolean)=>{
  if(!g.land||!g.size[0])return
  const [cam,more]=liveView(),home=seatView(),list=[landPicture(cam,1,all,0,Math.min(more,2600/(g.size[0]*sharp())),true)],way=route(home,cam)
  // Follow the camera's own route out, so each picture lies where it will be looking.
  for(let i=1,t=1,w=cam.w/3;w>home.w*.9;w/=3,i++){while(t>0&&way.at(t).w>w)t-=.004;const at=way.at(Math.max(0,t));list.push(landPicture({x:at.x,y:at.y,w},1.35,all,.08))}
  const got=await Promise.all(list)
  if(g.closed)return
  g.live=got[0];g.wide=got.slice(1);paintCities();repaint()
 }
 const cityBox=(i:number):Box=>{const [W,H]=g.size,size=insetWidth(),top=(roomy()?58:10)+i*((H-58-44)/5);return [W-size-10,top,W-10,top+(H-58-44)/5-8]}
 const cityFrame=(i:number)=>{const [l,t,r,b]=cityBox(i),[a,m,c,d]=insets[i].box,s=Math.max((r-l)/(c-a),(b-t)/(d-m));return {l,t,r,b,s,ox:(l+r)/2-(a+c)/2*s,oy:(t+b)/2-(m+d)/2*s}}
 /** Paint some seats, or all of them, into the capital city boxes. */
 const paintCities=(only?:Map<string,string>)=>{
  if(!g.land||!roomy()||!g.size[0])return
  const [W,H]=g.size,k=sharp(),size=insetWidth(),left=W-size-12
  if(!g.city||!only){g.city?.remove();g.city=document.createElement('canvas');g.city.width=Math.ceil((size+4)*k);g.city.height=Math.ceil(H*k);g.city.style.cssText=`width:${size+4}px;height:${Math.ceil(H*k)/k}px;transform:translate(${left}px,0)`}
  const x=g.city.getContext('2d')!,home=g.land.by.get(seat),now=fills(false)
  insets.forEach((city,i)=>{
   const f=cityFrame(i),[x1,y1,x2,y2]=[(f.l-f.ox)/f.s,(f.t-f.oy)/f.s,(f.r-f.ox)/f.s,(f.b-f.oy)/f.s]
   const near=g.land!.seats.filter(q=>q.box[0]<x2&&q.box[2]>x1&&q.box[1]<y2&&q.box[3]>y1&&(!only||only.has(q.name)))
   if(only&&!near.length)return
   x.save();x.setTransform(k,0,0,k,-left*k,0);x.beginPath();x.roundRect(f.l,f.t,size,f.b-f.t,4);x.clip()
   if(!only){x.fillStyle='#6aa5d4';x.fill()}
   x.save();x.translate(f.ox,f.oy);x.scale(f.s,f.s);x.lineJoin='round'
   for(const q of near){x.fillStyle=only?.get(q.name)??now[g.land!.seats.indexOf(q)];x.fill(q.fine)}
   x.strokeStyle='#fff';x.lineWidth=.9/f.s;for(const q of near)x.stroke(q.fine)
   if(home){x.strokeStyle='#101820';x.lineWidth=4/f.s;x.stroke(home.fine);x.strokeStyle='#f3d58a';x.lineWidth=2/f.s;x.stroke(home.fine)}
   x.restore()
   x.fillStyle='#101820';x.font="800 11px 'Source Sans 3',sans-serif";x.fillRect(f.l,f.t,x.measureText(city.name.toUpperCase()).width+12,17);x.fillStyle='#fff';x.textBaseline='middle';x.fillText(city.name.toUpperCase(),f.l+6,f.t+9.5)
   x.strokeStyle='#101820';x.lineWidth=2.5;x.beginPath();x.roundRect(f.l,f.t,size,f.b-f.t,4);x.stroke();x.restore()
  })
 }
 /** Colour seats on the finished picture, so nothing else has to be drawn again. */
 const declare=(list:Map<string,string>)=>{
  const t=g.live
  if(!t||!g.land||!list.size)return
  const x=t.picture.getContext('2d')!,s=t.picture.width/(t.box[2]-t.box[0]),k=t.picture.width/g.size[0]
  x.setTransform(s,0,0,s,-t.box[0]*s,-t.box[1]*s);x.lineJoin='round'
  for(const [name,shade] of list){const q=g.land.by.get(name);if(q){const p=s<70?q.coarse:q.fine;x.fillStyle=shade;x.fill(p);x.strokeStyle='#fff';x.lineWidth=(k*.8)/s;x.stroke(p)}}
  const own=g.land.by.get(seat)!;x.strokeStyle='#101820';x.lineWidth=k*4/s;x.stroke(own.fine);x.strokeStyle='#f3d58a';x.lineWidth=k*2/s;x.stroke(own.fine)
  paintCities(list);repaint()
 }
 /** Streets as sharp as the screen for one view, a little wider than the window. */
 const streetsFor=async(cam:Cam,cut:boolean,key:string)=>{
  const l=g.local,[W,H]=g.size,k=sharp()
  if(!l||!W||g.streets.some(t=>t.key===key))return
  const sc=W/cam.w,s=sc*k/l.unit,[x0,y0,x1,y1]=l.place,wide=cam.w*.62,high=H/sc*.62
  const at=(v:number,a:number,b:number,n:number)=>(Math.max(a,Math.min(b,v))-a)/(b-a)*n
  const left=at(cam.x-wide,x0,x1,l.size[0]),right=at(cam.x+wide,x0,x1,l.size[0]),top=at(cam.y-high,y0,y1,l.size[1]),bottom=at(cam.y+high,y0,y1,l.size[1])
  const w=Math.round((right-left)*s),h=Math.round((bottom-top)*s)
  // Line the picture up with the screen's own pixels, so it is as crisp as it can be when the camera stops.
  const vx=(cam.x-cam.w/2-x0)*l.unit*s,vy=(cam.y-H/sc/2-y0)*l.unit*s,snap=(v:number,o:number)=>(o+Math.round(v*s-o))/s,lx=snap(left,vx),ty=snap(top,vy)
  if(w<40||h<40)return
  const grow=k*Math.max(.75,Math.min(2.6,Math.sqrt(seatView().w/cam.w)*.85))
  const picture=hold(await l.studio.take({w,h,px:1,s,x:lx,y:ty,grow,line:k,cut,soft:.07}))
  if(g.closed||g.local!==l)return
  g.streets=[...g.streets.slice(-3),{picture,box:[...l.world(lx,ty),...l.world(lx+w/s,ty+h/s)] as Box,cut,key,born:performance.now()}];repaint()
 }
 /** Once a free look around has stopped, sharpen what is on screen. */
 const settle=()=>{
  clearTimeout(g.later)
  g.later=window.setTimeout(async()=>{
   if(g.closed||g.flight||!g.land)return
   const cam=g.cam,key='view'+[cam.x,cam.y,cam.w].map(n=>n.toFixed(4)).join()
   if(cam.w<seatView().w*6)streetsFor(cam,true,key)
   if(cam.w<nationView().w*.97){g.asked=key;const t=await landPicture(cam,1.3,true,.05);if(!g.closed&&g.asked===key){g.crisp=t;repaint()}}
  },140)
 }
 const draw=()=>{
  const box=stack.current,pins=over.current,[W,H]=g.size
  if(!box||!pins||!W)return
  const now=performance.now(),{cam}=g,sc=W/cam.w,x0=cam.x-cam.w/2,y0=cam.y-H/2/sc,{phase,booths,k,rival}=live.current
  // The streets hand over to the national map as the camera leaves the seat, whatever the speed.
  const l=g.local,span=l?(l.place[2]-l.place[0])*sc/W:0,streets=l?Math.max(0,Math.min(1,(span-.3)/.45)):0
  let busy=false,order=0
  const used=new Set<Element>()
  const put=(t:Tile,alpha:number)=>{
   const c=t.picture,z=String(++order),w=t.box[2]-t.box[0]
   used.add(c)
   if(c.parentNode!==box)box.append(c)
   if(c.style.zIndex!==z)c.style.zIndex=z
   const off=alpha<=.003||(t.box[2]-x0)*sc<0||(t.box[0]-x0)*sc>W||(t.box[3]-y0)*sc<0||(t.box[1]-y0)*sc>H
   c.style.visibility=off?'hidden':'visible'
   if(off)return
   c.style.opacity=alpha>.997?'1':alpha.toFixed(3)
   c.style.transform=`translate3d(${((t.box[0]-x0)*sc).toFixed(3)}px,${((t.box[1]-y0)*sc).toFixed(3)}px,0) scale(${(w*sc/+c.dataset.w!).toFixed(6)})`
  }
  const fresh=(t:Tile)=>{const q=Math.min(1,(now-t.born)/180);if(q<1)busy=true;return q}
  const settled=phase==='settled'
  if(g.live)put(g.live,1)
  for(const t of g.wide)put(t,Math.max(0,Math.min(1,((t.box[2]-t.box[0])/cam.w-.4)/.35)))
  if(settled&&g.crisp)put(g.crisp,fresh(g.crisp)*Math.max(0,Math.min(1,((g.crisp.box[2]-g.crisp.box[0])/cam.w-.6)/.3)))
  if(l){
   // While the seat is counted its streets run past the border. Then the neighbours' colours come right up to it.
   if(phase==='nation'||settled){
    if(!g.trimAt)g.trimAt=now
    g.trimmed=!g.trim?0:settled||!speed.current?1:Math.min(1,(now-g.trimAt)/(420*speed.current));if(g.trimmed<1&&g.trim)busy=true
   }else{g.trimmed=0;g.trimAt=0}
   // The trimmed picture comes in over the open one, which leaves once it is covered, so the seat never dims between them.
   const open=g.trimmed<1?streets:0,shut=streets*g.trimmed,lift=streets*(g.trimmed<.5?1:2-2*g.trimmed)
   put(l.base,Math.min(open,lift));for(const t of g.streets)if(!t.cut)put(t,Math.min(open,lift)*fresh(t))
   if(g.trim)put(g.trim,shut);for(const t of g.streets)if(t.cut)put(t,shut*fresh(t))
  }
  // City boxes: most of the seats are here, and too small to see on the country itself.
  if(g.city){
   const c=g.city,far=roomy()&&live.current.view==='nation'?Math.max(0,Math.min(1,(cam.w-18)/14)):0
   used.add(c);if(c.parentNode!==box)box.append(c)
   c.style.zIndex='40';c.style.visibility=far?'visible':'hidden';c.style.opacity=far.toFixed(3)
  }
  for(const c of [...box.children])if(!used.has(c))c.remove()
  const home=g.land?.by.get(seat)
  if(tag.current&&home){
   const a=(home.mid[0]-x0)*sc,b=(home.mid[1]-y0)*sc,on=streets<.5&&phase!=='count'&&phase!=='wait'&&a>0&&a<W&&b>0&&b<H,at=on?`translate(${Math.round(Math.max(60,Math.min(W-60,a)))}px,${Math.round(b)}px)`:''
   if(at!==g.at){g.at=at;tag.current.style.opacity=on?'1':'0';if(on)tag.current.style.transform=at}
  }
  // Pins hold their size, so each is moved by itself.
  pins.style.opacity=streets.toFixed(3);pins.style.visibility=streets?'visible':'hidden'
  if(streets)booths.slice(0,k).forEach((b,i)=>{
   if(b.kind!=='booth'||!b.at)return
   let e=g.pins[i]
   if(!e){
    e=g.pins[i]=document.createElement('i');e.className='nDrop'+(speed.current&&phase==='count'&&i===k-1?' drop':'')
    e.style.setProperty('--p',colour(b.v>=50?me:rival));e.style.setProperty('--s',String((i<FIRST?1:.77)*(roomy()?1.12:1)))
    e.style.setProperty('--t',(.46*(speed.current||1)).toFixed(2)+'s')
    e.innerHTML='<u></u><svg viewBox="-14 -34 28 36"><ellipse rx="5" ry="2.100" fill="#10182038"/><path d="M0 0Q-2.200-6-7.700-11A9 9 0 1 1 7.700-11Q2.200-6 0 0Z" fill="var(--p)" stroke="#fff" stroke-width="2"/><circle cy="-15.700" r="3.100" fill="#fff"/></svg>'
    pins.append(e)
   }
   const latest=i===k-1&&phase==='count';if(e.classList.contains('last')!==latest)e.classList.toggle('last',latest)
   e.style.transform=`translate3d(${((b.at[1]-x0)*sc).toFixed(2)}px,${((Y(b.at[0])-y0)*sc).toFixed(2)}px,0)`
  })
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
  const el=box.current
  if(!el?.clientWidth)return false
  const W=el.clientWidth,H=el.clientHeight,dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(6e6/(W*H)))
  if(g.size[0]===W&&g.size[1]===H&&g.dpr===dpr)return false
  g.size=[W,H];g.dpr=dpr;g.city?.remove();g.city=undefined;return true
 }
 /** The view of a coming booth, asked for while the one before it is on screen. */
 const boothView=(i:number):Cam|undefined=>{const b=booths[i];if(i>=FIRST||b?.kind!=='booth'||!b.at)return;const town=bounds(.12),w=Math.max((town[2]-town[0])*.5,seatView().w/7);return {x:b.at[1],y:Y(b.at[0])+(roomy()?18:34)*w/g.size[0],w}}
 const upcoming=(i:number)=>{const v=boothView(i);return v?streetsFor(v,false,'booth'+i):i===FIRST?streetsFor(seatView(),false,'seat'):i===booths.length-2?streetsFor(seatView(),true,'trim'):undefined}
 const rest=()=>live.current.view==='nation'?nationView():seatView()
 useLayoutEffect(()=>{
  g.closed=false;g.dirty=false;measure();g.cam=seatView();draw()
  let again=0
  const watch=new ResizeObserver(()=>{if(measure()){if(!g.flight)g.cam=rest();draw();clearTimeout(again);again=window.setTimeout(()=>{g.streets=[];paintLand(live.current.phase==='settled');if(live.current.phase==='settled')settle()},200)}})
  watch.observe(box.current!)
  let alive=true
  const close=async()=>{
   // The opening view and the first booth are ready before the count starts.
   const l=await paintLocal(seat);if(!alive)return
   g.local=l;l.trim.then(t=>{if(alive){g.trim=t;repaint()}})
   if(phase!=='settled')await Promise.all([streetsFor(seatView(),false,'seat'),upcoming(0)])
  }
  Promise.allSettled([close(),loadNation().then(n=>{if(alive){g.land=n;return paintLand(phase==='settled')}})]).then(()=>{if(alive)setReady(true)})
  return ()=>{alive=false;g.closed=true;clearTimeout(again);clearTimeout(g.later);watch.disconnect();halt();cancelAnimationFrame(g.frame)}
 },[seat])
 useEffect(()=>{if(ready)onReady()},[ready])
 useEffect(()=>{g.winners=new Map((nation??[]).map(r=>[r.name,r.winner]));if(g.live)paintLand(live.current.phase==='settled')},[nation])
 // Count: be at each of the first booths as it is declared, then pull back to the whole seat.
 useEffect(()=>{
  if(phase!=='count')return
  setTravel(false);repaint();upcoming(k+1)
  const next=boothView(k)
  // Stay on a booth while its result is up. The card leaves first, then the camera moves on.
  let timer=0
  const go=(to:Cam,base:number)=>{const start=()=>{setTravel(true);fly(to,base)};if(k&&speed.current)timer=window.setTimeout(start,1150*speed.current);else start()}
  if(next)go(next,850)
  else if(k===FIRST)go(seatView(),1300)
  else if(k>FIRST&&!g.flight&&g.cam.w<seatView().w*.9)fly(seatView(),1300)
  return ()=>clearTimeout(timer)
 },[k,phase])
 useEffect(()=>{
  if(phase==='settled'){
   if(!nation||!g.land)return
   for(const r of nation)g.told.add(r.name)
   onHouse(countHouse(nation));setState('');paintLand(true);return
  }
  if(phase!=='nation'||!nation||!ready)return
  let stop=false,timer=0
  const wait=(ms:number)=>new Promise<void>(done=>{timer=window.setTimeout(done,ms*speed.current)})
  ;(async()=>{
   // Your seat first, in its colour. Then straight out from it.
   g.told.add(seat);g.streets=g.streets.filter(t=>t.key==='seat'||t.key==='trim');setView('nation');live.current.view='nation'
   await new Promise<void>(done=>fly(roomy()?nationView():fit(EAST),2300,done));if(stop)return
   const order=[...nation].sort((a,b)=>running.indexOf(a.state)-running.indexOf(b.state)||a.name.localeCompare(b.name)),done:Row[]=[]
   // From here on seats are coloured straight onto the national picture. Each one lands white, then takes its colour.
   g.wide=[]
   let at='',white:Row[]=[]
   for(const r of order){
    if(r.state!==at){
     at=r.state;setHere(at);setCalls([...done]);setState(stateNames[at]??at)
     if(at==='QLD'&&!roomy())fly(nationView(),1700)
     await wait(360);if(stop)return
    }
    done.push(r);g.told.add(r.name);white.push(r)
    const next=new Map(white.length>2?[[white[0].name,colour(white.shift()!.winner)]]:[]);next.set(r.name,'#ffffff');declare(next)
    if(done.length%6===0||done.length===order.length){onHouse(countHouse(done));setCalls([...done])}
    await wait(58);if(stop)return
   }
   declare(new Map(white.map(r=>[r.name,colour(r.winner)])))
   setState('');await wait(1300);if(!stop)onNation()
  })()
  return ()=>{stop=true;clearTimeout(timer)}
 },[phase,ready])
 useEffect(()=>{if(phase==='settled'&&ready)fly(rest(),pace?800:0,settle)},[view,phase,ready])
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
   if(done){glide=0;target=undefined;settle()}else glide=requestAnimationFrame(step)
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
  const up=()=>{if(drag?.moved)settle();drag=undefined;el.classList.remove('drag')}
  const probe=document.createElement('canvas').getContext('2d')!
  const tell=(e:PointerEvent)=>{
   const h=hint.current,p=point(e)
   if(!h)return
   let text=''
   const span=g.cam.w
   if(span<3){const deg=span/g.size[0],b=booths.find(b=>b.kind==='booth'&&b.at&&Math.hypot((b.at[1]-p.lon)/deg,(Y(b.at[0])-14*deg-p.lat)/deg)<13);if(b)text=b.name+' · '+(b.v>=50?(names[me]??me)+' '+b.v.toFixed(1):(names[rival]??rival)+' '+(100-b.v).toFixed(1))+'%'}
   if(!text&&nation){const s=g.land?.seats.find(s=>s.box[0]<=p.lon&&s.box[2]>=p.lon&&s.box[1]<=p.lat&&s.box[3]>=p.lat&&probe.isPointInPath(s.fine,p.lon,p.lat)),w=s&&g.winners.get(s.name);if(s&&w)text=s.name+' · '+(partyNames[w]??names[w]??w)}
   h.style.opacity=text?'1':'0'
   if(text){h.textContent=text;h.style.transform=`translate(${Math.min(g.size[0]-200,p.x+14)}px,${Math.max(6,p.y-34)}px)`}
  }
  const leave=()=>{if(hint.current)hint.current.style.opacity='0'}
  el.addEventListener('wheel',wheel,{passive:false});el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',leave)
  return ()=>{cancelAnimationFrame(glide);el.removeEventListener('wheel',wheel);el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('pointerleave',leave)}
 },[phase,ready])
 const last=k?booths[k-1]:undefined,showCall=phase==='count'&&last&&(k<=FIRST?!travel:last.kind!=='booth')
 const lead=won?me:rival,local=calls.filter(r=>r.state===here),gains=local.filter(r=>change(ballotParty(r.name),r.winner)==='Gain').length
 const tally=[...local.reduce((m,r)=>m.set(r.winner,(m.get(r.winner)??0)+1),new Map<string,number>())].sort((a,b)=>b[1]-a[1]).slice(0,5)
 return <div className={'nZoom'+(phase==='settled'?' free':'')} ref={box}>
  <div ref={stack} className="nStack" role="img" aria-label={view==='nation'?'Map of Australia with every seat in its winner’s colour':'Map of '+seat+' with a pin for each booth counted'}/>
  <div ref={over} className="nDrops" aria-hidden="true"/>
  <span className="nHome" ref={tag} aria-hidden="true"><b style={{background:colour(lead)}}>{seat}</b></span>
  <span className="nHint" ref={hint} aria-hidden="true"/>
  {!ready&&<span className="nZWait">Loading the map…</span>}
  <div className="nBug" aria-hidden="true"><span className="nLiveBug">{phase==='settled'?'FINAL':'LIVE'}</span><span className="nBugName">Election ’28</span></div>
  {last&&<div className={'nZCall'+(showCall?' in':'')} aria-live="polite"><div className="nL3Top"><small>{last.kind==='booth'?'Booth Result':last.kind==='postal'?'First Postals Counted':'Early Voting Centre'}</small><b>{last.kind==='postal'?'Postal Votes':last.name}</b></div>
   <div className="nL3Res"><em style={{background:colour(me)}}>{names[me]??me} <b>{last.v.toFixed(1)}%</b></em><em style={{background:colour(rival)}}>{names[rival]??rival} <b>{(100-last.v).toFixed(1)}%</b></em></div></div>}
  <div className={'nZCall nState'+(phase==='nation'&&state?' in':'')} aria-live="polite"><div className="nL3Top"><small>Results From</small><b>{state||'Australia'}</b></div>
   <div className="nL3Tally">{tally.map(([code,n])=><em key={code} style={{'--p':colour(code)} as CSSProperties}>{abbr[code]??code}<b>{n}</b></em>)}<span>{local.length} of {nation?.filter(r=>r.state===here).length} called{gains?' · '+gains+(gains===1?' gain':' gains'):''}</span></div></div>
  <Wire seat={seat} phase={phase} items={wireItems()}/>
  {phase==='settled'&&nation&&<div className="nZToggle" role="group" aria-label="Map View">
   <button type="button" aria-pressed={view==='seat'} onClick={()=>view==='seat'?fly(seatView(),800,settle):setView('seat')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-10.5A6 6 0 0 1 18 10.5C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>{seat}</button>
   <button type="button" aria-pressed={view==='nation'} onClick={()=>view==='nation'?fly(nationView(),800,settle):setView('nation')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 5 8l3-1 1-2 3 1 2-2 2 2 1 3 3 2 1 3-1 3-3 2-2-1-2 1-2-1-3 1-2-2 1-2-3-1z"/></svg>Nation</button></div>}
 </div>
 /** A seat as a ticker gives it: who won, whether that's a hold or a gain, and from whom. */
 function told(r:Row):Item{const held=ballotParty(r.name),how=change(held,r.winner);return {party:r.winner,text:how+' '+r.name+(how==='Gain'?' from '+(abbr[held]??held):'')}}
 function wireItems():Item[]{
  if(phase==='nation'||phase==='settled'){
   const list=phase==='settled'?nation??[]:calls,news=list.filter(r=>change(ballotParty(r.name),r.winner)==='Gain'),mine:Item[]=country?[]:[told({name:seat,state:'',winner:won?me:rival})]
   if(phase==='nation')return news.length?[...mine,...news.slice(-7).reverse().map(told)]:[...mine,...closing.map(text=>({text})),{text:'76 seats needed for a majority'}]
   const h=countHouse(list)
   return [...mine,...(list.length?[{party:'ALP',text:h.a+' seats'},{party:'COA',text:h.c+' seats'},{text:'Others '+h.o},{text:h.a>=76?'Labor wins a majority':h.c>=76?'Coalition wins a majority':'Hung parliament: no side reaches 76'}]:[]),...(country?news.slice(0,14).map(told):booths.slice(-4).map(line))]
  }
  return k?booths.slice(Math.max(0,k-5),k).reverse().map(line):[{text:'Polls have closed in '+seat},{text:'First booths expected from about 6:45 pm'},{text:'Large early voting centres report from 9:30 pm'}]
 }
 function line(b:Booth):Item{const up=b.v>=50;return {party:up?me:rival,text:(b.kind==='postal'?'Postal Votes':b.name)+' '+(up?b.v:100-b.v).toFixed(1)+'%'}}
}
/** The ticker takes new headlines only as it wraps round, at a steady reading speed. Changing it mid-run made it jump. */
function Wire({seat,phase,items}:{seat:string,phase:string,items:Item[]}){
 const next=useRef(items);next.current=items
 const [run,setRun]=useState({items,n:0}),text=run.items.map(x=>x.text+(x.party?'     ':'  ')).join(' ')
 useEffect(()=>{setRun(r=>({items:next.current,n:r.n+1}))},[phase,seat])
 return <div className="nTick" aria-hidden="true"><b>{phase==='nation'?'CALLED':phase==='settled'?'RESULTS':'BOOTHS'}</b>
  <div><span key={run.n} style={{animationDuration:Math.round((text.length*8.6+(innerWidth>980?innerWidth*.6:260))/85)+'s'}} onAnimationEnd={()=>setRun(r=>({items:next.current,n:r.n+1}))}>{run.items.map((x,i)=><s key={i}>{x.party&&<i style={{background:colour(x.party)}}>{abbr[x.party]??x.party}</i>}{x.text}</s>)}</span></div></div>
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
