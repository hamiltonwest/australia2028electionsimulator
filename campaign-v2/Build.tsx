import {profiles} from './leaderProfiles'
import {Ticket,useStageScale,type Face} from './collection/TradingCard'
import {canUse,localLeaders,homeReady,nationalId,leaderId,packName} from './collection/access'
import {byId,type Edition} from './collection/catalogue'
import type {Ticket as PackTicket} from './collection/store'
import {profile} from './collection/profile'
import {Wallet} from './collection/Wallet'
import {ExploreSeat} from './Boundaries'
// Beta: the campaign build page. Choose a seat or a party, see the cards and the race, and start.
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties} from 'react'
import {seats,results,historical,imageOf,portraitOf} from './data'
import {seatTargets,betaScenarios,house,houseLine,moods,scenarios,type Scenario} from './house'
import {Emblem} from './Emblem'
import {official,partyNames,partyWord,coalitionParty} from './partyColours'
import {d} from './Local'
import {homes,leadersOf,seatNames,incumbent,type SeatName} from './progress'
import {sideOf,wordsOf} from './sides'
import {leaders,type Leader} from './calendar'
import {candidatePair,leaderPair} from './cardRun'
import {nominees,type Nominee} from './nominees'
import {Portrait,slot} from './Leaders'
import {challengers,profileOf,roles,type Challenger} from './leadership'
import {canLead} from './partyRoomRecord'
import {load as roomSave} from './PartyRoom'
import {type Party} from './federalAI'
import {areasOf} from './areas'
import {loadSeat} from './seatFiles'
import {marginGoal} from './night'
import {DAYS,runLength} from './days'
import {animationPace} from './motion'
import {trial,trialPrefix} from './beta'
import {careerOf} from './collection/Career'
import {Face as Photo} from './Face'
import {guests,isGuest,officialPortrait,stands} from './guests'
import {isLegend} from './vault'
import {memberService,leaderService,tierOf,partyOf,parties,byElections} from './service'
import {baseCities,baseCityNames,type BaseCity} from './states'
import offices from './offices.json'
import './desk.css'
import './table.css'
import '../assets/css/campaign.css?card-front'
import './build.css'

type Row={name:string,state:string,party:string,member:string,margin:number,ready:boolean}
const partyName:Record<string,string>=Object.fromEntries(Object.entries(parties).map(([k,v])=>[k,v[0]]))
const coalitionCodes=new Set(['LIB','NAT'])
export const officeOf=(seat:string)=>office(seat)
const office=(seat:string)=>(offices as unknown as Record<string,[string,string,number,number]>)[seat]
const nationalCards={
 ALP:leaders.anthony_albanese,
 COA:{name:roles.COA.name,party:'LNP',grade:'A',number:0,total:0,art:{src:'assets/img/cards/angus-taylor.webp',pos:'50% 22%',credit:'Wikimedia Commons · Peter Dutton and Angus Taylor 2018.jpg · cropped from the original game card.'}}
}
// 2025 two-candidate margin, from the AEC count.
function margin2025(seat:string){
 const r=results(seat)
 if(!r)return 0
 let a=0,b=0
 for(const k in r.t){a+=r.t[k][0];b+=r.t[k][1]}
 return (a/(a+b)-.5)*100
}
const rows:Row[]=seats.filter(s=>results(s.n)).map(s=>({name:s.n,state:s.st,party:partyOf(s.n),member:s.mem,margin:byElections[s.n]?byElections[s.n].share-50:margin2025(s.n),ready:(seatNames as string[]).includes(s.n)}))
 .sort((a,b)=>Number(b.ready)-Number(a.ready)||a.margin-b.margin)
const filters={All:()=>true,Ready:(r:Row)=>r.ready,Close:(r:Row)=>r.margin<3,Labor:(r:Row)=>r.party==='ALP',Coalition:(r:Row)=>coalitionCodes.has(r.party),Crossbench:(r:Row)=>r.party!=='ALP'&&!coalitionCodes.has(r.party)}
type Filter=keyof typeof filters
const difficulty=(m:number,ahead:boolean)=>!ahead?(m>4?'Long shot':'Hard'):m<1.5?'Hard':m<5?'Fair':'Easy'

