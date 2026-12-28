// The other tabs in the laptop's browser. Each is its own website, with its own look. Every site is invented, and none copies a real one.
import {useState,type ReactNode} from 'react'
import {photoOf} from '../ballot/photos'
import {scenarios} from '../house'
import {blocked,capacity,costOf,freeJobs,gainOf,jobsGiven,leaks,mood,pledges,postOf,sideOf,type Act,type Given,type Room} from '../partyRoom'
import {days,Face,last,months,when} from '../partyRoomParts'
import type {Colleague} from '../partyRoster'
import {clock,polling,startOf} from './mails'
import type {App} from './Laptop'
type Props={r:Room,act:(a:Act)=>void,call:(id:string)=>void,now:number}
const surname=last,cap=(s:string)=>s[0].toUpperCase()+s.slice(1)
/** What each tab is called, where it lives and its small picture. */
export const sites:Record<App,{tab:string,at:string,icon:ReactNode,ink:string}>={
 Mail:{tab:'Inbox',at:'mail.parloffice.au/inbox',ink:'#0f5c46',icon:<path d="M2 4h12v9H2zM2 4l6 5 6-5"/>},
 Jobs:{tab:'Jobs',at:'legwork.au/board/this-week',ink:'#6b3fd4',icon:<path d="M3 3h3v10H3zM10 3h3v6h-3z"/>},
 Networks:{tab:'Networks',at:'corridor.au/networks',ink:'#1261a8',icon:<path d="M8 3.500a2 2 0 1 0 .01 0M3.500 10a2 2 0 1 0 .01 0M12.500 10a2 2 0 1 0 .01 0M7 7l-2.500 3M9 7l2.500 3"/>},
 Polling:{tab:'Polling',at:'plainviewpolls.au/leadership',ink:'#c2410c',icon:<path d="M3 13V8M8 13V3M13 13v-7"/>},
 Promises:{tab:'Promises',at:'sheets.parloffice.au/promises-private',ink:'#157347',icon:<path d="M2.500 3h11v10h-11zM2.500 6.500h11M2.500 10h11M6.500 3v10"/>},
 Calendar:{tab:'Calendar',at:'calendar.parloffice.au/week',ink:'#1a73c9',icon:<path d="M2.500 4h11v9.500h-11zM2.500 7h11M5.500 2.500v3M10.500 2.500v3"/>},
 News:{tab:'News',at:'thecapitalrecord.au',ink:'#1b1b1b',icon:<path d="M4 13V3h5a2.800 2.800 0 0 1 0 5.600H4M8.500 8.600L12.500 13"/>}
}
export const Fav=({of:a}:{of:App})=><i className="sp-fav" style={{background:sites[a].ink}} aria-hidden="true"><svg viewBox="0 0 16 16">{sites[a].icon}</svg></i>
const price=(r:Room,a:Act)=>{const c=costOf(r,a);return [c.time&&c.time+' time',c.capital&&c.capital+' capital'].filter(Boolean) as string[]}
const yours=(r:Room,ms:Colleague[])=>ms.filter(m=>['confirmed','leaning'].includes(sideOf(r,m.id))).length
const stands={confirmed:'Said yes',leaning:'Leaning to you',open:'Undecided',rival:'With the leader'}

