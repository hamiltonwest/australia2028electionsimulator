// Phase F: the leadership challenge. A desk in Parliament House, with every rule in partyRoom.ts.
import {useEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {portraitOf} from './data'
import {trialPrefix} from './beta'
import {betaScenarios,scenarios,type Scenario} from './house'
import type {Leadership} from './leadership'
import {challengers,roles,type Challenger} from './nationalLeaders'
import {aboutOf,mods,nameOf} from './partyRoomMods'
import {castOf,roomOf,type Colleague,type Policy} from './partyRoster'
import {blocked,capacity,contested,costOf,demandText,estimate,eventNow,focuses,freeJobs,gainOf,jobsGiven,leaks,levels,lines,messages,mood,pledges,PLEDGES,postOf,preview,rivals,run,settle,sideOf,styles,tally,target,timings,unverified,valid,yearOf,type Act,type Level,type Line,type Message,type Offer,type Reply,type Room as State,type RoomSave,type Rules,type Side,type Style,type Timing} from './partyRoom'
import {award,canLead,earned,owned,seals,trailing} from './partyRoomRecord'
import {hearing,nature} from './partyRoomWords'
import {hourOf,Object_,Room,Strip} from './PartyRoomArt'
import {playCue,saveSoundPref,soundPref,type Cue} from './sound'
import './desk.css'
import './partyRoom.css'

const policies:Policy[]=['health','housing','economy','energy','defence','migration','climate','education']
const states=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT']
const title=(s:string)=>s[0].toUpperCase()+s.slice(1)
const last=(s:string)=>s.split(' ').at(-1)!
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const face=(m:Colleague)=>m.face?'../assets/img/members/'+m.face+'.jpg':undefined
const sides:Side[]=['confirmed','leaning','open','rival']
const groups:Record<Side,string>={confirmed:'With You',leaning:'Leaning to You',open:'Undecided',rival:'With the Leader'}
const factors:Record<string,[string,string]>={seats:['The seats argument lands','The seats argument falls flat'],case:['Your message suits them','Your message doesn’t suit them'],relation:['It helps that you get on','It strains things between you'],promises:['The offer matters to them','The offer means little'],momentum:['They like a winner','They doubt your numbers'],backing:['Someone they trust is with you','Someone they trust is against you'],faction:['Your side of the party','The other side of the party'],trust:['They trust your word','They doubt your word']}
const signed=(n:number|undefined,d=0)=>n?(n>0?'+':'−')+Math.abs(n).toFixed(d):''
export type Handover={party:'ALP'|'COA',scenario:Scenario,leader:Challenger,opening:NonNullable<Leadership['opening']>}
const slot=(who:string)=>trialPrefix+'party_room_2_'+who,lastKey=trialPrefix+'party_room_last'
const get=(k:string)=>{try{return localStorage.getItem(k)}catch{return null}},put=(k:string,v?:string)=>{try{if(v===undefined)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch{}}
const nameOfSave=(s:RoomSave)=>s.room==='test'?'practice':s.who??'jim_chalmers'
export function load(who:string):RoomSave|undefined{try{const s=JSON.parse(get(slot(who))??'null') as RoomSave|null;if(!s||!valid(s))return;run(s);return s}catch{return}}

type Props={leave:()=>void,begin:(h:Handover)=>void,/** Sent from the campaign setup. */start?:{who:Challenger,scenario:Scenario},/** Cards you own decide who can challenge. Left out, everyone can. */can?:(id:Challenger)=>boolean,/** After a loss: defend your own seat. */defend?:(seat:string)=>void}
export function PartyRoom({leave,begin,start,can,defend}:Props){
 const [save,set]=useState<RoomSave|undefined>(()=>load(start?.who??get(lastKey)??'jim_chalmers'))
 const keep=(s:RoomSave)=>{set(s);put(slot(nameOfSave(s)),JSON.stringify(s));put(lastKey,nameOfSave(s))}
 const again=()=>{if(save)put(slot(nameOfSave(save)));set(undefined);scrollTo(0,0)}
 return save?<Contest key={save.seed+nameOfSave(save)} save={save} keep={keep} again={again} leave={leave} begin={begin} defend={defend}/>:<Setup from={start} can={can} start={keep} leave={leave}/>
}

function Choose<T extends string>({name,legend,value,set,items}:{name:string,legend:string,value:T,set:(v:T)=>void,items:[T,string,string?][]}){
 return <fieldset><legend>{legend}</legend>{items.map(([k,n,about])=><label key={k}><input type="radio" name={name} checked={value===k} onChange={()=>set(k)}/><span><b>{n}</b>{about&&<small>{about}</small>}</span></label>)}</fieldset>
}
function Setup({from,can,start,leave}:{from:Props['start'],can:Props['can'],start:(s:RoomSave)=>void,leave:()=>void}){
 const [practice,setPractice]=useState(false),[who,setWho]=useState<Challenger>(from?.who??'jim_chalmers'),[scenario,setScenario]=useState<Scenario>(from?.scenario??'blues'),[timing,setTiming]=useState<Timing>('now'),[level,setLevel]=useState<Level>('minister'),[rules,setRules]=useState<Rules>('campaign')
 const [message,setMessage]=useState<Message>('marginals'),[style,setStyle]=useState<Style>('pragmatist'),[two,setTwo]=useState<Policy[]>(['health','housing']),[home,setHome]=useState('')
 const room=practice?'test' as const:roomOf(who),me=challengers[who],cast=useMemo(()=>castOf(room,who,scenario),[room,who,scenario]),all=(Object.keys(challengers) as Challenger[]),hard=mood({scenario,cast,timing})
 // How the room is likely to take each message, from what is known about its members.
 const suits=(m:Message)=>cast.members.filter(c=>c.traits.slice(0,2).some(t=>(messages[m].likes as string[]).includes(t))).length,puts=(m:Message)=>cast.members.filter(c=>c.traits.slice(0,2).some(t=>(messages[m].dislikes as string[]).includes(t))).length
 const real=cast.id==='ALP'?'A sitting Labor prime minister can only be challenged if three quarters of the caucus sign a petition. Party members then get half the vote.':'A Liberal opposition leader who hasn’t won an election can be removed by a simple majority: a spill motion, then a ballot.'
 return <div role="main" className="proom prSetup"><div className="prTop"><button type="button" onClick={leave}>‹ Back</button><div><h1>Challenge for the Leadership</h1><p>Win over your colleagues, choose your moment and call a ballot. If you win, you lead the party into the election.</p></div></div>
  <form onSubmit={e=>{e.preventDefault();start({seed:crypto.getRandomValues(new Uint32Array(1))[0],scenario,room,who:practice?'jim_chalmers':who,timing,level,rules:practice?'campaign':rules,pitch:{message,policies:[two[0],two[1]],style,...(home?{state:home}:{})},acts:[]});scrollTo(0,0)}}>
   <fieldset className="prWho"><legend>Who’s Challenging?</legend>{(['ALP','COA'] as const).map(side=><div key={side}><h3>{side==='ALP'?'Labor':'Liberal'} · against {roles[side].name}</h3><div>{all.filter(id=>challengers[id].side===side).map(id=>{const open=!can||can(id);return <button type="button" key={id} aria-pressed={!practice&&who===id} disabled={!open} onClick={()=>{setWho(id);setPractice(false)}}><img src={'../'+portraitOf(challengers[id].name).src} alt=""/><b>{challengers[id].name}</b><small>{!open?'Card needed':load(id)?'Challenge in progress':canLead(id)?'Has won an election':challengers[id].home}</small></button>})}</div></div>)}
    <div className="prMe">{practice?<p><b>Practice Room.</b> Jim Chalmers against 34 invented colleagues. You need 19 of 36 votes. Good for a first try.</p>:<p><b>{me.name}</b> needs {rules==='authentic'&&cast.id==='ALP'?Math.ceil(cast.voters*.75):cast.majority} of {cast.voters} votes in the {cast.room}. {me.room.good} {me.room.bad}</p>}<label className="prCheck"><input type="checkbox" checked={practice} onChange={e=>setPractice(e.target.checked)}/><span>Play the small practice room instead</span></label></div></fieldset>
   <Choose name="when" legend="When Will You Strike?" value={timing} set={setTiming} items={(Object.keys(timings) as Timing[]).map(k=>[k,timings[k].name,timings[k].about])}/>
   <Choose name="scenario" legend="Starting Conditions" value={scenario} set={setScenario} items={betaScenarios.map(k=>{const n=mood({scenario:k,cast,timing});return [k,scenarios[k].title,n>=.75?'Your party is in trouble. Colleagues are worried.':'Your party is doing well. Change is hard to argue for.']})}/>
   <Choose name="level" legend="Difficulty" value={level} set={setLevel} items={(Object.keys(levels) as Level[]).map(k=>[k,levels[k].name,levels[k].about])}/>
   {!practice&&<Choose name="rules" legend="Rules" value={rules} set={setRules} items={[['campaign','Campaign Rules','Most votes wins. A tie keeps the leader.'],['authentic','The Party’s Real Rules',real]]}/>}
   <Choose name="message" legend="Your Message" value={message} set={setMessage} items={(Object.keys(messages) as Message[]).map(k=>[k,messages[k].name,'Suits '+suits(k)+' colleagues and puts off '+puts(k)+'. '+messages[k].risk])}/>
   <Choose name="style" legend="Your Style" value={style} set={setStyle} items={(Object.keys(styles) as Style[]).map(k=>[k,styles[k].name,styles[k].good+' '+styles[k].bad])}/>
   <fieldset className="prTwo"><legend>Two Policies · {two.length} of 2</legend>{policies.map(p=><label key={p}><input type="checkbox" checked={two.includes(p)} disabled={!two.includes(p)&&two.length===2} onChange={()=>setTwo(two.includes(p)?two.filter(x=>x!==p):[...two,p])}/><span><b>{title(p)}</b></span></label>)}
    <label className="prOffer"><span>A state to look after</span><select value={home} onChange={e=>setHome(e.target.value)}><option value="">None</option>{states.map(s=><option key={s}>{s}</option>)}</select><small>Colleagues there like it. You’ll have to keep the promise in the election.</small></label></fieldset>
   <div className="prGo"><button type="submit" className="prMain" disabled={two.length!==2||!practice&&!!can&&!can(who)}>Start the Challenge</button><p>{hard<.75?'This will be hard. Good polls protect a leader.':'Allow 10 to 20 minutes.'}</p></div>
   <p className="prFine">Who sits, for which seat, and what job they hold are real as of December 2026. Everything they think, say, promise and vote here is invented.</p>
  </form></div>
}

type View='desk'|'board'|'phone'|'laptop'|'folder'|'paper'|'notes'|'pass'
const risk=(m:Colleague)=>m.margin===undefined?'Senator for '+m.state:(m.seat?m.seat+', ':'')+m.state+' · '+(m.margin<0?'on course to lose by '+Math.abs(m.margin).toFixed(1):m.margin.toFixed(1)+' point margin')
const days=['Monday morning','Monday afternoon','Monday evening','Monday night','Tuesday morning','Tuesday afternoon'],months=['May','June','July','August','September','October','November','February','March','April']
const when=(r:State)=>r.timing==='early'?months[r.round-1]:days[r.round-1]
function useNotes(who:string){
 const key=slot(who)+'_notes',[notes,set]=useState<Record<string,string>>(()=>{try{return JSON.parse(get(key)??'{}')}catch{return {}}})
 return [notes,(id:string,text?:string)=>set(n=>{const next={...n};if(text===undefined)delete next[id];else next[id]=text;put(key,JSON.stringify(next));return next})] as const
}
function Contest({save,keep,again,leave,begin,defend}:{save:RoomSave,keep:(s:RoomSave)=>void,again:()=>void,leave:()=>void,begin:(h:Handover)=>void,defend?:(seat:string)=>void}){
 const r=useMemo(()=>run(save),[save]),t=tally(r),guess=estimate(r),goal=target(r),me=r.cast.challenger,l=last(r.cast.leader.name)
 const [view,go_]=useState<View>('desk'),[who,pick]=useState<string>(),[asking,ask]=useState(false),[note,tell]=useState(''),[sound,setSound]=useState(soundPref),[counting,count]=useState(false),[notes,jot]=useNotes(nameOfSave(save)),[lit,light]=useState<string[]>([])
 const cue=(c:Cue)=>playCue(c,sound),busy=!!r.event||!!r.talk
 const go=(v:View)=>{cue(v==='phone'?'pin':'release');go_(v)}
 const act=(a:Act)=>{
  const no=blocked(r,a);if(no){tell(no);return}
  const next={...save,acts:[...save.acts,a]},after=run(next),news=after.news.slice(r.news.length),joined=news.filter(n=>n.who&&after.minds[n.who]?.said&&!r.minds[n.who].said).map(n=>n.who!)
  if(a.type==='call')cue('dial')
  if(joined.length)setTimeout(()=>cue('magnet'),350);if(after.event||after.talk)setTimeout(()=>cue('ring'),a.type==='round'?500:300);if(a.type==='leak')cue('press')
  light(joined);tell(news.map(n=>n.text).join(' '));ask(false)
  if(after.over&&!r.over&&after.over.kind!=='withdrew')count(true)
  if(a.type==='round'){pick(undefined);go_('desk');scrollTo(0,0)}
  // Remember who was ahead after round three, for the comeback seal.
  if(a.type==='round'&&r.round===3&&trailing(r))put(slot(nameOfSave(save))+'_behind',String(save.seed))
  if(after.over?.kind==='won'&&!r.over)award(earned(after,get(slot(nameOfSave(save))+'_behind')===String(save.seed)),save.seed,challengers[me.leader].home)
  keep(next)
 }
 const call=(id:string)=>{pick(id);go('phone')}
 useEffect(()=>{if(!lit.length)return;const k=setTimeout(()=>light([]),1800);return ()=>clearTimeout(k)},[lit])
 if(r.over)return counting?<Ballot r={r} done={()=>count(false)} cue={cue}/>:<After r={r} act={act} again={again} leave={leave} begin={begin} defend={defend}/>
 const hour=hourOf(r.round,r.rounds),e=eventNow(r),unread=r.news.filter(n=>n.round===r.round).length
 const nav:[View,string,number?][]=[['phone','Phone'],['board','Board'],['laptop','Laptop'],['folder','Promises',r.given.length||undefined]]
 return <div role="main" className={'proom prRoom'+(view==='desk'?'':' open')} data-hour={hour}>
  <div className="prBar"><div className="prWhen"><small>Canberra</small><b>{when(r)}</b></div><div><small>Round</small><b>{r.round} of {r.rounds}</b></div><div><small>Time Left</small><b>{r.time}</b></div><div><small>Capital</small><b>{r.capital}</b></div><div><small>Exposure</small><b>{r.exposure}</b></div><div><small>Your Word</small><b>{word(r)}</b></div></div>
  <div className="prDesk"><Room hour={hour} round={r.round} rounds={r.rounds}/><Strip hour={hour}/>
   <Whiteboard r={r} t={t} guess={guess} goal={goal} lit={lit} open={()=>go('board')}/>
   <div className="prThings">
    <button className="prThing phone" onClick={()=>go('phone')}><Object_ of="phone"/><span>Phone</span></button>
    <button className="prThing laptop" onClick={()=>go('laptop')}><Object_ of="laptop"/><span>Laptop{unread?<i>{unread}</i>:null}</span></button>
    <button className="prThing folder" onClick={()=>go('folder')}><Object_ of="folder"/><span>Promises{r.given.length?<i>{r.given.length}</i>:null}</span></button>
    <button className="prThing paper" onClick={()=>go('paper')}><Object_ of="paper"/><span>Newspaper</span></button>
    <button className="prThing notes" onClick={()=>go('notes')}><Object_ of="notes"/><span>Notes</span></button>
    <button className="prThing pass" onClick={()=>go('pass')}><Object_ of="pass"/><span>Rules</span></button>
   </div>
   <p className="prNote" role="status">{note||(r.round===1&&!save.acts.length?'Start with the phone. Organisers bring their friends with them.':r.time?'You have '+r.time+' time left this round.':'You’re out of time. End the round.')}</p>
  </div>
  {view!=='desk'&&<Sheet title={{board:'The Whiteboard',phone:'The Telephone',laptop:'The Laptop',folder:'Your Promises',paper:'The Newspaper',notes:'Your Notes',pass:'Rules and Traits',desk:''}[view]} close={()=>{go_('desk');cue('release')}}>
   {note&&view==='phone'&&<p className="prNote inSheet" role="status">{note}</p>}
   {view==='board'&&<Board r={r} t={t} guess={guess} goal={goal} lit={lit} call={call} notes={notes}/>}
   {view==='phone'&&<Telephone r={r} who={who} pick={id=>{pick(id);cue('pin')}} act={act} notes={notes} jot={jot}/>}
   {view==='laptop'&&<Laptop r={r} act={act} call={call}/>}
   {view==='folder'&&<Folder r={r} call={call}/>}
   {view==='paper'&&<Newspaper r={r}/>}
   {view==='notes'&&<Notes r={r} notes={notes} jot={jot} call={call}/>}
   {view==='pass'&&<div className="prPass"><p>You need <b>{goal.votes} of {r.cast.voters}</b> votes: {goal.name}. You and {l} each start with one.</p><ul><li>Each round gives you time. Calls take 1, or 2 for an organiser.</li><li>An organiser who joins you brings their close allies.</li><li>Colleagues who are nearly there will tell you what they want.</li><li>{l} hears about you as Exposure rises, and calls your supporters. At 100 the ballot happens at the end of the round.</li><li>What you see on the board is what you believe. Calls, research and counts make it more certain.</li><li>After {freeJobs(r)} promised jobs, each new one makes your word worth less.</li></ul>
    <h3>{me.name}</h3><p>{challengers[me.leader].room.good} {challengers[me.leader].room.bad}</p><p>Your pitch: <b>{messages[r.pitch.message].name}</b>, with {r.pitch.policies.join(' and ')}{r.pitch.state?', and '+r.pitch.state:''}. Style: <b>{styles[r.pitch.style].name}</b>. {styles[r.pitch.style].bad}</p>
    <h3>What {l} Is Like</h3><p>{r.round>2||r.exposure>=20?rivals[r.rivalStyle]:'You’ll know more once the challenge is under way.'}</p>
    <div className="prGo"><button onClick={()=>{setSound(!sound);saveSoundPref(!sound)}}>Sound {sound?'On':'Off'}</button><button onClick={leave}>Save and Leave</button></div></div>}
  </Sheet>}
  <div className="prDock"><div role="navigation" aria-label="Desk">{nav.map(([v,n,k])=><button key={v} aria-current={view===v?'page':undefined} onClick={()=>go(v)}>{v!=='board'&&<Object_ of={v as 'phone'}/>}{n}{k?<i>{k}</i>:null}</button>)}</div>
   <button className="prBallot" onClick={()=>ask(true)}>Call the Ballot</button><button className="prMain" disabled={busy} onClick={()=>act({type:'round'})}>{r.round===r.rounds?'To the Ballot':'End Round'}{r.time?<small>{r.time} time left</small>:null}</button></div>
  {asking&&!busy&&<Ask close={()=>ask(false)}><h2>Call the Ballot Now?</h2><p>{t.confirmed} confirmed, {t.leaning} leaning and {t.open} undecided. You’d expect about {guess} votes. You need {goal.votes}.</p>
   <p>{guess>=goal.votes*1.06?'The numbers look good, but '+r.cast.members.filter(m=>unverified(r,m.id)&&!r.minds[m.id].said).length+' colleagues are unverified.':guess>=goal.votes?'This is very close. One or two changes of mind could decide it.':'On these numbers you’d lose.'}{r.seen.length?' '+l+' knows about '+r.seen.length+' of the people you’ve spoken to.':''}</p>
   <div><button className="prMain" onClick={()=>act({type:'ballot'})}>Call It</button><button onClick={()=>ask(false)}>Keep Working</button><button onClick={()=>act({type:'withdraw'})}>Stand Aside</button></div></Ask>}
  {e&&<Ask key={e.id} kind={e.via}><small className="prVia">{{phone:'Incoming call',paper:'In the news',laptop:'On your laptop',door:'At the door'}[e.via]}</small><h2>{e.title}</h2>{e.who&&<Who m={r.cast.byId.get(e.who)!} r={r}/>}<p>{e.text}</p><div>{e.choices.map((c,k)=><button key={k} onClick={()=>act({type:'event',pick:k})}>{c}</button>)}</div></Ask>}
  {r.talk&&!e&&<Ask key={r.talk.who} kind="phone"><small className="prVia">Still on the line</small><h2>They Want Something</h2><Who m={r.cast.byId.get(r.talk.who)!} r={r}/><p>{demandText(r,r.talk)}</p><div>{([['agree','Agree',agreeing(r)],['half','Say you’ll do your best','Costs nothing. It may not be enough.'],['later','Ask to ring back','Free call next round.'],['refuse','Say no','They’ll respect it, and stay where they are.']] as [Reply,string,string][]).map(([how,n,about])=>{const no=blocked(r,{type:'reply',how});return how==='half'&&no?null:<button key={how} disabled={!!no} onClick={()=>act({type:'reply',how})}><b>{n}</b><small>{no||about}</small></button>})}</div></Ask>}
 </div>
}
const agreeing=(r:State)=>{const d=r.talk!.demand;return d.kind==='post'?'Goes in your promises.'+(jobsGiven(r)>=freeJobs(r)?' Your word will be worth less.':''):d.kind==='respect'?'You’ll be held to it when you form your team.':d.kind==='numbers'?'They join by themselves once you get there.':'You’ll have to keep it during the election.'}
const word=(r:State)=>r.credibility>=65?'Trusted':r.credibility>=45?'Good':r.credibility>=25?'Shaky':'Poor'
const Face=({m}:{m:Colleague})=>{const src=face(m),[bad,fail]=useState(false);return src&&!bad?<img src={src} alt="" loading="lazy" onError={()=>fail(true)}/>:<span className="prInitials" aria-hidden="true">{m.name.split(/[ -]/).map(s=>s[0]).slice(0,2).join('')}</span>}
const Who=({m,r}:{m:Colleague,r:State})=><div className="prCard"><Face m={m}/><p><b>{m.name}</b><small>{m.job} · {risk(m)}<br/>{r.minds[m.id].said?'With you':groups[sideOf(r,m.id)]}</small></p></div>

function Ask({children,close,kind}:{children:ReactNode,close?:()=>void,kind?:string}){
 const box=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=box.current!;d.showModal();return ()=>d.close()},[])
 return <dialog className="proom prAsk" data-kind={kind} ref={box} onCancel={e=>{e.preventDefault();close?.()}}>{children}</dialog>
}
function Sheet({title,children,close}:{title:string,children:ReactNode,close:()=>void}){
 const box=useRef<HTMLDivElement>(null)
 useEffect(()=>{box.current?.querySelector<HTMLElement>('.prBack')?.focus({preventScroll:true});const k=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))close()};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[title])
 return <><div className="prShade" onClick={close}/><div className="prSheet" ref={box} role="region" aria-label={title}><div className="prSheetTop"><button className="prBack" onClick={close}>‹ Desk</button><h2>{title}</h2></div><div className="prBody">{children}</div></div></>
}
const Meter=({r,t,goal}:{r:State,t:ReturnType<typeof tally>,goal:number})=><div className="prMeter" aria-hidden="true">{sides.map(s=><i key={s} data-side={s} style={{flexGrow:t[s]}}/>)}<em style={{left:goal/r.cast.voters*100+'%'}}/></div>
type Count={r:State,t:ReturnType<typeof tally>,guess:number,goal:ReturnType<typeof target>,lit:string[]}
function Whiteboard({r,t,guess,goal,lit,open}:Count&{open:()=>void}){
 const near=(s:Side[],n:number)=>r.cast.members.filter(m=>s.includes(sideOf(r,m.id))).sort((a,b)=>Number(lit.includes(b.id))-Number(lit.includes(a.id))||b.post-a.post||r.minds[b.id].est-r.minds[a.id].est).slice(0,n)
 return <button className="prWhite" onClick={open} aria-label={'Whiteboard. '+t.confirmed+' confirmed, '+t.leaning+' leaning, '+t.open+' undecided, '+t.rival+' with the leader. '+goal.votes+' needed.'}>
  <div className="prNeed"><strong>{t.confirmed}</strong><span>confirmed of <b>{goal.votes}</b> needed</span><em>about {guess} today</em></div><Meter r={r} t={t} goal={goal.votes}/>
  <div className="prColsW">{([['Your Camp',['confirmed','leaning'],t.yours],['Undecided',['open'],t.open],[last(r.cast.leader.name),['rival'],t.rival]] as [string,Side[],number][]).map(([n,s,k])=><div key={n} data-side={s[0]}><h3>{n} <b>{k}</b></h3><div>{near(s,20).map(m=><span key={m.id} className={'prMag'+(m.link==='organiser'?' boss':'')+(lit.includes(m.id)?' lit':'')} data-side={sideOf(r,m.id)}><Face m={m}/></span>)}</div></div>)}</div></button>
}
const views=['Numbers','Networks','Faction','State','Seat Risk','Ministry'] as const
function Board({r,t,guess,goal,lit,call,notes}:Count&{call:(id:string)=>void,notes:Record<string,string>}){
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
const rank=(m:Colleague)=>m.link==='organiser'?0:m.link==='ally'?1:2
const badges=(r:State,m:Colleague,notes:Record<string,string>)=>{const x=r.minds[m.id];return ' '+[x.wavered&&'!',!x.said&&unverified(r,m.id)&&'?',r.given.some(g=>g.to===m.id||g.kind==='post'&&g.for===m.id)&&'●',x.callback&&'☎',notes[m.id]!==undefined&&'★'].filter(Boolean).join(' ')}

const filters=['Suggested','Organisers','Call Back','Marginal','Everyone'] as const
function Telephone({r,who,pick,act,notes,jot}:{r:State,who?:string,pick:(id?:string)=>void,act:(a:Act)=>void,notes:Record<string,string>,jot:(id:string,t?:string)=>void}){
 const [query,find]=useState(''),[by,show]=useState<typeof filters[number]>('Suggested'),q=query.trim().toLowerCase(),x=(m:Colleague)=>r.minds[m.id]
 const free=r.cast.members.filter(m=>!x(m).said)
 const list=useMemo(()=>q?r.cast.members.filter(m=>[m.name,m.seat??'',m.state,m.faction,m.network?r.cast.networks.find(n=>n.id===m.network)!.name:''].some(s=>s.toLowerCase().includes(q))):by==='Everyone'?[...r.cast.members].sort((a,b)=>last(a.name).localeCompare(last(b.name))):by==='Organisers'?r.cast.members.filter(m=>m.link==='organiser').sort((a,b)=>Number(!!x(a).said)-Number(!!x(b).said)||x(b).est-x(a).est):by==='Call Back'?r.cast.members.filter(m=>x(m).callback||x(m).wavered||x(m).when!==undefined&&!x(m).said):by==='Marginal'?free.filter(m=>(m.margin??99)<4).sort((a,b)=>a.margin!-b.margin!):
  [...free].map(m=>({m,n:(m.link==='organiser'?gainOf(r,m).length*4:0)+x(m).est*.6+(x(m).callback===r.round?40:0)+(x(m).wavered?18:0)-x(m).used.length*6})).filter(z=>x(z.m).est>-45).sort((a,b)=>b.n-a.n).slice(0,14).map(z=>z.m),[r,q,by])
 return <div className={'prPhone'+(who?' talking':'')}><div className="prDirectory"><label className="prSearch"><span>Search by name, seat or faction</span><input value={query} onChange={e=>find(e.target.value)} type="search"/></label>
  <div className="prTabs">{filters.map(f=><button key={f} aria-pressed={!q&&by===f} onClick={()=>{show(f);find('')}}>{f}</button>)}</div>
  <div className="prList">{list.map(m=><button key={m.id} data-side={sideOf(r,m.id)} aria-pressed={who===m.id} onClick={()=>pick(m.id)}><Face m={m}/><b>{m.name}</b><small>{groups[sideOf(r,m.id)]}{x(m).callback===r.round?' · waiting for your call, free':''}{m.link==='organiser'&&!x(m).said?' · organiser, up to '+gainOf(r,m).length+' votes':' · '+(m.seat??m.state)}{badges(r,m,notes)}</small></button>)}{!list.length&&<p>Nobody here.</p>}</div></div>
  <div className="prPerson">{who?<Person key={who} r={r} m={r.cast.byId.get(who)!} act={act} back={()=>pick(undefined)} note={notes[who]} jot={t=>jot(who,t)}/>:<div className="prIdle"><Object_ of="phone"/><p>Pick someone to ring.</p></div>}</div></div>
}
function Person({r,m,act,back,note,jot}:{r:State,m:Colleague,act:(a:Act)=>void,back:()=>void,note?:string,jot:(t?:string)=>void}){
 const x=r.minds[m.id],net=r.cast.networks.find(n=>n.id===m.network),allies=r.cast.members.filter(c=>c.network===m.network&&c.link==='ally'),boss=net&&r.cast.byId.get(net.organiser)
 const [offers,setOffers]=useState<Record<string,string>>({}),[policy,setPolicy]=useState(false),[visit,setVisit]=useState(false),[twice,sure]=useState(false)
 const free=(id:string)=>!r.given.some(g=>g.kind==='post'&&g.for===id&&!g.broken)
 const offer:Offer[]=[...Object.entries(offers).filter(([id,p])=>p&&free(id)).map(([id,post])=>({kind:'post' as const,post,for:id})),...(policy?[{kind:'policy' as const}]:[]),...(visit?[{kind:'campaign' as const}]:[])]
 const taken=(p:string)=>r.given.find((g):g is Extract<typeof g,{kind:'post'}>=>g.kind==='post'&&g.post===p&&!g.broken),clash=offer.filter(o=>o.kind==='post'&&taken(o.post)) as Extract<Offer,{kind:'post'}>[]
 const make=(say:Line):Extract<Act,{type:'call'}>=>({type:'call',to:m.id,say,...(offer.length&&say!=='sound'?{offer,...(clash.length&&twice?{double:true as const}:{})}:{})})
 const gives=(c:Colleague)=><label key={c.id} className="prOffer"><span>{c.id===m.id?'A job for them':'A job for '+c.name}</span><select value={offers[c.id]??''} onChange={e=>{setOffers({...offers,[c.id]:e.target.value});sure(false)}}><option value="">No offer</option>{r.cast.posts.map(p=><option key={p.id} value={p.id}>{p.name}{taken(p.id)?' · already promised':c.holds===p.id?' · the job they have now':p.value>=c.wants?' · what they want':''}{p.holder&&p.holder!==c.id&&!taken(p.id)?' · held by '+last(r.cast.byId.get(p.holder)!.name):''}</option>)}</select></label>
 const c=costOf(r,make('case')),gain=gainOf(r,m).length
 return <><button className="prBackList" onClick={back}>‹ Directory</button><Who m={m} r={r}/>
  <p className="prManner">{m.name} {hearing(m.traits[0],x.est)}</p>
  <dl><dt>Nature</dt><dd>{m.traits.map((t,k)=><span key={t} title={nature[t]}>{t}{k<2?', ':''}</span>)}</dd><dt>Cares About</dt><dd>{title(m.policy)}</dd><dt>Certainty</dt><dd>{x.said?x.wavered?'Said yes, but wavering':'Said yes':x.when!==undefined?'Will join once you have '+x.when+' confirmed':unverified(r,m.id)?'Unverified. This is a guess.':'You’ve checked recently'}</dd>{net&&<><dt>Network</dt><dd>{net.name}{m.link==='organiser'?', as organiser':m.link==='ally'?', follows '+boss!.name:', listens to '+boss!.name}</dd></>}{r.seen.includes(m.id)&&<><dt>{last(r.cast.leader.name)}</dt><dd>Knows they’re talking to you</dd></>}</dl>
  {!x.said&&<details><summary>Make an Offer{offer.length?' · '+offer.length:''}</summary>{free(m.id)&&gives(m)}{m.link==='organiser'&&allies.filter(a=>free(a.id)).map(gives)}
   <label className="prCheck"><input type="checkbox" checked={policy} disabled={pledges(r)+Number(visit)>=PLEDGES&&!policy} onChange={e=>setPolicy(e.target.checked)}/><span>Protect their work on {m.policy}</span></label>
   {m.margin!==undefined&&<label className="prCheck"><input type="checkbox" checked={visit} disabled={pledges(r)+Number(policy)>=PLEDGES&&!visit} onChange={e=>setVisit(e.target.checked)}/><span>Campaign in {m.seat??'their seat'}</span></label>}
   {!!clash.length&&<div className="prWarn"><p>{clash.map(o=>postOf(r,o.post).name+' is already promised to '+r.cast.byId.get(taken(o.post)!.for)!.name+'.').join(' ')} If they find out, both will turn on you and your word will suffer. If you win, Unity falls by 6.</p><label className="prCheck"><input type="checkbox" checked={twice} onChange={e=>sure(e.target.checked)}/><span>Promise it twice anyway</span></label></div>}
   <p>If they say no, the offer is withdrawn.</p></details>}
  {x.said?<p>{m.name} is with you.{x.wavered?' Ring them if you want to be sure.':''}</p>:<p className="prCost">{gain>1?'Worth up to '+gain+' votes. ':''}{c.time?'Each call takes '+c.time+' time.':'This call is free.'}</p>}
  <div className="prLines">{(Object.keys(lines) as Line[]).filter(k=>!x.said||x.wavered&&k!=='sound').map(k=>{const a=make(k),no=blocked(r,a),p=preview(r,a),why=p.moved.filter(z=>factors[z.k]).sort((y,z)=>Math.abs(z.by)-Math.abs(y.by)).slice(0,2).map(z=>factors[z.k][z.by>0?0:1])
   return <button key={k} disabled={!!no} onClick={()=>act(a)}><b>{lines[k].name}</b><q>{lines[k].say}</q><small>{no||(k==='sound'||x.said?lines[k].about:<><strong data-band={p.band}>{p.band}</strong>{why.length?' · '+why.join('. ')+'.':''}</>)}</small></button>})}</div>
  <label className="prOffer"><span>Your note</span><input value={note??''} maxLength={120} onChange={e=>jot(e.target.value||undefined)}/></label></>
}

const tabs=['News','Actions','Polling','Networks','Calendar'] as const
function Laptop({r,act,call}:{r:State,act:(a:Act)=>void,call:(id:string)=>void}){
 const [tab,open]=useState<typeof tabs[number]>('Actions'),l=last(r.cast.leader.name),mine=r.cast.members.filter(m=>m.margin!==undefined),losing=mine.filter(m=>m.margin!<0).length
 const do_=(a:Act,name:string,about:string)=>{const no=blocked(r,a),c=costOf(r,a);return <button key={name} disabled={!!no} onClick={()=>act(a)}><b>{name}</b><small>{no||about}<br/>{[c.time&&c.time+' time',c.capital&&c.capital+' capital'].filter(Boolean).join(' · ')}</small></button>}
 // Hypothetical, and it moves with the contest. It isn't a real poll.
 const you=Math.round(Math.max(8,Math.min(58,24+mood(r)*9+(r.credibility-50)*.12+(r.announced?5:0)+r.leaked.length*1.5))),them=Math.round(Math.max(12,46-mood(r)*13+(50-r.credibility)*.05))
 return <><div className="prTabs" role="tablist">{tabs.map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>open(t)}>{t}</button>)}</div>
  {tab==='News'&&<ol className="prNews">{[...r.news].reverse().slice(0,40).map((n,k)=><li key={r.news.length-k} data-kind={n.kind}><small>Round {n.round}</small> {n.text}{n.who&&!r.minds[n.who].said&&n.kind!=='you'&&<button onClick={()=>call(n.who!)}>Call</button>}</li>)}{!r.news.length&&<li>Nothing yet. It won’t last.</li>}</ol>}
  {tab==='Actions'&&<div className="prActs">{do_({type:'poll'},'Private Polling','Shows whether the party does better with you. Needed before you can leak it.')}{do_({type:'count'},'Independent Count','Checks the colleagues you know least about, and warns you about waverers.')}{do_({type:'announce'},'Declare in Public','People trust your word more. Exposure +30.')}
   <h3>Meet a Faction</h3>{r.cast.factions.map(f=>do_({type:'meeting',faction:f},f==='Unaligned'?'The Unaligned':f==='Moderates'?'The Moderates':'The '+f,r.cast.members.filter(m=>m.faction===f).length+' colleagues hear your case. Exposure +9.'))}<h3>Leaks</h3>{(Object.keys(leaks) as (keyof typeof leaks)[]).map(k=>do_({type:'leak',kind:k},leaks[k].name,leaks[k].about+' Each leak costs Unity if you win.'))}</div>}
  {tab==='Networks'&&<div className="prNets">{r.cast.networks.map(n=>{const ms=r.cast.members.filter(m=>m.network===n.id),boss=r.cast.byId.get(n.organiser)!,yes=ms.filter(m=>['confirmed','leaning'].includes(sideOf(r,m.id))).length;return <div key={n.id}><h3>{n.name} <small>{yes} of {ms.length} yours</small></h3><p>{boss.name} organises.{r.endorsed.includes(boss.id)?' With you.':r.against.includes(boss.id)?' Backing '+l+'.':''}</p><div className="prActs"><button onClick={()=>call(boss.id)}><b>Call {last(boss.name)}</b><small>Up to {gainOf(r,boss).length} votes</small></button>{do_({type:'research',network:n.id},'Research','Find out where everyone stands.')}{do_({type:'mobilise',network:n.id},'Work the Phones','Your organiser speaks to the rest.')}{do_({type:'reconcile',network:n.id},'Mend Fences','They warm to you. Unity +2 if you win.')}</div></div>})}</div>}
  {tab==='Polling'&&<div className="prPolls"><p>In {scenarios[r.scenario].title}, <b>{losing} of {mine.length}</b> of your party’s seats would be lost.</p><h3>Who Should Lead? <small>Made up for this game</small></h3>{([[r.cast.challenger.name,you],[r.cast.leader.name,them],['Someone else or unsure',100-you-them]] as [string,number][]).map(([n,v])=><div key={n} className="prBarRow"><span>{n}</span><i style={{width:v+'%'}}/><b>{v}%</b></div>)}<p>Give or take 4 points. {r.polled?mood(r)>=.75?'Your private polling says the party gains about '+(mood(r)*1.4).toFixed(1)+' points under you.':'Your private polling finds no gain from changing leader.':'Private polling would tell you what changing leader is worth.'}</p>
   <h3>Seats at Risk</h3><div className="prList">{mine.sort((a,b)=>a.margin!-b.margin!).slice(0,14).map(m=><button key={m.id} data-side={sideOf(r,m.id)} onClick={()=>call(m.id)}><Face m={m}/><b>{m.name}</b><small>{risk(m)}</small></button>)}</div></div>}
  {tab==='Calendar'&&<ol className="prCal">{Array.from({length:r.rounds},(_,k)=>{const x={...r,round:k+1},back=k+1===r.round?r.cast.members.filter(m=>r.minds[m.id].callback===k+1):k===r.round?r.cast.members.filter(m=>r.minds[m.id].callback===k+1):[];return <li key={k} aria-current={k+1===r.round?'step':undefined}><b>{k+1}. {when(x)}</b><small>{k+1<r.round?'Done':k+1===r.rounds?'The party meets. The ballot follows this round.':k+1===r.round?'Now':''}{back.length?' · Ring '+back.map(m=>m.name).join(', '):''}</small></li>})}</ol>}</>
}
function Folder({r,call}:{r:State,call:(id:string)=>void}){
 const free=capacity(r),over=jobsGiven(r)-freeJobs(r)
 return <div className="prFolder"><p>{jobsGiven(r)} jobs and {pledges(r)} campaign promises. {free.length} of {r.cast.posts.length} jobs are free. {over>=0?'Each further job makes your word worth less, and crowds your front bench.':'After '+freeJobs(r)+' jobs, each new one makes your word worth less.'}</p>
  {r.cast.posts.map(p=>{const to=r.given.filter(g=>g.kind==='post'&&g.post===p.id) as Extract<typeof r.given[number],{kind:'post'}>[],h=p.holder&&r.cast.byId.get(p.holder);return <div key={p.id} className={'prPost'+(to.length>1?' clash':to.length?' given':'')}><b>{p.name}</b><span>{to.length?to.map(g=><button key={g.for} onClick={()=>call(g.for)}>{r.cast.byId.get(g.for)!.name}{g.broken?' · found out':''}</button>):<small>Free</small>}</span>{h&&!to.some(g=>g.for===h.id)&&<small>{to.length?h.name+' would lose it':'Held by '+h.name}</small>}</div>})}
  <h3>To Keep During the Election</h3>{r.pitch.state&&<p>Look after {r.pitch.state}.</p>}{r.given.filter(g=>g.kind!=='post').map((g,k)=><p key={k}>{r.cast.byId.get(g.to)!.name}: {g.kind==='policy'?'protect their work on '+r.cast.byId.get(g.to)!.policy:'campaign in '+(r.cast.byId.get(g.to)!.seat??'their seat')}.</p>)}{!!r.respect&&<p>{last(r.cast.leader.name)} will be treated with respect.</p>}{!r.pitch.state&&!pledges(r)&&!r.respect&&<p>Nothing yet.</p>}</div>
}
/** The front page follows how much is public. */
function Newspaper({r}:{r:State}){
 const l=last(r.cast.leader.name),me=last(r.cast.challenger.name),x=r.exposure,[head,sub]=x<20?['Quiet Week in Canberra','Colleagues say '+l+' has the full support of the room.']:x<40?['Whispers About '+l,'Several people are said to be asking questions about the leadership.']:x<60?[me+' Camp Sounds Out Colleagues','Nobody will say so on the record.']:x<80?['Leadership Crisis','Both sides claim to be ahead. Both can’t be right.']:['Open Warfare','A ballot now looks certain.'],leak=[...r.news].reverse().find(n=>n.kind==='leak')
 return <div className="prPaper"><small>{when(r)} · Fiction</small><h1>{head}</h1><p><b>{sub}</b></p><div><p>{leak?leak.text:'There is no sign of a leak so far.'}</p><p>{r.scenario==='recovers'===(r.cast.party==='ALP')?'The party’s polls have improved, which helps '+l+'.':'Poor polls have members in marginal seats worried.'}</p><p>{r.news.filter(n=>n.kind==='rival').at(-1)?.text??l+' was at a school in western Sydney yesterday.'}</p></div></div>
}
function Notes({r,notes,jot,call}:{r:State,notes:Record<string,string>,jot:(id:string,t?:string)=>void,call:(id:string)=>void}){
 const m=(id:string)=>r.cast.byId.get(id)!,todo=r.cast.members.filter(m=>r.minds[m.id].callback||r.minds[m.id].wavered&&!r.minds[m.id].said||r.minds[m.id].when!==undefined&&!r.minds[m.id].said)
 return <div className="prNotebook"><h3>To Do</h3>{todo.map(c=><p key={c.id}><button onClick={()=>call(c.id)}>{c.name}</button> {r.minds[c.id].callback?'is waiting for your call'+(r.minds[c.id].callback!>r.round?' next round':', free this round'):r.minds[c.id].wavered?'is having second thoughts':'joins once you have '+r.minds[c.id].when+' confirmed'}.</p>)}{!todo.length&&<p>Nothing to follow up.</p>}<h3>Your Notes</h3>{Object.keys(notes).filter(m).map(id=><p key={id}><button onClick={()=>call(id)}>{m(id).name}</button> {notes[id]} <button aria-label={'Remove note on '+m(id).name} onClick={()=>jot(id)}>Remove</button></p>)}{!Object.keys(notes).length&&<p>Add a note to anyone from the phone. Only you see it, and it changes nothing.</p>}</div>
}

