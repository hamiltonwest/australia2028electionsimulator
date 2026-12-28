// The directory: everyone's extension in a thick yellow book. The cover opens, the pages turn, and it goes back on the desk.
import {memo,useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react'
import {gainOf,sideOf,type Room} from '../partyRoom'
import {badges,Face,groups,last} from '../partyRoomParts'
import type {Colleague} from '../partyRoster'
import {calm} from './camera'
import {extOf,suggested} from './names'
import {noise} from './noise'
export const Cover=memo(()=><div className="sp-art"><header><span>Canberra</span><span>2028 Edition</span></header><b>Parliament<br/>House<em>Directory</em></b><svg viewBox="0 0 440 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 {/* Our own drawing of the front of the building: the flag mast on its four legs, the great verandah, and the wings running out to the curved walls. */}
 <g fill="none" stroke="#111" strokeLinecap="round"><path d="M106 194C166 182 200 146 215 92M334 194C274 182 240 146 225 92" strokeWidth="8"/><path d="M168 194C192 176 208 142 217 94M272 194C248 176 232 142 223 94" strokeWidth="5"/></g>
 <path d="M213 98l3-34h8l3 34z" fill="#111"/><path d="M218.300 66V40h3.400v26z" fill="#111"/><path d="M221.500 41c10-4 16 4 27 0v15c-11 4-17-4-27 0z" fill="#c4161c"/>
 <path d="M150 188h140v10H150zM158 180h124v5H158z" fill="#111"/>{Array.from({length:8},(_,k)=><path key={k} d={`M${152+k*18.300} 198h7v44h-7z`} fill="#111"/>)}<path d="M206 206h28v36h-28z" fill="#111"/>
 <path d="M52 202h98v7H52zM290 202h98v7h-98z" fill="#111"/>{Array.from({length:9},(_,k)=><g key={k} fill="#111"><path d={`M${56+k*10.600} 209h5v33h-5z`}/><path d={`M${294+k*10.600} 209h5v33h-5z`}/></g>)}<path d="M56 223h92v4H56zM292 223h92v4h-92z" fill="#111"/>
 <path d="M-20 214c26 0 48-4 74-14v44H-20zM460 214c-26 0-48-4-74-14v44h74z" fill="#111"/>
 <path d="M-20 280v-38h480v38z" fill="#111"/><path d="M196 280l12-36h24l12 36z" fill="#ffdb1f"/><path d="M-20 252h196l-5 4H-20zM460 252H264l5 4h191z" fill="#ffdb1f"/></svg><footer><i>A–Z</i><span>Every member. Every senator. Every extension.</span></footer></div>)
export const sections=['A to Z','Ring Next','Organisers','Call Back','Marginal'] as const
export type Section=typeof sections[number]
type Entry={letter:string}|{m:Colleague,/** Organisers paid for a box. */boxed?:true}
type Sheet={guide:string,letter:string,cols:[Entry[],Entry[]],ad:number}
/** Every business here is made up. */
const ads:[icon:string,name:string,line:string,ink:string,inverse?:true][]=[
 ['M14 56V8M14 11c10-6 17 5 30-1v24c-13 6-20-5-30 1','Fyshwick Flags','Half-mast while you wait.','#c4161c'],
 ['M25 32a11 11 0 1 0-22 0 11 11 0 0 0 22 0zM25 32h33M46 32v10M55 32v8','Lakeside Lock & Pass','Lost your pass? So has everyone.','#0a4fb5',true],
 ['M32 22v-4a6 6 0 1 0-6-6M32 22L5 42c-3 3-1 7 3 7h48c4 0 6-4 3-7z','Capital Dry Cleaning','Back before Question Time.','#0a4fb5'],
 ['M16 56V9h32v47M8 56h48M40 33v3','Quiet Rooms','Two doors. Nobody looks up.','#111',true],
 ['M4 16h34v30H4zM38 26h12l10 10v10H38M22 48a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM54 48a6 6 0 1 1-12 0 6 6 0 0 1 12 0z','Bipartisan Removals','Same-day service Tuesdays.','#c4161c'],
 ['M24 8h16l-4 11h-8zM28 19l-7 27 11 11 11-11-7-27','Brindabella Suits','Look as if you’ve already won.','#0a4fb5'],
 ['M3 26h58M3 34h58M12 34v22M52 34v22M20 56c0-13 5-19 12-19s12 6 12 19','Overpass Solutions','We are looking into it.','#c4161c',true],
 ['M10 26h36v15a13 13 0 0 1-13 13H23a13 13 0 0 1-13-13zM46 30h5a7 7 0 0 1 0 14h-6M20 18c-4-5 4-6 0-11M32 18c-4-5 4-6 0-11','The Backbench Café','Open late. We’ve heard nothing.','#0a7a3b']]
const ROW=44,HEAD=36,BOX=94,AD=104
const where=(m:Colleague)=>m.seat??'Senator, '+m.state
export function Book({r,start,notes,call,close,from}:{r:Room,start:Section,notes:Record<string,string>,call:(id:string)=>void,close:()=>void,from:()=>DOMRect}){
 const [size,fit]=useState(()=>measure()),[section,choose]=useState<Section>(start),[query,find]=useState(''),[page,turnTo]=useState(0),[up,rise]=useState(false),[leaf,flip]=useState<{front:Sheet|'cover'|'blank',back:Sheet|'blank',left?:Sheet,right?:Sheet,/** On a phone: the page that lies beside this one, mostly off the screen. */prev?:Sheet|'blank'}>(),el=useRef<HTMLDivElement>(null),body=useRef<HTMLDivElement>(null),pages=useRef<HTMLDivElement>(null),busy=useRef(true),q=query.trim().toLowerCase()
 const {w,h,two}=size,x=(m:Colleague)=>r.minds[m.id]
 const sheets=useMemo(()=>{
  const all=r.cast.members,by=[...all].sort((a,b)=>last(a.name).localeCompare(last(b.name))||a.name.localeCompare(b.name)),abc=section==='A to Z'||!!q
  const list=q?by.filter(m=>[m.name,m.seat??'',m.state,m.faction,m.network?r.cast.networks.find(n=>n.id===m.network)!.name:'',extOf(r,m.id)].some(s=>s.toLowerCase().includes(q))):section==='A to Z'?by:section==='Ring Next'?suggested(r).slice(0,18):section==='Organisers'?all.filter(m=>m.link==='organiser').sort((a,b)=>Number(!!x(a).said)-Number(!!x(b).said)||x(b).est-x(a).est):section==='Call Back'?all.filter(m=>x(m).callback||x(m).wavered||x(m).when!==undefined&&!x(m).said):all.filter(m=>!x(m).said&&(m.margin??99)<4).sort((a,b)=>a.margin!-b.margin!)
  const banner=h>430,room=h-(banner?AD:0)-66,one=w<330,out:Sheet[]=[];let cols:[Entry[],Entry[]]=[[],[]],c=0,used=0,letter=''
  const page=()=>{const ms=cols.flat().flatMap(e=>'m' in e?[last(e.m.name)]:[]);out.push({guide:abc?ms.length?ms[0]+(ms.length>1?' – '+ms.at(-1):''):'':section,letter:abc?ms[0]?.[0].toUpperCase()??'':'★',cols,ad:out.length%ads.length});cols=[[],[]];c=0;used=0}
  for(const m of list){const l=last(m.name)[0].toUpperCase(),head=abc&&l!==letter,boxed=m.link==='organiser'&&!x(m).said,need=(boxed?BOX:ROW)+(head?HEAD:0);if(used+need>room){if(c===0&&!one){c=1;used=0}else page()}if(head){cols[c].push({letter:l});letter=l}cols[c].push({m,...(boxed?{boxed:true as const}:{})});used+=need}
  if(cols[0].length||!out.length)page()
  if(two&&out.length%2)out.push({guide:'Notes',letter:'',cols:[[],[]],ad:out.length%ads.length});return out
 },[r,section,q,h,w,two])
 const step=two?2:1,left=sheets[page],right=two?sheets[page+1]:undefined
 /** Turns one leaf over the spine. It throws a shadow on whatever it's lifting off, then on whatever it's coming down on. With one page in view, the book slides across so you can watch the leaf land. */
 const run=async(node:HTMLElement,a:number,b:number,ms:number)=>{const ease='cubic-bezier(.42,.08,.28,1)',on=b<a,still=calm(),cast=(side:string,dark:boolean)=>{const n=pages.current?.querySelector(':scope>.sp-half.'+side+'>.sp-cast');if(n&&!still)n.animate(dark?[{opacity:0},{opacity:0,offset:.45},{opacity:.42,offset:.72},{opacity:0}]:[{opacity:.42},{opacity:.3,offset:.3},{opacity:0,offset:.55},{opacity:0}],{duration:ms,easing:ease})}
  cast('sp-rt',!on);cast('sp-lt',on);if(!two&&!still)pages.current?.animate([{transform:'none'},{transform:`translateX(${Math.round(Math.min(innerWidth*.4,w*.46))}px)`,offset:.46},{transform:'none'}],{duration:ms*1.12,easing:'cubic-bezier(.4,0,.3,1)'})
node.querySelectorAll('.sp-dim').forEach(d=>d.animate([{opacity:0},{opacity:.34,offset:.5},{opacity:0}],{duration:ms}));await node.animate([{transform:`rotateY(${a}deg)`},{transform:`rotateY(${b}deg)`}],{duration:calm()?1:ms,easing:ease,fill:'forwards'}).finished.catch(()=>{})}
 const pending=useRef<{a:number,b:number,ms:number,then:()=>void}>(undefined)
 useLayoutEffect(()=>{const p=pending.current;if(!leaf||!p||!el.current)return;pending.current=undefined;void run(el.current,p.a,p.b,p.ms).then(p.then)},[leaf])
 const settle=(to:number)=>()=>{turnTo(to);flip(undefined);busy.current=false}
 const turn=(d:1|-1)=>{const to=page+d*step;if(busy.current||to<0||to>=sheets.length)return;busy.current=true;noise.paper()
  const a=sheets[page],b=sheets[page+1],c=sheets[to],e=sheets[to+1];pending.current=d>0?{a:0,b:-180,ms:two?760:880,then:settle(to)}:{a:-180,b:0,ms:two?760:880,then:settle(to)}
  flip(two?d>0?{left:a,right:e,front:b,back:c}:{left:c,right:b,front:e,back:a}:d>0?{left:c,front:a,back:a,prev:sheets[page-1]??'blank'}:{left:a,front:c,back:c,prev:sheets[page-2]??'blank'})}
 // Another section is somewhere else in the book, so a few pages go by.
 const open=async(s:Section)=>{if(s===section&&!q||busy.current)return;busy.current=true;noise.paper();const a=sheets[page],b=sheets[page+1],d=sections.indexOf(s)>sections.indexOf(section)
  find('');choose(s);turnTo(0);pending.current=d?{a:0,b:-180,ms:640,then:settle(0)}:{a:-180,b:0,ms:640,then:settle(0)};flip(two?d?{left:a,front:b,back:'blank'}:{right:b,front:'cover',back:a}:d?{front:a,back:a,prev:sheets[page-1]??'blank'}:{left:a,front:'blank',back:'blank',prev:'blank'})}
 /** Where the closed book lies on the desk, seen from the open one's place in the middle of the screen. */
 const desk=()=>{const b=from(),k=b.width/w;return `translate(${b.left+b.width/2-innerWidth/2-(two?k*w/2:0)}px,${b.top+b.height/2-body.current!.offsetTop-h/2}px) scale(${k}) rotateX(${b.height>b.width?0:62}deg)`}
 useEffect(()=>{const f=()=>{fit(measure());turnTo(0)};addEventListener('resize',f);return ()=>removeEventListener('resize',f)},[])
 // Picked up off the desk, closed. Then the cover goes over.
 const [cover,lid]=useState<'on'|'off'|false>('on'),lead=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{const n=body.current!,c=lead.current!;noise.paper();void(async()=>{const shut=two?`translateX(${-w/2}px)`:'none';requestAnimationFrame(()=>rise(true));if(!calm()){await n.animate([{transform:desk()},{transform:shut}],{duration:560,easing:'cubic-bezier(.3,.1,.2,1)',fill:'backwards'}).finished;noise.paper();const a=n.animate([{transform:shut},{transform:'none'}],{duration:620,easing:'cubic-bezier(.45,.05,.25,1)',fill:'backwards'});await Promise.all([run(c,0,-180,620),a.finished])}lid(false);busy.current=false})()},[])
 const leave=async(then?:()=>void)=>{if(busy.current&&!then)return;busy.current=true;lid('off');await new Promise(requestAnimationFrame);const n=body.current!,c=lead.current!,shut=two?`translateX(${-w/2}px)`:'none';noise.paper();rise(false)
  if(!calm()){await Promise.all([run(c,-180,0,430),n.animate([{transform:'none'},{transform:shut}],{duration:430,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'}).finished]);await n.animate([{transform:shut},{transform:desk()}],{duration:400,easing:'cubic-bezier(.5,.05,.4,1)',fill:'forwards'}).finished}close();then?.()}
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape')void leave();else if((e.target as HTMLElement).matches?.('input'))return;else if(e.key==='ArrowRight')turn(1);else if(e.key==='ArrowLeft')turn(-1)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 const swipe=useRef(0),sheet=(s:Sheet|'cover'|'blank'|undefined)=>s==='cover'?<Cover/>:!s||typeof s==='string'?<div className="sp-pg_"/>:<div className="sp-pg_"><header><span>{s.guide}</span><span>{sheets.indexOf(s)+1||''}</span></header>{s.letter&&<i className="sp-thumb" style={{'--at':s.letter==='★'?0:(s.letter.charCodeAt(0)-65)*2.6} as React.CSSProperties} aria-hidden="true">{s.letter}</i>}<div className="sp-cols_">{s.cols.map((col,k)=><div key={k}>{col.map(e=>'letter' in e?<h4 key={e.letter}>{e.letter}</h4>:<button key={e.m.id} className={e.boxed?'sp-boxed':'sp-line_'} data-who={e.m.id} data-side={sideOf(r,e.m.id)} aria-label={e.m.name+', '+where(e.m)+', '+groups[sideOf(r,e.m.id)]+', extension '+extOf(r,e.m.id)} onClick={()=>void leave(()=>call(e.m.id))}>{e.boxed?<><Face m={e.m}/><b>{e.m.name}</b><small>{r.cast.networks.find(n=>n.id===e.m.network)!.name}</small><small>{gainOf(r,e.m).length} votes</small><strong>{extOf(r,e.m.id)}{x(e.m).callback===r.round?' free':''}</strong></>:<><b>{e.m.name}{badges(r,e.m,notes).replace(' ?','')}</b><span><small>{x(e.m).callback===r.round?'Waiting, free':where(e.m)}</small><strong>{extOf(r,e.m.id)}</strong></span></>}</button>)}</div>)}</div>{!s.cols[0].length&&section!=='A to Z'&&s.guide!=='Notes'&&<p>Nobody here.</p>}{h>430&&(([icon,name,line,ink,inv])=><div className="sp-ad" data-inv={inv} style={{'--ink_':ink} as React.CSSProperties}><svg viewBox="0 0 64 64" aria-hidden="true"><path d={icon}/></svg><p><b>{name}</b><span>{line}</span></p></div>)(ads[s.ad])}<footer>Green: with you · Pale green: leaning · Purple: with the leader</footer></div>
 const L=leaf?leaf.left??sheets[page]:left,R=leaf?leaf.right??sheets[page+1]:right
 return <div id="sp-open" className={up?'sp-up':''} role="dialog" aria-modal="true" aria-label="Directory"><div className="sp-shade" onClick={()=>void leave()}/>
  <div className="sp-find_"><input type="search" value={query} placeholder="Name, seat, state or faction" aria-label="Search by name, seat, state or faction" onChange={e=>{find(e.target.value);turnTo(0)}}/><button onClick={()=>void leave()}>Close</button></div>
  <div className={"sp-spread"+(w<330?" sp-one":"")} ref={body} style={{width:two?w*2:w,height:h}} onPointerDown={e=>swipe.current=e.clientX} onPointerUp={e=>{const d=e.clientX-swipe.current;if(Math.abs(d)>50)turn(d<0?1:-1)}}>
   <div className="sp-tabs_" role="group" aria-label="Sections">{sections.map(s=><button key={s} aria-pressed={!q&&section===s} onClick={()=>void open(s)}>{s}</button>)}</div>
   <div className="sp-pages" ref={pages}>{two?<><div className="sp-half sp-lt" style={{width:w,left:0,visibility:cover?'hidden':undefined}}>{sheet(L)}<i className="sp-cast"/></div><div className="sp-half sp-rt" style={{width:w,left:w}}>{sheet(R)}<i className="sp-cast"/></div></>:<><div className="sp-half sp-lt" style={{width:w,left:-w,visibility:cover?'hidden':undefined}} aria-hidden="true" inert>{sheet(leaf?leaf.prev??'blank':sheets[page-1]??'blank')}<i className="sp-cast"/></div><div className="sp-half sp-rt" style={{width:w,left:0}}>{sheet(L)}<i className="sp-cast"/></div></>}
   {leaf&&<div className="sp-leaf" ref={el} style={{width:w,left:two?w:0}} aria-hidden="true" inert><div>{sheet(leaf.front)}<i className="sp-dim"/></div><div>{sheet(leaf.back)}<i className="sp-dim"/></div></div>}
   {cover&&<div className="sp-leaf" ref={lead} style={{width:w,left:two?w:0,transform:cover==='off'?'rotateY(-180deg)':undefined}} aria-hidden="true" inert><div><Cover/><i className="sp-dim"/></div><div>{sheet(two?left:'blank')}<i className="sp-dim"/></div></div>}</div>
   <div className="sp-turns"><button disabled={page===0} onClick={()=>turn(-1)}>‹ Back</button><span>{two?`${page+1}–${Math.min(sheets.length,page+2)}`:page+1} of {sheets.length}</span><button disabled={page+step>=sheets.length} onClick={()=>turn(1)}>Next ›</button></div></div></div>
}
/** Two pages side by side where they fit, and one at a time on a phone. */
function measure(){const two=innerWidth>=820,h=Math.max(190,Math.min(700,innerHeight-182)),w=two?Math.min(440,(innerWidth-60)/2):Math.min(440,innerWidth-28);return {two,h,w}}
