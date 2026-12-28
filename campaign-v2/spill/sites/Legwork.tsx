// A task board: what your office can do, who'd do it, and what's been done.
import {useState,type ReactNode} from 'react'
import {blocked,leaks,tally,target,type Act,type News} from '../../partyRoom'
import {Face,last} from '../../partyRoomParts'
import {people,type Person} from '../mails'
import {Chips,dayName,Dot,Ico,many,price,type Props} from './shared'
const rooms=['booked it as “Book Club”.','booked it as “Fire Safety”.','booked it as “Interview, Do Not Enter”.','booked it as “Yoga”. Bring a mat, for show.']
const icons={Board:'M4 5h6v14H4zM14 5h6v9h-6z',Activity:'M3 12h4l3-7 4 14 3-7h4',Team:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.600 3.500 5.500'}
export function Legwork({r,act,at,go,call,open,now}:Props){
 const who=people(r),t=tally(r),goal=target(r).votes,firstName=(p:Person)=>who[p][0].split(' ')[0],page=at||'Board'
 const met=(f:string)=>r.news.filter(n=>n.text.startsWith('You put your case to')&&n.text.includes(f==='Unaligned'?'unaligned':f)),name=(f:string)=>f==='Unaligned'?'Meet the Unaligned':'Meet the '+f
 const card=(a:Act,title:string,about:string,by:Person,tag:[string,string],say:string)=>{const no=blocked(r,a);return <div key={title} className="lw-card" data-no={!!no||undefined}><span className="lw-tag" style={{background:tag[1]}}>{tag[0]}</span><b>{title}</b><p>{about}</p><p className="lw-say"><Dot r={r} who={by}/><span><b>{firstName(by)}</b> {say}</span></p><div className="lw-foot"><button disabled={!!no} aria-label={title} onClick={()=>act(a)}><b>{no||'Start'}</b><em>{price(r,a).join(' · ')}</em></button></div></div>}
 const done:[string,Person,string][]=[...(r.polled?[['Private Polling','res','Results are in.']] as [string,Person,string][]:[]),...(r.announced?[['Declare in Public','dan','It’s out. Nobody can un-say it.']] as [string,Person,string][]:[]),...r.leaked.map(k=>[leaks[k].name,'dan','What leak?'] as [string,Person,string]),...r.cast.factions.flatMap(f=>met(f).map(n=>[name(f),'dia',dayName(r,n.round)+'.'] as [string,Person,string]))]
 const todo:ReactNode[]=[!r.polled&&card({type:'poll'},'Private Polling','Does the party do better with you? You need it before you can leak it.','res',['Research','#6b3fd4'],'can have it back within the hour.'),card({type:'count'},'Independent Count','Checks the colleagues you know least about, and finds waverers.','mel',['Research','#6b3fd4'],'has somebody nobody owes a favour.'),!r.announced&&card({type:'announce'},'Declare in Public','People trust your word more. Exposure +30.','dan',['Big One','#b4231a'],'says once it’s out, it’s out.')].filter(Boolean)
 const meet=r.cast.factions.map((f,k)=>card({type:'meeting',faction:f},name(f)+(met(f).length?' Again':''),many(r.cast.members.filter(m=>m.faction===f).length,'colleague hears','colleagues hear')+' your case. Exposure +9.','dia',['Meeting','#0d7d6c'],rooms[k%rooms.length]))
 const drip=(Object.keys(leaks) as (keyof typeof leaks)[]).filter(k=>!r.leaked.includes(k)).map(k=>card({type:'leak',kind:k},leaks[k].name,leaks[k].about+' Costs Unity if you win.','dan',['Quiet','#8a4b2a'],{polling:'was at lunch when this happened.',dissent:'doesn’t want to know where you heard it.',numbers:'asks if the numbers are real.'}[k]))
 const col=(n:string,list:ReactNode[],kind='')=><div className="lw-col" data-kind={kind}><h3>{n}<small>{list.length}</small></h3>{list.length?list:<p className="lw-none">Nothing left here.</p>}</div>
 const pages=[['Board','Board'],['Activity','Activity'],['Team','Team']] as const
 return <div className="lw"><div className="lw-side"><b><i/>Legwork</b>{pages.map(([k,n])=><button key={k} aria-current={page===k?'page':undefined} onClick={()=>go(k==='Board'?'':k)}><Ico d={icons[k]}/>{n}{k==='Activity'&&<small>{r.news.length}</small>}</button>)}<small className="lw-hide">Workspace</small><p className="lw-hide">{last(r.cast.challenger.name)}’s Office<br/><span>5 people · Private</span></p></div>
  <div className="lw-main"><div className="lw-head"><div><h2>{page==='Board'?r.timing==='early'?'This Month':'This Week':page}</h2><p>{page==='Team'?'Everyone who knows.':page==='Activity'?'Everything so far, newest first.':'Drag nothing. Tell nobody.'}</p></div><div className="lw-left"><span><b>{r.time}</b>time</span><span><b>{Math.round(r.capital)}</b>capital</span></div></div>
   {page==='Board'&&<><div className="lw-goal"><p><b>{t.confirmed} of {goal}</b> votes confirmed</p><div><i style={{width:Math.min(100,t.confirmed/goal*100)+'%'}}/><u style={{width:Math.min(100,t.yours/goal*100)+'%'}}/></div><small>{t.confirmed>=goal?'That’s enough. Hold on to them.':t.leaning?many(t.leaning,'more is','more are')+' leaning your way.':'Nobody else is leaning yet.'}</small></div>
    <div className="lw-cols">{col('To Do',todo)}{col('Meetings',meet)}{col('Off the Record',drip)}{col('Done',done.map(([n,p,s],k)=><div key={n+k} className="lw-done"><i aria-hidden="true"/><span><b>{n}</b>{s}</span><Dot r={r} who={p}/></div>),'done')}</div></>}
   {page==='Activity'&&<Feed {...{r,call}}/>}
   {page==='Team'&&<Team {...{r,who,open,now}}/>}
  </div></div>
}
function Feed({r,call}:Pick<Props,'r'|'call'>){
 const [f,pick]=useState<'all'|'you'|'rival'|'leak'>('all'),l=last(r.cast.leader.name),list=[...r.news].reverse().filter(n=>f==='all'||n.kind===f),kinds:Record<News['kind'],string>={you:'You',rival:l,room:'The room',leak:'Leak',event:'Event'}
 return <><Chips label="Show" all={[['all','Everything'],['you','You'],['rival',l],['leak','Leaks']]} on={f} pick={pick}/><div className="lw-feed">{list.slice(0,60).map((n,k)=>{const m=n.who?r.cast.byId.get(n.who):undefined;return <div key={list.length-k}>{(k===0||list[k-1].round!==n.round)&&<h3>{dayName(r,n.round)}</h3>}<div className="lw-item" data-kind={n.kind}><i>{m&&<Face m={m}/>}</i><p><small>{kinds[n.kind]}</small>{n.text}</p>{m&&!r.minds[m.id].said&&<button onClick={()=>call(m.id)}>Call</button>}</div></div>})}{!list.length&&<p className="lw-none">Nothing yet. It won’t last.</p>}</div></>
}
function Team({r,who,open,now}:Pick<Props,'r'|'open'|'now'>&{who:ReturnType<typeof people>}){
 const x=r.exposure,late=now>19*60||now<8*60,rows:[Person,string,string,number][]=[
  ['mel',x>=60?'In your office with the door shut':late?'Still here. Has not mentioned dinner.':'Counting. Then counting again.','The board, the numbers, you',5],
  ['dan',x>=80?'On two phones':x>=40?'Not commenting, repeatedly':'Reading tomorrow’s papers today','Journalists, and what they know',x>=60?5:x>=30?3:1],
  ['dia','Moving things you’ve forgotten about','Your calendar, and the excuses in it',3],
  ['kaz',late?'Gone home. The phones haven’t.':'On the phone about the overpass','Everyone who actually voted for you',4],
  ['res',r.polled?'Has sent you the numbers':'Waiting for you to ask','Polling. Five people know.',r.polled?1:2]]
 return <div className="lw-team">{rows.map(([p,now_,does,load])=><div key={p}><Dot r={r} who={p}/><div><b>{who[p][0]}</b><small>{who[p][1]}</small></div><p>{now_}</p><p className="lw-does">{does}</p><div className="lw-load" role="img" aria-label={'Workload '+load+' of 5'}>{[1,2,3,4,5].map(k=><i key={k} data-on={k<=load||undefined}/>)}</div></div>)}<button className="lw-mail" onClick={()=>open('Mail')}>See What They’ve Sent You</button></div>
}
