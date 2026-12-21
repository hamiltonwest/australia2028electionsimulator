// Election night map (beta): the seat's own illustrated map with its real border. The camera flies to each of the
// first booths as they report, pulls back for the rest, then zooms out to the nation while every seat is declared.
// Coordinates are longitude and Mercator latitude in degrees, so the local map and the national seats line up.
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {official} from './partyColours'
import {loadArt,type Art} from './mapArt'
import type {Booth} from './night'

export const FIRST=8
// The national map is drawn once at a fixed size and moved with a CSS transform, like the local map.
const NAT=[108,6,50,48],NPX=24
const Y=(lat:number)=>-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI
type Seat={name:string,d:string,state:string}
let national:Promise<Seat[]>|undefined
function loadNation(states:Record<string,string>){
 national??=fetch('../campaign-geography/seats-light.geojson').then(r=>r.json()).then((g:{features:{properties:{name:string},geometry:{type:string,coordinates:number[][][]|number[][][][]}}[]})=>g.features.map(f=>{
  const polys=(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates) as number[][][][]
  let d=''
  for(const p of polys){let last:number[]|null=null,s=''
   for(const [lon,lat] of p[0]){const x=lon,y=Y(lat);if(last&&Math.abs(x-last[0])<.004&&Math.abs(y-last[1])<.004)continue;s+=(s?'L':'M')+x.toFixed(3)+','+y.toFixed(3);last=[x,y]}
   d+=s+'Z'}
  return {name:f.properties.name,d,state:states[f.properties.name]??''}
 }))
 return national
}
// The local map is painted once to a canvas and shown as one image: zooming thousands of vector paths stutters on phones.
type Tile={url:string,x:number,y:number,w:number,h:number}
type Painted={url:string,art:Art,tile?:Tile}
const paint=new Map<string,Promise<Painted>>()
// Draws the seat's layers into a canvas: the whole map once, plus a sharp tile over the town where the camera zooms in.
function draw(art:Art,s:number,ox:number,oy:number,w:number,h:number){
 const P=(art as unknown as {paths:Record<string,string>}).paths
 const c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s)
 const x=c.getContext('2d')!;x.scale(s,s);x.translate(-ox,-oy);x.fillStyle='#eef1f3';x.fillRect(ox,oy,w,h)
 const fill:[string,string][]=[['grass','#e6ece6'],['wood','#dbe5dc'],['town','#e1e4ea'],['water','#5d9bd1']]
 for(const [k,c2] of fill)if(P[k]){x.fillStyle=c2;x.fill(new Path2D(P[k]))}
 x.lineJoin=x.lineCap='round'
 const line:[string,string,number,number[]?][]=[['river','#5d9bd1',1.8],['rail','#c4c9d2',1.2,[5,4]],['minor','#ffffff',1.6],['main','#ffffff',2.8],['highway','#ffffff',4.4]]
 for(const [k,c2,lw,dash] of line)if(P[k]){x.strokeStyle=c2;x.lineWidth=lw/s;x.setLineDash(dash?dash.map(v=>v/s):[]);x.stroke(new Path2D(P[k]))}
 return new Promise<string>(res=>c.toBlob(b=>res(URL.createObjectURL(b!)),'image/jpeg',.88))
}
function painted(seat:string,townOf?:(art:Art)=>[number,number,number,number]|undefined){
 if(!paint.has(seat))paint.set(seat,loadArt(seat).then(async art=>{
  const big=Math.min(1,(innerWidth<700?2600:3400)/Math.max(art.w,art.h))
  const url=await draw(art,big,0,0,art.w,art.h)
  let tile:Tile|undefined
  const town=townOf?.(art)
  if(town){const [x0,y0,x1,y1]=town,pad=(x1-x0)*.15,x=Math.max(0,x0-pad),y=Math.max(0,y0-pad),w=Math.min(art.w-x,x1-x0+pad*2),h=Math.min(art.h-y,y1-y0+pad*2)
   const ts=Math.min(3,(innerWidth<700?2600:3400)/Math.max(w,h))
   if(ts>big*1.3)tile={url:await draw(art,ts,x,y,w,h),x,y,w,h}}
  return {url,art,tile}
 }))
 return paint.get(seat)!
}
const colour=(code:string)=>official[code]??official.OTH
const coalition=new Set(['COA','LIB','NAT','LNP','CLP'])

type Props={seat:string,booths:readonly Booth[],k:number,rival:string,phase:'count'|'nation'|'settled',
 nation?:{name:string,winner:string,state:string}[],names:Record<string,string>,won:boolean,onNation:()=>void,pace:number}

