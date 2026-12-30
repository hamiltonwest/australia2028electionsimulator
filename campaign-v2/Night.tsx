import {change,clock,zone} from './broadcast'
import {Rewards} from './collection/Rewards'
import {WikiStage,type Election} from './WikiStage'
// Election night (beta): live count, booth map, call, campaign rating and achievements.
import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {official,partyNames,seatParty} from './partyColours'
import {seats} from './data'
import {animationPace} from './motion'
import {marginGoal,achievementLog,achievements,callAt,earnedTonight,nightBooths,rating,ticks,type Booth} from './night'
import {Chamber,NightMap,FIRST,countHouse,type House} from './NightMap'
import {Mark} from './Mark'
import {ballotParty,type Side} from './sides'
import './night.css'

type Props={campaign?:Election['campaign'],candidateId?:string,leaderId?:string,readyToPay:boolean,practice?:boolean,deal?:string,result:Election["result"],leader?:string,side?:Side,seat:string,scenario:string,seed:number,names:Record<string,string>,primary:Record<string,number>,pair:[string,string],share:number,yours?:number,won:boolean,
 standing?:readonly number[],member?:string,nation?:{name:string,winner:string,state:string}[],onCount?:(c:{tpp:number,pct:number,house?:House|null}|null)=>void,actions:ReactNode,children?:ReactNode}

const colour=(code:string)=>official[code]??official.OTH
const label=(b:Booth)=>b.kind==='postal'?'Postal Votes':b.name
const seenKey=(seed:number,seat:string)=>'campaign_v2_night_'+seat+'_'+seed

