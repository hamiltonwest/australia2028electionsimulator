// Phase F: the leadership challenge. A desk in Parliament House, with every rule in partyRoom.ts.
import {useEffect,useMemo,useRef,useState} from 'react'
import {portraitOf} from './data'
import {betaScenarios,scenarios,type Scenario} from './house'
import type {Leadership} from './leadership'
import {challengers,roles,type Challenger} from './nationalLeaders'
import {aboutOf,mods,nameOf} from './partyRoomMods'
import {castOf,roomOf} from './partyRoster'
import {blocked,contested,focuses,levels,mood,run,settle,tally,target,timings,valid,yearOf,type Act,type Level,type Room as State,type RoomSave,type Rules,type Timing} from './partyRoom'
import {award,canLead,earned,owned,seals,trailing} from './partyRoomRecord'
import {get,last,lastKey,put,signed,slot,useNotes} from './partyRoomParts'
import {playCue,soundPref,type Cue} from './sound'
import {Room,type Done} from './spill/Room'
import './desk.css'
import './partyRoom.css'

const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
export type Handover={party:'ALP'|'COA',scenario:Scenario,leader:Challenger,opening:NonNullable<Leadership['opening']>}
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
 const room=practice?'test' as const:roomOf(who),me=challengers[who],cast=useMemo(()=>castOf(room,who,scenario),[room,who,scenario]),all=(Object.keys(challengers) as Challenger[]),hard=mood({scenario,cast,timing})
 const real=cast.id==='ALP'?'A sitting Labor prime minister can only be challenged if three quarters of the caucus sign a petition. Party members then get half the vote.':'A Liberal opposition leader who hasn’t won an election can be removed by a simple majority: a spill motion, then a ballot.'
 return <div role="main" className="proom prSetup"><div className="prTop"><button type="button" onClick={leave}>‹ Back</button><div><h1>Challenge for the Leadership</h1><p>Win over your colleagues, choose your moment and call a ballot. If you win, you lead the party into the election.</p></div></div>
  <form onSubmit={e=>{e.preventDefault();start({seed:crypto.getRandomValues(new Uint32Array(1))[0],scenario,room,who:practice?'jim_chalmers':who,timing,level,rules:practice?'campaign':rules,pitch:{message:'marginals',policies:['health','housing'],style:'pragmatist'},draft:true,acts:[]});scrollTo(0,0)}}>
   <fieldset className="prWho"><legend>Who’s Challenging?</legend>{(['ALP','COA'] as const).map(side=><div key={side}><h3>{side==='ALP'?'Labor':'Liberal'} · against {roles[side].name}</h3><div>{all.filter(id=>challengers[id].side===side).map(id=>{const open=!can||can(id);return <button type="button" key={id} aria-pressed={!practice&&who===id} disabled={!open} onClick={()=>{setWho(id);setPractice(false)}}><img src={'../'+portraitOf(challengers[id].name).src} alt=""/><b>{challengers[id].name}</b><small>{!open?'Card needed':load(id)?'Challenge in progress':canLead(id)?'Has won an election':challengers[id].home}</small></button>})}</div></div>)}
    <div className="prMe">{practice?<p><b>Practice Room.</b> Jim Chalmers against 34 invented colleagues. You need 19 of 36 votes. Good for a first try.</p>:<p><b>{me.name}</b> needs {rules==='authentic'&&cast.id==='ALP'?Math.ceil(cast.voters*.75):cast.majority} of {cast.voters} votes in the {cast.room}. {me.room.good} {me.room.bad}</p>}<label className="prCheck"><input type="checkbox" checked={practice} onChange={e=>setPractice(e.target.checked)}/><span>Play the small practice room instead</span></label></div></fieldset>
   <Choose name="when" legend="When Will You Strike?" value={timing} set={setTiming} items={(Object.keys(timings) as Timing[]).map(k=>[k,timings[k].name,timings[k].about])}/>
   <Choose name="scenario" legend="Starting Conditions" value={scenario} set={setScenario} items={betaScenarios.map(k=>{const n=mood({scenario:k,cast,timing});return [k,scenarios[k].title,n>=.75?'Your party is in trouble. Colleagues are worried.':'Your party is doing well. Change is hard to argue for.']})}/>
   <Choose name="level" legend="Difficulty" value={level} set={setLevel} items={(Object.keys(levels) as Level[]).map(k=>[k,levels[k].name,levels[k].about])}/>
   {!practice&&<Choose name="rules" legend="Rules" value={rules} set={setRules} items={[['campaign','Campaign Rules','Most votes wins. A tie keeps the leader.'],['authentic','The Party’s Real Rules',real]]}/>}
   <div className="prGo"><button type="submit" className="prMain" disabled={!practice&&!!can&&!can(who)}>Start the Challenge</button><p>{hard<.75?'This will be hard. Good polls protect a leader.':'Allow 10 to 20 minutes.'}{' Your message, policies and style go in your speech, which is waiting in your office.'}</p></div>
   <p className="prFine">Who sits, for which seat, and what job they hold are real as of December 2026. Everything they think, say, promise and vote here is invented.</p>
  </form></div>
}

/** The contest itself: the rules decide, spill/Room.tsx shows it from your desk, and the count ends it. */
function Contest({save,keep,again,leave,begin,defend}:{save:RoomSave,keep:(s:RoomSave)=>void,again:()=>void,leave:()=>void,begin:(h:Handover)=>void,defend?:(seat:string)=>void}){
 const r=useMemo(()=>run(save),[save]),me=r.cast.challenger,[counting,count]=useState(false),[notes,jot]=useNotes(nameOfSave(save)),cue=(c:Cue)=>playCue(c,soundPref()),rounds=save.acts.filter(a=>a.type==='round').length
 const history=useMemo(()=>[0,...save.acts.flatMap((a,i)=>a.type==='round'?[i+1]:[])].map(n=>run({...save,acts:save.acts.slice(0,n)})),[rounds,save.pitch,save.seed]),during=(f:(a:Act)=>boolean)=>{const i=save.acts.findIndex(f);return i<0?undefined:save.acts.slice(0,i).filter(a=>a.type==='round').length+1}
 const act=(a:Act):Done|string=>{
  const no=blocked(r,a);if(no)return no
  const next={...save,acts:[...save.acts,a]},after=run(next)
  if(after.over&&!r.over&&after.over.kind!=='withdrew')count(true)
  // Remember who was ahead after round three, for the comeback seal.
  if(a.type==='round'&&r.round===3&&trailing(r))put(slot(nameOfSave(save))+'_behind',String(save.seed))
  if(after.over?.kind==='won'&&!r.over)award(earned(after,get(slot(nameOfSave(save))+'_behind')===String(save.seed)),save.seed,challengers[me.leader].home)
  keep(next);return {after,news:after.news.slice(r.news.length)}
 }
 if(r.over)return counting?<Ballot r={r} done={()=>count(false)} cue={cue}/>:<After r={r} act={a=>void act(a)} again={again} leave={leave} begin={begin} defend={defend}/>
 return <Room r={r} history={history} polled={during(a=>a.type==='poll')} leaked={during(a=>a.type==='leak'&&a.kind==='polling')} draft={!!save.draft} pitch={pitch=>keep({...save,pitch})} sign={()=>{const {draft:_,...signed}=save;keep(signed)}} act={act} notes={notes} jot={jot} leave={leave}/>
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
