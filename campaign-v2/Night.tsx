// Election night (beta): live count, booth map, call, campaign rating and achievements.
import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {official} from './partyColours'
import {animationPace} from './motion'
import {achievementLog,achievements,callAt,clock,earnedTonight,nightBooths,rating,ticks,type Booth} from './night'
import {areasOf} from './areas'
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
   <SeatMap seat={seat} booths={booths} k={k} rival={rival}/>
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

// Draft A: the real seat from its campaign areas. A fisheye lens centred on the busiest booths
// gives the town room without bending the map into straight lines.
const VW=340,VH=310
function lens(seat:string,booths:readonly Booth[]){
 const data=areasOf(seat)
 const pts=[...(data?.areas.flatMap(a=>a.shape.flat())??[]),...booths.filter(b=>b.at).map(b=>b.at!)]
 const lat=pts.reduce((s,p)=>s+p[0],0)/pts.length,k=Math.cos(lat*Math.PI/180)
 const flat=([la,ln]:[number,number]|number[])=>[ln*k,-la] as [number,number]
 const town=booths.filter(b=>b.kind==='booth'&&b.at).map(b=>flat(b.at!))
 const cx=town.reduce((s,p)=>s+p[0],0)/town.length,cy=town.reduce((s,p)=>s+p[1],0)/town.length
 const raw=pts.map(flat),R=Math.max(...raw.map(p=>Math.hypot(p[0]-cx,p[1]-cy)))||1,d=1.8
 const eye=([x,y]:[number,number])=>{const dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy)/R;if(!r)return [x,y] as [number,number];const f=(1+d)*r/(1+d*r)/r;return [cx+dx*f,cy+dy*f] as [number,number]}
 // Fit the polling places, not the whole seat: empty paddocks can run off the edge.
 const all=booths.filter(b=>b.at).map(b=>eye(flat(b.at!))),x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1]))
 const pad=26,sc=Math.min((VW-2*pad)/(x1-x0||1),(VH-2*pad)/(y1-y0||1)),ox=(VW-(x1-x0)*sc)/2,oy=(VH-(y1-y0)*sc)/2
 return (p:[number,number]|number[])=>{const [x,y]=eye(flat(p));return [ox+(x-x0)*sc,oy+(y-y0)*sc] as [number,number]}
}
function SeatMap({seat,booths,k,rival}:{seat:string,booths:readonly Booth[],k:number,rival:string}){
 const [tip,setTip]=useState<number|null>(null)
 const data=areasOf(seat)
 const P=useMemo(()=>lens(seat,booths),[seat,booths])
 const shapes=useMemo(()=>data?.areas.map(a=>a.shape.map(r=>'M'+r.map(p=>P(p).map(v=>v.toFixed(1)).join(',')).join('L')+'Z').join(''))??[],[P])
 // Area names, largest first, skipping any that would sit on top of another.
 const labels=useMemo(()=>{const out:{name:string,x:number,y:number}[]=[];(data?.areas??[]).map(a=>({a,p:P(a.label)})).sort((x,y)=>y.a.share-x.a.share).forEach(({a,p})=>{if(out.every(o=>Math.abs(o.x-p[0])>a.name.length*3.6+o.name.length*3.6||Math.abs(o.y-p[1])>14))out.push({name:a.name,x:p[0],y:p[1]})});return out},[P])
 const tally=(data?.areas??[]).map(()=>({w:0,s:0}))
 booths.slice(0,k).forEach(b=>{if(b.kind==='booth'&&b.area!==undefined&&tally[b.area]){tally[b.area].w+=b.w;tally[b.area].s+=b.w*b.v}})
 const fill=(v:number,soft:number,base:string)=>{const d=Math.min(1,Math.abs(v-50)/14);return `color-mix(in srgb, ${colour(v>=50?'ALP':rival)} ${soft+d*42}%, ${base})`}
 const extra=booths.map((b,i)=>[b,i] as const).filter(([b])=>b.kind!=='booth')
 return <div className="nMap nSeatMap" onClick={e=>{const el=(e.target as Element).closest('[data-i]') as HTMLElement|SVGElement|null;const i=el?Number(el.getAttribute('data-i')):-1;setTip(i>=0&&i<k?i:null)}}>
  <svg viewBox={`0 0 ${VW} ${VH}`} role="img" aria-label={seat+' polling places'}>
   <g className="nAreas">{shapes.map((d,i)=><path key={i} d={d} style={{fill:tally[i]?.w?fill(tally[i].s/tally[i].w,16,'#f1e8d0'):undefined}}/>)}</g>
   <g className="nLabels" aria-hidden="true">{labels.map(l=><text key={l.name} x={l.x} y={l.y} textAnchor="middle">{l.name}</text>)}</g>
   <g className="nPins">{booths.map((b,i)=>{if(b.kind!=='booth'||!b.at)return null;const [x,y]=P(b.at),on=i<k,r=3.6+Math.sqrt(b.w)*1.4
    if(!on)return <circle key={b.name} cx={x} cy={y} r={2.2} className="nTodo"/>
    return <g key={b.name} data-i={i} className={'nPin2'+(i===k-1?' last':'')} style={{'--fill':fill(b.v,40,'#f3ead3')} as CSSProperties}>
     {i===k-1&&<circle cx={x} cy={y} r={r} className="nRipple" style={{stroke:colour(b.v>=50?'ALP':rival)}}/>}
     <path d={`M${x.toFixed(1)},${y.toFixed(1)}l${(-r*.78).toFixed(1)},${(-r*1.55).toFixed(1)}a${r.toFixed(1)},${r.toFixed(1)} 0 1 1 ${(r*1.56).toFixed(1)},0z`}/>
     <circle cx={x} cy={y-r*1.85} r={r*.36}/><circle cx={x} cy={y-r*1.3} r={r*1.9} className="nHit"/></g>})}</g>
  </svg>
  <div className="nChips">{extra.map(([b,i])=><button type="button" key={b.name} data-i={i} className={i<k?'on':''} style={i<k?{'--fill':fill(b.v,50,'#f3ead3')} as CSSProperties:undefined}>{b.kind==='postal'?'Postals':b.name.replace(' Pre-Poll','')}<small>{b.kind==='postal'?'votes':'pre-poll'}</small></button>)}</div>
  {tip!==null&&<div className="nTip2" role="status"><b>{label(booths[tip])}</b> · Labor {booths[tip].v.toFixed(1)}% · {names2(rival)} {(100-booths[tip].v).toFixed(1)}%</div>}
 </div>
}
const names2=(code:string)=>({COA:'Coalition',LIB:'Liberal',LNP:'LNP',GRN:'Greens',IND:'Independent',ON:'One Nation'} as Record<string,string>)[code]??code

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
