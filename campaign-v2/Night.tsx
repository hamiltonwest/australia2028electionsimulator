// Election night (beta): live count, booth map, call, campaign rating and achievements.
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {official} from './partyColours'
import {animationPace} from './motion'
import {achievementLog,achievements,callAt,clock,earnedTonight,nightBooths,rating,ticks,type Booth} from './night'
import './night.css'

type Props={seat:string,seed:number,names:Record<string,string>,primary:Record<string,number>,pair:[string,string],share:number,won:boolean,
 standing?:readonly number[],member?:string,onCount?:(c:{tpp:number,pct:number}|null)=>void,actions:ReactNode,children?:ReactNode}

const colour=(code:string)=>official[code]??official.OTH
const label=(b:Booth)=>b.kind==='postal'?'Postal votes':b.name
const seenKey=(seed:number,seat:string)=>'campaign_v2_night_'+seat+'_'+seed

export function Night({seat,seed,names,primary,pair,share,won,standing,member,onCount,actions,children}:Props){
 // pair[0] is Labor when Labor made the final two; share is pair[0]'s share.
 const [a,b]=pair
 const booths=useMemo(()=>nightBooths(seat,seed,a==='ALP'?share:100-share,standing),[seat,seed,share,a])
 const t=useMemo(()=>ticks(booths),[booths])
 const n=booths.length,called=useMemo(()=>callAt(t),[t])
 const seen=useMemo(()=>{try{return localStorage.getItem(seenKey(seed,seat))==='1'}catch{return false}},[seed,seat])
 const pace=useMemo(()=>animationPace(),[])
 const [k,setK]=useState(()=>seen||pace===0?n:0)
 const [banner,setBanner]=useState(false)
 const done=k>=n
 const rival=a==='ALP'?b:a
 const rate=useMemo(()=>rating(seat,a==='ALP'?share:100-share,won),[seat,share,won,a])
 const earned=useMemo(()=>earnedTonight({share:a==='ALP'?share:100-share,won,booths,t,primary,rival,diff:rate.diff}),[booths])
 const log=useMemo(()=>done?achievementLog(typeof localStorage==='undefined'?undefined:localStorage,seed,seat,earned):undefined,[done])
 const fx=useRef<HTMLCanvasElement>(null)

 useEffect(()=>{
  if(done){try{localStorage.setItem(seenKey(seed,seat),'1')}catch{};return}
  const id=setTimeout(()=>setK(x=>x+1),k===0?700*pace:Math.max(120,340*pace))
  return ()=>clearTimeout(id)
 },[k,done])
 // The top bar follows the count until the last booth is in, so it never gives the result away.
 useEffect(()=>{onCount?.(done?null:k?{tpp:t[k-1].tpp,pct:t[k-1].pct}:{tpp:50,pct:0})},[k,done])
 useEffect(()=>()=>onCount?.(null),[])
 useEffect(()=>{
  if(k!==called+1||seen||pace===0)return
  setBanner(true);if(won)burst(fx.current)
  const id=setTimeout(()=>setBanner(false),2600*pace);return ()=>clearTimeout(id)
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

 return <section className="deskOutcome night"><div className={'nightRoll'+(done?' nDone':'')}>
  <div className="nTv"><div className="nLines" aria-hidden="true"/>
   <div className="nTop"><span className={'nLive'+(done?' off':'')}><i/>{done?'Final · ':'Live · '}{seat}</span>
    <div className="nCount"><div className="nRing" aria-label={Math.round(now?.pct??0)+'% counted'}><svg width="52" height="52" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="23" className="track"/><circle cx="28" cy="28" r="23" className="fill" style={{strokeDashoffset:144.5*(1-(now?.pct??0)/100)}}/></svg><b>{Math.round(now?.pct??0)}%</b></div><small>counted</small></div>
    <div className="nClock"><span>{k?clock(k-1,n):'6:00 pm'}</span><small>Sat 29 April</small></div></div>
   <div className="nSeat"><small className="nK">Two-party preferred</small><h2>{seat}</h2>
    <div className="nDuel">
     <div className={'nSide left'+(lead===true?' lead':'')} style={{'--p':colour('ALP')} as CSSProperties}><small>{names.ALP??'Labor'}</small><b>{labor===undefined?'–':labor.toFixed(2)+'%'}</b><span>{member??'Labor candidate'}</span></div>
     <div className={'nSide right'+(lead===false?' lead':'')} style={{'--p':colour(rival)} as CSSProperties}><small>{names[rival]??rival}</small><b>{labor===undefined?'–':(100-labor).toFixed(2)+'%'}</b><span>{names[rival]??rival} candidate</span></div></div>
    <div className="nTug" style={{'--r':colour(rival)} as CSSProperties}><i style={{width:(labor??50)+'%'}}/></div>
    <div className="nTugL"><span>{names.ALP??'Labor'}</span><span>50%</span><span>{names[rival]??rival}</span></div></div>
   <BoothMap booths={booths} k={k} rival={rival}/>
   <div className="nPrim"><small className="nK">First preferences</small>
    {Object.entries(live).sort((x,y)=>primary[y[0]]-primary[x[0]]).map(([code,v])=><div key={code} className="nPr"><span>{names[code]??code}</span><i><u style={{width:(k?v/top*100:0)+'%',background:colour(code)}}/></i><b>{k?v.toFixed(2)+'%':'–'}</b></div>)}</div>
   <div className="nFeed" aria-live="polite"><small className="nK">{done?'Last to report':'Booths reporting'}</small>
    {feed.map(({x,i})=>{const l=x.v>=50;return <div key={x.name} className="nRep"><time>{clock(i,n)}</time><span>{label(x)}</span><b style={{'--p':colour(l?'ALP':rival)} as CSSProperties}>{names[l?'ALP':rival]} {(l?x.v:100-x.v).toFixed(1)}%</b></div>})}</div>
   <div className={'nCall'+(banner?' in':'')} aria-hidden={!banner}><small>Called · {clock(called,n)}</small><b>{verdict}</b></div>
   <div className="nTicker" aria-hidden="true"><span>Count centre · {seat}: {won?'Labor ahead after preferences':names[rival]+' ahead after preferences'} · {booths.filter(x=>x.v>=50).length} of {n} polling places favour Labor · Postal votes counted last · {names[rival]} second on two-party preferred · </span></div>
  </div>
  {!done&&<button type="button" className="nSkip" onClick={()=>{setBanner(false);setK(n)}}>Skip to result ›</button>}
  {done&&<div className="nAfter">
   <div className="nCard nGrade"><div className={'nMedal g'+rate.grade}><i aria-hidden="true"/><b>{rate.grade}</b></div>
    <div><small className="nK">Campaign rating</small><h3>{rate.title}</h3>
     <div className="nStars" aria-label={rate.stars+' of 5 stars'}>{[0,1,2,3,4].map(s=><span key={s} className={s<rate.stars?'on':''} style={{'--d':s} as CSSProperties}>★</span>)}</div>
     <p>{Math.abs(rate.diff).toFixed(1)} points {rate.diff>=0?'better':'worse'} than an average {seat} campaign.</p></div></div>
   <div className="nCard nRank"><small className="nK">How you compare</small><p><strong>Better than {better}%</strong> of {seat} campaigns</p>
    <div className="nHist" aria-hidden="true">{rate.bins.map((x,i)=><i key={i} className={i===rate.you?'you':x.at<50?'lose':''} style={{height:Math.max(6,x.h*100)+'%','--d':i} as CSSProperties}/>)}</div>
    <div className="nAxis"><span>{rate.spread[0].toFixed(0)}%</span><span>50%</span><span>{rate.spread[1].toFixed(0)}%</span></div>
    <dl className="nRows"><div><dt>Two-party result</dt><dd>{(a==='ALP'?share:100-share).toFixed(2)}%</dd></div><div><dt>Par for {seat}</dt><dd>{rate.par.toFixed(1)}%</dd></div>
     <div><dt>Against par</dt><dd className={rate.diff>=0?'up':'down'}>{rate.diff>=0?'+':'−'}{Math.abs(rate.diff).toFixed(2)}</dd></div>
     <div><dt>Polling places won</dt><dd>{booths.filter(x=>x.v>=50).length} of {n}</dd></div>
     <div><dt>Best booth</dt><dd>{best(booths)}</dd></div></dl></div>
   <div className="nCork"><h4>Achievements</h4><p>{earned.size?earned.size+' earned tonight':'None tonight'} · {log?.owned.size??0} of {achievements.length} overall</p>
    <div className="nPins">{achievements.map((x,i)=>{const fresh=log?.fresh.has(x.id),own=log?.owned.has(x.id)
     return <div key={x.id} className={'nPin'+(own?'':' lock')+(fresh?' fresh':'')} style={{'--r':[-.8,.6,-.5,.8,-.6,.5,-.8,.6][i]+'deg','--d':i} as CSSProperties}><span className="nPinIcon" aria-hidden="true">{own?x.icon:'🔒'}</span><span className="nPinText"><b>{x.name}</b><span>{x.detail}</span>{fresh&&<em>New</em>}</span></div>})}</div></div>
   {children&&<details className="nCard nFull"><summary>Full count</summary>{children}</details>}
   <div className="outcomeActions nActs">{actions}</div>
  </div>}
 </div><canvas ref={fx} className="nFx" aria-hidden="true"/></section>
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

function BoothMap({booths,k,rival}:{booths:readonly Booth[],k:number,rival:string}){
 const box=useRef<HTMLDivElement>(null)
 const [w,setW]=useState(360)
 const [tip,setTip]=useState<number|null>(null)
 useLayoutEffect(()=>{const el=box.current;if(!el)return;const o=new ResizeObserver(()=>setW(el.clientWidth||360));o.observe(el);setW(el.clientWidth||360);return ()=>o.disconnect()},[])
 const H=300,strip=66,MH=H-strip
 const pos=useMemo(()=>{
  const geo=booths.filter(b=>b.kind==='booth'&&b.at)
  const la=geo.map(b=>b.at![0]),ln=geo.map(b=>b.at![1])
  const la0=Math.min(...la),la1=Math.max(...la),ln0=Math.min(...ln),ln1=Math.max(...ln)
  // Half true position, half rank, so outlying booths don't squeeze the suburbs into a corner.
  const rank=(v:number,all:number[])=>all.filter(x=>x<v).length/Math.max(1,all.length-1)
  const fx=(b:Booth)=>.5*(b.at![1]-ln0)/(ln1-ln0||1)+.5*rank(b.at![1],ln),fy=(b:Booth)=>.5*(la1-b.at![0])/(la1-la0||1)+.5*(1-rank(b.at![0],la))
  const xy:([number,number]|null)[]=booths.map(b=>b.kind==='booth'&&b.at?[24+fx(b)*(w-48),22+fy(b)*(MH-34)]:null)
  const gap=Math.min(36,Math.sqrt(w*MH/Math.max(1,geo.length))*.78)
  for(let it=0;it<240;it++)for(let i=0;i<xy.length;i++){const p=xy[i];if(!p)continue
   for(let j=i+1;j<xy.length;j++){const q=xy[j];if(!q)continue;const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||.1;if(d<gap){const f=(gap-d)/2/d;p[0]-=dx*f;p[1]-=dy*f;q[0]+=dx*f;q[1]+=dy*f}}
   p[0]=Math.max(20,Math.min(w-20,p[0]));p[1]=Math.max(20,Math.min(MH-12,p[1]))}
  const extra=booths.map((b,i)=>b.kind==='booth'?-1:i).filter(i=>i>=0)
  extra.forEach((i,j)=>xy[i]=[w/2+(j-(extra.length-1)/2)*Math.min(96,(w-40)/extra.length),H-strip/2+6])
  return {xy,size:Math.max(22,gap*.92),labels:extra.length<=4}
 },[booths,w])
 return <div className="nMap" ref={box} style={{'--hex':pos.size+'px'} as CSSProperties} onClick={e=>{const el=(e.target as HTMLElement).closest('[data-i]') as HTMLElement|null;setTip(el&&Number(el.dataset.i)<k?Number(el.dataset.i):null)}}>
  <div className="nStrip" aria-hidden="true"><small>Pre-poll and postal votes</small></div>
  {booths.map((b,i)=>{const p=pos.xy[i]!,on=i<k,l=b.v>=50,strength=Math.min(1,Math.abs(b.v-50)/16)
   return <button type="button" key={b.name} data-i={i} className={'nHex'+(b.kind==='booth'||!pos.labels?'':' big')+(on?' on':'')+(i===k-1?' last':'')} aria-label={label(b)+(on?(' · Labor '+b.v.toFixed(1)+'%'):' · not yet counted')}
    style={{left:p[0],top:p[1],'--fill':on?`color-mix(in srgb, ${colour(l?'ALP':rival)} ${35+strength*65}%, #f3ead3)`:undefined} as CSSProperties}>
    {b.kind!=='booth'&&pos.labels&&<span>{b.kind==='postal'?'Postals':b.name.replace(' Pre-Poll','')}</span>}</button>})}
  {tip!==null&&pos.xy[tip]&&<div className="nTip" style={{left:Math.max(90,Math.min(w-90,pos.xy[tip]![0])),top:pos.xy[tip]![1]-16}}><b>{label(booths[tip])}</b><br/>Labor {booths[tip].v.toFixed(1)}% · {(100-booths[tip].v).toFixed(1)}%</div>}
 </div>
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