export function Night({campaign,candidateId,leaderId,readyToPay,practice,deal,result,leader,side='ALP',seat,scenario,seed,names:given,primary:votes,pair:final,share,yours,won,standing,member,nation:rooms,onCount,actions,children}:Props){
 // The Coalition stands as one of its member parties in each seat: Liberal in Corio, the LNP in Dickson, Nationals in Mallee.
 const own=(code:string,name=seat)=>code==='COA'?seatParty(code,{name,state:rooms?.find(r=>r.name===name)?.state??''},seats):code
 const pair=useMemo(()=>final.map(c=>own(c)) as [string,string],[final[0],final[1],rooms,seat])
 const names:Record<string,string>=useMemo(()=>({...given,...(given.KAP?{KAP:partyNames.KAP}:{}),...(given.IND?{IND:partyNames.IND}:{}),[own('COA')]:partyNames[own('COA')]}),[given,rooms,seat])
 const primary=useMemo(()=>Object.fromEntries(Object.entries(votes).map(([c,v])=>[own(c),v])),[votes,rooms,seat])
 const nation=useMemo(()=>rooms?.map(r=>({...r,winner:own(r.winner,r.name)})),[rooms])
 // When the player's party misses the final two, the count shows the two that made it and says so.
 // pair[0] is the player's party when it made the final two; share is pair[0]'s share.
 const [a,b]=pair,out=!pair.includes(own(side)),me=out?b:own(side),mine=a===me?share:100-share
 const booths=useMemo(()=>nightBooths(seat,seed,mine,standing),[seat,seed,share,a])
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
 const rival=a===me?b:a
 const rate=useMemo(()=>rating(seat,out?yours??mine:mine,won,scenario),[seat,share,won,a,scenario])
 const goal=marginGoal(seat,scenario),reached=goal!==undefined&&won&&mine>=goal
 const earned=useMemo(()=>earnedTonight({share:mine,won,booths,t,primary,rival,me,goal,diff:rate.diff}),[booths])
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
 useEffect(()=>{onCount?.(settled?null:done?{tpp:t[n-1].tpp,pct:100,house}:k?{tpp:t[k-1].tpp,pct:t[k-1].pct}:{tpp:50,pct:0})},[k,done,settled,done?house:null])
 useEffect(()=>()=>onCount?.(null),[])
 useEffect(()=>{
  if(k!==called+1||seen||pace===0)return
  setBanner(true);if(won)burst(fx.current)
  window.setTimeout(()=>setBanner(false),2600*pace/speed)
 },[k])

 const now=k?t[k-1]:undefined
 const labor=done?mine:now?.tpp
 const lead=labor===undefined?undefined:labor>=50
 const live=primaryAt(primary,mine,labor,rival,me)
 const top=Math.max(...Object.values(live))
 const feed=booths.slice(Math.max(0,k-4),k).map((x,i)=>({x,i:Math.max(0,k-4)+i})).reverse()
 const winName=names[won?me:rival]??'Labor'
 const plural=(c:string)=>c==='LIB'||c==='NAT'||c==='GRN'
 const verdict=won?(side==='ALP'?'Labor retains ':side==='IND'?(member??'The independent')+' retains ':plural(me)?'The '+(me==='GRN'?'Greens':me==='LIB'?'Liberals':'Nationals')+' retain ':winName+' retains ')+seat:(winName+(plural(rival)?' gain ':' gains ')+seat)
 const better=rate.better
 const gov=useMemo(()=>{const h=countHouse(nation??[]);return h.c>h.a?'COA' as const:'ALP' as const},[nation])
 const stateOf=nation?.find(r=>r.name===seat)?.state
 const swing=k>1?t[k-1].tpp-t[k-2].tpp:0

 return <section className="deskOutcome night"><WikiStage clock={(k?clock(k-1,booths):'6:00 pm').replace(' pm','')} settled={settled} election={{campaign,result,seed,scenario,side,member,leader,deal,booth:out?undefined:best(booths)}}><div className={'nightRoll'+(done?' nDone':'')}>
  <div className="nTv">
   <div className="nHead">
   <div className="aTop"><span className={'aLive'+(done?' off':'')}>{done?'Final':'Live'}</span>
    <span className="aSeat">{seat}<small>{[stateOf,(partyNames[ballotParty(seat)]??ballotParty(seat))+' held'].filter(Boolean).join(' · ')}</small></span>
    <span className="aClock">{k?clock(k-1,booths):'6:00 pm'}<small>{zone(stateOf)} · Sat 29 April</small></span></div>
   <div className="aProg" aria-label={Math.round(now?.pct??0)+'% of tonight’s count'}><i style={{width:(now?.pct??0)+'%'}}/></div>
   <div className="aProgL"><span>{Math.round(now?.pct??0)}% of tonight’s count</span><span>{k} of {n} polling places</span></div>
   <div className="aScore">
    {[[me,labor,out?(names[me]??me)+' candidate':member??'Your candidate'],[rival,labor===undefined?undefined:100-labor,(names[rival]??rival)+' candidate']].map(([code,v,who],r)=>{const up=r===0?swing:-swing,l=lead===undefined?false:r===0?lead:!lead
     return <div key={code as string} className={'aRow'+(l?' lead':'')} style={{'--p':colour(code as string)} as CSSProperties}><i/><b>{names[code as string]??code}<small>{who as string}</small></b>
      {!done&&k>1&&Math.abs(up)>=.005?<span className={'aSw'+(up>0?' up':' down')}>{up>0?'▲':'▼'} {Math.abs(up).toFixed(2)}</span>:<span/>}
      <span className="aPct">{v===undefined?'–':(v as number).toFixed(2)+'%'}</span></div>})}
    <div className="aBar" style={{'--r':colour(rival)} as CSSProperties}><span style={{width:(labor??50)+'%',background:colour(me)}}/></div>
    {out&&done&&<p className="aOut">{member??'Your candidate'} missed the final two.</p>}</div>
   {!settled&&<div className="nControls" role="group" aria-label="Count Speed">{[1,2,4].map(x=><button key={x} type="button" aria-pressed={speed===x} onClick={()=>setSpeed(x)}>{x}×</button>)}
   <button type="button" className="nSkipBtn" onClick={()=>{setBanner(false);setK(n);setNationDone(true)}}>Skip ›</button></div>}
   </div>
   <div className="nStage">
    <NightMap me={me} seat={seat} booths={booths} k={k} rival={rival} names={names} won={won} nation={nation} pace={pace/speed} phase={!done?(k||mapReady?'count':'wait'):settled?'settled':'nation'} onReady={()=>setMapReady(true)} onHouse={setHouse} onNation={()=>setNationDone(true)}/>
    <div className={'nCall'+(banner?' in':'')} aria-hidden={!banner}><small>Called · {clock(called,booths)} {zone(stateOf)}</small><b>{verdict}</b></div>
   </div>
   <div className="nBody">
   {house&&nation&&<HousePanel house={house} total={nation.length} names={names} gov={gov}/>}
   <div className="aSec"><span className="aTag">First Preferences</span>
    <div className="aPrim">{Object.entries(live).sort((x,y)=>primary[y[0]]-primary[x[0]]).map(([code,v])=><div key={code} className="aP" style={{'--p':colour(code)} as CSSProperties}><em><Mark code={code}/></em><div className="aT"><u style={{width:(k?v/top*100:0)+'%'}}/><span>{names[code]??code}</span></div><b>{k?v.toFixed(1)+'%':'–'}</b></div>)}</div></div>
   <div className="aSec" aria-live="polite"><span className="aTag">{done?'Last to Report':'Latest Booths'}</span>
    <div className="aWire">{feed.map(({x,i})=>{const l=x.v>=50;return <div key={x.name} style={{'--p':colour(l?me:rival)} as CSSProperties}><time>{clock(i,booths).replace(' pm','')}</time><b>{label(x)}</b><em><Mark code={l?me:rival}/> {(l?x.v:100-x.v).toFixed(1)}%</em></div>})}</div></div>
   </div>
  </div>
  
  {settled&&<div className="nAfter">
   {readyToPay&&<Rewards candidateId={candidateId} leaderId={leaderId} id={['seat',seat,scenario,seed].join('/')} practice={practice} won={won} goal={goal===undefined?won:reached} label={goal===undefined?'Seat retained':'Margin goal'}/>}
   <div className="aSec"><span className="aTag">Campaign Rating</span><div className="cCard"><div className="cGrade"><div className="cRing"><svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" className="trk"/>{rate.stars>0&&<circle cx="48" cy="48" r="40" className="val" style={{strokeDasharray:(rate.stars/5*251.3).toFixed(1)+' 251.3'}}/>}</svg><b>{rate.grade}</b></div>
     <div><h3>{rate.title}</h3><p>{Math.abs(rate.diff).toFixed(1)} points {rate.diff>=0?'better':'worse'} than an average {seat} campaign.</p></div></div>
    <div className="cPct"><div className="track"><span className="me" style={{left:better+'%'}}/></div><div className="ax"><span>Lost</span><span>Better than {better}% of runs</span><span>Landslide</span></div></div>
    <dl className="cRows"><div><dt>Result</dt><dd>{(out?yours??mine:mine).toFixed(2)}%</dd></div><div><dt>Par</dt><dd>{rate.par.toFixed(1)}%</dd></div><div><dt>vs par</dt><dd className={rate.diff>=0?'up':'down'}>{rate.diff>=0?'+':'−'}{Math.abs(rate.diff).toFixed(2)}</dd></div><div><dt>Booths</dt><dd>{out?0:booths.filter(x=>x.v>=50).length}/{n}</dd></div></dl>
    {goal!==undefined&&<p className={'cGoal'+(reached?' hit':'')}>Margin goal {goal}% · {reached?'reached':'missed by '+(goal-(out?yours??mine:mine)).toFixed(1)+' points'}</p>}</div></div>
   <div className="aSec"><span className="aTag">Achievements</span><small className="aTagNote">{earned.size?earned.size+' new tonight':'None tonight'} · {log?.owned.size??0} of {achievements.length}</small><div className="cCard">
    <div className="cHex">{achievements.map((x,i)=>{const fresh=log?.fresh.has(x.id),own=log?.owned.has(x.id)
     return <div key={x.id} className={(own?'':'lock')+(fresh?' fresh':'')} style={{'--d':i} as CSSProperties} title={x.detail}><i aria-hidden="true">{own?x.icon:'🔒'}</i><span>{x.name}</span>{fresh&&<em>New</em>}</div>})}</div></div></div>
   {children&&<details className="aFull"><summary><span className="aTag">Full Count</span><i aria-hidden="true">▾</i></summary><div className="aFullBody">{children}</div></details>}
   <div className="outcomeActions nActs">{actions}</div>
  </div>}
 </div></WikiStage><canvas ref={fx} className="nFx" aria-hidden="true"/></section>
}

