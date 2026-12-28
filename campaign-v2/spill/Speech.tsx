// The speech. Every gap is a rule: your message, two policies, a state to look after and your style.
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {messages,styles,type Message,type Pitch,type Room,type Style} from '../partyRoom'
import {last,states} from '../partyRoomParts'
import type {Policy} from '../partyRoster'
import {calm,wait} from './camera'
import {noise} from './noise'
import {staffOf} from './names'
import {SignFlag} from './Devices'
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
export type Gap='why'|'one'|'two'|'state'|'tone'
export const gaps:Gap[]=['why','one','two','state','tone']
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
/** Room for the pen, about as long as the answers are. It's made of spaces that can wrap, and one underline runs under the writing and whatever is left over. */
const long:Record<Gap,number>={why:47,one:23,two:23,state:24,tone:52}
/** `after` is how much of the blank the answer has used up. What's left stays ruled, so the lines below don't move. */
const Blank=({g,after=''}:{g:Gap,after?:string})=><>{Array(Math.max(0,Math.round(long[g]-after.length*.8-(after?1:0)))).fill('\u00a0').join('\u200b')+'\u2060'}</>
/** What your chief of staff scribbles on the sticky note once you've written something. */
function remark(r:Room,g:Gap):string{
 const p=r.pitch,n=(k:Policy)=>r.cast.members.filter(m=>m.policy===k).length,cares=(k:Policy)=>n(k)+' of them care about '+k+'. You’ll have to keep it, too.'
 return g==='why'?why[p.message][1]:g==='tone'?close[p.style][1]:g==='one'?cares(p.policies[0]):g==='two'?cares(p.policies[1]):p.state?'Then it goes in the diary. Don’t make me cancel it.':'Good. No promises to keep.'
}
/** The printed page on the board or the desk, too small to work on. */
export function Page({r,signed,written}:{r:Room,signed:boolean,written?:string[]}){
 const p=r.pitch,b=(g:Gap)=>signed||written?.includes(g)?<b>{text(p,g)}</b>:<span className="sp-blank"><Blank g={g}/></span>,l=last(r.cast.leader.name)
 return <div className="sp-mini"><i>Office of {r.cast.challenger.name}<br/>Parliament House, Canberra</i><h5>Remarks to the {r.cast.room}</h5><p>Colleagues.</p><p>I didn’t want to be standing here. I’m here because {b('why')}.</p><p>Nobody in this room came to Canberra to manage a decline. In our first hundred days we will {b('one')} and {b('two')}. Not after another review.</p><p>And we’ll start by turning up. I’ll begin the campaign in {b('state')}, and I’ll keep going back.</p><p>I have nothing but respect for {l}. This isn’t personal.</p><p>{b('tone')}</p>{signed&&<p className="sp-sig">{r.cast.challenger.name.split(' ')[0]}</p>}</div>
}
/** `from` gives the transform that lays the sheet where it came from. */
export function Speech({r,signed,written=[],change:pick,sign:done,close:shut,from}:{r:Room,signed:boolean,written?:string[],change:(p:Pitch,g:Gap)=>void,sign:()=>void,close:()=>void,from:()=>string}){
 const box=useRef<HTMLElement>(null),[up,rise]=useState(false),[menu,open]=useState<{g:Gap,x:number,y:number}>(),[inked,ink]=useState(false),[start,put]=useState(''),[about,ask]=useState<Gap|'left'>(),name=r.cast.challenger.name.split(' ')[0],leaving=useRef(false),mel=staffOf(r).mel,empty=gaps.filter(g=>!written.includes(g)),count=empty.length
 useLayoutEffect(()=>{put(from());const k=requestAnimationFrame(()=>requestAnimationFrame(()=>rise(true)));noise.paper();return ()=>cancelAnimationFrame(k)},[])
 useEffect(()=>{if(up)box.current?.focus({preventScroll:true})},[up])
 const leave=async()=>{if(leaving.current)return;leaving.current=true;open(undefined);noise.paper();await new Promise(requestAnimationFrame);put(from());rise(false);await wait(680);shut()}
 const write=async()=>{if(inked)return
  // Nobody signs a page with blanks in it.
  if(count){ask('left');noise.tap();const e=box.current!.querySelector<HTMLElement>(`[data-gap=${empty[0]}]`)!;e.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});e.focus({preventScroll:true});return}
  ink(true);noise.pen();await wait(800);done();leave()}
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(menu)open(undefined);else leave()}};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 useEffect(()=>{if(menu)box.current?.querySelector<HTMLElement>('.sp-menu')?.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'})},[menu])
 const show=(g:Gap,e:HTMLElement)=>{const d=box.current!,q=d.getBoundingClientRect(),b=e.getBoundingClientRect(),w=Math.min(430,innerWidth*.84);noise.tap();open(menu?.g===g?undefined:{g,x:Math.max(8,Math.min(q.width-w-8,b.left-q.left)),y:b.bottom-q.top+d.scrollTop+6})}
 const has=(g:Gap)=>signed||written.includes(g),names:Record<Gap,string>={why:'your reason',one:'your first promise',two:'your second promise',state:'where you’ll begin',tone:'your last line'}
 // A gap runs on with the sentence, like handwriting, so it wraps where the words do.
 const gap=(g:Gap)=>signed?<b className="sp-gap sp-fixed">{text(r.pitch,g)}</b>:<span role="button" tabIndex={0} className={'sp-gap'+(has(g)?'':' sp-empty')} data-gap={g} aria-label={has(g)?undefined:'Blank: '+names[g]} aria-expanded={menu?.g===g} onClick={e=>show(g,e.currentTarget)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(g,e.currentTarget)}}}>{has(g)?<><em key={text(r.pitch,g)}>{text(r.pitch,g)}</em><Blank g={g} after={text(r.pitch,g)}/></>:<Blank g={g}/>}</span>
 const said=signed?'Printed. Forty copies, numbered.':about==='left'?(count===1?'One blank left.':count+' blanks left.')+' You can’t sign it like that.':about?remark(r,about):count===5?'Fill in the blanks. And mean it. You’ll have to keep what you promise.':'Where were we?'
 return <div id="sp-paper" className={up?'sp-up':''} role="dialog" aria-modal="true" aria-label="Your speech"><div className="sp-shade" onClick={leave}/><article id="sp-doc" ref={box} tabIndex={-1} style={{'--from':start} as React.CSSProperties}><div className="sp-sheet_"><u className="sp-staple" aria-hidden="true"/>
  <div className="sp-top"><span><b>Office of {r.cast.challenger.name}</b><br/>Parliament House, Canberra</span><span>{signed?'Final':'Draft 3'}<br/>{r.timing==='early'?'May 2027':'Thu 8.29 am'}</span></div>
  <h1>Remarks to the {r.cast.room}</h1><p className="sp-memo">Three minutes. Not for circulation.</p><p>Colleagues.</p>
  <p className="sp-in">I didn’t want to be standing here. I’m here because {gap('why')}.</p>
  <p className="sp-in">Nobody in this room came to Canberra to manage a decline. In our first hundred days we will {gap('one')} and {gap('two')}. Not after another review.</p>
  <p className="sp-in">And we’ll start by turning up. I’ll begin the campaign in {gap('state')}, and I’ll keep going back.</p>
  <p className="sp-in">I have nothing but respect for {last(r.cast.leader.name)}. This isn’t personal.</p><p>{gap('tone')}</p>
  <div className="sp-foot"><div className="sp-sticky" role="status" key={said}><p>{said}</p><p>{mel.first}</p></div>{signed&&!inked?<button className="sp-go" onClick={leave}>Put It Down</button>:<button className={'sp-go sp-sign'+(inked?' sp-done':'')+(count?' sp-wait':'')} aria-label={count?'Sign here. '+count+' blanks left':'Sign here'} onClick={write}><i>{name}</i><SignFlag id="page"/><small>{r.cast.challenger.name}</small></button>}</div></div>
  {menu&&<div className="sp-menu" style={{left:menu.x,top:menu.y}}>{items(r,menu.g).map(([k,t,about_])=><button key={k} aria-pressed={has(menu.g)&&text(r.pitch,menu.g)===t} onClick={()=>{pick(change(r.pitch,menu.g,k),menu.g);ask(menu.g);open(undefined);noise.pen()}}>{t}<small>{about_}</small></button>)}</div>}
 </article></div>
}
