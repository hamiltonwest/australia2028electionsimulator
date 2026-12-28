// The first thing you see: the whiteboard on your own wall, from up close, with a warning on it from someone who knows. Tally marks go up as the office loads. Then the board is wiped, the room is pinned up, and you lean back into your chair. It's one board and one camera throughout.
import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {calm,wait} from './camera'
import {noise} from './noise'
const strokes=25
const picture=(src:string)=>new Promise<void>(ok=>{const i=new Image();i.onload=i.onerror=()=>ok();i.src=src})
/** Resolves as each thing arrives. Nothing here can hold the player up for longer than twelve seconds. */
function fetchAll(pictures:string[],got:(share:number)=>void){
 const jobs=[...pictures.map(picture),...['26px "Spill Marker"','700 20px "Spill Hand"','700 16px "Spill Type"'].map(f=>document.fonts.load(f).catch(()=>{}))];let n=0
 for(const j of jobs)void j.then(()=>got(++n/jobs.length));const t=setTimeout(()=>got(1),12000);return ()=>clearTimeout(t)
}
/** Five-barred gates, drawn one stroke at a time. */
const Tallies=({n}:{n:number})=><svg className="sp-gates" viewBox={`-10 0 ${strokes/5*72-6} 46`} aria-hidden="true">{Array.from({length:strokes},(_,i)=>{const g=i%5,x=Math.floor(i/5)*72;return <path key={i} pathLength={1} className={i<n?'sp-in':''} d={g<4?`M${x+g*13+2} ${4+i*7%5}l${i*3%4-1} 37`:`M${x-6} 35L${x+48} 9`}/>})}</svg>

/** Takes the eraser off the tray and wipes the words away, back and forth. Writing goes only where the eraser has been. */
function wipe(root:HTMLElement,words:HTMLElement,over:()=>boolean){
 const rest=root.querySelector<HTMLElement>('#sp-board .sp-tray b')!,at=rest.getBoundingClientRect(),box=words.getBoundingClientRect(),long=at.width,wide=long*.5,felt=document.createElement('i');felt.className='sp-felt';felt.style.width=wide+'px';felt.style.height=long+'px';words.parentElement!.parentElement!.append(felt);rest.style.visibility='hidden'
 const rows=Math.max(3,Math.ceil(box.height/(long*.82))),row=box.height/rows,sweep=290,reach=360,all=reach+rows*sweep,x0=Math.max(box.left-wide*.2,0),x1=Math.min(box.right+wide*.2,innerWidth),flat={x:at.left+at.width/2,y:at.top+at.height/2},smooth=(t:number)=>t*t*(3-2*t)
 const put=(x:number,y:number,turn:number,lift:number)=>{felt.style.transform=`translate(${x-wide/2}px,${y-long/2}px) rotate(${turn}deg) scale(${1+lift*.12})`;felt.style.boxShadow=`${3+lift*12}px ${-2-lift*9}px ${5+lift*14}px #0007`}
 const where=(u:number)=>{const i=Math.min(rows-1,Math.floor(u)),q=u-i,go=(1-Math.cos(Math.PI*q))/2,x=i%2?x0+(x1-x0)*go:x1-(x1-x0)*go,turn=q<.2&&i?-(.2-q)/.4:q>.8&&i<rows-1?(q-.8)/.4:0;return {i,x,y:box.top+row*(i+.5+turn)}}
 return new Promise<void>(ok=>{
  const t0=performance.now();let heard=-1
  const back=()=>{const end=where(rows-1e-6),t1=performance.now(),home=(now:number)=>{const t=over()?1:Math.min(1,(now-t1)/420),e=smooth(t);put(end.x+(flat.x-end.x)*e,end.y+(flat.y-end.y)*e-Math.sin(Math.PI*t)*long*.3,8-98*e,Math.sin(Math.PI*t));if(t<1)requestAnimationFrame(home);else{felt.remove();rest.style.visibility=''}};requestAnimationFrame(home);ok()}
  const step=(now:number)=>{
   const t=now-t0;if(over()){words.style.opacity='0';back();return}
   if(t<reach){const e=smooth(t/reach),a=where(0);put(flat.x+(a.x-flat.x)*e,flat.y+(a.y-flat.y)*e-Math.sin(Math.PI*e)*long*.25,-90+98*e,1-e);requestAnimationFrame(step);return}
   const u=(t-reach)/sweep;if(u>=rows){words.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'});back();return}
   const w=where(u);if(w.i!==heard){heard=w.i;noise.rub()}
   put(w.x,w.y,8+Math.sin(u*Math.PI*2)*3,0)
   // A clean board where the eraser has been, the faintest smear behind it, and ink ahead.
   const m=Array.from({length:rows},(_,i)=>{const x=w.x-box.left,g=i<w.i?'linear-gradient(#0000000d,#0000000d)':i>w.i?'linear-gradient(#000,#000)':i%2?`linear-gradient(90deg,#0000000d ${x-wide*.3}px,#000 ${x+wide*.3}px)`:`linear-gradient(90deg,#000 ${x-wide*.3}px,#0000000d ${x+wide*.3}px)`;return g+` 0 ${i*row}px/100% ${row+.6}px no-repeat`}).join(',');words.style.setProperty('-webkit-mask',m);words.style.setProperty('mask',m);requestAnimationFrame(step)}
  requestAnimationFrame(step)
 })
}
/** Writes the headings, then pins the speech and everyone's photo up, from the top down. Resolves when most of them are on. */
function pinUp(root:HTMLElement){
 const face=root.querySelector<HTMLElement>('#sp-face')!,mags=[...face.querySelectorAll<HTMLElement>('.sp-mag')],ink=[...face.children].filter(e=>!e.classList.contains('sp-mag')) as HTMLElement[],speech=[...root.querySelectorAll<HTMLElement>('#sp-pinned')],made:Animation[]=[]
 const place=new Map(mags.map(e=>{const b=e.getBoundingClientRect();return [e,b.top*1.6+b.left*.35+(e.offsetWidth*37+b.left*7)%60] as const})),order=mags.sort((a,b)=>place.get(a)!-place.get(b)!)
 ink.sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left).forEach((e,i)=>made.push(e.animate([{clipPath:'inset(-30% 100% -30% -4%)'},{clipPath:'inset(-30% -8% -30% -4%)'}],{duration:420,delay:i*70,easing:'cubic-bezier(.4,0,.3,1)',fill:'backwards'})))
 for(const e of speech)made.push(e.animate([{transform:'translateY(-26px) scale(1.14)'},{transform:'translateY(-7px) scale(1.04)',offset:.55},{transform:'translateY(0px) scale(1)'}],{duration:480,delay:260,composite:'add',easing:'cubic-bezier(.3,0,.3,1)',fill:'backwards'}),e.animate([{opacity:0},{opacity:1}],{duration:200,delay:260,fill:'backwards'}))
 const gap=Math.min(11,1250/order.length);order.forEach((e,i)=>made.push(e.animate([{opacity:0},{opacity:1}],{duration:130,delay:240+i*gap,fill:'backwards'}),e.animate([{transform:`translateY(-15px) rotate(${i%2?7:-7}deg) scale(1.45)`},{transform:`translateY(-4px) rotate(${i%2?2:-2}deg) scale(1.15)`,offset:.5},{transform:'translateY(0px) rotate(0deg) scale(.97)',offset:.84},{transform:'translateY(0px) rotate(0deg) scale(1)'}],{duration:360,composite:'add',delay:240+i*gap,easing:'ease-out',fill:'backwards'})))
 delete root.dataset.blank;for(let k=0;k<7;k++)setTimeout(()=>{if(made.at(-1)?.playState==='running')noise.magnet()},300+k*170)
 return {made,most:240+order.length*gap*.86}
}

