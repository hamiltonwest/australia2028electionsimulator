// The conversation. The office falls away, and it's you and them. What happens is described, never quoted.
import {useEffect,useRef,useState} from 'react'
import {blocked,canHold,costOf,demandText,gainOf,lines,pledges,PLEDGES,postOf,preview,suits,unverified,worth,type Act,type Line,type Offer,type Reply,type Room} from '../partyRoom'
import {agreeing,dayOf,factors,last,risk,title} from '../partyRoomParts'
import type {Colleague} from '../partyRoster'
import {calm,small,wait} from './camera'
import {noise} from './noise'
import {hello} from './names'
export type Chat={/** Nobody, when it is the leader. */who?:string,name:string,role:string,face?:string,via:'phone'|'door',/** Something that has just happened, with its own choices. */event?:{title:string,text:string,choices:string[]},/** Seen when the call began, so the board can show who moved. */}
export type Heard={text:string,mood:'warm'|'cold'|''}
type Pick={k:string,name:string,/** What you'd say, or what it means. */about?:string,/** Why they'd take it that way. */why?:string,band?:string,cost?:string,off?:boolean,go:()=>void}
export function Talk({r,chat,act,close}:{r:Room,chat:Chat,act:(a:Act)=>Heard,close:()=>void}){
 const m=chat.who?r.cast.byId.get(chat.who):undefined,x=m&&r.minds[m.id],[on,show]=useState(false),[heard,hear]=useState<Heard>(()=>({text:chat.event?chat.event.text:r.talk?demandText(r,r.talk):m?hello(r,m):'',mood:''})),[done,finish]=useState(false),[tray,open]=useState(false),[peeked,peek]=useState<boolean>(),[chosen,pickOne]=useState<string>(),[bad,fail]=useState(false),[typed,type]=useState(0),offers=useOffer(r,m),/** If they've named a price, that's what's on the display. */line=heard.text||(r.talk&&r.talk.who===chat.who?demandText(r,r.talk):''),picks=useRef<HTMLDivElement>(null),ending=useRef(false)
 useEffect(()=>{const k=requestAnimationFrame(()=>requestAnimationFrame(()=>show(true)));return ()=>cancelAnimationFrame(k)},[])
 // Words arrive as they're said. Tap to have them all at once.
 useEffect(()=>{if(calm()){type(line.length);return}type(0);let n=0;const k=setInterval(()=>{n+=3;type(n);if(n>=line.length)clearInterval(k)},22);return ()=>clearInterval(k)},[line])
 useEffect(()=>{if(on)(picks.current?.querySelector<HTMLElement>('button:enabled')??document.querySelector<HTMLElement>('.sp-end:enabled'))?.focus({preventScroll:true});picks.current?.scrollTo(0,0)},[on,heard,tray])
 const end=async()=>{if(ending.current)return;ending.current=true;show(false);await wait(520);close()}
 const say=(a:Act)=>{const h=act(a);hear(h);open(false);offers.clear();if(h.mood==='warm')noise.good();if(h.mood==='cold')noise.bad()}
 /** The one you tap stays lit while the rest fall away. */
 const choose=async(p:Pick)=>{if(chosen||p.off)return;noise.tap();pickOne(p.k);await wait(240);p.go();pickOne(undefined)}
 const list:Pick[]=[]
 if(chat.event&&!done)chat.event.choices.forEach((c,k)=>list.push({k:'e'+k,name:c,go:()=>{say({type:'event',pick:k});finish(true)}}))
 else if(r.talk&&r.talk.who===chat.who)for(const [how,name,about] of [['agree','Agree',agreeing(r)],['half','Say you’ll do your best','Costs nothing. It may not be enough.'],['later','Ask to ring back','A free call '+dayOf(r).next+'.'],['refuse','Say no','They’ll respect it, and stay where they are.']] as [Reply,string,string][]){const no=blocked(r,{type:'reply',how});if(!(how==='half'&&no))list.push({k:how,name,about:no||about,off:!!no,go:()=>say({type:'reply',how})})}
 else{
  if(m&&x&&chat.via==='phone'&&!r.event)for(const k of (Object.keys(lines) as Line[]).filter(k=>!x.said||x.wavered&&k!=='sound')){
   const a:Act={type:'call',to:m.id,say:k,...(k==='sound'?{}:offers.part)},no=blocked(r,a);if(x.used.includes(k)&&(k==='sound'||!offers.count))continue
   const p=preview(r,a),c=costOf(r,a).time,reasons=p.moved.filter(z=>factors[z.k]).sort((y,z)=>Math.abs(z.by)-Math.abs(y.by)).slice(0,1).map(z=>factors[z.k][z.by>0?0:1])
   list.push({k,name:lines[k].name,band:no||k==='sound'||x.said?undefined:p.band,about:no||'“'+lines[k].say+'”',why:no?undefined:k==='sound'||x.said?undefined:reasons[0],cost:no?undefined:c?c+' time':'Free',off:!!no,go:()=>say(a)})
  }
  if(m&&x&&!x.said&&chat.via==='phone'&&!r.event)list.push({k:'offer',name:offers.count?'Your offer: '+offers.count+(offers.count>1?' things':' thing'):'Put something on the table',about:offers.count?'Goes with whatever you say next':'A job, a policy or a visit to their seat',go:()=>open(true)})
  list.push({k:'end',name:chat.via==='door'?'See them out':'Hang up',go:end})
 }
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(tray||(e.target as HTMLElement).matches?.('input,select'))return;const p=e.key==='Escape'?list.find(p=>p.k==='end'):list.filter(p=>p.k!=='end'&&p.k!=='offer')[+e.key-1];if(p&&!p.off)void(p.k==='end'?p.go():choose(p))};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 const net=m&&r.cast.networks.find(n=>n.id===m.network),gain=m?gainOf(r,m).length:0,src=chat.face&&!bad?'../assets/img/members/'+chat.face+'.jpg':undefined,level=x?x.said?x.wavered?70:96:Math.max(4,Math.min(92,50+x.est*.8)):undefined,over=list.find(p=>p.k==='end'),deal=list.find(p=>p.k==='offer'),shown=list.filter(p=>p!==over&&p!==deal),/** On a phone their details show by themselves when there's little else on the screen. */info=peeked??(!small()||innerHeight>590+shown.length*70&&!tray),initials=chat.name.split(/[ -]/).map(w=>w[0]).slice(0,2).join('')
 return <div id="sp-talk" className={(on?'sp-on ':'')+(heard.mood?'sp-'+heard.mood:'')} role="dialog" aria-modal="true" aria-label={chat.name}><div className="sp-room" style={{backgroundImage:'url(../assets/img/spill/hush.webp)'}}/>
  <div className="sp-call"><div className="sp-handy" aria-hidden="true"><div style={src?{backgroundImage:`url(${src})`}:undefined}/></div>
   <div className="sp-head"><Timer still={chat.via==='door'}/>{src?<img src={src} alt="" onError={()=>fail(true)}/>:<span className="sp-letters" aria-hidden="true">{initials}</span>}<h2>{chat.name}</h2><p>{m?shortRole(m):chat.role}</p>
    {m&&x&&<div className={'sp-contact'+(info?' sp-open_':'')} inert={!info}><dl><div className="sp-wide"><dt>how they seem{!x.said&&unverified(r,m.id)?' · a guess':''}</dt><dd><i><u style={{width:level+'%',background:level!>62?'#30d158':level!<36?'#ff6961':'#ffd60a'}}/></i></dd></div><div><dt>nature</dt><dd>{m.traits.slice(0,2).join(', ')}</dd></div><div><dt>cares about</dt><dd>{title(m.policy)}</dd></div>{net&&<div><dt>network</dt><dd>{net.name}</dd></div>}{<div><dt>{m.margin===undefined?'house':'margin'}</dt><dd>{m.margin===undefined?'Senate':m.margin<0?'Losing by '+Math.abs(m.margin).toFixed(1):m.margin.toFixed(1)+' points'}</dd></div>}{gain>1&&<div><dt>organises</dt><dd>Up to {gain} votes</dd></div>}</dl></div>}</div>
   <div className="sp-side"><p id="sp-line" key={line} aria-live="polite" onClick={()=>type(line.length)}><span className="sp-all">{line}</span><span aria-hidden="true">{line.slice(0,typed)}</span></p>
    {tray&&m?<div id="sp-tray">{offers.form}</div>:<div id="sp-picks" ref={picks} className={chosen?'sp-going':''}>{shown.map((p,i)=><button key={line.length+p.k} className={chosen===p.k?'sp-chosen':''} style={{'--i':i} as React.CSSProperties} disabled={p.off} onClick={()=>void choose(p)}><span><b>{p.name}</b>{p.about&&<small>{p.about}{p.why&&<em> {p.why}.</em>}</small>}</span>{(p.band||p.cost)&&<span>{p.band&&<strong data-band={p.band}>{p.band}</strong>}<small>{p.cost}</small></span>}</button>)}</div>}</div>
   <div className="sp-keys_"><button className={info?'sp-lit':''} disabled={!m} aria-pressed={info} onClick={()=>peek(!info)}><i><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="4"/><path d="M4 20c.6-4.600 3.700-6.500 8-6.500s7.400 1.900 8 6.500z"/></svg></i>Contact</button><button className={'sp-deal'+(tray||offers.count?' sp-lit':'')} disabled={!tray&&!deal} onClick={()=>open(!tray)}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 4h3v6.500H20v3h-6.500V20h-3v-6.500H4v-3h6.500z"/></svg></i>{tray?'Done':offers.count?'Offer · '+offers.count:'Offer'}</button><button className="sp-end" disabled={!over} onClick={()=>over?.go()}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.500c-3.900 0-7.300 1.100-9.300 3.100-.9.900-.8 2.300-.2 3.500.4.800 1.100 1.100 1.900.9l2.700-.7c.8-.2 1.200-.7 1.200-1.500v-1.600c1.200-.4 2.400-.5 3.700-.5s2.500.1 3.700.5v1.600c0 .8.400 1.300 1.200 1.500l2.700.7c.8.2 1.500-.1 1.900-.9.6-1.200.7-2.600-.2-3.500-2-2-5.400-3.100-9.300-3.100z"/></svg></i>{chat.via==='door'?'See Them Out':'End'}</button></div>
  </div></div>
}
function Timer({still}:{still:boolean}){const [n,add]=useState(0);useEffect(()=>{const k=setInterval(()=>add(n=>n+1),1000);return ()=>clearInterval(k)},[]);return <time data-still={still||undefined}>{still?'':String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}</time>}
/** What you put on the table. It goes with the next thing you say. */
function useOffer(r:Room,m?:Colleague){
 const [jobs,setJobs]=useState<Record<string,string>>({}),[policy,setPolicy]=useState(false),[visit,setVisit]=useState(false),[twice,sure]=useState(false),free=(id:string)=>!r.given.some(g=>g.kind==='post'&&g.for===id&&!g.broken)
 const list:Offer[]=[...Object.entries(jobs).filter(([id,p])=>p&&free(id)).map(([id,post])=>({kind:'post' as const,post,for:id})),...(policy?[{kind:'policy' as const}]:[]),...(visit?[{kind:'campaign' as const}]:[])]
 const taken=(p:string)=>r.given.find((g):g is Extract<typeof g,{kind:'post'}>=>g.kind==='post'&&g.post===p&&!g.broken),clash=list.filter(o=>o.kind==='post'&&taken(o.post)) as Extract<Offer,{kind:'post'}>[]
 const allies=m?.link==='organiser'?r.cast.members.filter(c=>c.network===m.network&&c.link==='ally'&&free(c.id)&&!r.minds[c.id].said):[]
 const job=(c:Colleague)=><Jobs key={c.id} label={c.id===m!.id?'A job for them':'A job for '+c.name} value={jobs[c.id]??''} pick={v=>{setJobs({...jobs,[c.id]:v});sure(false)}} items={jobsFor(r,c,p=>taken(p)?.for)}/>
 const form=m&&<>{free(m.id)&&job(m)}{allies.map(job)}<label className="sp-tick"><input type="checkbox" checked={policy} disabled={pledges(r)+Number(visit)>=PLEDGES&&!policy} onChange={e=>setPolicy(e.target.checked)}/><span>Protect their work on {m.policy}</span></label>{m.margin!==undefined&&<label className="sp-tick"><input type="checkbox" checked={visit} disabled={pledges(r)+Number(policy)>=PLEDGES&&!visit} onChange={e=>setVisit(e.target.checked)}/><span>Campaign in {m.seat??'their seat'}</span></label>}
  {!!clash.length&&<div className="sp-clash"><p>{clash.map(o=>postOf(r,o.post).name+' is already promised to '+r.cast.byId.get(taken(o.post)!.for)!.name+'.').join(' ')} If they find out, both will turn on you and your word will suffer. If you win, Unity falls by 6.</p><label className="sp-tick"><input type="checkbox" checked={twice} onChange={e=>sure(e.target.checked)}/><span>Promise it twice anyway</span></label></div>}<p>If they say no, the offer is withdrawn.</p></>
 return {form,count:list.length,part:list.length?{offer:list,...(clash.length&&twice?{double:true as const}:{})}:{},clear(){setJobs({});setPolicy(false);setVisit(false);sure(false)}}
}
type Item={id:string,name:string,note:string,/** How they'd see it. */good:string,group:string}
const tiers={cabinet:'Cabinet',outer:'Outer Ministry',assistant:'Assistants',parliament:'Parliament'}
/** Every job this person could do and wouldn't be insulted by, the ones that suit them first. */
function jobsFor(r:Room,c:Colleague,taken:(id:string)=>string|undefined):Item[]{
 const old=(r.era??0)<3,own=(p:Room['cast']['posts'][number])=>p.holder===c.id||c.holds===p.id,list=r.cast.posts.filter(p=>old||canHold(p,c)&&(own(p)||worth(p,c)>=c.post)).map(p=>{
  const to=taken(p.id),h=p.holder?r.cast.byId.get(p.holder):undefined,fit=suits(p,c),enough=!to&&!own(p)&&worth(p,c)>=c.wants,mine=h&&!!r.minds[h.id].said
  return {id:p.id,name:p.name,fit,good:enough&&(fit||old)?'Wants this':'',note:to?'Already promised to '+r.cast.byId.get(to)!.name:own(p)?'The job they have now':h?h.name+' has it'+(mine?', and is with you':''):p.yours?'Yours now, so it will be free':'Open',group:old?'':fit?'Suits '+last(c.name):!r.cast.government&&p.tier==='cabinet'?'Shadow Cabinet':!r.cast.government&&p.tier==='outer'?'Outer Shadow Ministry':tiers[p.tier??'cabinet']}})
 return old?list:[...list.filter(i=>i.fit),...list.filter(i=>!i.fit)]
}
/** The jobs on offer, as a menu on the phone's own display. */
function Jobs({label,value,items,pick}:{label:string,value:string,items:Item[],pick:(id:string)=>void}){
 const [on,open]=useState(false),box=useRef<HTMLDivElement>(null),now=items.find(i=>i.id===value),choose=(id:string)=>{noise.tap();pick(id);open(false);box.current?.querySelector('button')?.focus({preventScroll:true})}
 useEffect(()=>{if(!on)return;const e=box.current!;e.querySelector<HTMLElement>('[aria-selected=true]')?.scrollIntoView({block:'nearest'});const y=e.getBoundingClientRect(),t=e.parentElement!,b=t.getBoundingClientRect();if(y.bottom>b.bottom)t.scrollTo({top:t.scrollTop+Math.min(y.bottom-b.bottom+12,y.top-b.top-12),behavior:calm()?'auto':'smooth'})
  const k=(ev:KeyboardEvent)=>{const l=[...e.querySelectorAll<HTMLElement>('[role=option]')],i=l.indexOf(document.activeElement as HTMLElement);if(ev.key==='Escape'){ev.stopPropagation();open(false)}else if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();l[(i+(ev.key==='ArrowDown'?1:l.length-1)+l.length)%l.length]?.focus()}};addEventListener('keydown',k,true);return ()=>removeEventListener('keydown',k,true)},[on])
 return <div className={'sp-jobs'+(on?' sp-open_':'')} ref={box}><span>{label}</span><button type="button" aria-haspopup="listbox" aria-expanded={on} aria-label={label+': '+(now?.name??'No offer')} onClick={()=>{noise.tap();open(!on)}}><b>{now?.name??'No offer'}</b><i aria-hidden="true"/></button>
  {on&&<div role="listbox" aria-label={label}><button type="button" role="option" aria-selected={!value} onClick={()=>choose('')}><b>No offer</b></button>{items.map((i,k)=><div key={i.id} role="presentation">{i.group&&items[k-1]?.group!==i.group&&<p className="sp-tier" aria-hidden="true">{i.group}</p>}<button type="button" role="option" data-job={i.id} aria-selected={i.id===value} onClick={()=>choose(i.id)}><b>{i.name}</b>{i.good&&<em>{i.good}</em>}<small>{i.note}</small></button></div>)}</div>}</div>
}
export const roleOf=(m:Colleague)=>(m.job==='Backbencher'?'':title(m.job)+' · ')+risk(m)
export const shortRole=(m:Colleague)=>m.job==='Backbencher'?m.seat?'Member for '+m.seat:'Senator for '+m.state:title(m.job)+' · '+(m.seat??'Senator, '+m.state)