/** A task board: things your office can do, in columns, with what's been done beside it. */
function Legwork({r,act}:Props){
 const card=(a:Act,name:string,about:string,done:boolean)=>{const no=blocked(r,a);return <button key={name} className="lw-card" data-done={done||undefined} disabled={!!no} onClick={()=>act(a)}><b>{name}</b><span>{about}</span><span className="lw-foot">{done?<em>Done</em>:<>{price(r,a).map(c=><em key={c}>{c}</em>)}{no&&<i>{no}</i>}</>}</span></button>}
 const met=(f:string)=>r.news.some(n=>n.text.startsWith('You put your case to')&&n.text.includes(f==='Unaligned'?'unaligned':f)),name=(f:string)=>f==='Unaligned'?'The Unaligned':'The '+f
 const col=(t:string,ink:string,list:ReactNode[])=><div className="lw-col"><h3><i style={{background:ink}}/>{t}<small>{list.length}</small></h3>{list}</div>
 return <div className="lw"><div className="lw-side" aria-hidden="true"><b>Legwork</b><span className="lw-now">This Week</span><span>My Tasks</span><span>Team</span><small>Boards</small><span>Electorate</span><span>Travel</span></div>
  <div className="lw-main"><div className="lw-head"><div><h2>This Week</h2><p>{surname(r.cast.challenger.name)}’s office · Private board</p></div><p className="lw-left"><b>{r.time}</b> time <b>{Math.round(r.capital)}</b> capital</p></div>
   <div className="lw-cols">{col('Find Things Out','#6b3fd4',[card({type:'poll'},'Private Polling','Does the party do better with you? Needed before you can leak it.',r.polled),card({type:'count'},'Independent Count','Checks the colleagues you know least about, and finds waverers.',false),card({type:'announce'},'Declare in Public','People trust your word more. Exposure +30.',r.announced)])}
    {col('Meet a Faction','#0d8f7a',r.cast.factions.map(f=>card({type:'meeting',faction:f},name(f),r.cast.members.filter(m=>m.faction===f).length+' colleagues hear your case'+(met(f)?' again':'')+'. Exposure +9.',false)))}
    {col('Leaks','#c0392b',(Object.keys(leaks) as (keyof typeof leaks)[]).map(k=>card({type:'leak',kind:k},leaks[k].name,leaks[k].about+' Costs Unity if you win.',r.leaked.includes(k))))}</div>
   <div className="lw-log"><h3>Activity</h3>{[...r.news].reverse().slice(0,30).map((n,k)=><p key={r.news.length-k} data-kind={n.kind}><small>{cap(when({...r,round:n.round}))}</small><span>{n.text}</span></p>)}{!r.news.length&&<p><span>Nothing yet. It won’t last.</span></p>}</div></div></div>
}
/** A professional network, one card for each circle of colleagues. */
function Corridor({r,act,call}:Props){
 const l=surname(r.cast.leader.name)
 return <div className="co"><div className="co-top"><b>corridor</b><span className="co-find" aria-hidden="true">Search people, seats and committees</span><span className="co-me"><img src={photoOf(r.cast.challenger.name)} alt=""/>You</span></div>
  <div className="co-body"><div className="co-intro"><h2>Networks in Your Room</h2><p>{r.cast.networks.length} networks · {r.cast.members.filter(m=>m.network).length} people. Win the organiser and some of the others follow.</p></div>
  <div className="co-grid">{r.cast.networks.map((n,i)=>{const ms=r.cast.members.filter(m=>m.network===n.id),boss=r.cast.byId.get(n.organiser)!,mine=yours(r,ms),up=gainOf(r,boss).length,on=r.endorsed.includes(boss.id),off=r.against.includes(boss.id)
   const go=(a:Act,name:string,about:string)=>{const no=blocked(r,a);return <button key={name} disabled={!!no} onClick={()=>act(a)}><b>{name}</b><span>{no||about}</span><small>{price(r,a).join(' · ')}</small></button>}
   return <div className="co-card" key={n.id}><div className="co-ban" style={{'--h':(i*47+196)%360} as React.CSSProperties}/><div className="co-boss"><Face m={boss}/></div><h3>{n.name}</h3><p className="co-by">Organised by <b>{boss.name}</b>{on?<em data-on="yes">With you</em>:off?<em data-on="no">Backing {l}</em>:null}</p>
    <div className="co-ppl">{ms.filter(m=>m!==boss).slice(0,7).map(m=><span key={m.id} data-side={sideOf(r,m.id)} title={m.name+': '+stands[sideOf(r,m.id)]}><Face m={m}/></span>)}{ms.length>8&&<i>+{ms.length-8}</i>}</div><div className="co-bar"><i style={{width:mine/ms.length*100+'%'}}/></div><p className="co-n">{mine} of {ms.length} with you</p>
    <button className="co-call" onClick={()=>call(boss.id)}>Call {surname(boss.name)}{up?<small>Up to {up} {up===1?'vote':'votes'}</small>:null}</button><div className="co-acts">{go({type:'research',network:n.id},'Research','See where everyone stands')}{go({type:'mobilise',network:n.id},'Work the Phones','Your organiser rings the rest')}{go({type:'reconcile',network:n.id},'Mend Fences','They warm to you. Unity +2 if you win')}</div></div>})}</div></div></div>
}
/** A pollster's results page. */
function Plainview({r,call}:Props){
 const p=polling(r),rows:[string,number,string][]=[[r.cast.challenger.name,p.you,'#c2410c'],[r.cast.leader.name,p.them,'#27506e'],['Someone else or unsure',p.rest,'#a8a39a']],risky=r.cast.members.filter(m=>m.margin!==undefined).sort((a,b)=>a.margin!-b.margin!).slice(0,14)
 // Seats as dots in a half circle, the ones on course to be lost first.
 const rings=p.seats>60?5:3,arc=Array.from({length:rings},(_,k)=>58+k*(p.seats>60?11:16)),sum=arc.reduce((a,b)=>a+b,0),dots=arc.flatMap((R,k)=>{const n=k===rings-1?p.seats-arc.slice(0,-1).reduce((a,b)=>a+Math.round(p.seats*b/sum),0):Math.round(p.seats*R/sum);return Array.from({length:n},(_,i)=>{const t=n===1?.5:i/(n-1);return {t,x:110-Math.cos(t*Math.PI)*R,y:112-Math.sin(t*Math.PI)*R}})}).sort((a,b)=>a.t-b.t)
 return <div className="pv"><div className="pv-top"><b>Plainview</b><div aria-hidden="true"><span className="pv-on">Politics</span><span>Economy</span><span>Society</span><span>How We Poll</span></div></div>
  <div className="pv-body"><p className="pv-kick">Leadership tracker</p><h2>{p.you>p.them?'Voters prefer '+surname(r.cast.challenger.name)+' to '+surname(r.cast.leader.name):p.you===p.them?'Voters can’t split '+surname(r.cast.challenger.name)+' and '+surname(r.cast.leader.name):surname(r.cast.leader.name)+' still leads '+surname(r.cast.challenger.name)+' as preferred leader'}</h2><p className="pv-by">Updated {when(r)} · Made up for this game</p>
  <div className="pv-two"><div className="pv-fig"><h3>Who should lead the party?</h3>{rows.map(([n,v,ink])=><div className="pv-row" key={n}><span>{n}</span><div><i style={{width:v/70*100+'%',background:ink}}/><u style={{left:Math.max(0,v-4)/70*100+'%',width:8/70*100+'%'}}/></div><b>{v}%</b></div>)}<p>Thin lines show the margin of error, 4 points either way.</p></div>
   <div className="pv-fig"><h3>Your party’s seats if an election were held now</h3><svg viewBox="0 0 220 124" role="img" aria-label={p.losing+' of '+p.seats+' seats would be lost'}>{dots.map((d,k)=><circle key={k} cx={d.x} cy={d.y} r={p.seats>60?4:6} fill={k<p.losing?'#c2410c':'#c9d3da'}/>)}<text x="110" y="100" textAnchor="middle">{p.losing}</text><text className="pv-sm" x="110" y="116" textAnchor="middle">of {p.seats} lost</text></svg><p>Scenario: {scenarios[r.scenario].title}.</p></div></div>
  <div className="pv-box"><b>Private client note</b><p>{r.polled?mood(r)>=.75?'The party gains about '+p.gain.toFixed(1)+' points under '+surname(r.cast.challenger.name)+'.':'No gain from changing leader.':'You haven’t ordered private polling. It would show what changing leader is worth.'}</p></div>
  <h3>Seats most at risk</h3><div className="pv-list"><div className="pv-hd" aria-hidden="true"><span>Seat</span><span>Member</span><span>Margin</span></div>{risky.map(m=><button key={m.id} onClick={()=>call(m.id)} aria-label={'Call '+m.name}><span><b>{m.seat}</b><small>{m.state}</small></span><span className="pv-who"><Face m={m}/><span>{m.name}<small data-side={sideOf(r,m.id)}>{stands[sideOf(r,m.id)]}</small></span></span><span className="pv-m" data-lost={m.margin!<0||undefined}>{m.margin!<0?'−':'+'}{Math.abs(m.margin!).toFixed(1)}</span></button>)}</div>
  <p className="pv-note">Plainview is not a real company. Choose a member to call them.</p></div></div>
}
/** A shared spreadsheet that shouldn't be shared. */
function Ledger({r,call}:Props){
 const [tab,go]=useState<'Jobs'|'Campaign'>('Jobs'),given=jobsGiven(r),left=freeJobs(r)-given,keep=r.given.filter(g=>g.kind!=='post'),who=(id:string)=>r.cast.byId.get(id)!
 const jobs=r.cast.posts.map(p=>{const to=r.given.filter((g):g is Extract<Given,{kind:'post'}>=>g.kind==='post'&&g.post===p.id),h=p.holder&&r.cast.byId.get(p.holder);return {p,to,h}})
 const camp:[string,string,string?][]=[...(r.pitch.state?[['Look after '+r.pitch.state,'Your speech']] as [string,string][]:[]),...keep.map(g=>[g.kind==='policy'?'Protect work on '+who(g.to).policy:'Campaign in '+(who(g.to).seat??who(g.to).state),who(g.to).name,g.to] as [string,string,string]),...(r.respect?[['Treat '+surname(r.cast.leader.name)+' with respect','Several people']] as [string,string][]:[])]
 const cols=tab==='Jobs'?['Job','Promised To','Held By']:['Promise','Made To','Status'],n=tab==='Jobs'?jobs.length:camp.length
 return <div className="lg"><div className="lg-top"><b>Promises – PRIVATE</b><span aria-hidden="true">File</span><span aria-hidden="true">Edit</span><span aria-hidden="true">View</span><span aria-hidden="true">Insert</span><span aria-hidden="true">Data</span><em>Only you</em></div>
  <div className="lg-fx"><i aria-hidden="true">fx</i><p>{tab==='Jobs'?<><b>{given}</b> of {r.cast.posts.length} jobs promised, {capacity(r).length} free. {left>0?'After '+freeJobs(r)+', each new one makes your word worth less.':'Each further job makes your word worth less, and crowds your front bench.'}</>:<><b>{pledges(r)}</b> campaign promises. You have to keep these during the election.</>}</p></div>
  <div className="lg-grid" role="table" aria-label={tab}><div className="lg-abc" aria-hidden="true"><i/><span>A</span><span>B</span><span>C</span></div><div className="lg-r lg-h" role="row"><i aria-hidden="true">1</i>{cols.map(c=><span role="columnheader" key={c}>{c}</span>)}</div>
   {tab==='Jobs'?jobs.map(({p,to,h},k)=><div className="lg-r" role="row" key={p.id} data-s={to.length>1?'clash':to.length?'given':undefined}><i aria-hidden="true">{k+2}</i><span role="cell">{p.name}</span><span role="cell">{to.map(g=><button key={g.for} onClick={()=>call(g.for)}>{who(g.for).name}{g.broken?' (found out)':''}</button>)}</span><span role="cell">{h?h.name+(to.length&&!to.some(g=>g.for===h.id)?' – would lose it':''):''}</span></div>)
    :camp.map(([a,b,id],k)=><div className="lg-r" role="row" key={k} data-s="given"><i aria-hidden="true">{k+2}</i><span role="cell">{a}</span><span role="cell">{id?<button onClick={()=>call(id)}>{b}</button>:b}</span><span role="cell">To keep</span></div>)}
   {Array.from({length:Math.max(3,22-n)},(_,k)=><div className="lg-r" key={'e'+k} aria-hidden="true"><i>{n+k+2}</i><span/><span/><span/></div>)}</div>
  <div className="lg-tabs" role="group" aria-label="Sheets">{(['Jobs','Campaign'] as const).map(t=><button key={t} aria-pressed={tab===t} onClick={()=>go(t)}>{t}</button>)}</div></div>
}
/** The week as a calendar, or the year when you have one. */
function Week({r,call,now}:Props){
 const long=r.timing==='early',from=6*60,to=24*60,pc=(m:number)=>(m-from)/(to-from)*100+'%'
 const ring=(k:number)=>k+1>=r.round&&k<=r.round?r.cast.members.filter(m=>r.minds[m.id].callback===k+1):[]
 const others:[string,number,number][][]=[[['Division bells',11*60+45,60]],[['Flight to '+r.cast.challenger.state,18*60+30,90]],[['Community fair',10*60,120]],[['Family lunch',12*60,120]],[['Staff meeting',11*60+30,60]],[['Media lock-up',9*60,90]]]
 const title=(k:number)=>k+1===r.rounds?'Party meeting and ballot':'Ring colleagues'
 return <div className="cw"><div className="cw-top"><Fav of="Calendar"/><b>{long?'The Year Ahead':'This Week'}</b><span className="cw-btn" aria-hidden="true">Today</span><span className="cw-v" aria-hidden="true">{long?'Year':'Week'}</span></div>
  {long?<div className="cw-year">{months.slice(0,r.rounds).map((m,k)=><div key={m} data-s={k+1<r.round?'past':k+1===r.round?'now':undefined}><h3>{m}</h3><div className="cw-mini" aria-hidden="true">{Array.from({length:28},(_,d)=><i key={d}/>)}</div>{k+1===r.round&&<p className="cw-chip">You are here</p>}{k+1===r.rounds&&<p className="cw-chip" data-k="vote">Party meeting and ballot</p>}{ring(k).map(m=><button key={m.id} className="cw-chip" data-k="ring" onClick={()=>call(m.id)}>Ring {m.name}</button>)}</div>)}</div>
  :<div className="cw-week"><div className="cw-hours" aria-hidden="true">{Array.from({length:9},(_,k)=><span key={k} style={{top:pc(from+k*120)}}>{clock(from+k*120).replace(':00','')}</span>)}</div>{days.slice(0,r.rounds).map((d,k)=>{const at=startOf(k+1),s=k+1<r.round?'past':k+1===r.round?'now':undefined;return <div key={d} className="cw-day" data-s={s}><h3>{d.split(' ')[0].slice(0,3)}<small>{s==='now'?'Today':s==='past'?'Done':k+1===r.rounds?'Ballot':'In '+(k+1-r.round)+(k+1-r.round===1?' day':' days')}</small></h3><div className="cw-lane">
    {others[k].map(([t,a,n])=><p key={t} className="cw-ev" data-k="other" style={{'--t':pc(a),'--l':n/(to-from)*100+'%'} as React.CSSProperties}><b>{t}</b><span>{clock(a)}</span></p>)}
    <p className="cw-ev" data-k={k+1===r.rounds?'vote':'work'} style={{'--t':pc(at),'--l':170/(to-from)*100+'%'} as React.CSSProperties}><b>{title(k)}</b><span>{clock(at)}</span></p>
    {ring(k).map((m,i)=><button key={m.id} className="cw-ev" data-k="ring" style={{'--t':pc(Math.min(at+(i+1)*50,to-90)),'--l':'7%'} as React.CSSProperties} onClick={()=>call(m.id)}><b>Ring {m.name}</b></button>)}
    {s==='now'&&<i className="cw-line" style={{top:pc(Math.min(now,to-10))}}/>}</div></div>})}</div>}</div>
}
/** The Capital Record online. It prints what is public, and nothing you've done in private. */
function Record({r,call,now}:Props){
 const l=surname(r.cast.leader.name),me=surname(r.cast.challenger.name),x=r.exposure,hot=x>=60
 const [head,sub]=x<20?['Quiet week in Canberra','Colleagues say '+l+' has the full support of the room.']:x<40?['Whispers about '+l,'Several people are said to be asking questions about the leadership.']:x<60?[me+' camp sounds out colleagues','Nobody will say so on the record.']:x<80?['Leadership crisis','Both sides claim to be ahead. Both can’t be right.']:['Open warfare','A ballot now looks certain.']
 const known=[...r.news].filter(n=>n.kind==='leak'||n.kind==='rival').reverse().slice(0,24),better=r.scenario==='recovers'===(r.cast.party==='ALP')
 return <div className="cr"><div className="cr-bar"><span>{cap(when(r).split(' ')[0])} · {clock(now)}</span><span className="cr-sub" aria-hidden="true">Subscribe</span></div><h2 className="cr-name">The Capital Record</h2><div className="cr-nav" aria-hidden="true"><span className="cr-on">Politics</span><span>National</span><span>Business</span><span>Local</span><span>Sport</span><span>Opinion</span></div>
  <div className="cr-body"><div className="cr-lead"><img src={photoOf(x>=40&&x<60?r.cast.challenger.name:r.cast.leader.name)} alt=""/><div>{hot&&<em>Breaking</em>}<h1>{head}</h1><p>{sub}</p><small>Politics desk · Fiction</small></div></div>
   <div className="cr-cols"><div className="cr-live"><h3><i/>Leadership live</h3>{known.map((n,k)=><div key={r.news.length-k} className="cr-post"><small>{cap(when({...r,round:n.round}))}</small><p>{n.text}</p>{n.who&&!r.minds[n.who].said&&<button onClick={()=>call(n.who!)}>Call {surname(r.cast.byId.get(n.who)!.name)}</button>}</div>)}{!known.length&&<div className="cr-post"><p>There is no sign of a challenge so far.</p></div>}</div>
    <div className="cr-side"><h3>More politics</h3><p>{better?'Better polls take the heat off '+l:'Poor polls worry members in marginal seats'}</p><p>{l} visits a school in western Sydney</p><h3>Most read</h3><ol><li>Overpass “looked at”</li><li>Pool stays open</li><li>Fuel up again</li><li>Rain for the final</li></ol></div></div></div></div>
}
const pages={Jobs:Legwork,Networks:Corridor,Polling:Plainview,Promises:Ledger,Calendar:Week,News:Record}
export function Site({app,...p}:Props&{app:Exclude<App,'Mail'>}){const Page=pages[app];return <Page {...p}/>}
