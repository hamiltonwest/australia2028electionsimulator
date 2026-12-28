// Pieces shared by the screens of a leadership challenge.
import {useEffect,useRef,useState,type ReactNode} from 'react'
import {trialPrefix} from './beta'
import {capacity,demandText,estimate,freeJobs,gainOf,jobsGiven,pledges,sideOf,tally,target,unverified,type Offer,type Room as State,type Side} from './partyRoom'
import type {Colleague,Policy} from './partyRoster'

export const policies:Policy[]=['health','housing','economy','energy','defence','migration','climate','education']
export const states=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT']
export const title=(s:string)=>s[0].toUpperCase()+s.slice(1)
export const last=(s:string)=>s.split(' ').at(-1)!
export const face=(m:Colleague)=>m.face?'../assets/img/members/'+m.face+'.jpg':undefined
export const sides:Side[]=['confirmed','leaning','open','rival']
export const groups:Record<Side,string>={confirmed:'With You',leaning:'Leaning to You',open:'Undecided',rival:'With the Leader'}
export const factors:Record<string,[string,string]>={seats:['The seats argument lands','The seats argument falls flat'],case:['Your message suits them','Your message doesn’t suit them'],relation:['It helps that you get on','It strains things between you'],promises:['The offer matters to them','The offer means little'],momentum:['They like a winner','They doubt your numbers'],backing:['Someone they trust is with you','Someone they trust is against you'],faction:['Your side of the party','The other side of the party'],trust:['They trust your word','They doubt your word']}
export const signed=(n:number|undefined,d=0)=>n?(n>0?'+':'−')+Math.abs(n).toFixed(d):''
export const slot=(who:string)=>trialPrefix+'party_room_2_'+who,lastKey=trialPrefix+'party_room_last'
export const get=(k:string)=>{try{return localStorage.getItem(k)}catch{return null}},put=(k:string,v?:string)=>{try{if(v===undefined)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}}
export const risk=(m:Colleague)=>m.margin===undefined?'Senator for '+m.state:(m.seat?m.seat+', ':'')+m.state+' · '+(m.margin<0?'on course to lose by '+Math.abs(m.margin).toFixed(1):m.margin.toFixed(1)+' point margin')
export const days=['Thursday morning','Friday afternoon','Saturday evening','Sunday night','Monday morning','Tuesday afternoon'],months=['May','June','July','August','September','October','November','February','March','April']
export const when=(r:State)=>r.timing==='early'?months[r.round-1]:days[r.round-1]
/** Where you are in the calendar. The short contest runs six days, from Thursday to the meeting on Tuesday. The long one runs from 1 May 2027 to 1 April 2028. */
const starts=[0,31,61,92,123,153,184,276,305,336]
export const dayOf=(r:State)=>{const long=r.timing==='early',n=(long?starts[r.round-1]:r.round-1)+1,total=long?337:r.rounds;return {n,total,left:total-n,unit:long?'month':'day',next:long?'next month':'tomorrow',now:long?'this month':'today'}}
export function useNotes(who:string){
 const key=slot(who)+'_notes',[notes,set]=useState<Record<string,string>>(()=>{try{return JSON.parse(get(key)??'{}')}catch{return {}}})
 return [notes,(id:string,text?:string)=>set(n=>{const next={...n};if(text===undefined)delete next[id];else next[id]=text;put(key,JSON.stringify(next));return next})] as const
}
export const agreeing=(r:State)=>{const d=r.talk!.demand;return d.kind==='post'?'Goes in your promises.'+(jobsGiven(r)>=freeJobs(r)?' Your word will be worth less.':''):d.kind==='respect'?'You’ll be held to it when you form your team.':d.kind==='numbers'?'They join by themselves once you get there.':'You’ll have to keep it during the election.'}
export const word=(r:State)=>r.credibility>=65?'Trusted':r.credibility>=45?'Good':r.credibility>=25?'Shaky':'Poor'
export const Face=({m}:{m:Colleague})=>{const src=face(m),[bad,fail]=useState(false);return src&&!bad?<img src={src} alt="" loading="lazy" onError={()=>fail(true)}/>:<span className="prInitials" aria-hidden="true">{m.name.split(/[ -]/).map(s=>s[0]).slice(0,2).join('')}</span>}
export const Who=({m,r}:{m:Colleague,r:State})=><div className="prCard"><Face m={m}/><p><b>{m.name}</b><small>{m.job} · {risk(m)}<br/>{r.minds[m.id].said?'With you':groups[sideOf(r,m.id)]}</small></p></div>

