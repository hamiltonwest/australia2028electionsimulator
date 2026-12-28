// The laptop: mail, and the programs your office runs the numbers with. Drawn small on the desk and at full size when you lean in.
import {useEffect,useRef,type ReactNode} from 'react'
import {calm} from './camera'
import {blocked,costOf,eventNow,leaks,type Act,type Room} from '../partyRoom'
import {when} from '../partyRoomParts'
import {bare,clock,hasIt,lines,people,staff,type Mail,type Mode,type Person} from './mails'
import {address,Fav,Site,sites} from './sites/index'
export const apps=['Mail','Jobs','Networks','Polling','Promises','Calendar','News'] as const
export type App=typeof apps[number]
export type Box={app:App,/** The pages you've opened in each tab, and which one you're on. */tabs?:Partial<Record<App,{list:string[],i:number}>>,folder:'Inbox'|'Sent Items',open?:string,pane:'list'|'msg',/** What you're writing, and how far you've got. */mode?:Mode,pick?:number,fwd?:Person|'press',/** How many messages of each kind you'd written when you began this one. */turn?:number,/** The attachment that's open. */file?:number,read:Record<string,true>,sent:Mail[],extra:Mail[]}
export const emptyBox:Box={app:'Mail',folder:'Inbox',pane:'list',read:{},sent:[],extra:[]}
/** Newest first. When two arrive in the same minute, the one that came second is on top. */
export const inbox=(box:Box,mails:Mail[],round:number,now:number)=>[...mails,...box.extra].filter(m=>m.round<round||m.round===round&&(m.at<=now||m.does==='event')).map((m,k)=>[m,k] as const).sort(([a,i],[b,j])=>b.round-a.round||b.at-a.at||j-i).map(x=>x[0])
type Props={r:Room,history?:Room[],box:Box,mails:Mail[],now:number,set?:(b:Partial<Box>)=>void,act?:(a:Act)=>void,call?:(id:string)=>void,send?:(m:Mail,o:Outgoing)=>void,speech?:()=>void,/** Just arrived. */toast?:Mail}
export type Outgoing={mode:Mode,k:number,to?:Person,name:string,text:string,act?:Act}
const none=()=>{}
export function Laptop({r,history=[r],box,mails,now,set=none,act=none,call=none,send=none,speech=none,toast}:Props){
 const list=box.folder==='Inbox'?inbox(box,mails,r.round,now):[...box.sent].reverse(),un=inbox(box,mails,r.round,now).filter(m=>!box.read[m.id]).length,who=people(r),me=r.cast.challenger.name
 const badge=(a:App)=>a==='Mail'?un:a==='Promises'?r.given.length:0,title=(a:App)=>a==='Mail'?box.folder:sites[a].tab
 const tab=box.tabs?.[box.app]??{list:[''],i:0},page=tab.list[tab.i],page_=useRef<HTMLDivElement>(null)
 const visit=(a:App,p:string)=>{const t=box.tabs?.[a]??{list:[''],i:0};set({app:a,...(t.list[t.i]===p?{}:{tabs:{...box.tabs,[a]:{list:[...t.list.slice(0,t.i+1),p],i:t.i+1}}})})},step=(d:number)=>set({tabs:{...box.tabs,[box.app]:{...tab,i:Math.max(0,Math.min(tab.list.length-1,tab.i+d))}}})
 // A new page starts at the top.
 useEffect(()=>{const e=page_.current;if(!e)return;e.parentElement!.scrollTop=0;if(!calm())e.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-out'})},[box.app,page])
 return <div className="sp-win" data-pane={box.pane} data-app={box.app}><div className="sp-tabs__" role="navigation" aria-label="Browser tabs">{apps.map(a=><button key={a} className="sp-ap" aria-label={title(a)+(badge(a)?', '+badge(a):'')} aria-current={box.app===a?'page':undefined} onClick={()=>set({app:a})}><Fav of={a}/><span>{title(a)}{badge(a)?a==='Mail'?' ('+un+')':<u> ({badge(a)})</u>:''}</span>{!!badge(a)&&<b aria-hidden="true">{badge(a)}</b>}</button>)}<span className="sp-ctl" aria-hidden="true"><i/><i/><i className="sp-x"/></span></div>
  <div className="sp-url"><div className="sp-nv"><button aria-label="Back" disabled={!tab.i} onClick={()=>step(-1)}><Nav d="M14 5l-7 7 7 7M7.500 12H20"/></button><button aria-label="Forward" disabled={tab.i>=tab.list.length-1} onClick={()=>step(1)}><Nav d="M10 5l7 7-7 7M16.500 12H4"/></button></div><p><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 7.500h8v5.500H4zM5.500 7.500v-2a2.500 2.500 0 0 1 5 0v2"/></svg><span>{address(box.app,page)}</span></p><i key={box.app+page} className="sp-ld" aria-hidden="true"/></div>
  {box.app==='Mail'?<MailApp {...{r,box,set,send,speech,list,un,who}}/>:<div className="sp-app" key={box.app}><div className="sp-page" ref={page_}><Site {...{r,history,act,call,now,app:box.app,at:page,go:p=>visit(box.app,p),open:(a,p)=>p===undefined?set({app:a}):visit(a,p)}}/></div></div>}
  {toast&&<button key={toast.id} className="sp-toast" onClick={()=>set({app:'Mail',folder:'Inbox',open:toast.id,pane:'msg',...clear,read:{...box.read,[toast.id]:true}})}><Avatar who={who} m={toast}/><span><b>{whoIs(who,toast)[0]}</b><span>{toast.sub}</span><small>{toast.text}</small></span></button>}
  <div className="sp-task" aria-hidden="true"><span className="sp-st"/><time>{clock(now)}<br/>{when(r).split(' ')[0]}</time></div></div>
}
const Nav=({d}:{d:string})=><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>
const clear={mode:undefined,pick:undefined,fwd:undefined,file:undefined}
const inks=['#5b5f8a','#7a4a5e','#4a6b4f','#8a5a2f','#3f6a75','#6d5185']
/** Constituents sign with their own names. Everyone else is on the list. */
const whoIs=(who:Record<Person,[string,string,string]>,m:Mail):[string,string,string]=>m.name?[m.name,'Constituent',inks[m.name.length%inks.length]]:who[m.from]
export {whoIs}
const Dot=({of:[name,,ink]}:{of:[string,string,string]})=><span className="sp-av" style={{background:ink}} aria-hidden="true">{name.split(' ').map(w=>w[0]).slice(0,2).join('')}</span>
const Avatar=({who,m,big}:{who:Record<Person,[string,string,string]>,m:Mail,big?:true})=><span className={'sp-av'+(big?' sp-big':'')} style={{background:whoIs(who,m)[2]}} aria-hidden="true">{whoIs(who,m)[0].split(' ').map(w=>w[0]).slice(0,2).join('')}</span>
const arrows={reply:'M10 6.500L4.500 12l5.500 5.500M5 12h8.500a6 6 0 0 1 6 6v.8',all:'M13 6.500L7.500 12l5.500 5.500M8 12h6.500a5.500 5.500 0 0 1 5.500 5.500v1.300M8 6.500L2.500 12 8 17.500',forward:'M14 6.500l5.500 5.500-5.500 5.500M19 12h-8.500a6 6 0 0 0-6 6v.8',bin:'M5 7.500h14M10 4.500h4M7 7.500l.8 11.500h8.400L17 7.500M10.500 11v5M13.500 11v5',send:'M4 5l16 7-16 7 2.500-7zM6.500 12H13'}
const Icon=({of:k}:{of:keyof typeof arrows})=><svg className="sp-i" viewBox="0 0 24 24" aria-hidden="true"><path d={arrows[k]}/></svg>
const labels:Record<Mode,string>={reply:'Reply',all:'Reply All',forward:'Forward'}
function MailApp({r,box,set,send,speech,list,un,who}:{r:Room,box:Box,set:(b:Partial<Box>)=>void,send:(m:Mail,o:Outgoing)=>void,speech:()=>void,list:Mail[],un:number,who:Record<Person,[string,string,string]>}){
 const m=list.find(x=>x.id===box.open)??list[0],stamp=(x:Mail)=>x.round===r.round?clock(x.at):when({...r,round:x.round}).replace(/day (.).*/,'').slice(0,3)+' '+clock(x.at)
 const file=m&&box.file!==undefined?m.files?.[box.file]:undefined,open=(k:number)=>{const f=m.files![k][2];if(f==='speech')speech();else if(f&&typeof f==='object'&&'app' in f)set({app:f.app,...clear});else set({file:k})}
 return <><div className="sp-tools"><button className="sp-bk" onClick={()=>set({pane:'list',...clear})}>‹ {box.folder}</button><span className="sp-new">New mail</span><span>Delete</span><span>Archive</span><span>Flag</span><span className="sp-on">Focused</span></div>
  <div className="sp-cols3"><nav><small>Favourites</small>{(['Inbox','Sent Items'] as const).map(f=><button key={f} aria-current={box.folder===f} onClick={()=>set({folder:f,open:undefined,pane:'list',...clear})}><span>{f}</span>{f==='Inbox'&&un?<b>{un}</b>:null}</button>)}<span className="sp-fo">Drafts <em>[7]</em></span><small>Folders</small>{['Cabinet','Electorate','Speeches','Travel','Deleted Items'].map(f=><span key={f} className="sp-fo">{f}</span>)}</nav>
   <div className="sp-lst"><h3>{box.folder}<small>{box.folder==='Inbox'?un?un+' unread':'All read':box.sent.length+' items'}</small></h3><div className="sp-fold">{(['Inbox','Sent Items'] as const).map(f=><button key={f} aria-pressed={box.folder===f} onClick={()=>set({folder:f,open:undefined,pane:'list',...clear})}>{f}</button>)}</div>{list.map((x,k)=><div key={x.id}>{(k===0||list[k-1].round!==x.round)&&<h4>{x.round===r.round?'Now':when({...r,round:x.round})}</h4>}<button className={'sp-row'+(box.read[x.id]||box.folder!=='Inbox'?'':' sp-un')} aria-current={m===x} onClick={()=>set({open:x.id,pane:'msg',...clear,read:{...box.read,[x.id]:true}})}><Avatar who={who} m={x}/><span className="sp-r1"><b>{box.folder==='Inbox'?whoIs(who,x)[0]:'To: '+x.to}</b><time>{clock(x.at)}</time></span><span className="sp-r2">{x.sub}{x.files&&<i className="sp-clip"/>}{x.flag&&<i className="sp-flag"/>}</span><span className="sp-r3">{x.text}</span></button></div>)}{!list.length&&<div className="sp-none">Nothing sent yet.</div>}</div>
   <article key={m?.id}>{file?<div className="sp-prev"><div><button onClick={()=>set({file:undefined})}>‹ Back to Message</button><b>{file[0]}</b></div><section>{file[2] as ReactNode}</section></div>:m?<div className="sp-msg"><h2>{m.sub}</h2><div className="sp-hd"><Avatar who={who} m={m} big/><div><b>{whoIs(who,m)[0]}</b> <span>{whoIs(who,m)[1]}</span><br/><small>To: {m.to??r.cast.challenger.name}</small></div><time>{stamp(m)}</time></div>{m.mark&&<div className="sp-mark">{m.mark}</div>}
    {m.files&&<div className="sp-files">{m.files.map(([n,s],k)=><button key={n} className={'sp-file sp-'+n.split('.').pop()} onClick={()=>open(k)}><i/><b>{n}</b><small>{s}</small></button>)}</div>}
    <div className="sp-tx">{m.body}{!['mel','dan','kaz','con','dia','me'].includes(m.from)&&<div className="sp-sig"><b>{whoIs(who,m)[0]}</b><br/>{whoIs(who,m)[1]}</div>}{m.mark&&<p className="sp-legal">This email may contain confidential information. If you are not the intended recipient, please delete it and tell the sender.</p>}</div>
    {box.folder==='Inbox'&&<Respond {...{r,m,box,set,send,who}}/>}</div>:<div className="sp-none">Nothing here.</div>}</article></div></>
}
/** Reply, reply to all and forward, as in any mail program. Pick a line, read it back, then send it. */
function Respond({r,m,box,set,send,who}:{r:Room,m:Mail,box:Box,set:(b:Partial<Box>)=>void,send:(m:Mail,o:Outgoing)=>void,who:Record<Person,[string,string,string]>}){
 const event=m.does==='event'?eventNow(r):undefined,mode=box.mode,wide=!!m.to&&/^All|;/.test(m.to)&&!event
 const options:{text:string,act?:Act}[]=event?event.choices.map((text,k)=>({text,act:{type:'event',pick:k}})):m.does==='poll'?r.polled?[]:[{text:'Go ahead and test it.',act:{type:'poll'}},...lines(r,m,'reply',box.turn??0).map(text=>({text}))]:lines(r,m,mode??'reply',box.turn??0,box.fwd==='press').map(text=>({text}))
 const modes:Mode[]=[...(event||!m.auto&&(options.length||m.does==='poll')?['reply' as const]:[]),...(wide?['all' as const]:[]),...(event?[]:['forward' as const])]
 const past=box.sent.filter(x=>x.re===m.id).map(x=>x.how!),leaked=m.does==='leak'&&r.leaked.includes('polling'),done=(k:Mode)=>k==='reply'&&(m.does==='poll'?r.polled:past.includes('reply'))||k==='all'&&past.includes('all')||k==='forward'&&staff(m).every(p=>hasIt(r,box.sent,m,p))&&(m.does!=='leak'||leaked)
 const said=[done('reply')&&'You replied to this message.',done('all')&&'You replied to everyone.',(past.includes('forward')||leaked)&&'You forwarded this message.'].filter(Boolean)
 const press=box.fwd==='press',leak:Act={type:'leak',kind:'polling'},pick=box.pick,act=mode==='forward'?press?leak:undefined:pick===undefined?undefined:options[pick]?.act,stop=act&&blocked(r,act),cost=act&&act.type!=='event'?price(r,act):''
 const text=pick===undefined||mode==='forward'&&!box.fwd?'':options[pick]?.text??'',ready=!!text&&!stop
 const to=mode==='forward'?box.fwd?press?'Gallery contact (personal)':who[box.fwd as Person][0]:'':mode==='all'?m.to!.startsWith('All')?m.to!:whoIs(who,m)[0]+'; '+who.mel[0]:whoIs(who,m)[0]
 const box_=useRef<HTMLDivElement>(null)
 // Keep Send in view. The small copy on the desk never scrolls.
 useEffect(()=>{const e=box_.current,a=e?.closest('article');if(!e||!a||!e.closest('#sp-mail'))return;const y=a.scrollTop-a.getBoundingClientRect().top,b=e.getBoundingClientRect(),end=Math.min(b.bottom+y+14-a.clientHeight,b.top+y-10);if(end>a.scrollTop)a.scrollTo({top:end,behavior:calm()?'auto':'smooth'})},[mode,pick,box.fwd])
 const role=mode==='forward'?box.fwd?press?'':who[box.fwd as Person][1]:'':mode==='all'?'':whoIs(who,m)[1]
 if(!mode)return <div className="sp-answer">{said.map(t=><p key={t as string} className="sp-done">{t}</p>)}<div className="sp-bar">{modes.filter(k=>!done(k)).map(k=><button key={k} onClick={()=>set({...clear,mode:k,turn:m.does==='poll'?past.length:box.sent.filter(x=>x.how===k&&(k!=='all'||x.to?.startsWith('All'))).length})}><Icon of={k}/>{labels[k]}</button>)}</div></div>
 const chosen_=!!to
 return <div className="sp-write" ref={box_}>
  <div className="sp-ship"><button className="sp-send" disabled={!ready} onClick={()=>send(m,{mode,k:pick??0,to:press?undefined:box.fwd as Person|undefined,name:to,text,act})}><Icon of="send"/>Send</button>{(stop||cost)&&<small>{stop||cost}</small>}<button className="sp-bin" aria-label="Discard" onClick={()=>set(clear)}><Icon of="bin"/></button></div>
  <div className="sp-to"><small>To</small>{chosen_?<span className="sp-chip">{to}{role&&<small>{role}</small>}{mode==='forward'&&<button aria-label="Choose someone else" onClick={()=>set({fwd:undefined,pick:undefined})}>×</button>}</span>:<i>Choose who to send it to</i>}</div>
  {!chosen_&&<div className="sp-people" role="group" aria-label="People">{staff(m).map(k=>{const has=hasIt(r,box.sent,m,k);return <button key={k} disabled={!!has} onClick={()=>set({fwd:k,pick:undefined})}><Dot of={who[k]}/><b>{who[k][0]}</b><small>{who[k][1]}</small>{has&&<em>{has}</em>}</button>})}{m.does==='leak'&&<button className="sp-odd" disabled={leaked} onClick={()=>set({fwd:'press',pick:undefined})}><Dot of={['Gallery Contact','','#8a2f2a']}/><b>Gallery contact</b><small>Personal, not on file</small>{leaked&&<em>Already sent</em>}</button>}</div>}
  {chosen_&&<><div className="sp-to sp-subj"><small>Subject</small><span>{(mode==='forward'?'Fwd: ':'Re: ')+bare(m.sub)}</span></div>
  {press&&<p className="sp-stop">This message is marked {m.mark}, and you were asked not to forward it. {leaks.polling.about}</p>}
  <div className="sp-quick sp-lines" key={box.fwd}>{options.map((o,k)=><button key={o.text} aria-pressed={pick===k} onClick={()=>set({pick:k})}>{o.text}</button>)}</div>
  <div className="sp-draft">{text?<><p key={text}>{text}</p><p className="sp-from">{r.cast.challenger.name}</p></>:<p className="sp-empty_">Choose what to say</p>}<div className="sp-quote"><b>From:</b> {whoIs(who,m)[0]}<br/><b>Subject:</b> {m.sub}<br/><span>{m.text}</span></div></div></>}</div>
}
const price=(r:Room,a:Act)=>{const c=costOf(r,a);return [c.time&&c.time+' time',c.capital&&c.capital+' capital'].filter(Boolean).join(' · ')}
