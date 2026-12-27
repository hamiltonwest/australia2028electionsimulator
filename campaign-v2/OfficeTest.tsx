// HQ1: a test-only page for the campaign office at ?effects=1#office. No menu links here and no campaign is touched.
// It keeps its own copy in this tab, so a reload returns to the same desk.
import {useEffect,useState} from 'react'
import {animationPace} from './motion'
import {dayName} from './days'
import {ModIcon} from './Mod'
import {OfficeDesk} from './OfficeDesk'
import {act,ahead,deals,evening,item,officeOpen,run,samples,step,type Action,type Office,type Role,type Setup,type Variant} from './office'
import './desk.css'
import './lab.css'

type Saved={setup:Setup,actions:Action[]}
const key='office_test_1'
function read():Saved|undefined{try{const x=JSON.parse(sessionStorage.getItem(key)??'');run(x.setup,x.actions);return x}catch{return undefined}}
export function OfficeTest({leave}:{leave:()=>void}){
 const [saved,save]=useState(read),[form,change]=useState({sample:'full',role:'candidate' as Role,variant:'lifetime' as Variant,seed:1})
 useEffect(()=>{animationPace()},[])
 useEffect(()=>{try{if(saved)sessionStorage.setItem(key,JSON.stringify(saved));else sessionStorage.removeItem(key)}catch{/* Private windows play on without saving. */}},[saved])
 if(!saved)return <main className="cdesk labStart"><form onSubmit={e=>{e.preventDefault();const {sample,...rest}=form;save({setup:{...samples.find(s=>s.id===sample)!.setup,...rest},actions:[]})}}>
  <h1>Office Test</h1><p>Practise the campaign office by itself. Perks and Advantages can be bought and sold here, but they don’t do anything yet. It doesn’t touch saved campaigns or rewards.</p>
  <label>Start<select value={form.sample} onChange={e=>change({...form,sample:e.target.value})}>{samples.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
  <p className="labNote" style={{margin:'0 0 12px'}}>{samples.find(s=>s.id===form.sample)!.about}</p>
  <label>Role<select value={form.role} onChange={e=>change({...form,role:e.target.value as Role})}><option value="candidate">Local Candidate</option><option value="leader">National Leader</option></select></label>
  <label>Five-Perk Limit<select value={form.variant} onChange={e=>change({...form,variant:e.target.value as Variant})}><option value="lifetime">Five purchases a campaign</option><option value="active">Five held at once</option></select></label>
  <label>Offers<select value={form.seed} onChange={e=>change({...form,seed:Number(e.target.value)})}>{[1,2,3,4,5,6,7,8].map(n=><option key={n} value={n}>Set {n}</option>)}</select></label>
  <div className="labActions"><button type="submit">Start</button><button type="button" className="second" onClick={leave}>Main Menu</button></div></form></main>
 const s=run(saved.setup,saved.actions)
 // The action names the revision it was made against, so a second tap on the same screen is ignored.
 const send=(m:Parameters<typeof act>[1])=>{const a=act(s,m);save(old=>{if(!old)return old;const at=run(old.setup,old.actions);if(step(at,a)===at)return old;return {...old,actions:[...old.actions,a]}})}
 const close=()=>save(undefined)
 if(s.over)return <Ledger s={s} close={close}/>
 if(officeOpen(s.day))return <OfficeDesk office={s} place={s.setup.role==='leader'?'Campaign HQ':'Electorate Office'} dispatch={send} side={<><h2>Ledger</h2><Posts s={s}/><button type="button" className="ofEnd" onClick={close}>End Test</button></>}/>
 return <Day key={s.day} s={s} send={send} close={close}/>
}
const Posts=({s}:{s:Office})=><ol className="ofPosts">{[...s.posts].reverse().map(p=><li key={p.id}><span>{dayName(p.day)} · {p.source}{p.overflow>0&&<small> {p.overflow} lost to the cap</small>}</span><b>{p.change>=0?'+':'−'}{Math.abs(p.change)}</b><i>{p.balance}</i></li>)}</ol>
function Day({s,send,close}:{s:Office,send:(m:Parameters<typeof act>[1])=>void,close:()=>void}){
 const [deal,choose]=useState(0),name=evening(s.day,s.setup.role),income=[...s.posts].reverse().find(p=>p.day===s.day&&p.source==='Morning income')
 return <main className="cdesk labStart"><div className="ofDay"><h1>{name}</h1><p>{dayName(s.day)} · Day {s.day} of 21{s.day===10?' · Early voting is open':''}</p>
  <p className="ofSum"><ModIcon of="power"/><b>{s.pp} PP</b> after {income?.change??0} this morning{income?.overflow?`, with ${income.overflow} lost to the cap`:''}</p>
  {s.delivered&&<p className="labNote"><b>{item(s.delivered.id).name}</b> is in today’s hand, as booked. The booking is finished.</p>}
  {s.reserves.length>0&&<><h2>Play an Advantage</h2><div className="labStops">{s.reserves.map(r=><button type="button" key={r.uid} disabled={s.usedDay===s.day} onClick={()=>send({type:'use',uid:r.uid})}><b>{item(r.id).name}</b><span>{s.usedDay===s.day?'One a day':item(r.id).rule}</span></button>)}</div></>}
  {s.day===8?<><h2>Tonight’s Choice</h2><div className="labStops" role="radiogroup" aria-label="Preference deal">{deals.map(x=><button type="button" role="radio" aria-checked={deal===x.cost} disabled={x.cost>s.pp} key={x.cost} onClick={()=>choose(x.cost)}><b>{x.name}</b><span>{x.cost?x.cost+' PP, charged tomorrow. '+s.pp+' + 10 − '+x.cost+' = '+(Math.min(100,s.pp+10)-x.cost)+' PP in the morning':'Free'}</span></button>)}</div></>:
   <p className="labNote">{s.day===21?'Polling day has no office. The count follows.':'Questions aren’t part of this test, so tonight passes quietly.'}</p>}
  <div className="labActions"><button type="button" onClick={()=>send({type:'next',...(deal?{deal}:{})})}>{s.day===21?'Go to the Count':'Next Day'}</button><button type="button" className="second" onClick={close}>End Test</button></div><p className="ofAhead">{s.day<21&&ahead(s.day,s.setup.role)==='Next visit in 2 days'?'The office opens tomorrow evening':s.day===20?'Election Day tomorrow':''}</p></div></main>
}
const Ledger=({s,close}:{s:Office,close:()=>void})=><main className="cdesk labStart"><div className="ofDay"><h1>The Count</h1><p>The campaign is over and the office is closed. This test has no result.</p>
 <h2>What You Kept</h2><p>{[...s.perks,...s.reserves].map(o=>item(o.id).name).join(', ')||'Nothing'}</p><h2>Ledger</h2><Posts s={s}/><div className="labActions"><button type="button" onClick={close}>New Test</button></div></div></main>
