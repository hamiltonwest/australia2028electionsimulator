// Election night (beta): live count, booth map, call, campaign rating and achievements.
import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {official,partyNames,seatParty} from './partyColours'
import {partyOf} from './service'
import {seats} from './data'
import {animationPace} from './motion'
import {achievementLog,achievements,callAt,clock,earnedTonight,nightBooths,rating,ticks,type Booth} from './night'
import {Chamber,NightMap,FIRST,countHouse,type House} from './NightMap'
import './night.css'

// White marks from the main game's small party icons, to sit on each party's colour.
const marks=Object.fromEntries(Object.entries(import.meta.glob('./partyMarks/*.png',{eager:true,import:'default'}) as Record<string,string>).map(([k,v])=>[k.slice(13,-4),v]))
export function Mark({code}:{code:string}){return marks[code]?<img src={marks[code]} alt={partyNames[code]??code}/>:<>{code.slice(0,3)}</>}
type Props={seat:string,seed:number,names:Record<string,string>,primary:Record<string,number>,pair:[string,string],share:number,won:boolean,
 standing?:readonly number[],member?:string,nation?:{name:string,winner:string,state:string}[],onCount?:(c:{tpp:number,pct:number}|null)=>void,actions:ReactNode,children?:ReactNode}

const colour=(code:string)=>official[code]??official.OTH
const label=(b:Booth)=>b.kind==='postal'?'Postal votes':b.name
const seenKey=(seed:number,seat:string)=>'campaign_v2_night_'+seat+'_'+seed

