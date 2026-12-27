// PR2: a plain screen for the numbers game. Open it at ?effects=1#partyroom. No menu links here yet.
// The desk, whiteboard and telephone from the brief replace this layout once their design is chosen. The rules stay.
import {useEffect,useMemo,useRef,useState} from 'react'
import {portraitOf} from './data'
import {trialPrefix} from './beta'
import {betaScenarios,scenarios,type Scenario} from './house'
import type {Leadership} from './leadership'
import {colleagues,networks,posts,type Colleague,type Policy} from './partyRoomFixture'
import {act,blocked,byId,capacity,estimate,FREE_JOBS,jobsGiven,leaks,lines,MAJORITY,messages,open,pledges,PLEDGES,preview,ROUNDS,run,settle,sideOf,styles,tally,unverified,VOTERS,type Act,type Line,type Promise_,type Room,type RoomSave,type Side} from './partyRoom'
import './desk.css'
import './partyRoom.css'

const slot=trialPrefix+'party_room_1'
const policies:Policy[]=['health','housing','economy','energy','defence','migration','climate','education']
const title=(s:string)=>s[0].toUpperCase()+s.slice(1)
const groups:Record<Side,string>={confirmed:'With You',leaning:'Leaning to You',open:'Undecided',rival:'With the Leader'}
const factors:Record<string,[string,string]>={seats:['The seats argument lands','The seats argument falls flat'],case:['Your message suits them','Your message doesn’t suit them'],relation:['It helps that you get on','It strains things between you'],promises:['The offer matters to them','The offer means little'],momentum:['They like a winner','They doubt your numbers'],backing:['Someone they trust is with you','Someone they trust is against you'],faction:['Your side of the party','The other side of the party'],counter:['',''],trust:['They trust your word','They doubt your word'],private:['','']}
function load():RoomSave|undefined{
 try{const raw=localStorage.getItem(slot);if(!raw)return;const s=JSON.parse(raw) as RoomSave;run(s);return s}catch{return}
}
export type Handover={party:'ALP',scenario:Scenario,leader:NonNullable<Leadership['leader']>,opening:NonNullable<Leadership['opening']>}

export function PartyRoom({leave,begin}:{leave:()=>void,begin:(h:Handover)=>void}){
 const [save,set]=useState<RoomSave|undefined>(load)
 const keep=(s?:RoomSave)=>{set(s);try{if(s)localStorage.setItem(slot,JSON.stringify(s));else localStorage.removeItem(slot)}catch{};window.scrollTo(0,0)}
 return save?<Contest save={save} keep={keep} leave={leave} begin={begin}/>:<Pitch start={keep} leave={leave}/>
}

function Pitch({start,leave}:{start:(s:RoomSave)=>void,leave:()=>void}){
 const [scenario,setScenario]=useState<Scenario>('blues'),[message,setMessage]=useState<keyof typeof messages>('marginals'),[style,setStyle]=useState<keyof typeof styles>('pragmatist'),[two,setTwo]=useState<Policy[]>(['health','housing'])
 return <div role="main" className="proom"><div className="prTop"><h1>Chalmers Challenges Albanese</h1><p>A test room of {VOTERS} votes, just before the election. You need {MAJORITY}. Every colleague is invented, and so is everything they think and do.</p></div>
  <form className="prPitch" onSubmit={e=>{e.preventDefault();start({seed:crypto.getRandomValues(new Uint32Array(1))[0],scenario,pitch:{message,policies:[two[0],two[1]],style},acts:[]})}}>
   <fieldset><legend>Starting Conditions</legend>{betaScenarios.map(k=><label key={k}><input type="radio" name="scenario" checked={scenario===k} onChange={()=>setScenario(k)}/><span><b>{scenarios[k].title}</b><small>{k==='recovers'?'The party is recovering, so change is harder to argue for.':'The party is in trouble, so colleagues are worried.'}</small></span></label>)}</fieldset>
   <fieldset><legend>Your Message</legend>{(Object.keys(messages) as (keyof typeof messages)[]).map(k=><label key={k}><input type="radio" name="message" checked={message===k} onChange={()=>setMessage(k)}/><span><b>{messages[k].name}</b><small>Suits: {messages[k].likes.join(', ')}. {messages[k].risk}</small></span></label>)}</fieldset>
   <fieldset><legend>Your Style</legend>{(Object.keys(styles) as (keyof typeof styles)[]).map(k=><label key={k}><input type="radio" name="style" checked={style===k} onChange={()=>setStyle(k)}/><span><b>{styles[k].name}</b><small>{styles[k].good} {styles[k].bad}</small></span></label>)}</fieldset>
   <fieldset className="prTwo"><legend>Two Policies · {two.length} of 2</legend>{policies.map(p=><label key={p}><input type="checkbox" checked={two.includes(p)} disabled={!two.includes(p)&&two.length===2} onChange={()=>setTwo(two.includes(p)?two.filter(x=>x!==p):[...two,p])}/><span><b>{title(p)}</b></span></label>)}</fieldset>
   <div className="prGo"><button type="submit" className="prMain" disabled={two.length!==2}>Start the Challenge</button><button type="button" onClick={leave}>Main Menu</button></div>
  </form></div>
}