export function Ask({children,close,kind}:{children:ReactNode,close?:()=>void,kind?:string}){
 const box=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=box.current!;d.showModal();return ()=>d.close()},[])
 return <dialog className="proom prAsk" data-kind={kind} ref={box} onCancel={e=>{e.preventDefault();close?.()}}>{children}</dialog>
}
export function Sheet({title,children,close}:{title:string,children:ReactNode,close:()=>void}){
 const box=useRef<HTMLDivElement>(null)
 useEffect(()=>{box.current?.querySelector<HTMLElement>('.prBack')?.focus({preventScroll:true});const k=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))close()};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[title])
 return <><div className="prShade" onClick={close}/><div className="prSheet" ref={box} role="region" aria-label={title}><div className="prSheetTop"><button className="prBack" onClick={close}>‹ Desk</button><h2>{title}</h2></div><div className="prBody">{children}</div></div></>
}
export const Meter=({r,t,goal}:{r:State,t:ReturnType<typeof tally>,goal:number})=><div className="prMeter" aria-hidden="true">{sides.map(s=><i key={s} data-side={s} style={{flexGrow:t[s]}}/>)}<em style={{left:goal/r.cast.voters*100+'%'}}/></div>
export type Count={r:State,t:ReturnType<typeof tally>,guess:number,goal:ReturnType<typeof target>,lit:string[]}
export const views=['Numbers','Networks','Faction','State','Seat Risk','Ministry'] as const
export function Board({r,t,guess,goal,lit,call,notes}:Count&{call:(id:string)=>void,notes:Record<string,string>}){
 const [by,group]=useState<typeof views[number]>('Numbers'),[held,hold]=useState<string>(),[list,asList]=useState(false)
 const all=[...r.cast.members].sort((a,b)=>r.minds[b.id].est-r.minds[a.id].est),h=held?r.cast.byId.get(held):undefined
 const bands:[string,(m:Colleague)=>boolean][]=[['On Course to Lose',m=>(m.margin??99)<0],['Under 2 Points',m=>m.margin!==undefined&&m.margin>=0&&m.margin<2],['Marginal, Under 6',m=>m.margin!==undefined&&m.margin>=2&&m.margin<6],['Fairly Safe, Under 10',m=>m.margin!==undefined&&m.margin>=6&&m.margin<10],['Safe',m=>m.margin!==undefined&&m.margin>=10],['Senators',m=>m.margin===undefined]]
 const rows:[string,Colleague[],string?][]=by==='Numbers'?(['open','leaning','confirmed','rival'] as Side[]).map(s=>[s==='rival'?'With '+last(r.cast.leader.name):groups[s],all.filter(m=>sideOf(r,m.id)===s),s]):by==='Networks'?r.cast.networks.map(n=>[n.name,all.filter(m=>m.network===n.id).sort((a,b)=>rank(a)-rank(b))]):by==='Faction'?r.cast.factions.map(f=>[f,all.filter(m=>m.faction===f)]):by==='State'?states.map(s=>[s,all.filter(m=>m.state===s)]):by==='Seat Risk'?bands.map(([n,f])=>[n,all.filter(f)]):([['Cabinet',5,11],['Outer Ministry',3,4],['Assistants and Envoys',1,2],['Backbench',0,0]] as [string,number,number][]).map(([n,a,b])=>[n,all.filter(m=>m.post>=a&&m.post<=b)])
 return <div className="prBoard"><div className="prCount"><p><b>{t.confirmed} confirmed</b> · {t.leaning} leaning · {t.open} undecided · {t.rival} with {last(r.cast.leader.name)}. You need <b>{goal.votes}</b> and would expect about <b>{guess}</b> today.</p><Meter r={r} t={t} goal={goal.votes}/></div>
  <div className="prTabs" role="tablist">{views.map(v=><button key={v} role="tab" aria-selected={by===v} onClick={()=>group(v)}>{v}</button>)}<button aria-pressed={list} onClick={()=>asList(!list)}>{list?'Show Photos':'Show as List'}</button></div>
  {h&&<div className="prHeld"><Who m={h} r={r}/><p>{h.network?r.cast.networks.find(n=>n.id===h.network)!.name+(h.link==='organiser'?' · organiser':h.link==='ally'?' · follows '+r.cast.byId.get(r.cast.networks.find(n=>n.id===h.network)!.organiser)!.name:''):''}{!r.minds[h.id].said&&gainOf(r,h).length>1?' · worth up to '+gainOf(r,h).length+' votes':''}</p><button className="prMain" onClick={()=>call(h.id)}>Call</button><button onClick={()=>hold(undefined)}>Close</button></div>}
  {rows.filter(x=>x[1].length).map(([n,ms,s])=>{const yes=ms.filter(m=>['confirmed','leaning'].includes(sideOf(r,m.id))).length;return <div className="prGroup" key={n} data-side={s}><h3>{n} <small>{s?ms.length:yes+' of '+ms.length+' yours'}</small></h3><div className={list?'prList':'prWall'}>{ms.map(m=><button key={m.id} data-side={sideOf(r,m.id)} className={(m.link==='organiser'?'boss ':'')+(lit.includes(m.id)?'lit ':'')+(h&&h.network===m.network?'linked':'')} aria-pressed={held===m.id} onClick={()=>hold(held===m.id?undefined:m.id)} onDoubleClick={()=>call(m.id)}><Face m={m}/><b>{list?m.name:last(m.name)}</b><small>{list?groups[sideOf(r,m.id)]+' · '+m.faction+' · '+risk(m):''}{badges(r,m,notes)}</small></button>)}</div></div>})}
  <p className="prKey"><span data-side="confirmed"/>Confirmed <span data-side="leaning"/>Leaning <span data-side="open"/>Undecided <span data-side="rival"/>With the leader · Gold frame: organiser · ? unverified · ● promised · ! wavering · ★ on your list</p></div>
}
export const rank=(m:Colleague)=>m.link==='organiser'?0:m.link==='ally'?1:2
export const badges=(r:State,m:Colleague,notes:Record<string,string>)=>{const x=r.minds[m.id];return ' '+[x.wavered&&'!',!x.said&&unverified(r,m.id)&&'?',r.given.some(g=>g.to===m.id||g.kind==='post'&&g.for===m.id)&&'●',x.callback&&'☎',notes[m.id]!==undefined&&'★'].filter(Boolean).join(' ')}