export function Night({seat,seed,names:given,primary:votes,pair:final,share,won,standing,member,nation:rooms,onCount,actions,children}:Props){
 // The Coalition stands as one of its member parties in each seat: Liberal in Corio, the LNP in Dickson, Nationals in Mallee.
 const own=(code:string,name=seat)=>code==='COA'?seatParty(code,{name,state:rooms?.find(r=>r.name===name)?.state??''},seats):code
 const pair=useMemo(()=>final.map(c=>own(c)) as [string,string],[final[0],final[1],rooms,seat])
 const names=useMemo(()=>({...given,[own('COA')]:partyNames[own('COA')]}),[given,rooms,seat])
 const primary=useMemo(()=>Object.fromEntries(Object.entries(votes).map(([c,v])=>[own(c),v])),[votes,rooms,seat])
 const nation=useMemo(()=>rooms?.map(r=>({...r,winner:own(r.winner,r.name)})),[rooms])
 // pair[0] is Labor when Labor made the final two; share is pair[0]'s share.
 const [a,b]=pair
 const booths=useMemo(()=>nightBooths(seat,seed,a==='ALP'?share:100-share,standing),[seat,seed,share,a])
 const t=useMemo(()=>ticks(booths),[booths])
 const n=booths.length,called=useMemo(()=>callAt(t),[t])
 const seen=useMemo(()=>{try{return localStorage.getItem(seenKey(seed,seat))==='1'}catch{return false}},[seed,seat])
 const pace=useMemo(()=>animationPace(),[])
 const [k,setK]=useState(()=>seen||pace===0?n:0)
 const [banner,setBanner]=useState(false)
 const [speed,setSpeed]=useState(1)
 const [mapReady,setMapReady]=useState(false),[house,setHouse]=useState<House|null>(null)
 const [nationDone,setNationDone]=useState(()=>seen||pace===0||!nation)
 const done=k>=n
 const settled=done&&nationDone
 const rival=a==='ALP'?b:a
 const rate=useMemo(()=>rating(seat,a==='ALP'?share:100-share,won),[seat,share,won,a])
 const earned=useMemo(()=>earnedTonight({share:a==='ALP'?share:100-share,won,booths,t,primary,rival,diff:rate.diff}),[booths])
 const log=useMemo(()=>done?achievementLog(typeof localStorage==='undefined'?undefined:localStorage,seed,seat,earned):undefined,[done])
 const fx=useRef<HTMLCanvasElement>(null)

 useEffect(()=>{
  if(settled){try{localStorage.setItem(seenKey(seed,seat),'1')}catch{};return}
  // Wait for the map, but never for long: the count goes on without it.
  if(done||(k===0&&!mapReady))return
  const next=booths[k],delay=k===0?1500:k<FIRST?2350:k===FIRST?3000:next&&next.kind!=='booth'?900:220
  const id=setTimeout(()=>setK(x=>x+1),Math.max(40,delay*pace/speed))
  return ()=>clearTimeout(id)
 },[k,done,settled,speed,mapReady])
 useEffect(()=>{const id=setTimeout(()=>setMapReady(true),5000);return ()=>clearTimeout(id)},[])
 // The top bar follows the count until the last booth is in, so it never gives the result away.
 useEffect(()=>{onCount?.(settled?null:done?{tpp:t[n-1].tpp,pct:100}:k?{tpp:t[k-1].tpp,pct:t[k-1].pct}:{tpp:50,pct:0})},[k,done,settled])
 useEffect(()=>()=>onCount?.(null),[])
 useEffect(()=>{
  if(k!==called+1||seen||pace===0)return
  setBanner(true);if(won)burst(fx.current)
  window.setTimeout(()=>setBanner(false),2600*pace/speed)
 },[k])

 const now=k?t[k-1]:undefined
 const labor=now?.tpp
 const lead=labor===undefined?undefined:labor>=50
 const live=primaryAt(primary,a==='ALP'?share:100-share,labor,rival)
 const top=Math.max(...Object.values(live))
 const feed=booths.slice(Math.max(0,k-4),k).map((x,i)=>({x,i:Math.max(0,k-4)+i})).reverse()
 const winName=names[won?'ALP':rival]??'Labor'
 const verdict=won?'Labor retains '+seat:(winName+' wins '+seat)
 const better=rate.better
 const gov=useMemo(()=>{const h=countHouse(nation??[]);return h.c>h.a?'COA' as const:'ALP' as const},[nation])
 const stateOf=nation?.find(r=>r.name===seat)?.state
 const swing=k>1?t[k-1].tpp-t[k-2].tpp:0

 return <section className="deskOutcome night"><div className={'nightRoll'+(done?' nDone':'')}>
  <div className="nTv">
   <div className="nHead">
   <div className="aTop"><span className={'aLive'+(done?' off':'')}>{done?'Final':'Live'}</span>
    <span className="aSeat">{seat}<small>{[stateOf,(partyNames[partyOf(seat)]??partyOf(seat))+' held'].filter(Boolean).join(' · ')}</small></span>
    <span className="aClock">{k?clock(k-1,n):'6:00 pm'}<small>Sat 29 April</small></span></div>
   <div className="aProg" aria-label={Math.round(now?.pct??0)+'% counted'}><i style={{width:(now?.pct??0)+'%'}}/></div>
   <div className="aProgL"><span>{Math.round(now?.pct??0)}% counted</span><span>{k} of {n} polling places</span></div>
   <div className="aScore">
    {[['ALP',labor,member??'Labor candidate'],[rival,labor===undefined?undefined:100-labor,(names[rival]??rival)+' candidate']].map(([code,v,who],r)=>{const up=r===0?swing:-swing,l=lead===undefined?false:r===0?lead:!lead
     return <div key={code as string} className={'aRow'+(l?' lead':'')} style={{'--p':colour(code as string)} as CSSProperties}><i/><b>{names[code as string]??code}<small>{who as string}</small></b>
      {!done&&k>1&&Math.abs(up)>=.005?<span className={'aSw'+(up>0?' up':' down')}>{up>0?'▲':'▼'} {Math.abs(up).toFixed(2)}</span>:<span/>}
      <span className="aPct">{v===undefined?'–':(v as number).toFixed(2)+'%'}</span></div>})}
    <div className="aBar" style={{'--r':colour(rival)} as CSSProperties}><span style={{width:(labor??50)+'%'}}/></div></div>
   {!settled&&<div className="nControls" role="group" aria-label="Count speed">{[1,2,4].map(x=><button key={x} type="button" aria-pressed={speed===x} onClick={()=>setSpeed(x)}>{x}×</button>)}
   <button type="button" className="nSkipBtn" onClick={()=>{setBanner(false);setK(n);setNationDone(true)}}>Skip ›</button></div>}
   </div>
   <div className="nStage">
    <NightMap seat={seat} booths={booths} k={k} rival={rival} names={names} won={won} nation={nation} pace={pace/speed} phase={!done?(k||mapReady?'count':'wait'):settled?'settled':'nation'} onReady={()=>setMapReady(true)} onHouse={setHouse} onNation={()=>setNationDone(true)}/>
    <div className={'nCall'+(banner?' in':'')} aria-hidden={!banner}><small>Called · {clock(called,n)}</small><b>{verdict}</b></div>
   </div>
   <div className="nBody">
   {house&&nation&&<HousePanel house={house} total={nation.length} names={names} gov={gov}/>}
   <div className="aSec"><span className="aTag">First preferences</span>
    <div className="aPrim">{Object.entries(live).sort((x,y)=>primary[y[0]]-primary[x[0]]).map(([code,v])=><div key={code} className="aP" style={{'--p':colour(code)} as CSSProperties}><em><Mark code={code}/></em><div className="aT"><u style={{width:(k?v/top*100:0)+'%'}}/><span>{names[code]??code}</span></div><b>{k?v.toFixed(1)+'%':'–'}</b></div>)}</div></div>
   <div className="aSec" aria-live="polite"><span className="aTag">{done?'Last to report':'Results wire'}</span>
    <div className="aWire">{feed.map(({x,i})=>{const l=x.v>=50;return <div key={x.name} style={{'--p':colour(l?'ALP':rival)} as CSSProperties}><time>{clock(i,n).replace(' pm','')}</time><b>{label(x)}</b><em><Mark code={l?'ALP':rival}/> {(l?x.v:100-x.v).toFixed(1)}%</em></div>})}</div></div>
   </div>
  </div>
  
  {settled&&<div className="nAfter">
   <div className="aSec"><span className="aTag">Campaign rating</span><div className="cCard"><div className="cGrade"><div className="cRing"><svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" className="trk"/>{rate.stars>0&&<circle cx="48" cy="48" r="40" className="val" style={{strokeDasharray:(rate.stars/5*251.3).toFixed(1)+' 251.3'}}/>}</svg><b>{rate.grade}</b></div>
     <div><h3>{rate.title}</h3><p>{Math.abs(rate.diff).toFixed(1)} points {rate.diff>=0?'better':'worse'} than an average {seat} campaign.</p></div></div>
    <div className="cPct"><div className="track"><span className="me" style={{left:better+'%'}}/></div><div className="ax"><span>Lost</span><span>Better than {better}% of runs</span><span>Landslide</span></div></div>
    <dl className="cRows"><div><dt>Result</dt><dd>{(a==='ALP'?share:100-share).toFixed(2)}%</dd></div><div><dt>Par</dt><dd>{rate.par.toFixed(1)}%</dd></div><div><dt>vs par</dt><dd className={rate.diff>=0?'up':'down'}>{rate.diff>=0?'+':'−'}{Math.abs(rate.diff).toFixed(2)}</dd></div><div><dt>Booths</dt><dd>{booths.filter(x=>x.v>=50).length}/{n}</dd></div></dl></div></div>
   <div className="aSec"><span className="aTag">Achievements</span><small className="aTagNote">{earned.size?earned.size+' new tonight':'None tonight'} · {log?.owned.size??0} of {achievements.length}</small><div className="cCard">
    <div className="cHex">{achievements.map((x,i)=>{const fresh=log?.fresh.has(x.id),own=log?.owned.has(x.id)
     return <div key={x.id} className={(own?'':'lock')+(fresh?' fresh':'')} style={{'--d':i} as CSSProperties} title={x.detail}><i aria-hidden="true">{own?x.icon:'🔒'}</i><span>{x.name}</span>{fresh&&<em>New</em>}</div>})}</div></div></div>
   {children&&<details className="aFull"><summary><span className="aTag">Full count</span><i aria-hidden="true">▾</i></summary><div className="aFullBody">{children}</div></details>}
   <div className="outcomeActions nActs">{actions}</div>
  </div>}
 </div><canvas ref={fx} className="nFx" aria-hidden="true"/></section>
}