/** The count, quick at first and slower near the majority. The result is already settled. */
function Ballot({r,done,cue}:{r:State,done:()=>void,cue:(c:Cue)=>void}){
 const o=r.over!,n=r.cast.voters,quick=calm(),[k,step]=useState(quick?n:0),[fast,hurry]=useState(false)
 const order=useMemo(()=>{// A fixed shuffle that keeps it close for as long as it can.
  const out:boolean[]=[];let y=o.yes,x=o.no;while(y+x){const want=y/(y+x)>=.5,flip=(out.length*7+r.seed)%5<2,yes=y&&(!x||(flip?!want:want));out.push(!!yes);if(yes)y--;else x--}return out},[])
 const yes=order.slice(0,k).filter(Boolean).length,no=k-yes,close=Math.max(yes,no)>r.cast.majority-6
 useEffect(()=>{if(k>=n)return;const id=setTimeout(()=>{step(k+1);if(k%2===0)cue('magnet')},fast?12:close?230:Math.max(35,4200/n));return ()=>clearTimeout(id)},[k,fast])
 useEffect(()=>{if(k>=n)cue(o.kind==='won'?'milestone-good':'milestone-bad')},[k>=n])
 return <div role="main" className="proom prCounting"><small>{r.cast.room}</small><h1>{k<n?'The Votes Are Being Counted':o.kind==='won'?last(r.cast.challenger.name)+' Wins':last(r.cast.leader.name)+' Holds On'}</h1>
  <div className="prTally"><div><b>{yes}</b><span>{last(r.cast.challenger.name)}</span></div><div><b>{no}</b><span>{last(r.cast.leader.name)}</span></div></div>
  <div className="prMeter big" aria-hidden="true"><i data-side="confirmed" style={{flexGrow:yes}}/><i data-side="none" style={{flexGrow:n-k}}/><i data-side="rival" style={{flexGrow:no}}/><em style={{left:target(r).votes/n*100+'%'}}/></div>
  <p role="status">{k<n?target(r).votes+' needed.':o.why}</p>
  {k<n?<button onClick={()=>fast?step(n):hurry(true)}>{fast?'Skip to the Result':'Speed Up'}</button>:<><ol className="prSteps">{o.steps.map(s=><li key={s.name}><b>{s.name}</b> {s.text}</li>)}</ol><button className="prMain" autoFocus onClick={done}>Continue</button></>}</div>
}