const risk=(m:Colleague)=>m.margin===undefined?'Senator, '+m.state:m.state+' · '+(m.margin<0?'on course to lose by '+Math.abs(m.margin).toFixed(1):m.margin.toFixed(1)+' point margin')
const job=(v:number)=>v>=7?'Senior minister':v>=4?'Cabinet minister':v===3?'Outer minister':v===2?'Assistant minister':'Backbencher'
function Contest({save,keep,leave,begin}:{save:RoomSave,keep:(s?:RoomSave)=>void,leave:()=>void,begin:(h:Handover)=>void}){
 const r=useMemo(()=>run(save),[save]),t=tally(r),guess=estimate(r)
 const [who,pick]=useState<string>(),[asking,ask]=useState(false),[note,tell]=useState('')
 const panel=useRef<HTMLDivElement>(null),before=useRef(r.news.length)
 useEffect(()=>{if(who&&innerWidth<=900)panel.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})},[who])
 const go=(a:Act)=>{const no=blocked(r,a);if(no){tell(no);return}
  const next={...save,acts:[...save.acts,a]},after=run(next);before.current=r.news.length
  tell(after.news.slice(r.news.length).map(n=>n.text).join(' '))
  ask(false);set_(next,a)}
 const set_=(s:RoomSave,a:Act)=>{keep_(s);if(a.type==='round')pick(undefined)}
 const keep_=(s:RoomSave)=>{const y=scrollY;keep(s);if(s.acts.at(-1)?.type==='call')scrollTo(0,y)}
 if(r.over)return <Result r={r} again={()=>keep(undefined)} leave={leave} begin={begin}/>
 const actions:{a:Act,name:string,about:string,cost:string}[]=[
  {a:{type:'poll'},name:'Private Polling',about:'Shows whether the party does better with you.',cost:'1 time · 10 capital'},
  {a:{type:'count'},name:'Independent Count',about:'Checks the nine colleagues you know least about.',cost:'1 time · 5 capital'},
  ...(['Right','Left','Unaligned'] as const).map(f=>({a:{type:'meeting',faction:f} as Act,name:f==='Unaligned'?'Meet the Unaligned':'Meet the '+f,about:'Everyone there hears your case.',cost:'3 time · 10 capital'})),
  ...(Object.keys(leaks) as (keyof typeof leaks)[]).map(k=>({a:{type:'leak',kind:k} as Act,name:leaks[k].name,about:leaks[k].about,cost:'1 time'})),
  {a:{type:'announce'},name:'Declare in Public',about:'Builds trust in your word. Exposure +30.',cost:'1 time · 5 capital'}]
 return <div role="main" className="proom">
  <div className="prBar"><div><small>Round</small><b>{r.round} of {ROUNDS}</b></div><div><small>Time Left</small><b>{r.time}</b></div><div><small>Capital</small><b>{r.capital}</b></div><div><small>Exposure</small><b>{r.exposure}</b></div><div><small>Your Word</small><b>{r.credibility>=60?'Trusted':r.credibility>=40?'Fair':r.credibility>=20?'Shaky':'Poor'}</b></div></div>
  <div role="region" className="prCount" aria-label="The numbers"><h1>{t.confirmed} confirmed of {MAJORITY} needed</h1>
   <div className="prMeter" aria-hidden="true">{(['confirmed','leaning','open','rival'] as Side[]).map(s=><i key={s} data-side={s} style={{flexGrow:t[s]}}/>)}<em style={{left:MAJORITY/VOTERS*100+'%'}}/></div>
   <p>{t.leaning} leaning to you · {t.open} undecided · {t.rival} with the leader · You’d expect about <b>{guess}</b> votes today</p></div>
  <p className="prNote" role="status">{note||'Pick a colleague to call, or choose something else to do with your time.'}</p>
  <div className="prCols">
   <div role="region" className="prBoard" aria-label="Colleagues">{(['open','leaning','confirmed','rival'] as Side[]).map(s=>{const list=colleagues.filter(m=>sideOf(r,m.id)===s).sort((a,b)=>r.minds[b.id].est-r.minds[a.id].est);return <div key={s} data-side={s}><h2>{groups[s]} · {list.length}</h2><div>{list.map(m=><button key={m.id} aria-pressed={who===m.id} onClick={()=>pick(m.id)}><b>{m.name}</b><small>{m.faction} · {m.state}{m.link==='organiser'?' · Organiser':''}{r.minds[m.id].wavered?' · Wavering':unverified(r,m.id)&&s!=='confirmed'?' · Unverified':''}{r.given.some(g=>g.to===m.id||g.kind==='post'&&g.for===m.id)?' · Promised':''}</small></button>)}</div></div>})}</div>
   <div className="prSide"><div role="region" ref={panel} className="prPerson" aria-label="Call">{who?<Person key={who} r={r} m={byId.get(who)!} go={go}/>:<p>Nobody selected. {t.open} colleagues are undecided.</p>}</div>
    <div className="prActs"><h2>Other Actions</h2>{actions.map(x=>{const no=blocked(r,x.a);return <button key={x.name} disabled={!!no} onClick={()=>go(x.a)}><b>{x.name}</b><small>{no||x.about+' '+x.cost}</small></button>})}</div>
    <div className="prFolder"><h2>Your Promises · {r.given.length}</h2>{r.given.length?<ul>{r.given.map((g,k)=><li key={k}>{g.kind==='post'?posts.find(p=>p.id===g.post)!.name+' · '+byId.get(g.for)!.name:g.kind==='policy'?title(byId.get(g.to)!.policy)+' policy · '+byId.get(g.to)!.name:'Campaign visit · '+byId.get(g.to)!.name}{g.broken?' · Found out':''}</li>)}</ul>:<p>Nothing promised yet.</p>}<p>{capacity(r).length} of {posts.length} jobs free. {jobsGiven(r)>=FREE_JOBS?'Each further job makes your word worth less.':'After '+FREE_JOBS+' jobs, each new one makes your word worth less.'}</p></div>
   </div>
  </div>
  <div className="prDock"><button onClick={()=>go({type:'round'})}>{r.round===ROUNDS?'Go to the Ballot':'End Round'}{r.time?' · '+r.time+' time unused':''}</button><button className="prMain" onClick={()=>ask(true)}>Call the Ballot</button></div>
  {asking&&<Ask close={()=>ask(false)}><h2>Call the Ballot Now?</h2><p>{t.confirmed} confirmed, {t.leaning} leaning and {t.open} undecided. You’d expect about {guess} votes. You need {MAJORITY}.</p>
   <p>{guess>=MAJORITY+2?'The numbers look good, but '+colleagues.filter(m=>unverified(r,m.id)&&!r.minds[m.id].said).length+' colleagues are unverified.':guess>=MAJORITY?'This is very close. One change of mind could decide it.':'On these numbers you’d lose.'}</p>
   <div><button className="prMain" onClick={()=>go({type:'ballot'})}>Call It</button><button onClick={()=>ask(false)}>Keep Working</button><button onClick={()=>go({type:'withdraw'})}>Stand Aside</button></div></Ask>}
  <div className="prNews"><h2>What’s Happened</h2><ol>{[...r.news].reverse().slice(0,24).map((n,k)=><li key={r.news.length-k} data-kind={n.kind}><small>Round {n.round}</small> {n.text}</li>)}</ol><button onClick={leave}>Main Menu</button></div>
 </div>
}
function Ask({children,close}:{children:React.ReactNode,close:()=>void}){
 const box=useRef<HTMLDialogElement>(null)
 useEffect(()=>{box.current?.showModal()},[])
 return <dialog className="proom prAsk" ref={box} onClose={close} onCancel={close}>{children}</dialog>
}