function HousePanel({house,total,names,gov}:{house:House,total:number,names:Record<string,string>,gov:'ALP'|'COA'}){
 const majority=Math.floor(total/2)+1,open=house.n<total
 return <div className="aSec"><span className="aTag">House of Representatives</span>
  <div className={'aHouse'+(open?'':' final')}><Chamber house={house} gov={gov}/>
   <div><div className="aHN"><span style={{color:'#ff9a9d'}}><b>{house.a}</b>{names.ALP??'Labor'}</span><span><b>{house.o}</b>Others</span><span style={{color:'#9ab9ef'}}><b>{house.c}</b>{names.COA??'Coalition'}</span></div>
    <p className={open?'':house.a>=majority?'gA':house.c>=majority?'gC':'gH'}>{open?house.n+' of '+total+' declared · '+majority+' to govern':house.a>=majority?'Labor forms government':house.c>=majority?'Coalition forms government':'Hung parliament'}</p></div></div></div>
}
function best(booths:readonly Booth[]){
 const b=booths.filter(x=>x.kind==='booth').sort((x,y)=>y.v-x.v)[0]
 return b?b.name+' · '+b.v.toFixed(1)+'%':'–'
}
// First preferences drift with the running two-party count and land on the real figures.
function primaryAt(primary:Record<string,number>,final:number,now:number|undefined,rival:string){
 const d=(now??final)-final
 return Object.fromEntries(Object.entries(primary).filter(([,v])=>v>0).map(([c,v])=>[c,Math.max(0,c==='ALP'?v+d*.8:c===rival?v-d*.8:v)]))
}

function burst(cv:HTMLCanvasElement|null){
 if(!cv)return
 const ctx=cv.getContext('2d');if(!ctx)return
 const d=devicePixelRatio||1,W=innerWidth,H=innerHeight
 cv.width=W*d;cv.height=H*d
 const cols=['#f3d58a','#c99a3a','#fff3c8','#e13940']
 let parts=Array.from({length:150},(_,i)=>({x:W/2+(Math.random()-.5)*80,y:H*.4,vx:(Math.random()-.5)*11,vy:-Math.random()*13-3,r:Math.random()*6.3,vr:(Math.random()-.5)*.3,s:5+Math.random()*6,c:cols[i%4],l:1}))
 const step=()=>{ctx.clearRect(0,0,cv.width,cv.height)
  parts.forEach(p=>{p.vy+=.32;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l-=.006;ctx.save();ctx.globalAlpha=Math.max(0,p.l);ctx.translate(p.x*d,p.y*d);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.fillRect(-p.s*d/2,-p.s*d/4,p.s*d,p.s*d/2);ctx.restore()})
  parts=parts.filter(p=>p.l>0&&p.y<H+40);if(parts.length)requestAnimationFrame(step);else ctx.clearRect(0,0,cv.width,cv.height)}
 requestAnimationFrame(step)
}
