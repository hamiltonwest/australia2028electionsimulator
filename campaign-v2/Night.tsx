import {change,clock,zone,type LiveRow} from './broadcast'
import {Comments,Face,LiveStream,type Caption} from './LiveStream'
import {Typical} from './LiveScreens'
import type {Mood} from './chatter'
import './liveResults.css'
import {liveRowsOf} from './liveRows'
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
 const n=booths.length,called_=useMemo(()=>callAt(t),[t])
 const seen=useMemo(()=>{try{return localStorage.getItem(seenKey(seed,seat))==='1'}catch{return false}},[seed,seat])
 const pace=useMemo(()=>animationPace(),[])
 const [k,setK]=useState(()=>seen||pace===0?n:0)
 const [banner,setBanner]=useState(false)
 const [speed,setSpeed]=useState(1)
 const [mapReady,setMapReady]=useState(false),[house,setHouse]=useState<House|null>(null),[calls,setCalls]=useState<string[]>([]),liveRows=useMemo(()=>liveRowsOf(result.rows),[result])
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
  if(k!==called_+1||seen||pace===0)return
  setBanner(true);if(won)burst(fx.current)
  window.setTimeout(()=>setBanner(false),2600*pace/speed)
 },[k])

 const now=k?t[k-1]:undefined
 const labor=done?mine:now?.tpp
 const live=primaryAt(primary,mine,labor,rival,me)
 const winName=names[won?me:rival]??'Labor'
 const plural=(c:string)=>c==='LIB'||c==='NAT'||c==='GRN'
 const verdict=won?(side==='ALP'?'Labor retains ':side==='IND'?(member??'The independent')+' retains ':plural(me)?'The '+(me==='GRN'?'Greens':me==='LIB'?'Liberals':'Nationals')+' retain ':winName+' retains ')+seat:(winName+(plural(rival)?' gain ':' gains ')+seat)
 const better=rate.better
 const stateOf=nation?.find(r=>r.name===seat)?.state

 const final_=out?yours??mine:mine,time=k?clock(k-1,booths):'6:00 pm',at=booths.map((_,i)=>clock(i,booths)),told=useMemo(()=>new Set(calls),[calls]),home=liveRows.find(r=>r.name===seat)
 const called:LiveRow[]=settled?liveRows:liveRows.filter(r=>told.has(r.name)),tally=countHouse(called)
 const retained=home&&change(home.held,home.winner)==='Hold'
 const call:Caption|undefined=k>called_&&home?{key:'call',code:won?me:rival,title:seat,chip:home.state,how:retained?'Retain':'Gain',pair:won?{a:me,b:rival,v:mine}:{a:rival,b:me,v:100-mine},sub:won?(member??'The sitting member')+' returned':(member??'The sitting member')+(out?' misses the final two':' defeated')}:undefined
 const viewer=member??leader??'Anthony Albanese',standsAt=out?0:labor??50,mood:Mood=done?won?'won':'lost':k<3||Math.abs(standsAt-50)<1.5?'close':standsAt>50?'ahead':'behind'
 const local={me,rival,seat,share:labor,k,n,pct:now?.pct??0,booths,ticks:t,times:at,primary:live,names}
 return <section className="deskOutcome night"><WikiStage clock={(k?clock(k-1,booths):'6:00 pm').replace(' pm','')} settled={settled} election={{campaign,result,seed,scenario,side,member,leader,deal,booth:out?undefined:best(booths)}}>
  <LiveStream place={seat} time={time} zone={zone(stateOf)} phase={!done?'count':settled?'done':'nation'} call={call} note={out&&done?(member??'Your candidate')+' missed the final two':undefined} viewer={viewer} mood={mood}
   banner={banner?{small:'Called · '+clock(called_,booths)+' '+zone(stateOf),text:verdict}:undefined} speed={speed} setSpeed={setSpeed} skip={()=>{setBanner(false);setK(n);setNationDone(true)}}
   shown={{rows:liveRows,called,house:tally,final:settled,votes:result.votes,local}}
   map={<NightMap me={me} seat={seat} booths={booths} k={k} rival={rival} names={names} won={won} nation={nation} pace={pace/speed} phase={!done?(k||mapReady?'count':'wait'):settled?'settled':'nation'} onReady={()=>setMapReady(true)} onHouse={setHouse} onCalls={setCalls} onNation={()=>setNationDone(true)}/>}
   results={<div className="lvAfter">
   <header className="rsHero" data-won={won}><Face name={viewer}/><div><h2>{won?viewer+(retained?' holds ':' wins ')+seat:viewer+(retained===false&&!won?' loses ':' misses out in ')+seat}</h2><p>{out?'Missed the final two':final_.toFixed(2)+'% after preferences'} against {names[rival]??'their rival'}</p></div><b>{won?'Won':'Lost'}</b></header>
   {readyToPay&&<Rewards candidateId={candidateId} leaderId={leaderId} id={['seat',seat,scenario,seed].join('/')} practice={practice} won={won} goal={goal===undefined?won:reached} label={goal===undefined?'Seat retained':'Margin goal'}/>}
   <section className="rsCard rsStats"><h3>{rate.diff>=1?'A better night than usual':rate.diff>-1?'About what a campaign here usually gets':'A tougher night than usual'}</h3>
    <p>Your vote finished {Math.abs(rate.diff).toFixed(1)} points {rate.diff>=0?'above':'below'} a typical {seat} campaign.</p>
    <dl><div><dt>Final Vote</dt><dd>{final_.toFixed(1)}%</dd><small className={rate.diff>=0?'up':'down'}>{rate.diff>=0?'▲':'▼'} {Math.abs(rate.diff).toFixed(1)}</small></div><div><dt>Booths Won</dt><dd>{out?0:booths.filter(x=>x.v>=50).length}</dd><small>of {n}</small></div><div><dt>Grade</dt><dd>{rate.grade}</dd><small>{rate.title}</small></div></dl>
    <Typical ticks={t} par={rate.par} mine={!out}/>
    <div className="rsRank"><span>Better than <b>{better}%</b> of {seat} campaigns</span><i aria-hidden="true"><u style={{width:better+'%'}}/></i></div>
    {goal!==undefined&&<p className={'rsGoal'+(reached?' hit':'')}>{reached?'✓ ':''}Margin goal of {goal}% {reached?'reached':'missed by '+(goal-final_).toFixed(1)+' points'}</p>}</section>
   <div className="aSec"><span className="aTag">Achievements</span><small className="aTagNote">{earned.size?earned.size+' new tonight':'None tonight'} · {log?.owned.size??0} of {achievements.length}</small><div className="cCard">
    <div className="cHex">{achievements.map((x,i)=>{const fresh=log?.fresh.has(x.id),own=log?.owned.has(x.id)
     return <div key={x.id} className={(own?'':'lock')+(fresh?' fresh':'')} style={{'--d':i} as CSSProperties} title={x.detail}><i aria-hidden="true">{own?x.icon:'🔒'}</i><span>{x.name}</span>{fresh&&<em>New</em>}</div>})}</div></div></div>
   {children&&<details className="aFull"><summary><span className="aTag">Full Count</span><i aria-hidden="true">▾</i></summary><div className="aFullBody">{children}</div></details>}
   <Comments name={viewer} place={seat} mood={mood} seed={seed}/>
   <div className="outcomeActions nActs">{actions}</div>
  </div>}/></WikiStage><canvas ref={fx} className="nFx" aria-hidden="true"/></section>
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