// ——— The national map: drawn once from the light seat shapes, then zoomed to the chosen seat ———
type Shape={name:string,d:string,far:string,box:[number,number,number,number]}
let shapes:Promise<Shape[]>|undefined
const W=600,H=520,X0=112.8,Y0=-43.9,X1=153.9,Y1=-10.4,K=Math.min(W/((X1-X0)*Math.cos(27*Math.PI/180)),H/(Y1-Y0))
const px=(lon:number,lat:number):[number,number]=>[(lon-X0)*Math.cos(27*Math.PI/180)*K,(Y1-lat)*K]
export function loadShapes(){
 shapes??=fetch('../campaign-geography/seats-light.geojson').then(r=>r.json()).then((g:{features:{properties:{name:string},geometry:{type:string,coordinates:number[][][]|number[][][][]}}[]})=>g.features.map(f=>{
  const polys=(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates) as number[][][][]
  let d='',far=''
  // Frame a seat on the part with its electorate office. Sydney also holds Lord Howe Island, 600 km out to sea.
  const spans=polys.map(p=>{const q=p[0].map(([lon,lat])=>px(lon,lat)),xs=q.map(v=>v[0]),ys=q.map(v=>v[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]})
  const site=(offices as unknown as Record<string,[string,string,number,number]>)[f.properties.name],spot=site&&px(site[3],site[2]),gap=(b:number[])=>spot?Math.hypot(Math.max(b[0]-spot[0],0,spot[0]-b[2]),Math.max(b[1]-spot[1],0,spot[1]-b[3])):0,size=(b:number[])=>(b[2]-b[0])*(b[3]-b[1])
  const main=spans.reduce((a,b)=>gap(b)<gap(a)-.01||Math.abs(gap(b)-gap(a))<=.01&&size(b)>size(a)?b:a),reach=Math.max(main[2]-main[0],main[3]-main[1])
  // City seats are tiny on this scale and need finer points.
  const fine=reach<8?3:reach<30?2:1
  const near=spans.filter(b=>b[0]<main[2]+reach&&b[2]>main[0]-reach&&b[1]<main[3]+reach&&b[3]>main[1]-reach)
  const x0=Math.min(...near.map(b=>b[0])),y0=Math.min(...near.map(b=>b[1])),x1=Math.max(...near.map(b=>b[2])),y1=Math.max(...near.map(b=>b[3]))
  for(const p of polys){const ring=p[0];d+='M'+ring.map(([lon,lat])=>{const [x,y]=px(lon,lat);return x.toFixed(fine)+','+y.toFixed(fine)}).join('L')+'Z'
   // A light outline for when the whole country is on show.
   let last=[1e9,1e9];const few=ring.map(([lon,lat])=>px(lon,lat)).filter(q=>Math.hypot(q[0]-last[0],q[1]-last[1])>1.1?(last=q,true):false);if(few.length>3)far+='M'+few.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L')+'Z'}
  return {name:f.properties.name,d,far:far||d,box:[x0,y0,x1,y1] as [number,number,number,number]}
 }))
 return shapes
}
const frameTo=(el:SVGSVGElement,v:number[])=>{el.setAttribute('viewBox',v.map(n=>n.toFixed(2)).join(' '));const far=v[3]>170;if(el.classList.contains('far')!==far)el.classList.toggle('far',far)}
function NationMap({seat,national,pick}:{seat?:string,national:boolean,pick:(s:string)=>void}){
 const [list,setList]=useState<Shape[]>([])
 const svg=useRef<SVGSVGElement>(null),view=useRef([0,0,W,H]),flight=useRef(0),zoomBy=useRef((_steps:number)=>{})
 useEffect(()=>{loadShapes().then(setList).catch(()=>{})},[])
 const party=useMemo(()=>new Map(rows.map(r=>[r.name,r.party])),[])
 useLayoutEffect(()=>{
  const el=svg.current,target=list.find(s=>s.name===seat)
  if(!el)return
  let to=[0,0,W,H]
  if(target&&!national){
   const [x0,y0,x1,y1]=target.box,cx=(x0+x1)/2,cy=(y0+y1)/2,w=Math.max(x1-x0,y1-y0)*2.6,size=Math.min(W,Math.max(w,46))
   to=[cx-size*W/H/2,cy-size/2,size*W/H,size]
  }
  const from=view.current.slice(),pace=animationPace(),start=performance.now(),length=750*pace
  cancelAnimationFrame(flight.current)
  const step=(now:number)=>{
   const t=length?Math.min(1,(now-start)/length):1,e=1-Math.pow(1-t,3)
   view.current=from.map((v,k)=>v+(to[k]-v)*e)
   frameTo(el,view.current)
   if(t<1)flight.current=requestAnimationFrame(step)
  }
  flight.current=requestAnimationFrame(step)
  return ()=>cancelAnimationFrame(flight.current)
 },[seat,list,national])
 // Wheel, pinch and the buttons zoom about a point; a drag slides the country. A tap still chooses a seat.
 useEffect(()=>{
  const el=svg.current
  if(!el)return
  const show=()=>frameTo(el,view.current)
  const scale=()=>{const b=el.getBoundingClientRect(),[,,w,h]=view.current;return {b,s:Math.min(b.width/w,b.height/h)}}
  const at=(x:number,y:number)=>{const {b,s}=scale(),[vx,vy,w,h]=view.current;return [vx+w/2+(x-b.left-b.width/2)/s,vy+h/2+(y-b.top-b.height/2)/s]}
  const keep=(v:number[])=>{const [x,y,w,h]=v,cx=Math.max(0,Math.min(W,x+w/2)),cy=Math.max(0,Math.min(H,y+h/2));return [cx-w/2,cy-h/2,w,h]}
  const zoomed=(v:number[],p:number[],f:number)=>{
   const h=Math.max(7,Math.min(H*1.05,v[3]*f)),k=h/v[3],n=[p[0]-(p[0]-v[0])*k,p[1]-(p[1]-v[1])*k,v[2]*k,h]
   // Pulling right out always comes back to the framed country.
   const t=Math.max(0,Math.min(1,(h/H-.55)/.45));n[0]+=(W/2-n[2]/2-n[0])*t;n[1]+=(H/2-h/2-n[1])*t
   return keep(n)
  }
  let to:number[]|undefined,last=0
  const ease=(now:number)=>{
   if(!to)return
   const f=animationPace()?1-Math.exp(-Math.min(50,now-last)/80):1,v=view.current;last=now
   const done=Math.abs(to[3]/v[3]-1)<.004
   // Every side moves in step with the zoom, so the point under the cursor holds still.
   const h=done?to[3]:v[3]*Math.pow(to[3]/v[3],f),q=Math.abs(to[3]-v[3])<1e-9?1:(h-v[3])/(to[3]-v[3])
   view.current=v.map((n,k)=>n+(to![k]-n)*q);show()
   if(done)to=undefined;else flight.current=requestAnimationFrame(ease)
  }
  const go=(p:number[],f:number)=>{const fresh=!to;to=zoomed(to??view.current,p,f);if(fresh){cancelAnimationFrame(flight.current);last=performance.now();flight.current=requestAnimationFrame(ease)}}
  zoomBy.current=n=>{const [x,y,w,h]=view.current;go([x+w/2,y+h/2],Math.pow(2,-n))}
  const wheel=(e:WheelEvent)=>{e.preventDefault();const px=e.deltaY*(e.deltaMode===1?33:1);go(at(e.clientX,e.clientY),Math.pow(2,Math.max(-1.2,Math.min(1.2,px*(e.ctrlKey?.012:.0055)))))}
  const fingers=new Map<number,number[]>()
  let moved=0,frame=0
  const queue=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;show()})}
  const down=(e:PointerEvent)=>{if(e.button)return;cancelAnimationFrame(flight.current);to=undefined;if(!fingers.size)moved=0;fingers.set(e.pointerId,[e.clientX,e.clientY])}
  const move=(e:PointerEvent)=>{
   const was=fingers.get(e.pointerId)
   if(!was)return
   const now=[e.clientX,e.clientY],other=[...fingers].find(([id])=>id!==e.pointerId)?.[1]
   moved+=Math.hypot(now[0]-was[0],now[1]-was[1])
   if(moved<4&&!other)return
   if(!el.hasPointerCapture(e.pointerId)){el.setPointerCapture(e.pointerId);el.classList.add('drag')}
   fingers.set(e.pointerId,now)
   const {s}=scale(),share=other?2:1
   view.current=keep([view.current[0]-(now[0]-was[0])/s/share,view.current[1]-(now[1]-was[1])/s/share,view.current[2],view.current[3]])
   if(other){const a=Math.hypot(was[0]-other[0],was[1]-other[1]),b=Math.hypot(now[0]-other[0],now[1]-other[1]);if(a>8&&b>8)view.current=zoomed(view.current,at((now[0]+other[0])/2,(now[1]+other[1])/2),a/b)}
   queue()
  }
  const up=(e:PointerEvent)=>{fingers.delete(e.pointerId);if(!fingers.size)el.classList.remove('drag')}
  const click=(e:MouseEvent)=>{if(moved>=4){e.stopPropagation();e.preventDefault();moved=0}}
  el.addEventListener('wheel',wheel,{passive:false});el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('click',click,true)
  return ()=>{cancelAnimationFrame(frame);el.removeEventListener('wheel',wheel);el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('click',click,true)}
 },[])
 return <div className="bd-map" aria-hidden="true">
  <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
   {(['far','fine'] as const).map(k=><g key={k} className={k}>{list.map(s=><path key={s.name} d={k==='far'?s.far:s.d} style={{'--f':(parties[party.get(s.name)??'IND']??parties.IND)[2]} as CSSProperties} className={s.name===seat&&!national?'on':undefined} onClick={()=>pick(s.name)}/>)}</g>)}
   {list.filter(s=>s.name===seat&&!national).map(s=><path key={'ring'+s.name} d={s.d} className="ring"/>)}
  </svg>
  {seat&&list.length>0&&<span className="bd-locator"><i/>{seat} <b>{rows.find(r=>r.name===seat)?.state}</b></span>}
  {list.length>0&&<span className="bd-zoom"><button type="button" tabIndex={-1} title="Zoom In" onClick={()=>zoomBy.current(1)}>+</button><button type="button" tabIndex={-1} title="Zoom Out" onClick={()=>zoomBy.current(-1)}>−</button></span>}
  {!list.length&&<span className="bd-mapWait">Loading map…</span>}
 </div>
}

