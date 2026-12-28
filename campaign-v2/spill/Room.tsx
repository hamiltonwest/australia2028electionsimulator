// A leadership challenge from the member's own desk. Everything here is a view of partyRoom.ts: no rule lives on this screen.
import {memo,useEffect,useLayoutEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {eventNow,estimate,freeJobs,messages,rivals,roundTime,sideOf,styles,tally,target,unverified,type Act,type Pitch,type Room as State} from '../partyRoom'
import {challengers} from '../nationalLeaders'
import {Ask,Board as Tally,dayOf,Face,gainText,groups,last,Notes,Sheet,sides,title,when,Who,word} from '../partyRoomParts'
import {hearing} from '../partyRoomWords'
import {saveSoundPref,soundPref} from '../sound'
import {calm,createCamera,small,wait,type At,type Camera} from './camera'
import {layBoard,shade} from './board'
import {noise,keys} from './noise'
import {staffOf,byExt,extOf,reaction} from './names'
import {answers,bare,clock,mailsOf,minutesNow,people,type Mail} from './mails'
import {emptyBox,inbox,Laptop,whoIs,type Box,type Outgoing} from './Laptop'
import {Page,Speech,type Gap} from './Speech'
import {roleOf,Talk,type Chat,type Heard} from './Talk'
import {Book,Cover,sections,type Section} from './Book'
import {Grille,Handset,KeyShades,LaptopKeys,PhoneBody,SignFlag,Tray} from './Devices'
import {Loading} from './Loading'
import portraits from './portraits.json' with {type:'json'}
import '../desk.css'
import '../partyRoom.css'
import './room.css'
import './call.css'
import './laptop.css'
import './sites.css'
import './devices.css'
import './loading.css'
import './speech.css'
const art=(n:string)=>'../assets/img/spill/'+n+'.webp',letters=['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ']
export type Done={after:State,news:State['news']}
type Props={r:State,/** The room as it stood when each round began. */history:State[],polled?:[number,number],leaked?:[number,number],draft:boolean,written?:string[],pitch:(p:Pitch,g:Gap)=>void,sign:()=>void,/** Does it, or says why not. */act:(a:Act)=>Done|string,notes:Record<string,string>,jot:(id:string,t?:string)=>void,leave:()=>void}

export function Room({r,history,polled,leaked,draft,written,pitch,sign,act:rule,notes,jot,leave}:Props){
 const root=useRef<HTMLDivElement>(null),cam=useRef<Camera>(null),now=useRef(r);now.current=r
 const [tall,setTall]=useState(()=>innerHeight>innerWidth*1.05),[at,setAt]=useState<At>('desk'),[loading,load]=useState(true),[col,setCol]=useState<number>(),here=useRef<At>('desk'),[lean,setLean]=useState<React.CSSProperties&{full?:boolean}>(),[hint,tell]=useState(''),[hints,point]=useState(!r.news.length&&!draft)
 const [paper,setPaper]=useState(false),[chat,setChat]=useState<Chat>(),[sheet,setSheet]=useState<'tally'|'notes'|'rules'>(),[book,look]=useState<Section|false>(false),[asking,ask]=useState(false),[showing,show]=useState(false),[menu,setMenu]=useState(false),[sound,setSound]=useState(soundPref),[held,hold]=useState<string>()
 const [seen,see]=useState(r),[lit,light]=useState<string[]>([]),[lifted,lift]=useState(false),[digits,dialled]=useState(''),[lcd,put]=useState<[string,string]>(['','EXT 4007']),[down,press]=useState(''),busy=useRef(false),skip=useRef<()=>void>(undefined),[box,setBox]=useState<Box>(emptyBox),[later,put_]=useState<string>(),[night,fall]=useState<{n:number,left:number,out?:true}>(),day=dayOf(r)
 const t=tally(r),goal=target(r),guess=estimate(r),l=last(r.cast.leader.name),me=r.cast.challenger,e=eventNow(r),full=Math.max(1,roundTime(r)),mails=useMemo(()=>mailsOf(r,history,polled,leaked),[r,history,polled,leaked])
 const base=minutesNow(r,full),[tick,step]=useState(0);useEffect(()=>{const k=setInterval(()=>step(n=>n+1),60000);return ()=>clearInterval(k)},[]);const time=base+tick
 const caller=e&&(e.who?r.cast.byId.get(e.who):undefined),spoken=!!e&&(e.via==='phone'||e.via==='door')&&(!!caller||e.kind==='leader'),ringing=!!e&&e.via==='phone'&&!chat,unread=inbox(box,mails,r.round,time).filter(m=>!box.read[m.id]).length

 /** Everything anyone has written back, or is about to. */
 const told=useRef(new Set<string>())
 const clockNow=useRef(time);clockNow.current=time
 const screenPeople=people(r),got=inbox(box,mails,r.round,time),known=useRef<Set<string>>(undefined),[toast,pop]=useState<Mail>()
 // New mail makes itself known, wherever you are in the office.
 useEffect(()=>{const fresh=known.current?got.filter(m=>!known.current!.has(m.id)):[];known.current=new Set(got.map(m=>m.id));if(!fresh.length)return;if(fresh[0].does!=='event')noise.mail();pop(fresh[0]);const k=setTimeout(()=>pop(undefined),5200);return ()=>clearTimeout(k)},[got.length,r.round])

 // ——— The camera ———
 /** You start up against the board, where the loading screen leaves you, and lean back from it into your chair. */
 const entering=useRef(true),lean_=()=>{entering.current=false;void cam.current!.frame('desk',false,undefined,undefined,1900)}
 useLayoutEffect(()=>{const c=cam.current=createCamera(root.current!);const fit=()=>{setTall(innerHeight>innerWidth*1.05);requestAnimationFrame(()=>{c.perspective();if(entering.current){c.close();return}void c.frame(here.current,true);if(here.current==='laptop')measure()})};c.perspective();c.close();addEventListener('resize',fit);document.documentElement.classList.add('sp-locked');scrollTo(0,0);return ()=>{removeEventListener('resize',fit);document.documentElement.classList.remove('sp-locked');c.stop()}},[])
 useLayoutEffect(()=>{cam.current!.perspective();if(entering.current)cam.current!.close();else void cam.current!.frame(here.current,true)},[tall])
 /** Up close, the laptop's picture is swapped for the real thing at full size, so the text is never stretched. */
 const measure=()=>{const b=root.current!.querySelector('.sp-screen')!.getBoundingClientRect();if(small()){const top=innerHeight<520?46:52;setLean({full:true,'--t':Math.max(0,b.top-top)+'px','--b':Math.max(0,innerHeight-b.bottom)+'px'} as React.CSSProperties&{full:true});return}setLean({left:b.left,top:b.top,width:b.width,height:b.height})}
 async function go(v:At,quiet=false){
  if(here.current===v)return
  const from=here.current;here.current=v
  // On a phone the laptop's picture shrinks back into the laptop before you lean out.
  const full_=from==='laptop'&&!calm()?root.current!.querySelector<HTMLElement>('#sp-mail.sp-full'):undefined
  if(full_){const st=getComputedStyle(full_),shut=`inset(${st.getPropertyValue('--t')} 0 ${st.getPropertyValue('--b')} 0 round 5px)`;await full_.animate([{clipPath:'inset(0)',opacity:1},{clipPath:shut,opacity:1,offset:.75},{clipPath:shut,opacity:0}],{duration:330,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished.catch(()=>{})}
  setLean(undefined);hold(undefined);setMenu(false);setCol(undefined);cam.current!.column=undefined;root.current!.dataset.at=v;setAt(v);tell('');if(!quiet)noise.tap();if(v!=='desk')point(false)
  if(v!=='phone'&&!chat){lift(false);put(['','EXT 4007']);dialled('')}
  await cam.current!.frame(v);if(v==='laptop'&&here.current==='laptop'){measure();if(!small())setBox(b=>{const m=inbox(b,mails,now.current.round,time)[0],id=b.open??m?.id;return b.app==='Mail'&&id&&!b.mode?{...b,open:id,read:{...b.read,[id]:true}}:b})}
 }

 /** On a small screen the board has two distances: all of it, or one column at a size you can tap. */
 function closer(c?:number){if(busy.current||here.current!=='board')return;hold(undefined);noise.tap();setCol(c);cam.current!.column=c;void cam.current!.frame('board')}
 useEffect(()=>{cam.current!.swipe=d=>closer(col===undefined?undefined:Math.max(0,Math.min(2,col+d)))})
 useEffect(()=>{if(col!==undefined)void cam.current!.frame('board')},[seen])
 const far=at==='board'&&col===undefined&&!!cam.current?.far()

 // ——— Doing things ———
 const stop=()=>{if(!draft)return false;tell('Sign your speech first. It’s on the board.');if(here.current!=='desk')void go('desk',true);noise.paper();setPaper(true);return true}
 function act(a:Act):Done|undefined{
  if(stop())return
  const d=rule(a);if(typeof d==='string'){tell(d);return}
  const said=d.news.filter(n=>n.kind!=='rival'||a.type==='round').map(n=>n.text);if(a.type!=='round')tell(said.slice(0,2).join(' '))
  if(a.type==='leak')noise.paper();if(d.after.talk&&a.type!=='call')tell('')
  return d
 }
 /** How the person on the line took it. */
 function converse(a:Act):Heard{
  const was=now.current,d=act(a);if(!d)return {text:'The line drops out.',mood:''}
  const id=a.type==='call'?a.to:chat?.who,m=id?was.cast.byId.get(id):undefined,x=id?was.minds[id]:undefined,y=id?d.after.minds[id]:undefined,news=d.news.map(n=>n.text),key=(id??'')+d.after.news.length+was.time
  if(a.type==='event'){const c=e!.choices[a.pick],text=(news[0]??'').split(c+'. ').slice(1).join(c+'. ')||news[0]||'';return {text:[text,...news.slice(1)].join(' '),mood:y&&x?y.said&&!x.said||y.est>x.est+3?'warm':x.said&&!y.said||y.est<x.est-3?'cold':'':''}}
  if(!m||!x||!y)return {text:news.join(' '),mood:''}
  if(y.said&&!x.said){const ends=' follows '+m.name+'.',with_=news.filter(t=>t.endsWith(ends)).map(t=>t.slice(0,-ends.length));return {text:reaction(key,'yes')+' '+news.filter(t=>!t.endsWith(ends)).join(' ')+(with_.length?' '+new Intl.ListFormat('en-AU').format(with_)+(with_.length>1?' come':' comes')+' too.':''),mood:'warm'}}
  if(d.after.talk)return {text:'',mood:'warm'}
  if(a.type==='call'&&a.say==='sound')return {text:last(m.name)+' '+hearing(m.traits[0],y.est)+' You put them down as '+groups[sideOf(d.after,m.id)].toLowerCase().replace('with the leader','with '+l)+'.',mood:''}
  const change=y.est-x.est;return {text:reaction(key,change<-3||a.type==='reply'&&a.how==='refuse'?'no':'maybe')+' '+news.join(' '),mood:change>3?'warm':change<-3?'cold':''}
 }
 const person=(id:string):Chat=>{const m=r.cast.byId.get(id)!;return {who:id,name:m.name,role:roleOf(m),face:m.face,via:'phone'}}
 // A question left hanging when the page was closed is still there.
 useEffect(()=>{if(r.talk&&!chat)setChat(person(r.talk.who))},[r.talk])
 useEffect(()=>{if(!chat&&!busy.current)see(r)},[r,chat])
 async function hangUp(){
  const a=seen,b=now.current,moved=b.cast.members.filter(m=>!!a.minds[m.id].said!==!!b.minds[m.id].said).map(m=>m.id);noise.clunk();setChat(undefined);lift(false);dialled('');put(['','EXT 4007'])
  if(!moved.length||b.over){see(b);if(chat?.event)void go('desk',true);return}
  // Someone has moved, so you turn to the board and move their photo.
  busy.current=true;light(moved);await go('board',true);await wait(150);see(now.current);noise.pen();await wait(950);moved.slice(0,5).forEach((_,k)=>setTimeout(noise.magnet,k*90));const n=tally(now.current).confirmed,up=n-tally(a).confirmed;tell(up>0?n+'. '+(up===1?'One more.':up+' more.'):n+'. '+(up?'You’ve lost '+-up+'.':'No change.'))
  await wait(1900);busy.current=false;light([]);if(here.current==='board')void go('desk',true)
 }

 // ——— The phone ———
 const key=(k:string)=>{noise.key(k);press(k);setTimeout(()=>press(''),120)}
 async function dial(id:string){
  if(busy.current||chat||stop())return;if(r.event){tell('Deal with '+e!.title+' first.');void go('desk');return}
  busy.current=true;setSheet(undefined);hold(undefined);if(here.current!=='phone')await go('phone',true)
  const m=r.cast.byId.get(id)!,ext=extOf(r,id);noise.clunk();lift(true);await wait(260);let s='';for(const k of ext){key(k);s+=k;dialled(s);put([s,'DIAL']);await wait(110)}await ring(m.id)
 }
 async function ring(id:string){
  const m=r.cast.byId.get(id)!;busy.current=true;lift(true);await wait(160);put([m.name.toUpperCase(),'RINGING']);noise.ring()
  await Promise.race([wait(1150),new Promise<void>(y=>skip.current=y)]);skip.current=undefined;noise.clunk();put(['CONNECTED',m.name.toUpperCase()]);busy.current=false;if(here.current==='phone')setChat(person(id));else{lift(false);put(['','EXT 4007'])}
 }
 function punch(k:string){
  if(busy.current||r.event&&ringing)return;if(!lifted){lift(true);noise.clunk()}key(k);const s=(digits+k).slice(0,8);dialled(s);put([s,'DIAL']);if(s.length===4){const m=byExt(r,s);if(m){if(!stop())setTimeout(()=>void ring(m.id),260)}else setTimeout(()=>{noise.dead();put(['NOT CONNECTED',s]);setTimeout(()=>{lift(false);dialled('');put(['','EXT 4007'])},1300)},200)}
 }
 const wipe=()=>{if(busy.current)return;noise.clunk();lift(false);dialled('');put(['','EXT 4007'])}
 /** Whatever has come up: a call, a knock, an email or the paper. */
 async function answer(){
  if(!e||busy.current||stop())return
  if(e.via==='laptop'){setBox(b=>({...b,app:'Mail',folder:'Inbox',open:'event',pane:'msg',read:{...b.read,event:true}}));void go('laptop');return}
  if(!spoken){setLean(undefined);noise.paper();show(true);return}
  if(e.via==='phone'){busy.current=true;await go('phone',true);noise.clunk();lift(true);put(['CONNECTED','']);await wait(300);busy.current=false}else setLean(undefined)
  setChat({who:e.who,name:caller?.name??r.cast.leader.name,role:caller?roleOf(caller):r.cast.government?'Prime Minister':'Leader of the Opposition',face:caller?caller.face:r.cast.leader.id.replaceAll('_','-'),via:e.via as 'phone'|'door',event:{title:e.title,text:e.text,choices:e.choices}})
 }
 useEffect(()=>{if(!e||chat||draft||loading||night)return;if(e.via==='laptop'){noise.mail();return}if(e.via==='paper'){noise.paper();return}
  // The bell goes until you pick up. Whoever's at the door knocks again, and then waits.
  if(e.via==='door'){let n=0;const rap=()=>{noise.knock();if(!calm())root.current?.querySelector('#sp-stage')?.animate([{translate:'0 0'},{translate:'0 3px',offset:.08},{translate:'0 0',offset:.3},{translate:'0 3px',offset:.38},{translate:'0 0',offset:.6},{translate:'0 3px',offset:.68},{translate:'0 0'}],{duration:620});if(++n>4)clearInterval(k)},k=setInterval(rap,3600),f=setTimeout(rap,350);return ()=>{clearInterval(k);clearTimeout(f)}}
  const k=setInterval(noise.bell,2600),f=setTimeout(noise.bell,900);return ()=>{clearInterval(k);clearTimeout(f)}},[e?.id,!!chat,draft,loading,!!night])
 useEffect(()=>{const k=(ev:KeyboardEvent)=>{if(document.querySelector('dialog[open],.prSheet,.sp-alert,#sp-load,#sp-paper,#sp-talk,#sp-open')||(ev.target as HTMLElement).matches?.('input,select'))return;if(ev.key==='Escape'){if(menu)setMenu(false);else if(held)hold(undefined);else if(col!==undefined)closer();else if(here.current!=='desk'&&!busy.current)void go('desk')}else if(here.current==='phone'&&/^[0-9*#]$/.test(ev.key))punch(ev.key)};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)})

 // ——— Time ———
 /** Fade to black, let the leader move while it's dark, then come up on a new day. */
 async function end(){
  if(busy.current||stop())return;if(r.round>=r.rounds){act({type:'round'});return}
  const hold_=(ms:number)=>new Promise<void>(ok=>setTimeout(ok,ms)),next=dayOf({...r,round:r.round+1});busy.current=true;hold(undefined);noise.clunk();fall({n:next.n,left:next.left})
  await wait(750);const done=act({type:'round'});if(!done){fall(undefined);busy.current=false;return}if(done.after.over)return
  void go('desk',true);await hold_(calm()?1200:2300);fall(n=>n&&{...n,out:true});await wait(900);fall(undefined);busy.current=false
 }
 const light_=['day','day','late','night','dawn','day'][Math.min(5,Math.floor((r.round-1)/Math.max(1,r.rounds-1)*5.001))]
 const say=draft&&col===undefined&&at!=='laptop'?staffOf(r).mel.first+(small()?' has pinned up your speech.':' has pinned your speech to the board. Read it, change it, sign it.'):hint||(at==='board'?far?'Tap a column to look closer.':'Tap a face. Black frames are organisers.':at==='phone'?'Dial an extension, or look someone up in the book.':at==='laptop'?'':e?{phone:'The phone is ringing.',door:'There’s someone at the door.',laptop:'There’s an email you need to see.',paper:'You’re in the paper.'}[e.via]:!r.time?'You’re out of time. End the '+day.unit+'.':r.round===1&&r.time===full?'Try the phone. Organisers bring their friends with them.':small()?'':r.time+' time left '+day.now+'.')
 /** Sends what you wrote. Whatever comes back arrives a little later, one at a time. */
 function send(m:Mail,o:Outgoing){
  if(o.act&&!act(o.act))return;noise.sent();const event=o.act?.type==='event',sub=(o.mode==='forward'?'Fwd: ':'Re: ')+bare(m.sub)
  setBox(b=>({...b,mode:undefined,pick:undefined,fwd:undefined,...(event?{open:undefined,pane:'list' as const}:{}),sent:[...b.sent,{id:'s'+b.sent.length,re:event?undefined:m.id,how:o.mode,sentTo:o.mode==='forward'?o.to??'press':undefined,round:r.round,at:time,from:'me',to:o.name,sub,text:o.text,body:<><p>{o.text}</p><div className="sp-quote"><b>From:</b> {whoIs(screenPeople,m)[0]}<br/><b>Subject:</b> {m.sub}<br/><br/>{m.text}</div></>}]}))
  answers(r,m,o.mode,o.k,o.text,o.to,told.current).forEach(([from,s,text],i)=>{told.current.add(text);setTimeout(()=>setBox(b=>({...b,extra:[...b.extra,{id:'b'+m.id+b.extra.length,round:now.current.round,at:clockNow.current,from,name:from===m.from?m.name:undefined,sub:s,text,body:<><p>{text}</p><div className="sp-quote"><b>From:</b> {me.name}<br/><b>Subject:</b> {sub}<br/><br/>{o.text}</div></>}]})),3200+i*2600)})
 }
 const colNames=['With Us','Maybes','With '+l]
 const screen={r,history,box,mails,now:time},open=(v:At)=>()=>{if(!busy.current)void go(v)}
 return <div ref={root} role="main" className={'spill'+(tall?' sp-tall':'')+(hints?' sp-hints':'')+(chat?' sp-oncall':'')+(draft?' sp-unread':'')+(paper?' sp-held':'')} data-at={at} data-light={light_} data-blank={loading?'':undefined} onPointerDown={()=>skip.current?.()}>
  <div id="sp-stage" aria-label="Your office in Parliament House" inert={!!chat||paper||!!book||loading||!!night}>
   <div className="sp-layer" id="sp-wall"><div className="sp-pic" id="sp-wallPic" style={{backgroundImage:`url(${art(tall?'wall-tall':'wall-wide')})`}}/>{!tall&&<><Spill/><View light={light_}/><img className="sp-sill" src={art('sill')} alt=""/></>}<Clock to={time} division={r.round%2===0}/>
    <section id="sp-board"><i className="sp-post sp-l"/><i className="sp-post sp-r"/><div className="sp-frame"><div className="sp-face" id="sp-face"><Whiteboard r={seen} tall={tall} pinned={draft} lit={lit} far={far?closer:undefined} live={at==='board'&&!far} pick={id=>{if(at==='board'&&!far){noise.tap();hold(held===id?undefined:id)}}}/></div></div><Tray/>
     <button className="sp-hit" onClick={open('board')} aria-label={'Whiteboard. '+t.confirmed+' confirmed, '+t.leaning+' leaning, '+t.open+' undecided, '+t.rival+' with '+l+'. '+goal.votes+' needed.'}><span>The numbers</span></button>
     {draft&&<Pinned r={r} tall={tall} written={written} open={()=>{noise.tap();setPaper(true)}}/>}</section></div>
   <div className="sp-layer" id="sp-desk"><div className="sp-pic" id="sp-deskPic" style={{backgroundImage:`url(${art(tall?'desk-tall':'desk-wide')})`}}/>{!tall&&<><Spill/><img className="sp-props" src={art('props')} alt=""/></>}
    <section id="sp-laptop"><div className="sp-lid"><div className="sp-cam"/><div className="sp-screen"><div className="sp-os" id="sp-os" inert aria-hidden="true"><Laptop {...screen}/></div></div></div><i className="sp-hinge sp-l"/><i className="sp-hinge sp-r"/><div className="sp-base"><div className="sp-deck"><div className="sp-keys"><LaptopKeys/></div><div className="sp-pad"/></div></div><button className="sp-hit" onClick={open('laptop')}><span>Laptop{unread?<em id="sp-unread">{unread}</em>:null}</span></button></section>
    <section id="sp-phone" className={(lifted?'sp-lifted ':'')+(ringing&&spoken?'sp-ringing':'')}><div className="sp-wedge"/><div className="sp-tilt"><div className="sp-set"><PhoneBody/><div className="sp-cradle"/><Grille/><KeyShades/><div className="sp-lcd"><small>{ringing&&spoken?'INCOMING':lcd[1]}</small><b>{ringing&&spoken?(caller?.name??r.cast.leader.name).toUpperCase():lcd[0]}</b></div><div className="sp-pads">{[...keys].map((k,i)=><button key={k} data-k={k} tabIndex={at==='phone'?0:-1} className={down===k?'sp-down':''} onClick={()=>punch(k)}>{k}{letters[i]&&<small aria-hidden="true">{letters[i]}</small>}</button>)}</div><div className="sp-fast"><em id="sp-ringLamp"/><button tabIndex={at==='phone'?0:-1} onClick={()=>ringing&&spoken?void answer():tell('Dial four digits, or use the book.')}>Call</button><button tabIndex={at==='phone'?0:-1} onClick={wipe}>Clear</button></div></div><Cord up={lifted}/><Handset tall={tall}/></div><button className="sp-hit" onClick={()=>ringing&&spoken?void answer():open('phone')()}><span>{ringing&&spoken?'Answer':'Phone'}</span></button></section>
    <section id="sp-book" className={book?'sp-out':''}><div className="sp-bound"><div className="sp-edge"/><div className="sp-dividers">{sections.map(n=><button key={n} tabIndex={at==='phone'?0:-1} onClick={()=>{if(!busy.current)look(n)}}>{n}</button>)}</div><button className="sp-cover_" tabIndex={at==='phone'?0:-1} aria-label="Open the directory" onClick={()=>{if(!busy.current)look('A to Z')}}><Cover/></button></div><button className="sp-hit" onClick={()=>{if(!busy.current)look('A to Z')}}><span>Directory</span></button></section>
    <img id="sp-mugWrap" src={art('mug')} alt=""/></div>
   <div id="sp-night"/></div>
  {loading&&<Loading root={root} lean={lean_} done={()=>load(false)} pictures={[...[tall?'wall-tall':'wall-wide',tall?'desk-tall':'desk-wide','mug',...(tall?[]:['view-'+light_,'sill','props'])],...(r.cast.id==='test'?[]:['faces-'+r.cast.id.toLowerCase()])].map(art)}/>}
  {lean&&<div id="sp-mail" className={'sp-on'+(lean.full?' sp-full':'')} style={lean.full?{...lean,full:undefined} as React.CSSProperties:lean} inert={!!chat||paper||!!book}><Laptop {...screen} set={b=>{noise.tap();if(b.open===toast?.id)pop(undefined);setBox(x=>({...x,...b}))}} act={a=>void act(a)} call={id=>void dial(id)} send={send} speech={()=>{noise.tap();setPaper(true)}} toast={toast}/></div>}
  <div id="sp-hud" inert={!!chat||paper||!!book||loading||!!night}><div className="sp-bar_">{at==='desk'?<div className="sp-when"><b>{innerWidth<760?when(r).replace(/^(...)\w*day/,'$1'):when(r)}</b><small>Day {day.n} of {day.total}</small></div>:<button className="sp-back" onClick={()=>{if(col!==undefined)closer();else if(!busy.current||at==='board'){busy.current=false;void go('desk')}}}>{col===undefined?'‹ Desk':'‹ Board'}</button>}<dl><Stat n="Time" v={r.time}/><Stat n="Capital" v={r.capital}/><Stat n="Exposure" v={r.exposure}/><Stat n="Your Word" v={word(r)}/></dl><button className="sp-menu_" aria-expanded={menu} aria-label="Menu" onClick={()=>setMenu(!menu)}>☰</button></div>
   {menu&&<div className="sp-drop">{([['Your Speech',()=>{noise.tap();setPaper(true)}],['Your Notes',()=>setSheet('notes')],['Rules and Traits',()=>setSheet('rules')],['Sound '+(sound?'On':'Off'),()=>{saveSoundPref(!sound);setSound(!sound)}],['Save and Leave',leave]] as [string,()=>void][]).map(([n,f])=><button key={n} onClick={()=>{if(!n.startsWith('Sound'))setMenu(false);f()}}>{n}</button>)}</div>}
   {say&&<p id="sp-hint" key={say} role="status">{say}</p>}
   {col!==undefined&&<div className="sp-cols" role="group" aria-label="Columns">{colNames.map((n,k)=><button key={k} aria-pressed={k===col} onClick={()=>{if(k!==col)closer(k)}}>{n}</button>)}</div>}
   {(at==='desk'||at==='board')&&col===undefined&&!draft&&<div className="sp-acts">{at==='board'?<button onClick={()=>setSheet('tally')}>Sort the Room</button>:<button onClick={()=>ask(true)} disabled={!!e}>Call the Ballot</button>}{e?<button className="sp-main sp-due" onClick={()=>void answer()}>{e.via==='phone'?'Answer the Phone':e.via==='door'?'Open the Door':e.via==='laptop'?'Read the Email':'Read the Paper'}</button>:<button className="sp-main" onClick={end}>{r.round===r.rounds?'To the Ballot':'End the '+(day.unit==='day'?'Day':'Month')}{r.time?<small>{r.time} time left</small>:null}</button>}</div>}
   {draft&&at==='desk'&&<div className="sp-acts"><button className="sp-main" onClick={()=>setPaper(true)}>Read Your Speech</button></div>}</div>
  {e&&e.via!=='phone'&&later!==e.id&&!chat&&!draft&&!loading&&!night&&!showing&&!paper&&!book&&!sheet&&!asking&&!busy.current&&!(at==='laptop'&&e.via==='laptop'&&box.open==='event')&&<Alert key={e.id} via={e.via} go={()=>void answer()} wait={()=>{noise.tap();put_(e.id)}}/>}
  {held&&at==='board'&&<Card r={r} id={held} note={notes[held]} jot={x=>jot(held,x)} close={()=>hold(undefined)} call={()=>void dial(held)} root={root}/>}
  {night&&<div className={'sp-title_'+(night.out?' sp-out_':'')} role="status"><b>Day {night.n}</b><span>{night.left>1?night.left+' days remain until the latest possible spill':night.left?'1 day remains until the latest possible spill':'The last day a spill is possible'}</span></div>}
  {paper&&<Speech r={r} signed={!draft} written={written} change={pitch} sign={()=>{sign();point(true)}} close={()=>setPaper(false)} from={()=>{const q=root.current!.querySelector('#sp-pin .sp-pg')?.getBoundingClientRect(),w=Math.min(660,innerWidth-50);return q?`translate(${q.left+q.width/2-innerWidth/2}px,${q.top+q.height/2-innerHeight/2}px) translate(-50%,-50%) rotate(-1.5deg) scale(${q.width/w})`:'translate(-50%,-50%) translateY(108vh) rotate(5deg) scale(.8)'}}/>}
  {book&&<Book r={r} start={book} notes={notes} close={()=>look(false)} call={id=>void dial(id)} from={()=>root.current!.querySelector('#sp-book .sp-cover_')!.getBoundingClientRect()}/>}
  {chat&&<Talk key={chat.name+(chat.event?.title??'')} r={r} chat={chat} act={converse} close={()=>void hangUp()}/>}
  {sheet&&<div className="proom sp-sheet"><Sheet title={{tally:'Sort the Room',notes:'Your Notes',rules:'Rules and Traits'}[sheet]} close={()=>setSheet(undefined)}>
   {sheet==='tally'&&<Tally {...{r,t,guess,goal,lit,notes}} call={id=>void dial(id)}/>}{sheet==='notes'&&<Notes {...{r,notes,jot}} call={id=>void dial(id)}/>}
   {sheet==='rules'&&<div className="prPass"><p>You need <b>{goal.votes} of {r.cast.voters}</b> votes: {goal.name}. You and {l} each start with one.</p><ul><li>Each {day.unit} gives you time. Calls take 1, or 2 for an organiser.</li><li>An organiser who joins you brings their close allies.</li><li>Colleagues who are nearly there will tell you what they want.</li><li>{l} hears about you as Exposure rises, and calls your supporters. At 100 the ballot happens at the end of the {day.unit}.</li><li>What you see on the board is what you believe. Calls, research and counts make it more certain.</li><li>After {freeJobs(r)} promised jobs, each new one makes your word worth less.</li></ul>
    <h3>{me.name}</h3><p>{challengers[me.leader].room.good} {challengers[me.leader].room.bad}</p><p>Your pitch: <b>{messages[r.pitch.message].name}</b>, with {r.pitch.policies.join(' and ')}{r.pitch.state?', and '+r.pitch.state:''}. Style: <b>{styles[r.pitch.style].name}</b>. {styles[r.pitch.style].bad}</p><h3>What {l} Is Like</h3><p>{r.round>2||r.exposure>=20?rivals[r.rivalStyle]:'You’ll know more once the challenge is under way.'}</p></div>}</Sheet></div>}
  {asking&&!e&&<Ask close={()=>ask(false)}><h2>Call the Ballot Now?</h2><p>{t.confirmed} confirmed, {t.leaning} leaning and {t.open} undecided. You’d expect about {guess} votes. You need {goal.votes}.</p><p>{guess>=goal.votes*1.06?'The numbers look good, but '+r.cast.members.filter(m=>unverified(r,m.id)&&!r.minds[m.id].said).length+' colleagues are unverified.':guess>=goal.votes?'This is very close. One or two changes of mind could decide it.':'On these numbers you’d lose.'}{r.seen.length?' '+l+' knows about '+r.seen.length+' of the people you’ve spoken to.':''}</p><div><button className="prMain" onClick={()=>act({type:'ballot'})}>Call It</button><button onClick={()=>ask(false)}>Keep Working</button><button onClick={()=>act({type:'withdraw'})}>Stand Aside</button></div></Ask>}
  {e&&showing&&<Ask key={e.id} kind={e.via}><small className="prVia">{{phone:'On the phone',paper:'In the news',laptop:'On your laptop',door:'At the door'}[e.via]}</small><h2>{e.title}</h2>{caller&&<Who m={caller} r={r}/>}<p>{e.text}</p><div>{e.choices.map((c,k)=><button key={k} onClick={()=>{show(false);act({type:'event',pick:k})}}>{c}</button>)}</div></Ask>}
 </div>
}
const calls={door:['There’s Someone at the Door','Open the Door','M6 20.500V3.500h12v17M4 20.500h16M14.600 12v1.200'],laptop:['An Email You Need to See','Read the Email','M3.500 5.500h17v13h-17zM4 6.500l8 6.500 8-6.500'],paper:['You’re in the Paper','Read the Paper','M4 5h13v13.500H6a2 2 0 0 1-2-2zM17 9h3v7.500a2 2 0 0 1-2 2h-1M7 8.500h7M7 12h3M7 15h3M12.500 12H14v3h-1.500z']} as const
/** Something has come up. It stands in front of the desk until you answer it or say you'll get to it. A ringing phone needs no help. */
function Alert({via,go,wait:later}:{via:keyof typeof calls,go:()=>void,wait:()=>void}){
 const [title_,does,icon]=calls[via],main=useRef<HTMLButtonElement>(null);useEffect(()=>{main.current?.focus({preventScroll:true})},[])
 return <div className={'sp-alert sp-via-'+via} role="alertdialog" aria-label={title_}><div className="sp-call_"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d={icon}/></svg></i><h2>{title_}</h2><button ref={main} className="sp-main_" onClick={go}>{does}</button><button onClick={later}>In a Minute</button></div></div>
}
const Spill=()=><>{['day','late','night','dawn'].map(h=><div key={h} className="sp-spill" data-of={h} aria-hidden="true"/>)}</>
/** The window. A new light fades in over the last one, so the day never blinks. */
function View({light}:{light:string}){const [seen,see]=useState([light]);useEffect(()=>{see(l=>l.at(-1)===light?l:[l.at(-1)!,light])},[light]);return <>{seen.map((l,k)=><div key={l} className="sp-view" style={{backgroundImage:`url(${art('view-'+l)})`,zIndex:k?0:undefined}}/>)}</>}
const Stat=({n,v}:{n:string,v:string|number})=><div><dt>{n}</dt><dd>{v}</dd></div>

/** The clock runs. When a call or a round takes time, the hands wind on to where they should be. */
function Clock({to,division}:{to:number,division:boolean}){
 const hour=useRef<SVGPathElement>(null),min=useRef<SVGPathElement>(null),sec=useRef<SVGPathElement>(null),shown=useRef(to),winding=useRef(0),began=useRef(performance.now())
 const draw=()=>{const s=(performance.now()-began.current)/1000%60|0,m=shown.current+(winding.current?0:s/60);hour.current?.setAttribute('transform',`rotate(${m/2} 81 82)`);min.current?.setAttribute('transform',`rotate(${m*6} 81 82)`);sec.current?.setAttribute('transform',`rotate(${s*6} 81 82)`)}
 useEffect(()=>{draw();const k=setInterval(draw,1000);return ()=>clearInterval(k)},[])
 useEffect(()=>{const a=shown.current,b=to;if(calm()||Math.abs(b-a)<2){shown.current=b;draw();return}
  const t0=performance.now(),gap=b>a?b-a:b-a+1440,f=(n:number)=>{const t=Math.min(1,(n-t0)/2200),e=t<.5?2*t*t:1-(-2*t+2)**2/2;shown.current=a+gap*e;if(t<1)winding.current=requestAnimationFrame(f);else{winding.current=0;shown.current=b}draw()};winding.current=requestAnimationFrame(f);return ()=>{cancelAnimationFrame(winding.current);winding.current=0;shown.current=b}},[to])
 return <div id="sp-clock" className="sp-thing"><svg viewBox="0 0 170 190" role="img" aria-label={'Clock, '+clock(to)}><rect x="8" y="10" width="154" height="172" rx="8" fill="#000" opacity=".4"/><rect x="4" y="4" width="154" height="172" rx="8" fill="#3b3e38" stroke="#5c5e56" strokeWidth="2"/><circle cx="81" cy="82" r="66" fill="#efe9d8"/>{Array.from({length:12},(_,k)=><path key={k} d={`M81 24v${k%3?6:12}`} stroke="#23262a" strokeWidth={k%3?2:4} transform={`rotate(${k*30} 81 82)`}/>)}<path ref={hour} d="M81 88V50" stroke="#1d1e1c" strokeWidth="6" strokeLinecap="round"/><path ref={min} d="M81 90V30" stroke="#1d1e1c" strokeWidth="3.500" strokeLinecap="round"/><path ref={sec} d="M81 98V26" stroke="#a8382f" strokeWidth="1.800" strokeLinecap="round"/><circle cx="81" cy="82" r="4.500" fill="#a8382f"/><circle cx="52" cy="163" r="8" fill="#4a1512"/><circle cx="110" cy="163" r="8" fill={division?'#4be07c':'#123a20'}/></svg></div>
}
/** A curly cord: small loops along a hanging curve, from the phone's side to the mouthpiece. */
const Cord=memo(({up}:{up:boolean})=>{
 const A=[77,150],B=up?[48,34]:[98,176],C=up?[-70,210]:[-34,300],n=up?17:21;let d='';for(let i=0;i<=n*12;i++){const t=i/(n*12),u=1-t,a=t*n*Math.PI*2,r=6*Math.min(1,t*12,(1-t)*12);d+=(i?'L':'M')+(u*u*A[0]+2*u*t*C[0]+t*t*B[0]+Math.cos(a)*r).toFixed(1)+' '+(u*u*A[1]+2*u*t*C[1]+t*t*B[1]+Math.sin(a)*r).toFixed(1)}
 return <svg className="sp-cord" viewBox="0 0 120 320" aria-hidden="true"><path d={d} fill="none" stroke="#111210" strokeWidth="5.500"/><path d={d} fill="none" stroke="#5d5f58" strokeWidth="1.800"/></svg>
})

const MAG={confirmed:'#2f7d4f',leaning:'#93c98f',open:'#d6a72c',rival:'#a8382f'}
/** Everyone in the room, as wallet prints under round magnets. A photo slides when someone moves. */
const Whiteboard=memo(({r,tall,pinned,lit,far,live,pick}:{r:State,tall:boolean,pinned:boolean,lit:string[],far?:(c:number)=>void,live:boolean,pick:(id:string)=>void})=>{
 const t=tally(r),goal=target(r),[W,H]=tall?[826,578]:[878,518],l=last(r.cast.leader.name),order=[...r.cast.members].sort((a,b)=>r.minds[b.id].est-r.minds[a.id].est),in_=(s:typeof sides)=>order.filter(m=>s.includes(sideOf(r,m.id))).map(m=>m.id)
 const cols=[['*me',...in_(['confirmed']),...in_(['leaning'])],in_(['open']),['*them',...in_(['rival']).reverse()]],lay=layBoard(cols.map(c=>c.length),W,H,pinned),place=new Map(cols.flatMap((c,i)=>c.map((id,k)=>[id,lay.columns[i].spots[k]] as const)))
 const sheet=r.cast.id==='test'?undefined:(portraits as Record<string,string[]>)[r.cast.id],where=(id:string)=>sheet?.indexOf(id==='*me'?r.cast.challenger.id.replaceAll('_','-'):id==='*them'?r.cast.leader.id.replaceAll('_','-'):r.cast.byId.get(id)?.face??'')??-1
 const print=(id:string)=>{
  const s=place.get(id)!,m=r.cast.byId.get(id),x=m&&r.minds[id],k=where(id),name=m?.name??(id==='*me'?r.cast.challenger.name:r.cast.leader.name),side=m?sideOf(r,id):id==='*me'?'confirmed':'rival',n=[...id].reduce((a,c)=>a+c.charCodeAt(0),0)
  const style={width:lay.pw,height:lay.ph,'--to':`translate(${s.x}px,${s.y}px)`,'--r':(n%9-4)*.6+'deg','--m':MAG[side],'--k':lay.pw/48,...shade(s.x,s.y,tall),...(k>=0?{backgroundImage:`url(${art('faces-'+r.cast.id.toLowerCase())})`,backgroundPosition:`${k%14/13*100}% ${Math.floor(k/14)/(Math.ceil(sheet!.length/14)-1)*100}%`}:{})} as React.CSSProperties
  const cls='sp-mag'+(m?.link==='organiser'?' sp-key':'')+(lit.includes(id)?' sp-fly':''),inner=<>{k<0&&<span className="sp-ini" style={{fontSize:Math.max(12,lay.pw*.42)}}>{name.split(/[ -]/).map(w=>w[0]).slice(0,2).join('')}</span>}{x?.wavered&&<i className="sp-bang">!</i>}</>
  return m?<button key={id} data-id={id} data-side={side} className={cls} style={style} tabIndex={live?0:-1} aria-label={name+', '+groups[side]} onClick={()=>pick(id)}>{inner}</button>:<div key={id} className={cls+' sp-chief'} style={style} title={name}>{inner}</div>
 }
 return <><div className="sp-count"><b key={t.confirmed}>{t.confirmed}</b><span>of {r.cast.voters} have said yes</span></div><div className="sp-need">need <u>{goal.votes}</u><br/>{t.confirmed>=goal.votes?'got them':goal.votes-t.confirmed+' to go'}</div>
  {[['WITH US',t.leaning?'+ '+t.leaning+' leaning':''],['MAYBES',String(t.open)],['WITH '+l.toUpperCase(),String(t.rival)]].map(([n,s],i)=><h3 key={i} data-col={i} data-pw={lay.pw} data-end={Math.max(230,...lay.columns[i].spots.map(s=>s.y+lay.ph))} style={{left:lay.columns[i].x,width:lay.columns[i].w}}>{n} <small>{s}</small></h3>)}
  {[...place.keys()].sort().map(print)}{far&&lay.columns.map((c,i)=><button key={'c'+i} className="sp-colhit" style={{left:c.x-10,width:c.w+20}} aria-label={'Look closer at '+['With Us','Maybes','With '+l][i]} onClick={()=>far(i)}/>)}</>
})
/** The speech while it's still a draft: held up by the same magnets as the photos, with marker around it and flags down the side. */
function Pinned({r,tall,written,open}:{r:State,tall:boolean,written?:string[],open:()=>void}){
 const t=tally(r),lay=layBoard([t.confirmed+t.leaning,t.open,t.rival],tall?826:878,tall?578:518,true),x=lay.gap!.x+11
 return <div id="sp-pinned" style={{left:x}}><svg viewBox="0 0 230 420" aria-hidden="true"><path d="M30 96C10 130 0 330 22 372C60 398 176 396 206 372C226 330 224 134 206 98C170 74 70 74 24 104" fill="none" stroke="#8d2f2a" strokeWidth="4" strokeLinecap="round" opacity=".82"/><path d="M112 50c14 6 20 14 16 32m-9-9l9 10 8-11" fill="none" stroke="#8d2f2a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity=".82"/></svg><p>Read this first!</p><div id="sp-pin"><i className="sp-tab sp-a"/><i className="sp-tab sp-b"/><i className="sp-tab sp-c"><SignFlag id="pin"/></i><div className="sp-pg"><u>IN CONFIDENCE</u><Page r={r} signed={false} written={written}/></div><i className="sp-curl"/><i className="sp-ball sp-l"/><i className="sp-ball sp-r"/></div><button id="sp-pinhit" aria-label="Your speech. Read it and sign it." onClick={open}/></div>
}
/** What you know about one person, next to their photo. */
function Card({r,id,note,jot,close,call,root}:{r:State,id:string,note?:string,jot:(t?:string)=>void,close:()=>void,call:()=>void,root:React.RefObject<HTMLDivElement|null>}){
 const box=useRef<HTMLDivElement>(null),[pos,put]=useState<React.CSSProperties>({visibility:'hidden'}),m=r.cast.byId.get(id)!,x=r.minds[id],net=r.cast.networks.find(n=>n.id===m.network),boss=net&&r.cast.byId.get(net.organiser)!
 useLayoutEffect(()=>{if(innerWidth<700){put({left:8,right:8,bottom:'calc(8px + env(safe-area-inset-bottom))',width:'auto'});return}const q=root.current!.querySelector(`[data-id="${id}"]`)!.getBoundingClientRect(),b=box.current!.getBoundingClientRect(),w=b.width,h=b.height;put({left:q.right+w+16>innerWidth?Math.max(8,q.left-w-10):q.right+10,top:Math.max(60,Math.min(innerHeight-h-10,q.top-30))})},[id])
 const row=(a:string,b:ReactNode)=><><dt>{a}</dt><dd>{b}</dd></>
 return <div className="sp-card_ proom" ref={box} style={pos} role="dialog" aria-label={m.name}><div className="prCard"><Face m={m}/><p><b>{m.name}</b><small>{roleOf(m)}</small></p></div><dl>{row('Stands',x.said?x.wavered?'Said yes, but wavering':'Said yes':x.when!==undefined?'Will join once you have '+x.when:groups[sideOf(r,id)]+(unverified(r,id)?', but that’s a guess':''))}{row('Nature',m.traits.slice(0,2).join(', '))}{row('Cares About',title(m.policy))}{net&&row('Network',net.name+(m.link==='organiser'?', as organiser':m.link==='ally'?', follows '+boss!.name:''))}{!x.said&&row('Worth',gainText(r,m))}{r.seen.includes(id)&&row(last(r.cast.leader.name),'Knows they’re talking to you')}</dl><input value={note??''} maxLength={120} placeholder="Your note" aria-label={'Your note on '+m.name} onChange={e=>jot(e.target.value||undefined)}/><div><button className="prMain" onClick={call}>Ring Them</button><button onClick={close}>Close</button></div></div>
}