function After({r,act,again,leave,begin,defend}:{r:State,act:(a:Act)=>void,again:()=>void,leave:()=>void,begin:(h:Handover)=>void,defend?:(seat:string)=>void}){
 const o=r.over!,me=r.cast.challenger,l=last(r.cast.leader.name),home=challengers[me.leader].home
 useEffect(()=>{scrollTo(0,0)},[r.ministry,r.year.length])
 if(o.kind!=='won')return <div role="main" className="proom prEnd"><img src={'../'+portraitOf(r.cast.leader.name).src} alt=""/><h1>{o.kind==='lost'?l+' Holds On':'You Stood Aside'}</h1>
  {o.kind==='lost'&&<p className="prScore"><b>{o.yes}</b> to <b>{o.no}</b></p>}<p>{o.why}</p>{o.steps.length>1&&<ol className="prSteps">{o.steps.map(s=><li key={s.name}><b>{s.name}</b> {s.text}</li>)}</ol>}
  {o.kind==='lost'&&<p>You had {tally(r).confirmed} confirmed votes going in, counting your own. The ballot is secret, so nobody can say who changed their mind.{r.given.some(g=>g.broken)?' A job promised twice had become known.':''}{r.seen.length?' '+l+' had worked on '+Object.values(r.minds).filter(x=>x.counter<=-10).length+' of the people you’d called.':''}{r.exposure>=100?' It had become too public to wait any longer.':''}</p>}
  <p>You {r.endorsed.length?'won over '+r.endorsed.map(id=>r.cast.byId.get(id)!.name).join(', '):'didn’t win over any organisers'}. {r.leaked.length?'You leaked '+r.leaked.length+(r.leaked.length===1?' story.':' stories.'):'You never leaked.'}</p>
  <div className="prGo"><button className="prMain" onClick={again}>Try Again</button>{defend&&r.cast.id!=='test'&&<button onClick={()=>defend(home)}>Defend {home} Instead</button>}<button onClick={leave}>Main Menu</button></div></div>
 if(!r.ministry)return <Ministry r={r} act={act}/>
 if(r.timing==='early'&&r.year.length<4){const y=yearOf(r)[r.year.length];return <div role="main" className="proom prEnd"><small>{y.when} · {r.year.length+1} of 4</small><h1>{y.title}</h1><p>{y.text}</p><div className="prActs">{y.choices.map((c,k)=><button key={c.label} onClick={()=>act({type:'year',pick:k})}><b>{c.label}</b><small>{c.about}<br/>{effect(c.fx)}</small></button>)}</div></div>}
 const s=settle(r),op=s.opening,fresh=(Object.keys(seals)).filter(id=>id!=='country'&&owned(id))
 return <div role="main" className="proom prEnd prHand"><div className="prNewLeader"><img src={'../'+portraitOf(me.name).src} alt=""/><div><small>{r.cast.government?'Prime Minister':'Leader of the Opposition'}</small><h1>{me.name}</h1><p className="prScore">{o.unopposed?'Elected unopposed':<><b>{o.yes}</b> to <b>{o.no}</b></>}</p><p>{o.why}{s.label?' A year on: '+s.label+'.':''}</p></div></div>
  <h2>What It Cost</h2><table><thead><tr><th>Why</th><th>Unity</th><th>Conf.</th><th>Power</th><th>Vote</th></tr></thead><tbody>{[...s.changes,...s.year].map(c=><tr key={c.why}><td>{c.why}</td><td>{signed(c.unity)}</td><td>{signed(c.support)}</td><td>{signed(c.power)}</td><td>{signed(c.swing,1)}</td></tr>)}</tbody><tfoot><tr><th>You Start With</th><td>{op.unity}</td><td>{op.support}</td><td>{op.power}</td><td>{signed(op.swing,1)||'0'}</td></tr></tfoot></table>
  <p>{op.unity<=33?'Unity this low means one Crew card a day.':op.unity>=67?'Unity this high means three Crew cards a day.':'You’ll have two Crew cards a day.'} {op.support<=33?'One Diary card a day.':op.support>=67?'Three Diary cards a day.':'Two Diary cards a day.'}{op.fade?' '+op.fade+' points of the vote are a honeymoon, and fade after the first week.':''}</p>
  {!!op.mods.length&&<><h2>What You Carry In</h2><ul className="prMods">{op.mods.map(m=><li key={m.id} className={mods[m.id].bad?'bad':''}><b>{nameOf(m)}</b> {aboutOf(m)}</li>)}</ul></>}
  {!!op.tasks.length&&<><h2>What You Owe</h2><ul className="prMods">{op.tasks.map(t=><li key={t.id}><b>{t.name}</b> {t.about} By day {t.by}. {t.kind==='policy'?'Confidence +6, or −5 and Unity −2.':'Unity +5, or −7.'}</li>)}</ul></>}
  {!!fresh.length&&<p className="prSeals">{fresh.map(id=><span key={id} title={seals[id].detail}>{seals[id].name}</span>)}</p>}
  <div className="prGo"><button className="prMain" onClick={()=>begin({party:r.cast.party,scenario:r.scenario,leader:me.leader,opening:op})}>Begin Election Campaign</button><button onClick={again}>New Challenge</button><button onClick={leave}>Main Menu</button></div></div>
}
const effect=(f:{unity?:number,support?:number,power?:number,swing?:number})=>[f.unity&&'Unity '+signed(f.unity),f.support&&'Confidence '+signed(f.support),f.power&&'Power '+signed(f.power),f.swing&&'Vote '+signed(f.swing,1)].filter(Boolean).join(' · ')
function Ministry({r,act}:{r:State,act:(a:Act)=>void}){
 const two=contested(r),l=last(r.cast.leader.name),[give,set]=useState<Record<string,string>>(()=>Object.fromEntries(two.map(c=>[c.post.id,c.to[0]]))),[keepOld,keep]=useState(!!r.respect),[focus,choose]=useState<string[]>([])
 const s=settle({...r,ministry:{keep:keepOld,focus,give}}),gov=r.cast.government,label=gov?'Ministry':'Shadow Ministry'
 const jobs=r.cast.posts.map(p=>{const to=r.given.filter(g=>g.kind==='post'&&g.post===p.id&&!g.broken) as Extract<typeof r.given[number],{kind:'post'}>[];const id=to.length>1?give[p.id]:to[0]?.for;return {p,id}}),promoted=new Set(jobs.map(j=>j.id)),bench=jobs.map(j=>({...j,who:j.id??(j.p.holder&&!promoted.has(j.p.holder)?j.p.holder:undefined)}))
 return <div role="main" className="proom prEnd prMinistry"><h1>Form Your {label}</h1><p>Promised jobs are filled. Everyone else stays where they are, and your office fills the gaps.</p>
  {two.map(c=><fieldset key={c.post.id}><legend>{c.post.name} Was Promised Twice</legend>{c.to.map(id=><label key={id}><input type="radio" name={c.post.id} checked={give[c.post.id]===id} onChange={()=>set({...give,[c.post.id]:id})}/><span><b>{r.cast.byId.get(id)!.name}</b></span></label>)}</fieldset>)}
  <fieldset><legend>What Happens to {l}?</legend><label><input type="radio" name="old" checked={keepOld} onChange={()=>keep(true)}/><span><b>Offer a senior job</b><small>Unity +6, Confidence −1.{r.respect?' You gave your word.':''}</small></span></label><label><input type="radio" name="old" checked={!keepOld} onChange={()=>keep(false)}/><span><b>Send {l} to the backbench</b><small>{r.respect?'Breaks your word: Unity −6, Confidence −2.':'No change now.'}{r.exposure>=60?' After a fight this public, they may speak up during the election.':''}</small></span></label></fieldset>
  <fieldset className="prFocus"><legend>Lead the Campaign With · {focus.length} of 3</legend>{Object.entries(focuses).map(([k,f])=><label key={k}><input type="checkbox" checked={focus.includes(k)} disabled={focus.length===3&&!focus.includes(k)} onChange={()=>choose(focus.includes(k)?focus.filter(x=>x!==k):[...focus,k])}/><span><b>{f.name}</b><small>{mods[f.mod].about}</small></span></label>)}</fieldset>
  <details><summary>See the Whole Team</summary><ul className="prTeam">{bench.map(j=><li key={j.p.id}><b>{j.p.name}</b> {j.who?r.cast.byId.get(j.who)!.name+(j.id?' · promised':''):'Your office will choose'}</li>)}</ul></details>
  <p>Unity would start at <b>{s.opening.unity}</b> and Confidence at <b>{s.opening.support}</b>{r.timing==='early'?', before your year in office':''}.</p>
  <div className="prGo"><button className="prMain" onClick={()=>act({type:'ministry',keep:keepOld,focus,give})}>Announce the {label}</button></div></div>
}