function useShapes(){
 const [list,setList]=useState<Shape[]>([])
 useEffect(()=>{loadShapes().then(setList).catch(()=>{})},[])
 return list
}
// ——— Candidates and members: a campaign corkboard instead of a stretched portrait ———
const cardParty=(code:string)=>code==='DEM'?'Democrats':code==='ONP'?'One Nation':partyWord(code)
/** One line of the index card, set smaller when the party's full name needs the room. */
const Line=({text,kind=''}:{text:string,kind?:string})=><span className={'ck-l '+kind} style={{'--n':text.length} as CSSProperties}>{text}</span>
const against=(code:string,by:number)=>'vs '+partyWord(code)+(partyWord(code).length>10?' · ':' · margin ')+by.toFixed(1)
function Cork({name,seat,party,photo,fallback,former}:{/** A former member's state: the board shows their last win. */former?:string,name:string,seat:string,party:string,photo:string,fallback:{src:string,pos:string}}){
 const shapes=useShapes(),row=rows.find(r=>r.name===seat)
 // A seat that no longer exists is drawn as its state.
 const inState=(n:string)=>rows.find(r=>r.name===n)?.state===former,state=former?shapes.filter(s=>inState(s.name)):[]
 const shape=shapes.find(s=>s.name===seat)??(state.length?{d:state.map(s=>s.d).join(''),box:[Math.min(...state.map(s=>s.box[0])),Math.min(...state.map(s=>s.box[1])),Math.max(...state.map(s=>s.box[2])),Math.max(...state.map(s=>s.box[3]))] as [number,number,number,number]}:undefined)
 const won=former?careerOf(name):undefined,last=won?.margins?.filter(m=>m[1]!==null).at(-1),ticket=won?.senate?.at(-1)
 const best=officialPortrait(name)||photo,[src,setSrc]=useState(best)
 useEffect(()=>setSrc(best),[best])
 const r=results(seat),[a,b]=r?.f??[],by=byElections[seat]
 let share=0
 if(r){let x=0,y=0;for(const k in r.t){x+=r.t[k][0];y+=r.t[k][1]}share=x/(x+y)*100}
 const pad=(box:[number,number,number,number])=>{const w=box[2]-box[0],h=box[3]-box[1],m=Math.max(w,h)*.12;return [box[0]-m,box[1]-m,w+2*m,h+2*m].map(v=>v.toFixed(2)).join(' ')}
 return <span className="ck" aria-hidden="true">
  <span className="ck-photo" style={{'--n':Math.max(10,name.length*1.12)} as CSSProperties}><img src={src} alt="" style={src===best||src===photo?undefined:{objectPosition:fallback.pos}} onError={()=>setSrc(src===best&&best!==photo?photo:'../'+fallback.src)}/><b>{name}</b><i className="ck-pin"/></span>
  <span className="ck-note"><i className="ck-tape"/>
   {shape?<svg viewBox={pad(shape.box)} preserveAspectRatio="xMidYMid meet"><path d={shape.d} style={state.length&&!shapes.some(s=>s.name===seat)?{strokeOpacity:.25}:undefined}/></svg>:<span className="ck-blank"/>}
   <b style={{'--n':seat.length} as CSSProperties}>{seat}</b></span>
  <span className="ck-card"><i className="ck-pin small"/>
   <Line kind="ck-h" text={cardParty(party)+(former??row?.state?' · '+(former??row!.state):'')}/>
   {last?<><Line kind="ck-b" text={last[0]+': '+partyWord(name==='Don Chipp'?'LIB':party)+' '+(50+last[1]!).toFixed(1)+'%'}/><Line text={'Last win · margin '+last[1]!.toFixed(1)}/></>:
   ticket?<><Line kind="ck-b" text={ticket[0]+': '+partyWord(party)+' '+ticket[2].toFixed(1)+'%'}/><Line text="Last Senate win"/></>:by?<><Line kind="ck-b" text={by.year+': '+partyWord(by.winner)+' '+by.share.toFixed(1)+'%'}/><Line text={'By-election vs '+partyWord(by.runner)+' · '+(by.share-50).toFixed(1)}/></>:
   a&&b?<><Line kind="ck-b" text={'2025: '+partyWord(a[1])+' '+share.toFixed(1)+'%'}/><Line text={against(b[1],share-50)}/></>:<Line kind="ck-b" text="New Seat"/>}
  </span>
 </span>
}

// ——— The seat's areas, with the electorate office ———
function AreaMap({seat}:{seat:string}){
 const data=areasOf(seat),o=office(seat)
 if(!data)return <div className="bd-areas none"><span>Loading areas…</span></div>
 // Keep Sydney's distant islands out of the mainland thumbnail.
 const rings=(a:typeof data.areas[number])=>a.shape.filter(r=>seat!=='Sydney'||r[0][1]<152)
 const pts=data.areas.flatMap(a=>rings(a).flat())
 const lat0=Math.min(...pts.map(p=>p[0])),lat1=Math.max(...pts.map(p=>p[0])),lon0=Math.min(...pts.map(p=>p[1])),lon1=Math.max(...pts.map(p=>p[1]))
 const c=Math.cos((lat0+lat1)/2*Math.PI/180),w=300,h=200,k=Math.min((w-16)/((lon1-lon0)*c),(h-16)/(lat1-lat0))
 const ox=(w-(lon1-lon0)*c*k)/2,oy=(h-(lat1-lat0)*k)/2
 const p=(lat:number,lon:number)=>[(lon-lon0)*c*k+ox,(lat1-lat)*k+oy]
 return <svg className="bd-areas" viewBox={`0 0 ${w} ${h}`} key={seat} role="img" aria-label={seat+' has '+data.areas.length+' campaign areas'}>
  {data.areas.map((a,i)=><path key={a.name} className={a.near?'near':'far'} style={{'--i':i} as CSSProperties} fillRule="evenodd" d={rings(a).map(r=>'M'+r.map(([la,lo])=>p(la,lo).map(v=>v.toFixed(1)).join(',')).join('L')+'Z').join('')}><title>{a.name}{a.near?' · near the office':' · 1 stamina to reach'}</title></path>)}
  {data.areas.map((a,i)=>{const [x,y]=p(a.label[0],a.label[1]);return <text key={'t'+a.name} x={x} y={y} style={{'--i':i} as CSSProperties}>{a.name}</text>})}
  {o&&(()=>{const [x,y]=p(o[2],o[3]);return <g className="bd-office" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><rect x="-8" y="-8" width="16" height="16" rx="4"/><path d="M0-4.500-5 0h1.600v4.500h2.500V1.800h1.800v2.700h2.500V0H5z"/></g>})()}
 </svg>
}

