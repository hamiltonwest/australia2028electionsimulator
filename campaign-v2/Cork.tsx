// The corkboard on every candidate card: a small portrait, the electorate and the last result. Only leader cards carry a full photo.
import {useEffect,useState,type CSSProperties} from 'react'
import {careerOf} from './collection/Career'
import type {Edition} from './collection/catalogue'
import {imageOf,results,seats,isSenator} from './data'
import {officialPortrait} from './guests'
import offices from './offices.json'
import {partyWord} from './partyColours'
import {byElections} from './service'
import './cork.css'

export type Shape={name:string,d:string,far:string,box:[number,number,number,number]}
let shapes:Promise<Shape[]>|undefined
export const W=600,H=520,X0=112.8,Y0=-43.9,X1=153.9,Y1=-10.4,K=Math.min(W/((X1-X0)*Math.cos(27*Math.PI/180)),H/(Y1-Y0))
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
const states=new Map(seats.map(s=>[s.n,s.st] as const)),stateOf=(n:string)=>states.get(n)
function useShapes(){
 const [list,setList]=useState<Shape[]>([])
 useEffect(()=>{loadShapes().then(setList).catch(()=>{})},[])
 return list
}
// ——— Candidates and members: a campaign corkboard instead of a stretched portrait ———
const cardParty=(code:string)=>code==='DEM'?'Democrats':code==='ONP'?'One Nation':partyWord(code)
/** The party someone won for last, when they have changed since. */
const wonAs:Record<string,string>={'Don Chipp':'LIB','Mark Latham':'ALP','Cory Bernardi':'LIB'}
/** One line of the index card, set smaller when the party's full name needs the room. */
const Line=({text,kind=''}:{text:string,kind?:string})=><span className={'ck-l '+kind} style={{'--n':text.length} as CSSProperties}>{text}</span>
const against=(code:string,by:number)=>'vs '+partyWord(code)+(partyWord(code).length>10?' · ':' · margin ')+by.toFixed(1)
export function Cork({name,seat,party,photo,fallback,former}:{/** A former member's state: the board shows their last win. */former?:string,name:string,seat:string,party:string,photo:string,fallback:{src:string,pos:string}}){
 const shapes=useShapes(),row=stateOf(seat)
 // A seat that no longer exists is drawn as its state.
 const inState=(n:string)=>stateOf(n)===former,state=former?shapes.filter(s=>inState(s.name)):[]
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
   <Line kind="ck-h" text={cardParty(party)+(former??row?' · '+(former??row):'')}/>
   {last?<><Line kind="ck-b" text={last[0]+': '+cardParty(wonAs[name]??party)+' '+(50+last[1]!).toFixed(1)+'%'}/><Line text={'Last win · margin '+last[1]!.toFixed(1)}/></>:
   ticket?<><Line kind="ck-b" text={ticket[0]+': '+cardParty(wonAs[name]??party)+' '+ticket[2].toFixed(1)+'%'}/><Line text="Last Senate win"/></>:by?<><Line kind="ck-b" text={by.year+': '+partyWord(by.winner)+' '+by.share.toFixed(1)+'%'}/><Line text={'By-election vs '+partyWord(by.runner)+' · '+(by.share-50).toFixed(1)}/></>:
   a&&b?<><Line kind="ck-b" text={'2025: '+partyWord(a[1])+' '+share.toFixed(1)+'%'}/><Line text={against(b[1],share-50)}/></>:<Line kind="ck-b" text={former?isSenator(name)&&won?.since?'Senator Since '+won.since:'Never Stood':'New Seat'}/>}
  </span>
 </span>
}
export const albumArt=(c:Edition)=>c.home?<Cork name={c.name} seat={c.home} party={c.party} photo={imageOf(c.name)} fallback={c.art} former={c.pool}/>:<Cork name={c.name} seat={c.seat!} party={c.party} photo={imageOf(c.name)} fallback={c.art}/>
