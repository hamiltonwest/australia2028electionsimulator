// The front page, the morning after. It lies on your desk, and any part of it can be read up close.
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {settle,tally,type Room} from '../partyRoom'
import {last,signed} from '../partyRoomParts'
import {challengers} from '../nationalLeaders'
import {art,Bar,ballotDay,dayAfter} from './Hall'
import {photoOf} from './photos'
/** Parts of the page, in its own units: left, top, width, height. */
const parts={photo:['the front page story',30,24,1040,900],lead:['the second story',34,960,672,450],side:['the side column',690,960,386,450]} as const
const count=(n:number)=>['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'][n]??String(n)
type Part=keyof typeof parts
export function Paper({r,next,label}:{r:Room,next:()=>void,label:string}){
 const o=r.over!,won=o.kind==='won',me=r.cast.challenger.name,m=last(me),l=last(r.cast.leader.name),home=challengers[r.cast.challenger.leader].home,[near,look]=useState<Part>(),sheet=useRef<HTMLDivElement>(null),main=useRef<HTMLButtonElement>(null),hi=Math.max(o.yes,o.no),lo=Math.min(o.yes,o.no)
 useLayoutEffect(()=>{
  const f=()=>{const e=sheet.current!,w=innerWidth,h=innerHeight,bar=h<520?46:52,foot=h<520?58:72,room=h-bar-foot
   if(near){const [,x,y,a,b]=parts[near],k=Math.min((w-10)/a,(room-12)/b,1.25);e.style.transform=`translate(${w/2-550-(x+a/2-550)*k}px,${bar+room/2-700-(y+b/2-700)*k}px) scale(${k})`;e.parentElement!.style.height='';return}
   const k=Math.max(Math.min((w-34)/1100,(room-(w<h?112:26))/1545),Math.min(.36,(w-34)/1100)),top=bar+Math.max(8,(room-1545*k-(w<h&&h>600?100:0))/2);e.style.transform=`translate(${w/2-550}px,${top-700+700*k}px) scale(${k}) perspective(4000px) rotateX(14deg) rotate(-1deg)`;e.parentElement!.style.height=Math.max(h,top+1560*k+foot)+'px'}
  f();addEventListener('resize',f);return ()=>removeEventListener('resize',f)},[near])
 useEffect(()=>{scrollTo(0,0)},[]);useEffect(()=>{main.current?.focus({preventScroll:true})},[near])
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape')look(undefined)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[])
 const sum=won?(()=>{const s=settle(r),all=[...s.changes,...s.year],n=(k:'unity'|'support'|'power'|'swing')=>all.reduce((a,c)=>a+(c[k]??0),0);return ([['Unity',n('unity'),0],['Confidence',n('support'),0],['Power',n('power'),0],['Vote',n('swing'),1]] as [string,number,number][]).map(([a,v,d])=>[a,signed(Math.round(v*10)/10,d)||'0',Math.sign(Math.round(v*10))] as const)})():[['For '+m,String(o.yes),0],['For '+l,String(o.no),0],['Promised you',String(tally(r).confirmed),0]] as const
 const boss=r.endorsed.length,leaked=r.leaked.length,job=r.given.filter(g=>g.kind==='post').length
 const story:ReactNode[]=won?[m+' walked out of the '+(r.cast.party==='ALP'?'caucus':'party')+' room yesterday as leader'+(o.unopposed?', with nobody standing against them.':', '+o.yes+' votes to '+o.no+'.'),
   l+' left by the side door and thanked a cameraman on the way.',boss?(boss===1?'One organiser':count(boss)+' organisers')+' came across during the contest, and brought friends.':'No organiser came across. It was done one call at a time.',leaked?'It was not a quiet contest.':'Nobody leaked.','A new '+(r.cast.government?'ministry':'front bench')+' is expected this week.']
  :[l+' left the '+(r.cast.party==='ALP'?'caucus':'party')+' room yesterday still in charge.',m+' shook hands with the winners and took the front stairs.',boss?(boss===1?'One organiser':count(boss)+' organisers')+' had come across. It was not enough.':'No organiser had come across.','The ballot is secret, so nobody will say who changed their mind.']
 return <div role="main" className="doors dk"><div className={'dk-room'+(near?' dk-in':'')}>
  <div className={'fp'+(near?' fp-near':'')} ref={sheet}><i className="fp-under"/><i className="fp-under"/><i className="fp-under"/><div className="fp-page">
   <p className="fp-date"><span>Late Edition</span><span>{dayAfter(r).startsWith('The')?ballotDay(r):dayAfter(r).split(' ')[0]}</span><span>$4.50</span></p><p className="fp-name">The Capital Record</p><i className="fp-rule"/>
   <h1 style={{fontSize:Math.min(116,1870/(won?m+' takes it,':l+' holds on,').length)}}>{won?<>{m} takes it,<br/>{o.unopposed?'unopposed':hi+' to '+lo}</>:<>{l} holds on,<br/>{hi} to {lo}</>}</h1>
   <div className="fp-main"><div><div className="fp-photo"><img src={photoOf(won?me:r.cast.leader.name)} alt=""/></div><p className="fp-cap">{won?me+', before the count.':r.cast.leader.name+', still leader.'}</p></div><div className="fp-cost"><h2>{won?'What it cost':'The count'}</h2>{sum.map(([a,v,s])=><p key={a}><span>{a}</span><b data-s={s}>{v}</b></p>)}</div></div>
   <div className="fp-low"><div><h2>{won?l+' shakes every hand, then goes for a walk':m+' goes home to '+home}</h2><div className="fp-cols">{story.map((x,i)=><p key={i}>{x}</p>)}</div></div><div className="fp-side"><div><h2>Who gets what</h2><p>{won?job?(job===1?'One job was':count(job)+' jobs were')+' promised along the way.':'No jobs were promised. That is unusual.':job?'The jobs '+m+' promised are no longer on offer.':'Nobody lost a job. Nobody got one either.'}</p></div><i/><div><h2>Overpass<br/>“looked at”</h2><p>A man with a clipboard came by.</p></div></div></div>
   <div className="fp-foot"><p><b>Fuel up again</b>Money, page 9</p><p><b>Pool stays open</b>Local, page 12</p><p><b>Rain for the final</b>Sport, back page</p></div>
   <i className="fp-light"/></div>
   {!near&&(Object.keys(parts) as Part[]).map(k=>{const [name,x,y,w,h]=parts[k];return <button key={k} className="fp-hit" aria-label={'Read '+name} style={{left:x,top:y,width:w,height:h}} onClick={()=>look(k)}/>})}</div><img className="dk-mug" src={art('mug-above')} alt=""/><img className="dk-pen" src={art('pen-above')} alt=""/></div>
  <Bar name={dayAfter(r)} sub={won?'Day one as leader':'The day after'} k={won?o.unopposed?undefined:'You won':o.kind==='lost'?'You lost':undefined} v={o.yes+'–'+o.no}/>
  <div className="dr-go">{near?<button ref={main} onClick={()=>look(undefined)}>Whole Page</button>:<button ref={main} onClick={next}>{label}</button>}</div></div>
}