export function Folder({r,call}:{r:State,call:(id:string)=>void}){
 const free=capacity(r),over=jobsGiven(r)-freeJobs(r)
 return <div className="prFolder"><p>{jobsGiven(r)} jobs and {pledges(r)} campaign promises. {free.length} of {r.cast.posts.length} jobs are free. {over>=0?'Each further job makes your word worth less, and crowds your front bench.':'After '+freeJobs(r)+' jobs, each new one makes your word worth less.'}</p>
  {r.cast.posts.map(p=>{const to=r.given.filter(g=>g.kind==='post'&&g.post===p.id) as Extract<typeof r.given[number],{kind:'post'}>[],h=p.holder&&r.cast.byId.get(p.holder);return <div key={p.id} className={'prPost'+(to.length>1?' clash':to.length?' given':'')}><b>{p.name}</b><span>{to.length?to.map(g=><button key={g.for} onClick={()=>call(g.for)}>{r.cast.byId.get(g.for)!.name}{g.broken?' · found out':''}</button>):<small>Free</small>}</span>{h&&!to.some(g=>g.for===h.id)&&<small>{to.length?h.name+' would lose it':'Held by '+h.name}</small>}</div>})}
  <h3>To Keep During the Election</h3>{r.pitch.state&&<p>Look after {r.pitch.state}.</p>}{r.given.filter(g=>g.kind!=='post').map((g,k)=><p key={k}>{r.cast.byId.get(g.to)!.name}: {g.kind==='policy'?'protect their work on '+r.cast.byId.get(g.to)!.policy:'campaign in '+(r.cast.byId.get(g.to)!.seat??'their seat')}.</p>)}{!!r.respect&&<p>{last(r.cast.leader.name)} will be treated with respect.</p>}{!r.pitch.state&&!pledges(r)&&!r.respect&&<p>Nothing yet.</p>}</div>
}
/** The front page follows how much is public. */
export function Newspaper({r}:{r:State}){
 const l=last(r.cast.leader.name),me=last(r.cast.challenger.name),x=r.exposure,[head,sub]=x<20?['Quiet Week in Canberra','Colleagues say '+l+' has the full support of the room.']:x<40?['Whispers About '+l,'Several people are said to be asking questions about the leadership.']:x<60?[me+' Camp Sounds Out Colleagues','Nobody will say so on the record.']:x<80?['Leadership Crisis','Both sides claim to be ahead. Both can’t be right.']:['Open Warfare','A ballot now looks certain.'],leak=[...r.news].reverse().find(n=>n.kind==='leak')
 return <div className="prPaper"><small>{when(r)} · Fiction</small><h1>{head}</h1><p><b>{sub}</b></p><div><p>{leak?leak.text:'There is no sign of a leak so far.'}</p><p>{r.scenario==='recovers'===(r.cast.party==='ALP')?'The party’s polls have improved, which helps '+l+'.':'Poor polls have members in marginal seats worried.'}</p><p>{r.news.filter(n=>n.kind==='rival').at(-1)?.text??l+' was at a school in western Sydney yesterday.'}</p></div></div>
}
export function Notes({r,notes,jot,call}:{r:State,notes:Record<string,string>,jot:(id:string,t?:string)=>void,call:(id:string)=>void}){
 const m=(id:string)=>r.cast.byId.get(id)!,todo=r.cast.members.filter(m=>r.minds[m.id].callback||r.minds[m.id].wavered&&!r.minds[m.id].said||r.minds[m.id].when!==undefined&&!r.minds[m.id].said)
 return <div className="prNotebook"><h3>To Do</h3>{todo.map(c=><p key={c.id}><button onClick={()=>call(c.id)}>{c.name}</button> {r.minds[c.id].callback?'is waiting for your call'+(r.minds[c.id].callback!>r.round?' '+dayOf(r).next:', free '+dayOf(r).now):r.minds[c.id].wavered?'is having second thoughts':'joins once you have '+r.minds[c.id].when+' confirmed'}.</p>)}{!todo.length&&<p>Nothing to follow up.</p>}<h3>Your Notes</h3>{Object.keys(notes).filter(m).map(id=><p key={id}><button onClick={()=>call(id)}>{m(id).name}</button> {notes[id]} <button aria-label={'Remove note on '+m(id).name} onClick={()=>jot(id)}>Remove</button></p>)}{!Object.keys(notes).length&&<p>Add a note to anyone from the phone. Only you see it, and it changes nothing.</p>}</div>
}

export const gainText=(r:State,m:Colleague)=>{const n=gainOf(r,m).length;return n>1?'Up to '+n+' votes':'One vote'}