function Person({r,m,go}:{r:Room,m:Colleague,go:(a:Act)=>void}){
 const x=r.minds[m.id],allies=colleagues.filter(c=>c.network===m.network&&c.link==='ally'),net=networks.find(n=>n.id===m.network)
 const [offers,setOffers]=useState<Record<string,string>>({}),[policy,setPolicy]=useState(false),[visit,setVisit]=useState(false),[twice,sure]=useState(false)
 const offer:Promise_[]=[...Object.entries(offers).filter(([,p])=>p).map(([id,post])=>({kind:'post' as const,post,for:id})),...(policy?[{kind:'policy' as const}]:[]),...(visit?[{kind:'campaign' as const}]:[])]
 const taken=(p:string)=>r.given.find(g=>g.kind==='post'&&g.post===p&&!g.broken),clash=offer.some(o=>o.kind==='post'&&taken(o.post))
 const make=(say:Line):Extract<Act,{type:'call'}>=>({type:'call',to:m.id,say,...(offer.length&&say!=='sound'?{offer,...(clash&&twice?{double:true as const}:{})}:{})})
 const gives=(c:Colleague)=><label key={c.id} className="prOffer"><span>{c.id===m.id?'A job for them':'A job for '+c.name}</span><select value={offers[c.id]??''} onChange={e=>{setOffers({...offers,[c.id]:e.target.value});sure(false)}}><option value="">No offer</option>{posts.map(p=><option key={p.id} value={p.id}>{p.name}{taken(p.id)?' · already promised':p.value>=c.wants?' · what they want':''}</option>)}</select></label>
 const free=(id:string)=>!r.given.some(g=>g.kind==='post'&&g.for===id&&!g.broken)
 return <><h2>{m.name}</h2><p>{job(m.post)} · {m.faction} · {risk(m)}</p>
  <dl><dt>Nature</dt><dd>{m.traits[0]} and {m.traits[1].toLowerCase()}, sometimes {m.traits[2].toLowerCase()}</dd><dt>Cares About</dt><dd>{title(m.policy)}</dd><dt>Where They Stand</dt><dd>{x.said?x.wavered?'Said yes, but wavering':'Said yes':groups[sideOf(r,m.id)]}{!x.said&&unverified(r,m.id)?' · Unverified':''}</dd>{net&&<><dt>Network</dt><dd>{net.name}{m.link==='organiser'?' · runs it. Three close allies follow them.':m.link==='ally'?' · follows '+byId.get(net.organiser)!.name:' · listens to '+byId.get(net.organiser)!.name}</dd></>}{r.seen.includes(m.id)&&<><dt>The Leader</dt><dd>Knows they’re listening to you</dd></>}</dl>
  {!x.said&&<details><summary>Make an Offer{offer.length?' · '+offer.length:''}</summary>{free(m.id)&&gives(m)}{m.link==='organiser'&&allies.filter(a=>free(a.id)).map(gives)}
   <label className="prCheck"><input type="checkbox" checked={policy} disabled={pledges(r)+Number(visit)>=PLEDGES&&!policy} onChange={e=>setPolicy(e.target.checked)}/><span>Protect their {m.policy} policy</span></label>
   {m.margin!==undefined&&<label className="prCheck"><input type="checkbox" checked={visit} disabled={pledges(r)+Number(policy)>=PLEDGES&&!visit} onChange={e=>setVisit(e.target.checked)}/><span>Campaign in their seat</span></label>}
   {clash&&<p className="prWarn">{offer.filter(o=>o.kind==='post'&&taken(o.post)).map(o=>o.kind==='post'?posts.find(p=>p.id===o.post)!.name+' is already promised to '+byId.get((taken(o.post) as {for:string}).for)!.name+'.':'').join(' ')} If they find out, both will turn on you and your word will suffer.<label className="prCheck"><input type="checkbox" checked={twice} onChange={e=>sure(e.target.checked)}/><span>Promise it twice anyway</span></label></p>}
   <p>If they say no, the offer is withdrawn.</p></details>}
  <div className="prLines">{(Object.keys(lines) as Line[]).map(k=>{const a=make(k),no=blocked(r,a),p=preview(r,a),why=p.moved.filter(z=>factors[z.k]?.[0]).sort((y,z)=>Math.abs(z.by)-Math.abs(y.by)).slice(0,2).map(z=>factors[z.k][z.by>0?0:1])
   return <button key={k} disabled={!!no} onClick={()=>go(a)}><b>{lines[k].name}</b><q>{lines[k].say}</q><small>{no||(k==='sound'||x.said?lines[k].about:<><strong data-band={p.band}>{p.band}</strong>{why.length?' · '+why.join('. ')+'.':''}{p.gain.length>1?' Worth up to '+p.gain.length+' votes.':''}</>)}</small></button>})}</div>
  <small className="prFine">Each call takes {m.link==='organiser'?2:1} time.</small></>
}