export function Loading({pictures,root,lean,done}:{pictures:string[],root:React.RefObject<HTMLDivElement|null>,/** Lean back from the board. */lean:()=>void,done:()=>void}){
 const [share,got]=useState(0),[n,step]=useState(0),[inked,ink]=useState(false),[rush,hurry]=useState(false),[going,setGoing]=useState(false),words=useRef<HTMLDivElement>(null),skip=useRef(false),pins=useRef<Animation[]>([]),button=useRef<HTMLButtonElement>(null),ready=n>=strokes&&share===1
 useEffect(()=>fetchAll(pictures,s=>got(x=>Math.max(x,s))),[])
 // Nothing is written until the marker is in hand.
 useEffect(()=>{const t=setTimeout(()=>ink(true),1500);void document.fonts.load('26px "Spill Marker"').then(()=>ink(true),()=>{});return ()=>clearTimeout(t)},[])
 useEffect(()=>{if(!inked||n>=Math.floor(share*strokes))return;const t=setTimeout(()=>step(calm()?strokes*share|0:n+1),n%5===4?190:rush?25:105);return ()=>clearTimeout(t)},[n,share,inked,rush])
 useEffect(()=>{if(ready)button.current?.focus({preventScroll:true})},[ready])
 async function enter(){
  if(!ready||going)return;setGoing(true)
  const e=root.current!;if(calm()){delete e.dataset.blank;lean();done();return}
  await wipe(e,words.current!,()=>skip.current);const {made,most}=pinUp(e);pins.current=made;if(skip.current)made.forEach(a=>a.finish())
  for(let t=0;t<most&&!skip.current;t+=60)await wait(60)
  lean();await wait(skip.current?300:900);done()
 }
 const hasten=()=>{skip.current=true;pins.current.forEach(a=>a.finish())}
 useLayoutEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape'||e.key==='Enter'&&e.target!==button.current){if(going)hasten();else if(ready)void enter();else hurry(true)}};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})
 return <div id="sp-load" className={(inked?'sp-inked':'')+(going?' sp-going':'')} onClick={()=>going?hasten():ready?void enter():hurry(true)}><div className="sp-lb"><div className="sp-words" ref={words}>
   <p className="sp-w1">“In politics, when you’re talking to people about voting, particularly in leadership ballots and I’ve been in a lot of them … the only person on whom you can completely rely is the one that looks you in the eye and says,</p>
   <p className="sp-w2">‘I would rather cut off my right arm than vote for you, you bastard.’</p>
   <p className="sp-w3">That person you can definitely put down as a <span>‘no’<svg viewBox="0 0 100 76" aria-hidden="true"><path pathLength={1} d="M82 12C52-3 8 10 6 40C5 68 60 76 84 60C104 44 92 14 58 8"/></svg></span>.”</p>
   <p className="sp-by">Malcolm Turnbull <span>· Nemesis, ABC, 2024</span></p>
   <footer><Tallies n={n}/><span className="sp-state" role="status">{ready?'':'Counting the room…'}</span><button ref={button} type="button" className={ready?'sp-yes':''} disabled={!ready} onClick={e=>{e.stopPropagation();void enter()}}>Take Your Seat<svg viewBox="0 0 200 62" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M22 9C70 3 150 4 182 9C196 13 197 46 184 53C150 60 52 60 18 54C3 48 3 17 17 11C26 7 44 6 60 6"/></svg></button></footer></div></div></div>
}
