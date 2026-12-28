// The speech. Every gap is a rule: your message, two policies, a state to look after and your style.
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {messages,styles,type Message,type Pitch,type Room,type Style} from '../partyRoom'
import {last,states} from '../partyRoomParts'
import type {Policy} from '../partyRoster'
import {calm,wait} from './camera'
import {noise} from './noise'
import {staffOf} from './names'
const why:Record<Message,[string,string]>={
 marginals:['we are on course to lose, and everyone in this room knows it','Marginals will love this. Safe seats will ask what the panic is about.'],
 economy:['people can’t see how we’re making their lives cheaper','Then have a number ready. They’ll ask for one.'],
 renewal:['the country wants new faces and new ideas, and so do we','The young ones will cheer. The old hands will hear “you’re next”.'],
 values:['we’ve stopped sounding like the party we joined','They’ll feel this one. The dealmakers won’t.'],
 unity:['we’ve spent more time on each other than on the people who sent us here','You do know what day it is? But fine.'],
 strength:['nobody out there is sure who’s in charge','Don’t look at him when you say it.'],
 regions:['half the country thinks we’ve never been there','Have you got boots?'],
 reform:['we’ve been careful for so long that we’ve run out of things to say','Brave. Nervous members will hear “brave” too.'],
 clean:['people don’t trust how decisions get made in this building','Then no more notes on the back of the Notice Paper.']}
const plan:Record<Policy,string>={health:'fix Medicare',housing:'build more homes',economy:'bring down the cost of living',energy:'get power bills down',defence:'keep our own region safe',migration:'run a migration system people trust',climate:'keep our word on climate',education:'fund every school properly'}
const place:Record<string,[string,string]>={'':['the seats that need us most','No promises to keep'],NSW:['New South Wales',''],VIC:['Victoria',''],QLD:['Queensland',''],WA:['Western Australia',''],SA:['South Australia',''],TAS:['Tasmania',''],ACT:['the ACT',''],NT:['the Northern Territory','']}
const close:Record<Style,[string,string]>={
 pragmatist:['I’m not asking you to like this. I’m asking you to win.','That’s the line. Stop there.'],consensus:['Whatever happens today, we walk out of here as one team.','Lovely. It’ll also take longer. Budget for that.'],
 conviction:['I know what I believe, and I’ll say it in every seat in the country.','Good. Now nobody will believe you’re offering jobs.'],operator:['This is happening today. Be on the right side of it.','They’ll remember you said this. All of them.']}