export function HousePanel({house,total,names,gov}:{house:House,total:number,names:Record<string,string>,gov:'ALP'|'COA'}){
 const majority=Math.floor(total/2)+1,open=house.n<total
 return <div className="aSec"><span className="aTag">House of Representatives</span>
  <div className={'aHouse'+(open?'':' final')}><Chamber house={house} gov={gov}/>
   <div><div className="aHN"><span style={{'--p':colour('ALP')} as CSSProperties}><b>{house.a}</b>ALP</span><span style={{'--p':colour('COA')} as CSSProperties}><b>{house.c}</b>L/NP</span><span style={{'--p':'#8c96a3'} as CSSProperties}><b>{house.o}</b>Others</span><span className="aDoubt"><b>{total-house.n}</b>In Doubt</span></div>
    <p className={open?'':house.a>=majority?'gA':house.c>=majority?'gC':'gH'}>{open?house.n+' of '+total+' called':house.a>=majority?'Labor Majority':house.c>=majority?'Coalition Majority':'Hung Parliament'}<em>{majority} to win</em></p></div></div></div>
}
function best(booths:readonly Booth[]){
 const b=booths.filter(x=>x.kind==='booth').sort((x,y)=>y.v-x.v)[0]
 return b?b.name+' · '+b.v.toFixed(1)+'%':'–'
}
// First preferences drift with the running two-party count and land on the real figures.
function primaryAt(primary:Record<string,number>,final:number,now:number|undefined,rival:string,me:string){
 const d=(now??final)-final
 return Object.fromEntries(Object.entries(primary).filter(([,v])=>v>0).map(([c,v])=>[c,Math.max(0,c===me?v+d*.8:c===rival?v-d*.8:v)]))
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