// Counts a figure up to its new value when the seat changes.
function Count({value,digits=1,suffix=''}:{value:number,digits?:number,suffix?:string}){
 const [shown,set]=useState(value),last=useRef(value)
 useEffect(()=>{
  const from=last.current,pace=animationPace(),start=performance.now(),length=650*pace
  last.current=value
  if(!length){set(value);return}
  let frame=0
  const step=(now:number)=>{const t=Math.min(1,(now-start)/length);set(from+(value-from)*(1-Math.pow(1-t,3)));if(t<1)frame=requestAnimationFrame(step)}
  frame=requestAnimationFrame(step)
  return ()=>cancelAnimationFrame(frame)
 },[value])
 return <>{shown.toFixed(digits)}{suffix}</>
}

function status(saveKey:string,days=DAYS){
 try{
  const data=localStorage.getItem(saveKey)
  if(!data)return 'Start Campaign'
  const n=JSON.parse(data).orders.length
  if(!n&&saveKey.includes('campaign_national_'))return 'Start Campaign'
  return n===days?'View Result':'Resume Campaign'
 }catch{return 'Start Campaign'}
}

function Logo({party}:{party:string}){
 const [name,short,colour,logo]=parties[party]??parties.IND
 const src=party==='CA'?'../assets/img/logo-ca.png':logo?'../assets/img/logos/'+logo+'.png':undefined
 const [failed,setFailed]=useState(false)
 return <span className="bd-logo" data-mark={party} role="img" aria-label={name} title={name} style={{'--lc':colour} as CSSProperties}>
  {src&&!failed?<img src={src} alt="" onError={()=>setFailed(true)}/>:<b>{short}</b>}
 </span>
}
// A short row of faces: the current pick and a few others, with the rest in a pop-up grid.
const archival=new Set(['Campaign Manager'])
const pickerArt=(person:{name:string,art:{src:string,pos:string}})=>archival.has(person.name)?person.art:portraitOf(person.name)
type Item={id:string,name:string,art:{src:string,pos:string},open:boolean,vault?:boolean}
function Picker({label,items,value,pick,attr}:{label:string,items:Item[],value?:string,pick:(id:string)=>void,attr?:string}){
 const [all,show]=useState(false),box=useRef<HTMLDivElement>(null)
 const order=[...items].sort((a,b)=>Number(b.id===value)-Number(a.id===value)||Number(b.open)-Number(a.open))
 const available=items.filter(i=>i.open).length
 const row=order.slice(0,5),more=items.length-row.length
 useEffect(()=>{
  if(!all)return
  const off=(e:Event)=>{if(e instanceof KeyboardEvent?e.key==='Escape':!box.current?.contains(e.target as Node))show(false)}
  document.addEventListener('keydown',off);document.addEventListener('pointerdown',off)
  return ()=>{document.removeEventListener('keydown',off);document.removeEventListener('pointerdown',off)}
 },[all])
 const face=(i:Item,big=false)=><button key={i.id} {...(attr?{[attr]:i.id}:{})} aria-pressed={i.id===value} disabled={!i.open} title={i.name+(i.open?'':' · Collect this edition from a pack')}
  onClick={()=>{pick(i.id);show(false)}}><Photo name={i.name} src={'../'+i.art.src} alt={big?'':i.name} style={{objectPosition:i.art.pos}}/>{!i.open&&<i aria-hidden="true">🔒</i>}{big&&<span>{i.name}</span>}</button>
 return <div className="bd-pick" ref={box}>
  <small>{label}</small>{row.map(i=>face(i))}
  {more>0&&<button className="bd-more" aria-label={label+' · show '+more+' more'} aria-expanded={all} onClick={()=>show(!all)}>+{more}</button>}
  {all&&<div className="bd-grid" role="dialog" aria-label={'All '+label.toLowerCase()+'s'}>
   <header>
    <b>{label==='Candidate'?'Candidates':label==='Adviser'?'Campaign Advisers':'Party Leaders'}</b>
    {available<items.length&&<span>{available} of {items.length} available</span>}
    <button className="bd-x" aria-label="Close" onClick={()=>show(false)}>
     <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m4 4 12 12M16 4 4 16"/></svg>
    </button>
   </header>
   <div>{order.map(i=>face(i,true))}</div>
  </div>}
 </div>
}

// Beta rarity: how long someone has served, not the original card grade.
function served<T extends {grade:string}>(person:T,service?:[number,number]):T{
 return service?{...person,grade:tierOf(service[1])}:person
}
/** The polls a campaign opens on, and the House they would elect. */
function Mood({scenario,tally,total}:{scenario:Scenario,tally:Record<string,number>,total:number}){
 const m=moods[scenario]
 if(!m)return null
 return <div className="bd-mood" key={scenario}><p>{m.line}</p>
  <ul>{(['ALP','COA','ON','GRN','OTH'] as const).map(code=>{const v=m.votes[['ALP','COA','GRN','ON','OTH'].indexOf(code)]
   return <li key={code} style={{'--p':official[code]} as CSSProperties} title={partyNames[code]+' '+v.toFixed(1)+'%'}><em>{code==='OTH'?'Others':<img src={'../assets/img/logos/'+{ALP:'alp',COA:'lnp',ON:'onp',GRN:'grn'}[code]+'.png'} alt={partyNames[code]}/>}</em><b>{v.toFixed(1)}</b></li>})}</ul>
  <p className="seats">{houseLine(tally,total,' · ')}</p><small>{m.polls}</small></div>
}
export type LocalStart={seat:SeatName,nominee:Nominee,leader:Leader,scenario:Scenario}
export function useAlbum(){
 const [revision,refresh]=useState(0)
 useEffect(()=>{
  const update=()=>refresh(v=>v+1)
  window.addEventListener('storage',update)
  return ()=>window.removeEventListener('storage',update)
 },[])

 const album=useMemo(()=>{try{return profile(localStorage)}catch{return null}},[revision])
 return {album,refresh}
}
export const albumArt=(c:Edition)=>c.home?<Cork name={c.name} seat={c.home} party={c.party} photo={imageOf(c.name)} fallback={c.art} former={c.pool}/>:<Cork name={c.name} seat={c.seat!} party={c.party} photo={imageOf(c.name)} fallback={c.art}/>