type Gap='why'|'one'|'two'|'state'|'tone'
const suits=(r:Room,m:Message)=>r.cast.members.filter(c=>c.traits.slice(0,2).some(t=>(messages[m].likes as string[]).includes(t))).length,puts=(r:Room,m:Message)=>r.cast.members.filter(c=>c.traits.slice(0,2).some(t=>(messages[m].dislikes as string[]).includes(t))).length
const text=(p:Pitch,g:Gap)=>g==='why'?why[p.message][0]:g==='one'?plan[p.policies[0]]:g==='two'?plan[p.policies[1]]:g==='state'?place[p.state??''][0]:close[p.style][0]
function items(r:Room,g:Gap):[string,string,string][]{
 const p=r.pitch
 if(g==='why')return (Object.keys(messages) as Message[]).map(k=>[k,why[k][0],messages[k].name+'. Suits '+suits(r,k)+' colleagues and puts off '+puts(r,k)+'. '+messages[k].risk])
 if(g==='tone')return (Object.keys(styles) as Style[]).map(k=>[k,close[k][0],styles[k].name+'. '+styles[k].good+' '+styles[k].bad])
 if(g==='state')return ['',...states].map(s=>[s,place[s][0],s?r.cast.members.filter(m=>m.state===s).length+' colleagues from there will like it. You’ll have to keep it in the election.':place[s][1]])
 const other=p.policies[g==='one'?1:0];return (Object.keys(plan) as Policy[]).filter(k=>k!==other).map(k=>[k,plan[k],r.cast.members.filter(m=>m.policy===k).length+' colleagues care about '+k])
}
const change=(p:Pitch,g:Gap,v:string):Pitch=>g==='why'?{...p,message:v as Message}:g==='tone'?{...p,style:v as Style}:g==='one'?{...p,policies:[v as Policy,p.policies[1]]}:g==='two'?{...p,policies:[p.policies[0],v as Policy]}:v?{...p,state:v}:{message:p.message,policies:p.policies,style:p.style}
/** The printed page on the board or the desk, too small to work on. */
export function Page({r,signed}:{r:Room,signed:boolean}){
 const p=r.pitch,b=(g:Gap)=><b>{text(p,g)}</b>,l=last(r.cast.leader.name)
 return <div className="sp-mini"><i>Office of {r.cast.challenger.name}<br/>Parliament House, Canberra</i><h5>Remarks to the {r.cast.room}</h5><p>Colleagues.</p><p>I didn’t want to be standing here. I’m here because {b('why')}.</p><p>Nobody in this room came to Canberra to manage a decline. In our first hundred days we will {b('one')} and {b('two')}. Not after another review.</p><p>And we’ll start by turning up. I’ll begin the campaign in {b('state')}, and I’ll keep going back.</p><p>I have nothing but respect for {l}. This isn’t personal.</p><p>{b('tone')}</p>{signed&&<p className="sp-sig">{r.cast.challenger.name.split(' ')[0]}</p>}</div>
}
/** `from` gives the transform that lays the sheet where it came from. */
export function Speech({r,signed,change:pick,sign,close:shut,from}:{r:Room,signed:boolean,change:(p:Pitch)=>void,sign:()=>void,close:()=>void,from:()=>string}){
 const box=useRef<HTMLElement>(null),[up,rise]=useState(false),[menu,open]=useState<{g:Gap,x:number,y:number}>(),[inked,ink]=useState(false),[start,put]=useState(''),name=r.cast.challenger.name.split(' ')[0],leaving=useRef(false)
 useLayoutEffect(()=>{put(from());const k=requestAnimationFrame(()=>requestAnimationFrame(()=>rise(true)));noise.paper();return ()=>cancelAnimationFrame(k)},[])
 useEffect(()=>{if(up)box.current?.focus({preventScroll:true})},[up])
 const leave=async()=>{if(leaving.current)return;leaving.current=true;open(undefined);noise.paper();await new Promise(requestAnimationFrame);put(from());rise(false);await wait(680);shut()}
 const write=async()=>{if(inked)return;ink(true);noise.pen();await wait(800);sign();leave()}
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(menu)open(undefined);else leave()}};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 useEffect(()=>{if(menu)box.current?.querySelector<HTMLElement>('.sp-menu')?.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})},[menu])
 const show=(g:Gap,e:HTMLElement)=>{const d=box.current!,q=d.getBoundingClientRect(),b=e.getBoundingClientRect();noise.tap();open(menu?.g===g?undefined:{g,x:Math.max(8,Math.min(q.width-440,b.left-q.left)),y:b.bottom-q.top+d.scrollTop+6})}
 // A gap runs on with the sentence, like handwriting, so it wraps where the words do.
 const gap=(g:Gap)=>signed?<b className="sp-gap sp-fixed">{text(r.pitch,g)}</b>:<span role="button" tabIndex={0} className="sp-gap" data-gap={g} aria-expanded={menu?.g===g} onClick={e=>show(g,e.currentTarget)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(g,e.currentTarget)}}}>{text(r.pitch,g)}</span>
 const note=(s:string)=><p className="sp-margin">{s}</p>
 return <div id="sp-paper" className={up?'sp-up':''} role="dialog" aria-modal="true" aria-label="Your speech"><div className="sp-shade" onClick={leave}/><article id="sp-doc" ref={box} tabIndex={-1} style={{'--from':start} as React.CSSProperties}>
  <div className="sp-top"><span>Office of {r.cast.challenger.name}<br/>Parliament House, Canberra</span><i>IN CONFIDENCE</i></div>
  <p className="sp-memo">To: {name}<br/>From: {staffOf(r).mel.first}<br/>Re: What you’ll say to the {r.cast.room}</p><p className="sp-memo">{signed?'Signed and printed. Forty copies, numbered.':'Draft below. Change anything in blue pen. It decides who picks up the phone, and whatever you promise in here you’ll have to do in the campaign.'}</p>
  <h1>Remarks to the {r.cast.room}</h1><p>Colleagues.</p><p>I didn’t want to be standing here. I’m here because {gap('why')}.</p>{note(why[r.pitch.message][1])}
  <p>Nobody in this room came to Canberra to manage a decline. In our first hundred days we will {gap('one')} and {gap('two')}. Not after another review.</p>
  <p>And we’ll start by turning up. I’ll begin the campaign in {gap('state')}, and I’ll keep going back.</p>{r.pitch.state&&note('Then it goes in the diary. Don’t make me cancel it.')}
  <p>I have nothing but respect for {last(r.cast.leader.name)}. This isn’t personal.</p><p>{gap('tone')}</p>{note(close[r.pitch.style][1])}
  <div className="sp-foot"><span className="sp-memo">Three minutes, read slowly.</span>{signed&&!inked?<button className="sp-go" onClick={leave}>Put It Down</button>:<button className={'sp-go sp-sign'+(inked?' sp-done':'')} aria-label="Sign here" onClick={write}><i>{name}</i><b>Sign here</b></button>}</div>
  {menu&&<div className="sp-menu" style={{left:menu.x,top:menu.y}}>{items(r,menu.g).map(([k,t,about])=><button key={k} aria-pressed={text(r.pitch,menu.g)===t} onClick={()=>{pick(change(r.pitch,menu.g,k));open(undefined);noise.pen()}}>{t}<small>{about}</small></button>)}</div>}
 </article></div>
}
