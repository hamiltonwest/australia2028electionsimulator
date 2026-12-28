// Everything after the ballot is called: the count, the morning paper, your ministry on the whiteboard, a year in office, and what you carry into the election.
import {useEffect,useState,type CSSProperties,type ReactNode} from 'react'
import type {Handover} from '../PartyRoom'
import {contested,focuses,settle,tally,yearOf,type Act,type Room as State} from '../partyRoom'
import {face,last,signed} from '../partyRoomParts'
import {aboutOf,mods,nameOf} from '../partyRoomMods'
import {owned,seals} from '../partyRoomRecord'
import {challengers} from '../nationalLeaders'
import type {Cue} from '../sound'
import {art,Bar,dayAfter,effect,Hall} from './Hall'
import {Paper} from './Paper'
import {photoOf} from './photos'
type Ends={again:()=>void,leave:()=>void,begin:(h:Handover)=>void,defend?:(seat:string)=>void}
/** A sheet of paper on your desk, long enough for whatever is on it. */
const Sheet=({r,name,sub,k,v,children,wide}:{r:State,name:string,sub:string,k?:string,v?:ReactNode,children:ReactNode,wide?:string})=>{useEffect(()=>{scrollTo(0,0)},[name,sub]);return <div className="doors dk dk-long" data-round={r.round}><Bar name={name} sub={sub} k={k} v={v}/><div role="main" className={'proom dk-sheet '+(wide??'')}>{children}</div></div>}
/** Your own letterhead, the same as on the speech. */
const Head=({r,stamp}:{r:State,stamp:string})=><header className="lh"><p>Office of {r.cast.challenger.name}<br/>Parliament House, Canberra</p><b>{stamp}</b></header>
export function After({r,counting,counted,cue,act,again,leave,begin,defend}:Ends&{r:State,counting:boolean,counted:()=>void,cue:(c:Cue)=>void,act:(a:Act)=>void}){
 const o=r.over!,[read,turn]=useState(false)
 if(o.kind!=='withdrew'&&(counting||o.kind==='won'&&r.words===undefined&&!r.ministry))return <Hall r={r} live={counting} act={act} done={counted} cue={cue}/>
 if(!read&&!r.ministry&&o.kind!=='withdrew')return <Paper r={r} next={()=>turn(true)} label={o.kind==='won'?'Turn to Page 3':'What Went Wrong'}/>
 if(o.kind!=='won')return <Lost r={r} again={again} leave={leave} defend={defend}/>
 if(!r.ministry)return <Ministry r={r} act={act}/>
 if(r.timing==='early'&&r.year.length<4){const y=yearOf(r)[r.year.length],s=settle(r).opening;return <Sheet r={r} name={y.when} sub={'Decision '+(r.year.length+1)+' of 4'} k="Unity" v={s.unity}><div className="prEnd"><Head r={r} stamp="For Decision"/><h1>{y.title}</h1><p>{y.text}</p><p className="lh-ask">Tick one and it goes out today.</p><div className="prActs">{y.choices.map((c,k)=><button key={c.label} onClick={()=>act({type:'year',pick:k})}><i aria-hidden="true"/><span><b>{c.label}</b><small>{c.about}</small><em>{effect(c.fx)}</em></span></button>)}</div></div></Sheet>}
 return <Handed r={r} again={again} leave={leave} begin={begin}/>
}
function Lost({r,again,leave,defend}:Omit<Ends,'begin'>&{r:State}){
 const o=r.over!,l=last(r.cast.leader.name),home=challengers[r.cast.challenger.leader].home
 return <Sheet r={r} name={dayAfter(r)} sub="From your chief of staff"><div className="prEnd"><Head r={r} stamp="In Confidence"/><h1>{o.kind==='lost'?l+' Holds On':'You Stood Aside'}</h1>
  {o.kind==='lost'&&<p className="prScore"><b>{o.yes}</b> to <b>{o.no}</b></p>}<p>{o.why}</p>{o.steps.length>1&&<ol className="prSteps">{o.steps.map(s=><li key={s.name}><b>{s.name}</b> {s.text}</li>)}</ol>}
  {o.kind==='lost'&&<p>You had {tally(r).confirmed} confirmed votes going in, counting your own. The ballot is secret, so nobody can say who changed their mind.{r.given.some(g=>g.broken)?' A job promised twice had become known.':''}{r.seen.length?' '+l+' had worked on '+Object.values(r.minds).filter(x=>x.counter<=-10).length+' of the people you’d called.':''}{r.exposure>=100?' It had become too public to wait any longer.':''}</p>}
  <p>You {r.endorsed.length?'won over '+r.endorsed.map(id=>r.cast.byId.get(id)!.name).join(', '):'didn’t win over any organisers'}. {r.leaked.length?'You leaked '+r.leaked.length+(r.leaked.length===1?' story.':' stories.'):'You never leaked.'}</p>
  <div className="prGo"><button className="prMain" onClick={again}>Try Again</button>{defend&&r.cast.id!=='test'&&<button onClick={()=>defend(home)}>Defend {home} Instead</button>}<button onClick={leave}>Main Menu</button></div></div></Sheet>
}
function Handed({r,again,leave,begin}:Omit<Ends,'defend'>&{r:State}){
 const o=r.over!,me=r.cast.challenger,s=settle(r),op=s.opening,fresh=(Object.keys(seals)).filter(id=>id!=='country'&&owned(id))
 return <Sheet r={r} name={dayAfter(r)} sub="Ready to call it" k="Unity" v={op.unity} wide="dk-wide"><div className="prEnd prHand"><Head r={r} stamp="Handover"/><div className="prNewLeader"><i className="lh-clip" aria-hidden="true"/><img src={photoOf(me.name)} alt=""/><div><p>{r.cast.government?'Prime Minister':'Leader of the Opposition'}</p><h1>{me.name}</h1><p className="prScore">{o.unopposed?'Elected unopposed':<><b>{o.yes}</b> to <b>{o.no}</b></>}</p></div></div><p>{o.why}{s.label?' A year on: '+s.label+'.':''}</p>
  {o.steps.length>1&&<ol className="prSteps">{o.steps.map(s=><li key={s.name}><b>{s.name}</b> {s.text}</li>)}</ol>}
  <h2>What It Cost</h2><table><tbody>{[...s.changes,...s.year].map(c=><tr key={c.why}><td colSpan={2}>{c.why}</td><td colSpan={2}>{([['Unity',c.unity,0],['Confidence',c.support,0],['Power',c.power,0],['Vote',c.swing,1]] as [string,number|undefined,number][]).filter(x=>x[1]).map(([n,v,d])=><span key={n} data-s={Math.sign(v!)}>{n} {signed(v,d)}</span>)}</td></tr>)}</tbody><tfoot><tr><th>Unity</th><th>Confidence</th><th>Power</th><th>Vote</th></tr><tr><td>{op.unity}</td><td>{op.support}</td><td>{op.power}</td><td>{signed(op.swing,1)||'0'}</td></tr></tfoot></table>
  <p>{op.unity<=33?'Unity this low means one Crew card a day.':op.unity>=67?'Unity this high means three Crew cards a day.':'You’ll have two Crew cards a day.'} {op.support<=33?'One Diary card a day.':op.support>=67?'Three Diary cards a day.':'Two Diary cards a day.'}{op.fade?' '+op.fade+' points of the vote are a honeymoon, and fade after the first week.':''}</p>
  {!!op.mods.length&&<><h2>What You Carry In</h2><ul className="prMods">{op.mods.map(m=><li key={m.id} className={mods[m.id].bad?'bad':''}><b>{nameOf(m)}</b> {aboutOf(m)}</li>)}</ul></>}
  {!!op.tasks.length&&<><h2>What You Owe</h2><ul className="prMods lh-owe">{op.tasks.map(t=><li key={t.id}><b>{t.name}</b><span>{t.about} By day {t.by}.</span><small>{t.kind==='policy'?'Confidence +6, or −5 and Unity −2':'Unity +5, or −7'}</small></li>)}</ul></>}
  {!!fresh.length&&<p className="prSeals">{fresh.map(id=><span key={id} title={seals[id].detail}>{seals[id].name}</span>)}</p>}
  <div className="prGo"><button onClick={again}>New Challenge</button><button onClick={leave}>Main Menu</button></div></div><div className="dr-go"><button onClick={()=>begin({party:r.cast.party,scenario:r.scenario,leader:me.leader,opening:op})}>Begin Election Campaign</button></div></Sheet>
}
/** The whiteboard again, with the numbers wiped off and the jobs pinned up. */
function Ministry({r,act}:{r:State,act:(a:Act)=>void}){
 const two=contested(r),l=last(r.cast.leader.name),[give,set]=useState<Record<string,string>>(()=>Object.fromEntries(two.map(c=>[c.post.id,c.to[0]]))),[keepOld,keep]=useState(!!r.respect),[focus,choose]=useState<string[]>([])
 const s=settle({...r,ministry:{keep:keepOld,focus,give}}),gov=r.cast.government,label=gov?'Ministry':'Shadow Ministry'
 const jobs=r.cast.posts.map(p=>{const to=r.given.filter(g=>g.kind==='post'&&g.post===p.id&&!g.broken) as Extract<typeof r.given[number],{kind:'post'}>[];const id=to.length>1?give[p.id]:to[0]?.for;return {p,id}}),promoted=new Set(jobs.map(j=>j.id)),bench=jobs.map(j=>({...j,who:j.id??(j.p.holder&&!promoted.has(j.p.holder)?j.p.holder:undefined)})),owed=jobs.filter(j=>j.id).length
 // Promised jobs first, so what you owe is at the top of the board.
 const rest=bench.filter(j=>!j.id&&(j.p.tier??'cabinet')!=='cabinet').length,cards=bench.filter(j=>j.id||(j.p.tier??'cabinet')==='cabinet').sort((a,b)=>Number(!!two.find(c=>c.post.id===b.p.id))-Number(!!two.find(c=>c.post.id===a.p.id))||Number(!!b.id)-Number(!!a.id)||b.p.value-a.p.value)
 useEffect(()=>{scrollTo(0,0)},[])
 return <div className="doors dk dk-long wb-room"><Bar name={dayAfter(r)} sub="Day one as leader" k="Unity" v={<span className="wb-n" key={s.opening.unity}>{s.opening.unity}</span>}/><div role="main" className="proom wb prMinistry"><div className="wb-head"><h1>Form Your {label}</h1><p>{owed?owed===1?'1 promise to keep':owed+' promises to keep':'No promises to keep'}</p></div>
  <ul className="wb-cards">{cards.map((j,i)=>{const c=two.find(x=>x.post.id===j.p.id),m=j.who?r.cast.byId.get(j.who)!:undefined;return <li key={j.p.id} className={(c?'wb-two':'')+(m?'':' wb-none')} style={{'--r':[-1.2,.9,.7,-.8,-.6,1.1,.4,-1][i%8]+'deg'} as CSSProperties}><i className="wb-pin"/>{m?<img src={photoOf(m.name,face(m)?m.face:undefined)} alt="" loading="lazy"/>:<span className="wb-blank" aria-hidden="true">?</span>}<p><small>{j.p.name.replace('Shadow ','')}</small><b>{m?m.name:j.p.yours?'Yours until now. Your office will choose.':'Your office will choose'}</b>{j.id&&<em>{c?'Promised twice':'Promised'}</em>}</p>
   {c&&<fieldset><legend>{c.post.name}: who gets it?</legend>{c.to.map(id=><label key={id}><input type="radio" name={c.post.id} checked={give[c.post.id]===id} onChange={()=>set({...give,[c.post.id]:id})}/><span><b>{r.cast.byId.get(id)!.name}</b></span></label>)}</fieldset>}</li>})}</ul>
  {(r.era??0)>=3&&rest>0&&<p className="wb-rest">Nobody was promised the other {rest} jobs. Whoever has them keeps them.</p>}
  <div className="wb-notes"><fieldset><legend>What Happens to {l}?</legend><label><input type="radio" name="old" checked={keepOld} onChange={()=>keep(true)}/><span><b>Offer a senior job</b><small>Unity +6, Confidence −1.{r.respect?' You gave your word.':''}</small></span></label><label><input type="radio" name="old" checked={!keepOld} onChange={()=>keep(false)}/><span><b>Send {l} to the backbench</b><small>{r.respect?'Breaks your word: Unity −6, Confidence −2.':'No change now.'}{r.exposure>=60?' After a fight this public, they may speak up during the election.':''}</small></span></label></fieldset>
  <fieldset className="prFocus"><legend>Lead the Campaign With · {focus.length} of 3</legend>{Object.entries(focuses).map(([k,f])=><label key={k}><input type="checkbox" checked={focus.includes(k)} disabled={focus.length===3&&!focus.includes(k)} onChange={()=>choose(focus.includes(k)?focus.filter(x=>x!==k):[...focus,k])}/><span><b>{f.name}</b><small>{mods[f.mod].about}</small></span></label>)}</fieldset></div>
  <p className="wb-sum">Start with <b>Unity {s.opening.unity}</b> and <b>Confidence {s.opening.support}</b>{r.timing==='early'?', before your year in office':''}</p><i className="wb-tray" aria-hidden="true"><i/><i/><i/><i/></i></div>
  <div className="dr-go"><button onClick={()=>act({type:'ministry',keep:keepOld,focus,give})}>Announce the {label}</button></div></div>
}