function Result({r,again,leave,begin}:{r:Room,again:()=>void,leave:()=>void,begin:(h:Handover)=>void}){
 const o=r.over!,won=o.kind==='won',s=won?settle(r):undefined
 const word=(n:number|undefined,label:string,digits=0)=>n?label+' '+(n>0?'+':'−')+Math.abs(n).toFixed(digits):''
 return <div role="main" className="proom prEnd"><img src={'../'+portraitOf(won?'Jim Chalmers':'Anthony Albanese').src} alt=""/>
  <h1>{won?'Chalmers Is Leader':o.kind==='lost'?'Albanese Holds On':'You Stood Aside'}</h1>
  {o.kind!=='withdrew'&&<p className="prScore"><b>{o.yes}</b> to <b>{o.no}</b></p>}<p>{o.why}</p>
  {s&&<><h2>What It Cost</h2><table><thead><tr><th>Why</th><th>Unity</th><th>Confidence</th><th>Power</th><th>Vote</th></tr></thead><tbody>{s.changes.map(c=><tr key={c.why}><td>{c.why}</td>{[c.unity,c.support,c.power].map((n,k)=><td key={k}>{word(n,'').trim()}</td>)}<td>{word(c.swing,'',1).trim()}</td></tr>)}</tbody>
   <tfoot><tr><th>You Start With</th><td>{s.opening.unity}</td><td>{s.opening.support}</td><td>{s.opening.power}</td><td>{(s.opening.swing>=0?'+':'−')+Math.abs(s.opening.swing).toFixed(1)}</td></tr></tfoot></table>
   <p>{s.jobs.length} jobs and {s.owed.length} campaign promises are recorded. They don’t affect the election campaign yet.</p></>}
  {o.kind==='lost'&&<p>You had {tally(r).confirmed} confirmed votes going in, counting your own. Ballots are secret, so nobody can say who changed their mind.{r.given.some(g=>g.broken)?' A job promised twice had become known.':''}</p>}
  <div className="prGo">{s&&<button className="prMain" onClick={()=>begin({party:'ALP',scenario:r.scenario,leader:'jim_chalmers',opening:{...s.opening,room:r.seed}})}>Begin Election Campaign</button>}<button onClick={again}>New Challenge</button><button onClick={leave}>Main Menu</button></div></div>
}