export function NightMap({seat,booths,k,rival,phase,nation,names,won,onNation,pace}:Props){
 const box=useRef<HTMLDivElement>(null),svg=useRef<SVGSVGElement>(null),layer=useRef<HTMLDivElement>(null),pinLayer=useRef<HTMLDivElement>(null),natG=useRef<SVGGElement>(null)
 const [art,setArt]=useState<Painted|null>(null)
 const [seats,setSeats]=useState<Seat[]>([])
 const [view,setView]=useState<'seat'|'nation'>('seat')
 const [house,setHouse]=useState<House|null>(null)
 const [news,setNews]=useState<string[]>([])
 const say=(t:string)=>setNews(n=>[t,...n].slice(0,8))
 const paintedArt=useRef<number[]|null>(null),natOn=useRef(false)
 const cam=useRef([0,0,1,1]),raf=useRef(0),speed=useRef(pace)
 speed.current=pace
 const states=Object.fromEntries((nation??[]).map(r=>[r.name,r.state]))
 useEffect(()=>{let live=true;painted(seat,townBox).then(a=>live&&setArt(a)).catch(()=>{});loadNation(states).then(s=>live&&setSeats(s)).catch(()=>{});return ()=>{live=false}},[seat])
 const geo=booths.filter(b=>b.kind==='booth'&&b.at)
 const xs=geo.map(b=>b.at![1]),ys=geo.map(b=>Y(b.at![0]))
 const seatBox={cx:(Math.min(...xs)+Math.max(...xs))/2,cy:(Math.min(...ys)+Math.max(...ys))/2,w:(Math.max(...xs)-Math.min(...xs))*1.3||.5}
 const townBox=(a:Art):[number,number,number,number]|undefined=>{if(!geo.length)return
  const [[la0,ln0],[la1,ln1]]=a.bounds,X=(ln:number)=>(ln-ln0)/(ln1-ln0)*a.w,Yp=(la:number)=>(Y(la1)-Y(la))/(Y(la1)-Y(la0))*a.h
  const ps=geo.map(b=>[X(b.at![1]),Yp(b.at![0])]);return [Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))]}
 const aspect=()=>{const el=box.current;return el&&el.clientWidth?el.clientHeight/el.clientWidth:1}
 const frame=(cx:number,cy:number,w:number,h=0)=>{const a=aspect(),W2=Math.max(w,h/a);return [cx-W2/2,cy-W2*a/2,W2,W2*a]}
 // Screen pins follow the camera every frame, so they keep their size while the map zooms.
 // The local map is one composited layer moved with a CSS transform, so the phone's GPU does the zooming.
 // The national seats are only drawn once the count leaves the seat.
 const place=()=>{const el=box.current,pins=pinLayer.current;if(!el)return
  const [x0,y0,w,h]=cam.current,W=el.clientWidth,H=el.clientHeight,sc=Math.max(W/w,H/h),ox=(W-w*sc)/2,oy=(H-h*sc)/2
  const l=layer.current,a=paintedArt.current,n=svg.current
  if(n)n.style.transform=`translate3d(${(ox+(NAT[0]-x0)*sc).toFixed(2)}px,${(oy+(NAT[1]-y0)*sc).toFixed(2)}px,0) scale(${(sc/NPX).toFixed(5)})`
  if(l&&a){const [lx,ly,sx,sy]=a;l.style.transform=`translate3d(${(ox+(lx-x0)*sc).toFixed(2)}px,${(oy+(ly-y0)*sc).toFixed(2)}px,0) scale(${(sx*sc).toFixed(6)},${(sy*sc).toFixed(6)})`}
  if(pins)for(const p of Array.from(pins.children) as HTMLElement[]){const x=Number(p.dataset.x),y=Number(p.dataset.y);p.style.transform=`translate3d(${(ox+(x-x0)*sc).toFixed(1)}px,${(oy+(y-y0)*sc).toFixed(1)}px,0)`}}
 const set=(c:number[])=>{cam.current=c;place()}
 const fly=(to:number[],ms:number)=>new Promise<void>(res=>{cancelAnimationFrame(raf.current);if(!ms){set(to);return res()}
  box.current?.classList.add('flying')
  const from=cam.current.slice(),t0=performance.now(),lw=Math.log(from[2]),lw2=Math.log(to[2])
  const f=(t:number)=>{let q=Math.min(1,(t-t0)/ms);q=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2
   const w=Math.exp(lw+(lw2-lw)*q),h=w*to[3]/to[2],cx=from[0]+from[2]/2+(to[0]+to[2]/2-from[0]-from[2]/2)*q,cy=from[1]+from[3]/2+(to[1]+to[3]/2-from[1]-from[3]/2)*q
   set([cx-w/2,cy-h/2,w,h]);if(q<1)raf.current=requestAnimationFrame(f);else{box.current?.classList.remove('flying');res()}}
  raf.current=requestAnimationFrame(f)})
 useLayoutEffect(()=>{set(frame(seatBox.cx,seatBox.cy,seatBox.w));const o=new ResizeObserver(()=>set(frame(cam.current[0]+cam.current[2]/2,cam.current[1]+cam.current[3]/2,cam.current[2])));if(box.current)o.observe(box.current);return ()=>{o.disconnect();cancelAnimationFrame(raf.current)}},[seat])
 useLayoutEffect(place)
 // Count: fly ahead to the next of the first booths, then pull back to the whole seat.
 useEffect(()=>{const b=k?booths[k-1]:undefined;if(phase!=='count'||!b)return
  const lead=b.v>=50?(names.ALP??'Labor'):(names[rival]??rival),pct=Math.max(b.v,100-b.v).toFixed(1)
  say((b.kind==='postal'?'Postal votes':b.name).toUpperCase()+': '+lead+' '+pct+'%')},[k])
 useEffect(()=>{if(phase!=='count')return
  const next=booths[k]
  if(k<FIRST&&next?.kind==='booth'&&next.at)fly(frame(next.at[1],Y(next.at[0]),seatBox.w/5),850*pace)
  else if(k===FIRST||(k>FIRST&&cam.current[2]<seatBox.w*.8))fly(frame(seatBox.cx,seatBox.cy,seatBox.w),1000*pace)
 },[k,phase])
 // Nation: out to the east coast, every seat declared east to west, then the whole country.
 const fillAll=(final:boolean)=>{const g=natG.current;if(!g||!nation)return
  for(const r of nation){const p=g.querySelector(`[data-n="${CSS.escape(r.name)}"]`) as SVGPathElement|null;if(p){p.style.fill=final||r.name===seat?colour(r.winner):'';p.classList.toggle('home',r.name===seat)}}}
 const count=(list:{winner:string}[])=>({a:list.filter(r=>r.winner==='ALP').length,c:list.filter(r=>coalition.has(r.winner)).length,o:list.filter(r=>r.winner!=='ALP'&&!coalition.has(r.winner)).length,n:list.length,cross:list.filter(r=>r.winner!=='ALP'&&!coalition.has(r.winner)).map(r=>r.winner).sort()})
 useEffect(()=>{
  if(phase==='settled'){if(nation&&seats.length){fillAll(true);setHouse(count(nation))};return}
  if(phase!=='nation'||!nation||!seats.length)return
  let stop=false;const timers:number[]=[]
  const wait=(ms:number)=>new Promise(r=>timers.push(window.setTimeout(r,ms)))
  ;(async()=>{
   fillAll(false);setView('nation');say(seat.toUpperCase()+' CALLED: '+(won?(names.ALP??'Labor')+' RETAINS':(names[rival]??rival)+' WINS')+' · NATIONAL COUNT UNDER WAY')
   await fly(frame(147,36,22,20),2400*speed.current);if(stop)return
   const east:Record<string,number>={NSW:0,ACT:0,VIC:1,TAS:1,QLD:2,SA:3,NT:3,WA:4}
   const order=[...nation].sort((a,b)=>(east[a.state]??2)-(east[b.state]??2)||a.name.localeCompare(b.name))
   const g=natG.current,done:typeof order=[]
   for(let i=0;i<order.length;i++){const r=order[i];done.push(r)
    const p=g?.querySelector(`[data-n="${CSS.escape(r.name)}"]`) as SVGPathElement|null
    if(p){p.style.fill=colour(r.winner);p.classList.remove('pop');void p.getBBox();p.classList.add('pop')}
    setHouse(count(done))
    if(i%6===0||r.name===seat)say(r.name.toUpperCase()+': '+(names[r.winner]??r.winner)+(r.name===seat?' · YOUR SEAT':''))
    if(i===70)fly(frame(134,29.5,42,40),2600*speed.current)
    await wait((i<30?95:60)*speed.current);if(stop)return}
   await wait(1400*speed.current);if(!stop)onNation()
  })()
  return ()=>{stop=true;timers.forEach(clearTimeout)}
 },[phase,seats.length])
 // Settled screens can switch between the seat and the nation.
 useEffect(()=>{if(phase!=='settled')return;fly(view==='nation'?frame(134,29.5,42,40):frame(seatBox.cx,seatBox.cy,seatBox.w),600*pace)},[view,phase])
 const last=k?booths[k-1]:undefined
 const showCall=phase==='count'&&last&&(k<=FIRST||last.kind!=='booth')
 const party=(v:number)=>v>=50?'ALP':rival
 const local=art&&art.art.bounds
 const lx=local?local[0][1]:0,ly=local?Y(local[1][0]):0,sx=local?(local[1][1]-local[0][1])/art!.art.w:1,sy=local?(Y(local[0][0])-Y(local[1][0]))/art!.art.h:1
 const seatPath=(art?.art as unknown as {paths?:Record<string,string>})?.paths?.seat
 paintedArt.current=local?[lx,ly,sx,sy]:null
 natOn.current=phase!=='count'
 const majority=Math.floor((nation?.length??150)/2)+1
 const finalGov=nation&&nation.filter(r=>coalition.has(r.winner)).length>nation.filter(r=>r.winner==='ALP').length?'COA':'ALP'
 return <><div className={'nZoom'+(view==='nation'?' atNation':'')} ref={box}>
  {phase!=='count'&&<svg ref={svg} className="nNatSvg" viewBox={NAT.join(' ')} width={NAT[2]*NPX} height={NAT[3]*NPX} aria-hidden="true">
   <g ref={natG} className="nNat">{seats.map(s=><path key={s.name} data-n={s.name} d={s.d}/>)}</g>
  </svg>}
  {art&&<div className="nLocal" ref={layer} style={{width:art.art.w,height:art.art.h}}>
   <img src={art.url} alt="" width={art.art.w} height={art.art.h} decoding="async"/>
   {art.tile&&<img className="nTile" src={art.tile.url} alt="" decoding="async" style={{left:art.tile.x,top:art.tile.y,width:art.tile.w,height:art.tile.h}}/>}
   {seatPath&&<svg viewBox={`0 0 ${art.art.w} ${art.art.h}`} width={art.art.w} height={art.art.h} aria-hidden="true"><path d={seatPath} className="nSeatHalo"/><path d={seatPath} className="nSeatLine"/></svg>}
  </div>}
  <div className="nPinLayer" ref={pinLayer}>{booths.slice(0,k).map((b,i)=>b.kind==='booth'&&b.at?<i key={b.name} data-x={b.at[1]} data-y={Y(b.at[0])} className={'nZPin'+(i<FIRST?' big':'')} style={{'--p':colour(party(b.v))} as CSSProperties}><b/></i>:null)}</div>
  {!art&&<span className="nZWait">Loading the map…</span>}
  <div className="nBug" aria-hidden="true"><span className="nLiveBug">{phase==='settled'?'FINAL':'LIVE'}</span>{phase!=='settled'&&<span className="nBugName">Election ’28</span>}</div>
  <div className={'nZCall'+(showCall?' in':'')} aria-live="polite">{last&&<><div className="nL3Top"><small>{last.kind==='booth'?'Booth declared':last.kind==='postal'?'Postal votes':'Pre-poll centre'}</small><b>{last.kind==='postal'?'Postal votes':last.name}</b></div>
   <div className="nL3Res"><em style={{background:colour('ALP')}}>{names.ALP??'Labor'} <b>{last.v.toFixed(1)}%</b></em><em style={{background:colour(rival)}}>{names[rival]??rival} <b>{(100-last.v).toFixed(1)}%</b></em></div></>}</div>

  <div className="nTick" aria-hidden="true"><b>{phase==='nation'?'NATIONAL':phase==='settled'?'RESULT':'LATEST'}</b><div><span key={news.length>0?'on':'off'}>{(news.length?news:['POLLS HAVE CLOSED · COUNTING UNDER WAY IN '+seat.toUpperCase()]).join('  ◆  ')}  ◆  </span></div></div>
  {phase==='settled'&&nation&&<div className="nZToggle" role="group" aria-label="Map view">
   <button type="button" aria-pressed={view==='seat'} onClick={()=>setView('seat')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-10.5A6 6 0 0 1 18 10.5C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>{seat}</button>
   <button type="button" aria-pressed={view==='nation'} onClick={()=>setView('nation')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 5 8l3-1 1-2 3 1 2-2 2 2 1 3 3 2 1 3-1 3-3 2-2-1-2 1-2-1-3 1-2-2 1-2-3-1z"/></svg>Nation</button></div>}
 </div>
  {house&&<div className="aSec"><span className="aTag">House of Representatives</span>
   <div className={'aHouse'+(house.n>=(nation?.length??150)?' final':'')}><Chamber house={house} gov={finalGov}/>
    <div><div className="aHN"><span style={{color:'#ff9a9d'}}><b>{house.a}</b>{names.ALP??'Labor'}</span><span><b>{house.o}</b>Others</span><span style={{color:'#9ab9ef'}}><b>{house.c}</b>{names.COA??'Coalition'}</span></div>
     <p className={house.n<(nation?.length??150)?'':house.a>=majority?'gA':house.c>=majority?'gC':'gH'}>{house.n<(nation?.length??150)?house.n+' of '+(nation?.length??150)+' declared · '+majority+' to govern':house.a>=majority?'Labor forms government':house.c>=majority?'Coalition forms government':'Hung parliament'}</p></div></div></div>}
 </>
}

type House={a:number,c:number,o:number,n:number,cross:string[]}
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
function Chamber({house,gov}:{house:House,gov:'ALP'|'COA'}){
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
}
