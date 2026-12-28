// A pollster's website. The lines follow the contest: one point for each day so far.
import {useState,type PointerEvent} from 'react'
import {scenarios} from '../../house'
import {mood,type Room} from '../../partyRoom'
import {Face,last,risk} from '../../partyRoomParts'
import type {Colleague} from '../../partyRoster'
import {roll} from '../../trail'
import {polling} from '../mails'
import {Chips,dayName,Stand,type Props} from './shared'
const YOU='#c2410c',THEM='#27506e',states=['NSW','VIC','QLD','WA','SA','TAS']
type Point={name:string,you:number,them:number}
export function Plainview({r,history,call,at,go}:Props){
 const p=polling(r),me=last(r.cast.challenger.name),l=last(r.cast.leader.name),first=polling(history[0]??r)
 const before=Array.from({length:6},(_,k):Point=>({name:6-k===1?'A week ago':6-k+' weeks ago',you:Math.round(first.you-(6-k)*.7+(roll(r.seed,'track-you',k)-.5)*5),them:Math.round(first.them+(6-k)*.6+(roll(r.seed,'track-them',k)-.5)*5)}))
 const line=[...before,...history.slice(0,-1).map((h,k)=>{const q=polling(h);return {name:dayName(r,k+1),you:q.you,them:q.them}}),{name:'Now',you:p.you,them:p.them}],was=line.at(-2)!,shift=p.you-was.you
 const head=p.you>p.them?'Voters prefer '+me+' to '+l:p.you===p.them?'Voters can’t split '+me+' and '+l:l+' still leads '+me+' as preferred leader'
 const page=at||'leaders',tabs=[['leaders','Leadership'],['seats','Seats'],['method','How We Poll']] as const
 return <div className="pv"><div className="pv-top"><b>Plainview<i/></b><div>{tabs.map(([k,n])=><button key={k} aria-current={page===k?'page':undefined} onClick={()=>go(k==='leaders'?'':k)}>{n}</button>)}</div></div>
  <div className="pv-body">{page==='leaders'?<><p className="pv-kick">Leadership tracker</p><h1>{head}</h1><p className="pv-by">{shift?me+' is '+(shift>0?'up ':'down ')+Math.abs(shift)+(Math.abs(shift)===1?' point':' points')+' on the last reading.':'No change on the last reading.'} Made up for this game.</p>
   <div className="pv-big">{([[r.cast.challenger.name,p.you,p.you-was.you,YOU],[r.cast.leader.name,p.them,p.them-was.them,THEM],['Someone else or unsure',p.rest,0,'#8b857b']] as [string,number,number,string][]).map(([n,v,d,ink])=><div key={n}><b style={{color:ink}}>{v}<small>%</small></b><span>{n}</span><em>{d?(d>0?'▲ ':'▼ ')+Math.abs(d):v===p.rest&&n[0]==='S'?'':'No change'}</em></div>)}</div>
   <Trend line={line} names={[me,l]}/>
   <div className="pv-box"><b>Private client note</b><p>{r.polled?mood(r)>=.75?'The party gains about '+p.gain.toFixed(1)+' points under '+r.cast.challenger.name+'.':'No gain from changing leader.':'You haven’t ordered private polling. It would show what changing leader is worth.'}</p></div>
   <h3>State by state</h3><p className="pv-sub">Smaller samples, so read these with care.</p><div className="pv-states">{states.map(s=>{const a=Math.round(p.you+(roll(r.seed,'st-'+s,0)-.5)*9+(s===r.cast.challenger.state?5:0)),b=Math.round(p.them+(roll(r.seed,'st-'+s,1)-.5)*9+(s===r.cast.leader.state?4:0));return <div key={s}><b>{s}</b><div><i style={{width:a+'%',background:YOU}}/><span>{a}</span></div><div><i style={{width:b+'%',background:THEM}}/><span>{b}</span></div></div>})}</div><p className="pv-key"><i style={{background:YOU}}/>{me}<i style={{background:THEM}}/>{l}</p>
   <button className="pv-more" onClick={()=>go('seats')}><span><b>{p.losing} of {p.seats} seats would be lost</b>See which ones, and who sits in them</span><i>›</i></button></>
  :page==='seats'?<Seats {...{r,call}}/>:<Method r={r}/>}
  <p className="pv-note">Plainview is not a real company, and nobody was rung during dinner.</p></div></div>
}
function Trend({line,names}:{line:Point[],names:[string,string]}){
 const [at,set]=useState(line.length-1),i=Math.min(at,line.length-1),all=line.flatMap(p=>[p.you,p.them]),lo=Math.floor((Math.min(...all)-4)/10)*10,hi=Math.ceil((Math.max(...all)+3)/10)*10,x=(k:number)=>k/(line.length-1)*100,y=(v:number)=>(hi-v)/(hi-lo)*100,ticks=Array.from({length:(hi-lo)/10+1},(_,k)=>lo+k*10)
 const near=(e:PointerEvent<HTMLDivElement>)=>{const b=e.currentTarget.getBoundingClientRect();set(Math.max(0,Math.min(line.length-1,Math.round((e.clientX-b.left)/b.width*(line.length-1)))))}
 const path=(k:'you'|'them')=>line.map((p,j)=>(j?'L':'M')+x(j)+' '+y(p[k])).join('')
 return <div className="pv-trend"><h3>Who should lead the party?</h3><p className="pv-read" aria-live="polite"><b>{line[i].name}</b><span style={{color:YOU}}>{names[0]} {line[i].you}%</span><span style={{color:THEM}}>{names[1]} {line[i].them}%</span></p>
  <div className="pv-plot">{ticks.map(t=><small key={t} style={{top:y(t)+'%'}}>{t}</small>)}<div onPointerMove={near} onPointerDown={near} role="img" aria-label={names[0]+' is on '+line.at(-1)!.you+'% and '+names[1]+' is on '+line.at(-1)!.them+'%'}><svg viewBox="0 0 100 100" preserveAspectRatio="none">{ticks.map(t=><path key={t} className="pv-grid" d={'M0 '+y(t)+'H100'}/>)}{(['them','you'] as const).map(k=><g key={k}><path className="pv-band" fill={k==='you'?YOU:THEM} d={line.map((p,j)=>(j?'L':'M')+x(j)+' '+y(p[k]+2)).join('')+line.map((_,j)=>{const z=line.length-1-j;return 'L'+x(z)+' '+y(line[z][k]-2)}).join('')+'Z'}/><path className="pv-line" stroke={k==='you'?YOU:THEM} d={path(k)}/></g>)}</svg><u style={{left:x(i)+'%'}}/>{(['them','you'] as const).map(k=><i key={k} style={{left:x(i)+'%',top:y(line[i][k])+'%',background:k==='you'?YOU:THEM}}/>)}</div></div>
  <p className="pv-axis"><span>{line[0].name}</span><span>Now</span></p></div>
}
function Seats({r,call}:Pick<Props,'r'|'call'>){
 const all=r.cast.members.filter(m=>m.margin!==undefined).sort((a,b)=>a.margin!-b.margin!),lost=all.filter(m=>m.margin!<0).length,[on,pick]=useState(all[0]?.id),[show,set]=useState<'lose'|'close'|'all'>('lose'),m=r.cast.byId.get(on!)??all[0]
 // Seats in a half circle, the ones on course to be lost first.
 const rings=all.length>60?5:3,big=all.length>60?4:6,arc=Array.from({length:rings},(_,k)=>58+k*(all.length>60?11:16)),sum=arc.reduce((a,b)=>a+b,0),n=arc.map(R=>Math.round(all.length*R/sum));n[rings-1]+=all.length-n.reduce((a,b)=>a+b,0)
 const dots=arc.flatMap((R,k)=>Array.from({length:n[k]},(_,i)=>{const t=n[k]===1?.5:i/(n[k]-1);return {t,x:110-Math.cos(t*Math.PI)*R,y:112-Math.sin(t*Math.PI)*R}})).sort((a,b)=>a.t-b.t).map((d,k)=>({...d,m:all[k]}))
 const near=(e:PointerEvent<SVGSVGElement>)=>{const b=e.currentTarget.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*220,py=(e.clientY-b.top)/b.height*124,d=[...dots].sort((a,c)=>Math.hypot(a.x-px,a.y-py)-Math.hypot(c.x-px,c.y-py))[0];if(d&&Math.hypot(d.x-px,d.y-py)<14)pick(d.m.id)}
 const list=all.filter(x=>show==='all'||(show==='lose'?x.margin!<0:x.margin!>=0&&x.margin!<4)),margin=(x:Colleague)=>(x.margin!<0?'−':'+')+Math.abs(x.margin!).toFixed(1)
 return <><p className="pv-kick">Seat model · {scenarios[r.scenario].title}</p><h1>{lost} of {all.length} seats would be lost</h1><p className="pv-by">Your party’s seats if an election were held now. Touch a dot to see whose it is.</p>
  <div className="pv-house"><svg viewBox="0 0 220 124" role="img" aria-label={lost+' of '+all.length+' seats would be lost'} onPointerDown={near} onPointerMove={e=>e.pointerType==='mouse'&&near(e)}>{dots.map(d=><circle key={d.m.id} cx={d.x} cy={d.y} r={d.m===m?big+2:big} fill={d.m.margin!<0?YOU:d.m.margin!<4?'#e9a77f':'#b9c7d0'} stroke={d.m===m?'#1d1a16':'none'} strokeWidth="1.500"/>)}<text x="110" y="104" textAnchor="middle">{lost}</text></svg>
   {m&&<div className="pv-card" key={m.id}><i><Face m={m}/></i><div><b>{m.seat}</b><span>{m.name}</span><small>{risk(m).split(' · ')[1]??''}</small><Stand r={r} m={m}/></div><button onClick={()=>call(m.id)}>Call {last(m.name)}</button></div>}</div>
  <p className="pv-key"><i style={{background:YOU}}/>Would be lost<i style={{background:'#e9a77f'}}/>Within 4 points<i style={{background:'#b9c7d0'}}/>Safer</p>
  <Chips label="Seats" all={[['lose','Would Be Lost'],['close','Close'],['all','Every Seat']]} on={show} pick={set}/><div className="pv-list">{list.map(x=><button key={x.id} aria-pressed={x===m} onClick={()=>x===m?call(x.id):pick(x.id)} aria-label={x.seat+', '+x.name}><span><b>{x.seat}</b><small>{x.state}</small></span><span className="pv-who"><i><Face m={x}/></i><span>{x.name}<Stand r={r} m={x}/></span></span><span className="pv-m" data-lost={x.margin!<0||undefined}>{margin(x)}</span></button>)}{!list.length&&<p>None. Enjoy it.</p>}</div></>
}
const Method=({r}:{r:Room})=><><p className="pv-kick">How we poll</p><h1>We ask people, and then we worry about it</h1><div className="pv-text">{([['Who do you ask?','About 1,200 adults, by phone and online. The people who answer an unknown number are not like other people, so we adjust for that.'],['How sure are you?','Give or take 4 points. If two leaders are 3 points apart, nobody is ahead, whatever the headline says. We write the headlines.'],['What is the exact question?','“Who would make the better leader: '+r.cast.challenger.name+', '+r.cast.leader.name+', or someone else?” One in ten people name a footballer.'],['Can a party buy a poll?','Yes. It stays private until somebody leaks it, which on average takes one lunch.'],['Is any of this real?','No. The numbers are made up, and move with your challenge.']] as [string,string][]).map(([q,a])=><div key={q}><h3>{q}</h3><p>{a}</p></div>)}</div></>