export function Build({local,national,challenge,ticket:initial,home:menuHome}:{home:()=>void, ticket?:PackTicket,local:(s:LocalStart)=>void,national:(party:Party,scenario:Scenario,base:BaseCity,leader?:Challenger)=>void,/** Phase F: open the party room. */challenge:(who:Challenger,scenario:Scenario)=>void}){
 const selected=initial&&'seat' in initial?initial:undefined
 const [mode,setMode]=useState<'local'|'national'>(initial&&!selected?'national':'local')
 const [seat,setSeat]=useState<string>(selected?.seat??'Corio')
 const [party,setParty]=useState<Party>(initial&&'party' in initial?initial.party:'ALP')
 const [boss,setBoss]=useState<Challenger>()
 const [base,setBase]=useState<BaseCity>('Sydney')
 const [query,setQuery]=useState('')
 const [filter,setFilter]=useState<Filter>('All')
 const [scenario,setScenario]=useState<Scenario>('blues')
 const [pickedLeader,setLeader]=useState<Leader>(selected?.leader??incumbent)
 const [pickedNominee,setNominee]=useState<Nominee|undefined>(selected?.nominee)
 const [step,setStep]=useState(initial?1:0)
 const [leaving,leave]=useState(false),[waiting,wait]=useState(false)
 const [narrow,setNarrow]=useState(()=>innerWidth<=980)
 useEffect(()=>{const q=matchMedia('(max-width:980px)'),f=()=>setNarrow(q.matches);q.addEventListener('change',f);return ()=>q.removeEventListener('change',f)},[])
 const cols=useRef<HTMLDivElement>(null)
 const settleStep=useRef<number>(undefined)
 useLayoutEffect(()=>{
  animationPace()
  if(initial&&cols.current&&innerWidth<=980)cols.current.scrollLeft=cols.current.clientWidth
 },[initial])
 const {album,refresh}=useAlbum()
 const playable=useMemo(()=>new Set(rows.filter(r=>r.ready&&homeReady(album,r.name as SeatName)).map(r=>r.name)),[album])
 const row=rows.find(r=>r.name===seat)!
 const ready=row.ready
 const forecast=useMemo(()=>house(d,window.ENGINE.count,seat,0,undefined,scenario),[seat,scenario]),side=sideOf(seat),mineWords=wordsOf(seat)
 const home=ready?homes[seat as SeatName]:undefined
 const members=ready?(Object.keys(nominees) as Nominee[]).filter(id=>id===home||stands(seat,id)&&canUse(album,'candidate:'+id)):[]
 const nominee=pickedNominee&&members.includes(pickedNominee)?pickedNominee:home
 // Party leaders come only from the candidate's own party.
 const former=isGuest(nominee)?guests[nominee]:undefined
 const sameParty=localLeaders(seat)
 const adviser=row.party==='IND'
 const options:Leader[]=ready?sameParty.filter(id=>canUse(album,leaderId(id))):[incumbent]
 const leader:Leader=options.includes(pickedLeader)?pickedLeader:options[0]??leadersOf(seat)[0]
 // The figure follows the seat's own party when it is in the final two, otherwise the seat's leader.
 const previous=byElections[seat],wonBy=previous?.winner??results(seat)?.f?.[0]?.[1]??row.party
 const local1=forecast.local,focus=local1.winner===side||local1.runner===side?side:local1.winner
 const laborAhead=local1.winner===focus
 const labor=laborAhead?50+local1.margin:50-local1.margin
 const focusName=focus===side?mineWords.name:forecast.names[focus]??focus
 const mine:string=side
 const other=local1.winner===mine?local1.runner:local1.winner
 const tone=(code:string)=>code==='ALP'?'#c94a46':code==='COA'?(coalitionParty(row.state,seats.find(s=>s.n===seat)?.b)==='NAT'?'#3d7f5f':'#5f7fae'):code==='GRN'?'#3f9a5e':code==='ON'?'#e07b3a':'#8f9599'
 const rival=forecast.names[other]??other
 // The seat's own file arrives when the seat is chosen.
 const [,arrived]=useState(''),[trouble,setTrouble]=useState('')
 useEffect(()=>{setTrouble('');if(ready)loadSeat(seat).then(()=>arrived(seat)).catch(()=>{})},[seat,ready])
 const area=areasOf(seat)
 const natGoal=seatTargets[scenario]?.[party==='ALP'?'ALP':'COA']
 const goal=area?marginGoal(seat,scenario):undefined
 const o=office(seat)
 const shown=rows.filter(r=>(filter==='Ready'?playable.has(r.name):filters[filter](r))&&(!query||(r.name+' '+r.member+' '+r.state+' '+partyName[r.party]).toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>Number(playable.has(b.name))-Number(playable.has(a.name)))
 const choose=(s:string)=>{setSeat(s);setNominee(undefined);if(innerWidth<=980)go(1)}
 function go(n:number){
  window.clearTimeout(settleStep.current)
  setStep(n)
  const el=cols.current
  if(el&&innerWidth<=980)el.scrollTo({top:0,left:n*el.clientWidth,behavior:animationPace()?'smooth':'auto'})
 }
 useEffect(()=>{
  const el=cols.current
  if(!el)return
  // Taps select immediately. Only reconcile swipes after snapping, so a
  // smooth scroll past another panel cannot change the tab or bottom action.
  const settle=()=>{
   if(innerWidth>980||!el.clientWidth)return
   const page=el.scrollLeft/el.clientWidth
   const index=Math.max(0,Math.min(2,Math.round(page)))
   if(Math.abs(page-index)*el.clientWidth<2)setStep(index)
  }
  // Older iOS versions lack scrollend. Cancel pending callbacks on a new tap.
  const onScroll=()=>{
   window.clearTimeout(settleStep.current)
   settleStep.current=window.setTimeout(settle,110)
  }
  el.addEventListener('scroll',onScroll,{passive:true})
  return ()=>{
   window.clearTimeout(settleStep.current)
   el.removeEventListener('scroll',onScroll)
  }
 },[])
 const saveKey=trialPrefix+'campaign_national_1_'+party+'_'+scenario+(boss?'_'+boss:'')
 useEffect(()=>{
  try{const raw=localStorage.getItem(saveKey);if(raw){const s=JSON.parse(raw);if(s.base&&Object.hasOwn(baseCities,s.base))setBase(s.base)}}catch{}
 },[saveKey])
 const saveLabel=mode==='national'?status(saveKey):
  ready&&nominee?status(slot(leader,nominee,seat as SeatName,scenario)):'Not playable yet'
 const required=mode==='national'?[boss?'leader:'+boss:nationalId(party)]:nominee?['candidate:'+nominee,leaderId(leader)]:[]
 const missing=required.filter(id=>!canUse(album,id))
 const locked=missing.map(id=>byId.get(id)).map(c=>c?packName(c):'Card unavailable').join(' + ')
 const canStart=required.length>0&&!missing.length
 async function start(){
  if(!canStart||leaving||waiting)return
  setTrouble('')
  if(mode==='local')try{wait(true);await loadSeat(seat)}catch{setTrouble('Could not load '+seat+'. Check your connection and try again.');return}finally{wait(false)}
  try{
   const current=profile(localStorage)
   if(required.some(id=>!canUse(current,id))){refresh(v=>v+1);return}
  }catch{setTrouble('Could not verify your collection.');return}
  const pace=animationPace()
  leave(true)
  setTimeout(()=>mode==='national'?national(party,scenario,base,boss):local({seat:seat as SeatName,nominee:nominee!,leader,scenario}),420*pace)
 }

 const lead=leaders[leader]
 const homeSeat=nominee===home?seat:seatNames.find(s=>homes[s]===nominee)
 const candService=former&&nominee?leaderService[nominee]:homeSeat?memberService[homeSeat]:undefined
 const cand=nominee?nominees[nominee]:undefined
 const memberCard={name:row.member,party:row.party,grade:'N',number:0,total:0,art:{src:imageOf(row.member).slice(3),pos:'50% 14%',credit:'Parliamentary portrait from the simulator member directory.'}}
 const nat=profileOf({party,leader:boss})
 const ticket:Face[]=mode==='national'?[{
  id:boss?'leader:'+boss:nationalId(party),code:party==='ALP'?'ALP':'LIB',
  person:boss?served(leaders[boss as Leader],leaderService[boss as Leader]):served(nationalCards[party],party==='ALP'?leaderService.anthony_albanese:memberService.Hume),
  service:boss?leaderService[boss as Leader]:party==='ALP'?leaderService.anthony_albanese:memberService.Hume,coalition:party==='COA',
  badge:nat.office,caption:'National',traits:[nat.strength,nat.good,nat.liability,nat.bad]
 }]:ready&&cand&&nominee?[{
  id:'candidate:'+nominee,
  code:former?.[0]??row.party,person:served(cand,candService),service:candService,
  candidate:nominee,badge:'Candidate',caption:seat,traits:[...candidatePair(nominee,trial)],
  art:<Cork name={cand.name} seat={seat} party={former?.[0]??row.party} photo={'../'+pickerArt(cand).src} fallback={cand.art}/>
 },{
  id:leaderId(leader),
  code:isLegend(leader)||side==='ALP'?undefined:leader==='campaign_manager'?row.party:lead.party,
  person:served(lead,leaderService[leader]),service:leaderService[leader],
  party:leader,badge:leader==='campaign_manager'?'Your Team':adviser?'Campaign Adviser':'Party Leader',caption:leader==='campaign_manager'||adviser?seat:'Party-Wide',
  traits:leaderPair(leader,trial)
 }]:[]
 const stage=useRef<HTMLDivElement>(null)
 useStageScale(stage,Math.max(1,ticket.length))
 const title=mode==='national'?nat.name+' for '+(party==='ALP'?'Labor':'the Coalition'):(cand?.name??row.member)+' in '+seat
 // Draft A (ticket): one heading, the leader on its own line and the facts as chips.
 const lead2=mode==='national'?<>{nat.office} · <b>national campaign</b></>:ready?leader==='campaign_manager'?<>with your own <b>campaign team</b></>:<>with <b>{lead.name}</b> as {adviser?'adviser':'leader'}</>:<>{seat} arrives in a later wave</>
 const diffWord=mode==='local'?difficulty(local1.margin,local1.winner===mine):''
 const unit=runLength.split(' ')[1]
 const chips:{key:string,pre?:string,n?:string|number,post?:string,tone?:string}[]=mode==='national'?[{key:'d',n:DAYS,post:' '+unit},{key:'s',n:150,post:' seats'},{key:'g',n:76,post:' to govern'},{key:'b',pre:'Base ',n:base}]:
  [{key:'d',n:DAYS,post:' '+unit},...(area?[{key:'a',n:area.areas.length,post:' areas'}]:[]),...(o?[{key:'o',pre:'Office ',n:o[1]}]:[]),...(ready?[{key:'x',post:diffWord,tone:'diff d-'+diffWord.replace(/\s/g,'')}]:[])]
 const summary=mode==='national'?nat.name.split(' ').at(-1)+' · '+(party==='ALP'?'Labor':'Coalition'):(cand?cand.name.split(' ').at(-1):row.member.split(' ').at(-1))+' · '+seat+(ready?' · '+lead.name.split(' ').at(-1):'')
 const tally=forecast.tally
 // The header track: where you are on phones, how far your picks have got on wider screens.
 const last=(n:string)=>n.split(' ').at(-1)
 const stepNames=[mode==='national'?'Party':'Seat','Cards','Race']
 const stepNotes=mode==='national'?[party==='ALP'?'Labor':'Coalition',last(nat.name),scenarios[scenario].title]:
  [seat+' · '+row.state,ready&&cand?last(cand.name)+' · '+last(lead.name):'Not playable yet',ready?scenarios[scenario].title:'Coming Later']
 const now=narrow?step:mode==='national'||(ready&&nominee)?2:1
 function pickStep(k:number){
  if(narrow)return go(k)
  const col=cols.current?.children[k] as HTMLElement|undefined
  if(!col)return
  col.classList.remove('flash');void col.offsetWidth;col.classList.add('flash')
 }
 return <div className={'cdesk bd'+(leaving?' leaving':'')} data-mode={mode} data-step={step}>
  <header className="bd-bar">
   <div className="bd-lines" aria-hidden="true"><svg viewBox="0 0 1560 84" preserveAspectRatio="none"><path d="M0 64C200 24 400 74 600 44S1000 14 1200 54 1500 34 1560 44"/><path d="M0 46C220 6 420 60 640 28S1020 2 1220 38 1500 16 1560 26"/><path d="M0 82C180 42 380 92 590 62S990 32 1190 72 1490 52 1560 62"/><path d="M0 28C240-10 440 44 660 12S1040-12 1240 22 1510 0 1560 8"/></svg></div>
   <div className="bd-brand">
    <button className="bd-home" title="Main Menu" aria-label="Main Menu" onClick={menuHome}><Emblem/><span aria-hidden="true">☰</span></button>
    <Wallet play={ticket=>{
     if('party' in ticket){setParty(ticket.party);setMode('national')}
     else{setQuery('');setFilter('All');setMode('local');setSeat(ticket.seat);setNominee(ticket.nominee);setLeader(ticket.leader)}
     go(1)
    }} refresh={()=>refresh(v=>v+1)} value={album} render={albumArt}/>
   </div>
   <nav className="bd-steps" aria-label="Steps" style={{'--p':now*50+'%'} as CSSProperties}><span className="bd-rail" aria-hidden="true"><i/></span>{stepNames.map((n,k)=><button key={n} className={k<now?'done':k===now?'now':undefined} aria-current={step===k?'step':undefined} onClick={()=>pickStep(k)}><span className="bd-hex" aria-hidden="true">{k<now?'✓':k+1}</span><b>{n}</b><small>{stepNotes[k]}</small></button>)}</nav>
   <div className="bd-role" role="radiogroup" aria-label="Campaign Type">
    <button role="radio" aria-checked={mode==='local'} data-mode="local" onClick={()=>setMode('local')}>Run a Seat</button>
    <button role="radio" aria-checked={mode==='national'} data-mode="national" onClick={()=>setMode('national')}>Lead a Party</button>
   </div>
   <a className="bd-link" href="../index.html" title="Collection and Simulator" aria-label="Collection and Simulator"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="13" height="16" rx="2"/><path d="M5 6H3v15h13M12 8h5m-5 4h3"/></svg></a>
  </header>
  <div className="bd-cols" ref={cols}>
   <section className="bd-where" style={{'--i':0} as CSSProperties} aria-label={mode==='national'?'Choose a party':'Choose a seat'}>
    {mode==='local'?<>
     <label className="bd-search"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.600"/><path d="M10.400 10.400 14 14"/></svg>
      <input type="search" placeholder="MP, seat, party or state" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Find an MP or Seat"/></label>
     <div className="bd-filters">{(Object.keys(filters) as Filter[]).map(f=><button key={f} data-filter={f} title={f==='Close'?'Seats with a margin under 3 points':undefined} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}{f==='Ready'?<small>{playable.size}</small>:null}</button>)}</div>
     <NationMap seat={seat} national={false} pick={choose}/>
     <div className="bd-results"><span aria-live="polite">{shown.length} {shown.length===1?'seat':'seats'}</span><i/>Margin</div>
     <div className="bd-list" role="listbox" aria-label="Seats">
      {shown.map((r,k)=><button key={r.name} role="option" aria-selected={r.name===seat} className={'bd-ticket'+(playable.has(r.name)?' ready':'')} data-seat={r.name} style={{'--k':Math.min(k,14)} as CSSProperties} onClick={()=>choose(r.name)}>
       <img src={imageOf(r.member)} alt="" loading="lazy"/>
       <span><b>{r.member}</b><small>{r.name}</small></span>
       <Logo party={r.party}/>
       <span className="bd-standing">
        <span className={playable.has(r.name)?'bd-ready':'bd-soon'}>{playable.has(r.name)?'Ready':'Locked'}</span>
        <em title="Margin after preferences">{r.margin.toFixed(1)}</em>
       </span>
      </button>)}
      {!shown.length&&<p className="bd-none">No seat matches “{query}”.</p>}
     </div>
    </>:<>
     <p className="bd-kicker">Lead a Party to Government</p>
     <NationMap national pick={()=>{}}/>
     <div className="bd-list">{(['ALP','COA'] as Party[]).map(id=><button key={id} className={canUse(album,nationalId(id))?"bd-ticket ready":"bd-ticket"} data-party={id} aria-selected={party===id&&!boss} onClick={()=>{setParty(id);setBoss(undefined);if(innerWidth<=980)go(1)}}>
      <img src={imageOf(roles[id].name)} alt=""/><span><b>{roles[id].name}</b><small>{id==='ALP'?'Labor':'Coalition'} · {tally[id]??0} seats now</small></span>
      <Logo party={id==='ALP'?'ALP':'LIB'}/><em/><span className={canUse(album,nationalId(id))?'bd-ready':'bd-soon'}>{canUse(album,nationalId(id))?'Ready':'Locked'}</span></button>)}
      {(Object.keys(challengers) as Challenger[]).filter(canLead).map(id=>{const c=challengers[id];return <button key={id} className="bd-ticket ready" data-party={c.side} aria-selected={boss===id} onClick={()=>{setParty(c.side);setBoss(id);if(innerWidth<=980)go(1)}}><img src={imageOf(c.name)} alt=""/><span><b>{c.name}</b><small>{c.party} · won an election for you</small></span><Logo party={c.side==='ALP'?'ALP':'LIB'}/><em/><span className="bd-ready">Ready</span></button>})}</div>
     <button className="bd-challenge" onClick={()=>{const mine=(Object.keys(challengers) as Challenger[]).filter(id=>challengers[id].side===party),can=mine.filter(id=>canUse(album,'leader:'+id)||canUse(album,'candidate:'+id));challenge(mine.find(id=>roomSave(id))??can[0]??mine[0],scenario)}}><b>{(Object.keys(challengers) as Challenger[]).some(id=>challengers[id].side===party&&roomSave(id))?'Return to the Party Room':'Challenge for the Leadership'}</b><small>Someone else can lead {party==='ALP'?'Labor':'the Liberals'}, if they can win the party room first.</small></button>
    </>}
  </section>

   <section className="bd-table" style={{'--i':1} as CSSProperties} aria-label="Your Cards">
    <div className="bd-head">
     <p className="bd-eyebrow">{mode==='national'?'Your Campaign':ready?'Your Ticket':'Coming Later'}</p>
     <h1 key={title}>{title}</h1>
     <p className="bd-sub">{locked?'Requires '+locked:lead2}</p>
     <div className="bd-chips">{chips.map(c=><span key={c.key} className={'bd-chip'+(c.tone?' '+c.tone:'')}>{c.pre}{c.n!==undefined&&<i>{c.n}</i>}{c.post}</span>)}</div>
    </div>
    <div ref={stage} className={'bd-stage cmp'+(ticket.length<=1?' soloStage':'')}>
     {ticket.length?<Ticket cards={ticket} album={album}/>: <div key={'m'+seat} className="bd-card c1 solo soon"><Portrait person={served(memberCard,memberService[seat])} service={memberService[seat]} code={row.party} team={partyName[row.party]} badge="Sitting Member" caption={seat} art={<Cork name={row.member} seat={seat} party={row.party} photo={imageOf(row.member)} fallback={memberCard.art}/>} traits={['Campaign Style','Arrives with this seat’s data.','Coming Soon',seat+' needs its map, places and areas first.']} label="" choose={()=>{}}/>
      <span className="bd-ribbon">Coming in a later wave</span></div>}
    </div>
    {mode==='local'&&ready&&<div className="bd-pickers">
     {members.length>1&&<Picker label="Candidate" value={nominee} pick={id=>setNominee(id as Nominee)} items={members.map(id=>({id,name:nominees[id].name,art:pickerArt(nominees[id]),open:canUse(album,'candidate:'+id)}))}/>}
     {sameParty.length>1&&<Picker label={adviser?"Adviser":"Party Leader"} value={leader} pick={id=>setLeader(id as Leader)} attr="data-leader"
      items={sameParty.filter(id=>!byId.get('leader:'+id)?.hidden||options.includes(id)).map(id=>({id,name:leaders[id].name,art:Object.hasOwn(profiles,id)?leaders[id].art:pickerArt(leaders[id]),open:options.includes(id),vault:isLegend(id)}))}/>}
    </div>}
    {mode==='local'&&!ready&&(row.party==='ALP'||coalitionCodes.has(row.party))&&<button className="bd-alt" onClick={()=>{setParty(row.party==='ALP'?'ALP':'COA');setMode('national')}}>Lead {row.party==='ALP'?'Labor':'the Coalition'} nationally instead →</button>}
   </section>

   <aside className="bd-race" style={{'--i':2} as CSSProperties} aria-label="The Race">
    <span className="bd-clip" aria-hidden="true"/>
    {mode==='national'?<>
     <p className="bd-kicker">Australia · 2028 forecast</p><h2>The House</h2>
     <div className="bd-big"><b><Count value={tally[party]??0} digits={0}/></b><span>{party==='ALP'?'Labor':'Coalition'} seats now<br/><em>{(tally[party]??0)>=76?'Majority in reach':'Need 76 to govern'}</em></span></div>
     <div className="bd-house" aria-label="Seats Now">{(['ALP','COA'] as const).map(id=><i key={id} className={'p-'+(id==='ALP'?'ALP':'LNP')} style={{'--w':((tally[id]??0)/150*100)+'%'} as CSSProperties}><span>{tally[id]??0}</span></i>)}<i className="p-IND" style={{'--w':((150-(tally.ALP??0)-(tally.COA??0))/150*100)+'%'} as CSSProperties}/><b className="mid"/></div>
     <div className="bd-facts"><div><small>You Are</small><b>{nat.office}</b></div><div><small>Rival</small><b>{roles[party==='ALP'?'COA':'ALP'].name.split(' ').at(-1)}</b></div>{natGoal&&<div className="wide"><small>Your Goal · {natGoal.seats} Seats</small><b>{natGoal.aim}</b></div>}<div className="wide"><small>Strength</small><b>{nat.strength}</b></div><div className="wide"><small>Watch Out For</small><b>{nat.liability}</b></div></div>
     <p className="bd-label">Campaign Base · {baseCities[base].state}</p>
     <small>First interstate trip into {baseCities[base].state} each week saves 1 stamina.</small>
     <div className="bd-seg bd-bases" role="radiogroup" aria-label="Campaign Base">{baseCityNames.map(c=><button key={c} role="radio" aria-checked={base===c} disabled={saveLabel!=='Start Campaign'&&base!==c} title={c+' · First trip to '+baseCities[c].state+' each week costs no travel'} onClick={()=>setBase(c)}>{c}</button>)}</div>
    </>:<>
     <p className="bd-kicker bd-seatLine"><b>{row.state}</b><span>{partyName[row.party]} seat</span><strong>2028 forecast</strong></p>
     <h2 className="bd-seatTitle">{seat}</h2>
     <div className="bd-big bd-share"><b><Count value={labor} suffix="%"/></b><span>{focusName} after preferences<br/><em>{laborAhead?'Ahead':'Behind'} by <Count value={local1.margin} digits={2}/> points</em></span></div>
     <div className="bd-meter" style={{'--v':labor+'%','--a':tone(focus),'--b':tone(focus===local1.winner?local1.runner:local1.winner)} as CSSProperties}><i/><b/></div>
     <div className="bd-facts bd-seatFacts">
      <div><small><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 17a9 9 0 1 1 18 0M5 13h1m6-6v2m6 4h1M12 16l4-6M13 16a1 1 0 1 1-2 0 1 1 0 1 1 2 0"/></svg>Difficulty</small><b className="bd-diff">{difficulty(local1.margin,local1.winner===mine)}</b></div>
      <div><small><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 21V4c5-5 9 4 15 0v10c-6 4-10-5-15 0"/></svg>Rival</small><b>{rival}</b></div>
      <div><small><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 21h18M5 21V4h14v17M9 8h1m4 0h1m-6 4h1m4 0h1m-5 9v-5h4v5"/></svg>Office</small><b>{o?.[1]??'—'}</b></div>
      <div><small><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15"/></svg>Areas</small><b>{area?area.areas.length+' · '+area.areas.filter(a=>a.near).length+' near':'View map'}</b></div>
     </div>
     {goal!==undefined&&<p className="bd-goal"><small>Margin Goal</small><b>{goal}% or more</b><span>This seat is safe, so play for the margin.</span></p>}
     {area&&<AreaMap seat={seat}/>}<ExploreSeat seat={seat}/>
     <p className="bd-was">
      <strong>{previous?.year??2025}</strong>
      <span>{previous?'By-election · ':historical(seat)!==seat?historical(seat)+' · ':''}
       <b style={{'--result':(parties[wonBy]??parties[({LP:'LIB',NP:'NAT',GVIC:'GRN',XEN:'CA'} as Record<string,string>)[wonBy]])?.[2]} as CSSProperties}>{partyWord(wonBy)}</b> by <b>{row.margin.toFixed(1)} points</b>
      </span>
     </p>
    </>}
    <p className="bd-label">Starting Conditions</p>
    <div className="bd-seg" role="radiogroup" aria-label="Starting Conditions">{betaScenarios.map(k=><button key={k} role="radio" aria-checked={scenario===k} onClick={()=>setScenario(k)}>{scenarios[k].title}</button>)}</div>
    <Mood scenario={scenario} tally={forecast.tally} total={forecast.rows.length}/>
    {locked&&<p className="bd-trouble" role="status">Requires {locked}</p>}
    {trouble&&<p className="bd-trouble" role="alert">{trouble}</p>}
    <button className="bd-start" disabled={!canStart} onClick={start}>{locked?'Cards Required':waiting?'Loading '+seat+'…':saveLabel}<span aria-hidden="true">→</span></button>
   </aside>
  </div>
  <div className="bd-dock">{mode==='local'&&ready&&cand?<span className="bd-faces" aria-label={summary}><img src={'../'+pickerArt(cand).src} alt=""/><img src={'../'+(Object.hasOwn(profiles,leader)?lead.art:pickerArt(lead)).src} alt=""/></span>:<p><span>{summary}</span><b>{mode==='national'?(tally[party]??0)+' seats':difficulty(local1.margin,local1.winner===mine)}</b></p>}
   {step<2?<button className="bd-start" onClick={()=>go(step+1)}>Next: {step===0?'The Cards':'The Race'} <span aria-hidden="true">→</span></button>:
   <button className="bd-start" disabled={!canStart} onClick={start}>{locked?'Cards Required':waiting?'Loading '+seat+'…':saveLabel}<span aria-hidden="true">→</span></button>}</div>
 </div>
}
