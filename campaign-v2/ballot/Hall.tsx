// Outside the caucus room while the votes are counted: the doors, the news on a stand, and your phone. One drawn scene and one camera, so every view is the same place.
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {firstWords,target,type Act,type Room} from '../partyRoom'
import {last,signed,title,when} from '../partyRoomParts'
import {startOf} from '../spill/mails'
import {cast,leaks,texts} from './chat'
import {photoOf} from './photos'
import type {Cue} from '../sound'
import './ballot.css'
export const art=(n:string)=>'../assets/img/spill/'+n+'.webp'
export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
export const effect=(f:{unity?:number,support?:number,power?:number,swing?:number})=>[f.unity&&'Unity '+signed(f.unity),f.support&&'Confidence '+signed(f.support),f.power&&'Power '+signed(f.power),f.swing&&'Vote '+signed(f.swing,1)].filter(Boolean).join(' · ')
export const Bar=({name,sub,k,v}:{name:string,sub:string,k?:string,v?:ReactNode})=><div className="dr-bar"><div><b>{name}</b><small>{sub}</small></div>{k&&<div className="dr-stat"><small>{k}</small><b>{v}</b></div>}</div>
/** Titles for the day of the ballot and the day after. */
export const ballotDay=(r:Room)=>when(r).split(' ').map(title).join(' ')
export const dayAfter=(r:Room)=>{const d=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],i=d.indexOf(when(r).split(' ')[0]);return i<0?'The Next Morning':d[(i+1)%7]+' Morning'}
const hm=(m:number)=>(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')

/** The screen: 1280 by 720, laid onto the set in the drawing. */
const onto='matrix3d(0.12570982,0.00672432,0,0.00002779,0,0.12138946,0,0,0,0,1,0,236.22131897,179.13644307,0,1)'
function Channel({r,yes,no,strap,tick,head,over,time}:{r:Room,yes?:number,no?:number,strap:string,tick:string,head:string,over:boolean,time:string}){
 const me=r.cast.challenger.name,l=r.cast.leader.name,won=r.over!.kind==='won',box=(name:string,v:number|undefined,side:string,out:boolean)=><div className={'tv-box '+side+(over&&out?' out':'')}><img src={photoOf(name)} alt=""/><p><span>{last(name)}</span><b key={v}>{v}</b></p></div>
 return <div className="tv" style={{transform:onto}} aria-hidden="true">{box(me,yes,'a',!won)}{box(l,no,'b',won)}<div className={'tv-head'+(over?' brk':'')} key={head}><i>{strap}</i><b>{head}</b></div><div className="tv-foot"><b>capital<i>24</i></b><em>LIVE</em><span>{time}</span><small>{tick}</small></div></div>
}
function Clock({m}:{m:number}){
 const a=(m/60%12)*30,b=m%60*6;return <svg className="dr-clock" viewBox="-25 -25 50 50" aria-hidden="true">{[[a,10.5,3],[b,16.5,2]].map(([d,n,w])=><g key={n} style={{transform:`rotate(${d}deg)`}}><path d={`M1.200 1.500V${-n+1.5}`} stroke="#0004" strokeWidth={w} strokeLinecap="round"/><path d={`M0 0V${-n}`} stroke="#1c1e1f" strokeWidth={w} strokeLinecap="round"/></g>)}<circle r="2" fill="#b0252b"/></svg>
}
/** Where the camera sits. The drawing is 396 by 713 around the doors, and carries on past the edges for wide screens. */
function place(el:HTMLElement,at:'hall'|'tv'){
 const w=innerWidth,h=innerHeight,bar=h<520?46:52
 if(at==='tv'){const room=h-bar-(h<520?54:128),k=Math.min((w-14)/162,room/116);el.style.transform=`translate(${w/2-308*k}px,${bar+Math.min(room-60*k,Math.max(w<h?room*.43:room/2,w<h?107*k+8:0))-228*k}px) scale(${k})`;return}
 const k=Math.max(w/1160,Math.min(w/396,h/(h<520?560:640)));el.style.transform=`translate(${(w-396*k)/2}px,${bar-52*k}px) scale(${k})`
}
type Props={r:Room,/** The count is happening now, not reopened later. */live:boolean,act:(a:Act)=>void,done:()=>void,cue:(c:Cue)=>void}
export function Hall({r,live,act,done,cue}:Props){
 const o=r.over!,won=o.kind==='won',air=useMemo(()=>leaks(r),[]),people=useMemo(()=>cast(r),[]),base=useMemo(()=>startOf(r.round)+22,[]),lines=useMemo(()=>texts(r,hm(base+30)),[]),steps=o.unopposed?3:air.length
 const [open,setOpen]=useState(!live),[at,go]=useState<'hall'|'tv'|'phone'>('hall'),[n,step]=useState(0),[running,run]=useState(false),[fast,hurry]=useState(false),[said,say]=useState(0),scene=useRef<HTMLDivElement>(null),log=useRef<HTMLDivElement>(null),main=useRef<HTMLButtonElement>(null)
 const t=air[Math.min(n,air.length-1)],me=last(r.cast.challenger.name),l=last(r.cast.leader.name),p=open?2:o.unopposed?n*.15:n/air.length,got=lines.filter(x=>x.p<=(open?2:[0,.13,.25,.37,.5,.62,.76,.88][n]??p)),shown=got.slice(0,said),min=open?base+29:base+2+Math.round(n*3.4),party=r.cast.party==='ALP'?'Labor':'Liberals'
 useLayoutEffect(()=>{const f=()=>place(scene.current!,at==='tv'?'tv':'hall');f();addEventListener('resize',f);return ()=>removeEventListener('resize',f)},[at])
 useEffect(()=>{document.documentElement.classList.add('sp-locked');scrollTo(0,0);for(const s of ['hall-open','hall-screen','desk-above'])new Image().src=art(s);return ()=>document.documentElement.classList.remove('sp-locked')},[])
 useEffect(()=>{if(at!=='hall'&&!running)run(true)},[at])
 // The count: a pile at a time, then the doors.
 useEffect(()=>{if(!running||open)return;const id=setTimeout(()=>{if(n+1<steps){step(n+1);cue('magnet')}else{setOpen(true);cue(won?'milestone-good':'milestone-bad');if(at==='tv')go('hall')}},fast?420:n?2100:1500);return ()=>clearTimeout(id)},[running,open,n,fast,at])
 // Texts arrive one after another, not in a heap.
 useEffect(()=>{if(said>=got.length)return;const id=setTimeout(()=>say(said+1),calm()?20:got[said].p===0?said?500:200:620);return ()=>clearTimeout(id)},[said,got.length])
 useEffect(()=>{const e=log.current;if(e)e.scrollTo({top:e.scrollHeight,behavior:calm()?'auto':'smooth'})},[said,at])
 useEffect(()=>{main.current?.focus({preventScroll:true})},[at,open])
 const head=open?o.unopposed?me+' elected unopposed':won?me+' wins the leadership':l+' holds on':!n||o.unopposed?party+(party==='Labor'?' votes':' vote')+' on the leader':t.yes===t.no?'Level, with '+t.left+' to go':(t.yes>t.no?me:l)+' ahead, '+t.left+' to go'
 const tick=open?won?'New '+(r.cast.government?'ministry':'team')+' this week':'No change at the top':n?target(r).votes+' needed to win':'Phones left at the door',newest=shown.filter(x=>x.from!=='me').at(-1),status=open?o.unopposed?me+' is elected unopposed.':(won?me+' wins':l+' holds on')+', '+Math.max(o.yes,o.no)+' to '+Math.min(o.yes,o.no)+'.':n?'On air: '+me+' '+t.yes+', '+l+' '+t.no+', with '+t.left+' to go.':''
 return <div role="main" className={'doors dr-hall'+(open?' dr-open':'')} data-at={at}>
  <h1 className="dr-sr">{open?won?me+' Wins':l+' Holds On':'The Votes Are Being Counted'}</h1><p className="dr-sr" role="status">{status}</p>
  <div className="dr-scene" ref={scene} inert={at==='phone'}><img className="dr-base" src={art('hall-shut')} alt=""/><img className="dr-doors" src={art('hall-open')} alt=""/><img className="dr-near" src={art('hall-screen')} alt=""/>
   <Channel r={r} over={open} strap={open?'BREAKING':'SPILL'} head={head} tick={tick} time={hm(min)} yes={o.unopposed?undefined:open?o.yes:n?t.yes:undefined} no={o.unopposed?undefined:open?o.no:n?t.no:undefined}/><Clock m={min}/><span className="dr-sign" aria-hidden="true">{r.cast.id==='ALP'?'Caucus Room':'Party Room'}</span>
   {at==='hall'&&<button className="dr-hit dr-screen" aria-label="Watch the news" onClick={()=>go('tv')}/>}{at==='hall'&&<button className="dr-hit dr-mine" aria-label="Pick up your phone" onClick={()=>go('phone')}/>}</div>
  {at==='phone'&&<div className="dr-desk"><img className="dr-cup" src={art('cup-above')} alt=""/><div className="dr-set"><div className="dr-edge"/><div className="dr-case"><div className="dr-glass">
   <div className="dr-top"><p><span>{hm(min)}</span><i>34</i></p><div><span className="dr-av" style={{background:people.mel[2]}}>{people.mel[1]}</span><span className="dr-av" style={{background:people.dan[2]}}>{people.dan[1]}</span><p><b>The Office</b><small>{[people.mel,people.dan,people.kaz,people.dia].map(x=>x[0]).join(', ')}, you</small></p></div></div>
   <div className="dr-log" ref={log} tabIndex={0} role="log" aria-label="Messages from your staff">{shown.map((x,i)=>x.from==='me'?<p className="dr-me" key={i}>{x.t}</p>:<div className="dr-row" key={i}>{shown[i-1]?.from!==x.from&&<small>{people[x.from][0]}</small>}<span className="dr-av" style={{background:people[x.from][2]}}>{people[x.from][1]}</span><p>{x.t}{x.r&&<i>{x.r}</i>}</p></div>)}{said<got.length&&got[said].from!=='me'&&<div className="dr-row dr-dots" aria-hidden="true"><span className="dr-av" style={{background:people[got[said].from as 'mel'][2]}}>{people[got[said].from as 'mel'][1]}</span><p><i/><i/><i/></p></div>}</div>
   <div className="dr-type" aria-hidden="true"><span>+</span><span>Message</span></div></div></div></div></div>}
  {at!=='phone'&&<Bar name={ballotDay(r)} sub="Ballot day" k={open?o.unopposed?'Unopposed':won?'You won':'You lost':'Doors shut'} v={open?o.unopposed?'Elected':o.yes+'–'+o.no:hm(min)}/>}
  {at!=='phone'&&!open&&newest&&<p className="dr-toast" key={newest.t}><b>{people[newest.from as 'mel'][0]}</b> {newest.t}</p>}
  {at==='phone'?<div className="dr-go dr-mid"><button ref={main} onClick={()=>go(open?'hall':'tv')}>{open?'Look Up':'Put It Away'}</button></div>:!open?<div className="dr-go">{at==='tv'?<><button className="dr-quiet" onClick={()=>go('phone')}>Your Phone</button><button ref={main} onClick={()=>fast?step(steps-1):hurry(true)}>{fast?'Skip to the Result':'Speed Up'}</button></>:<><button className="dr-quiet" onClick={()=>go('tv')}>Watch the News</button><button ref={main} onClick={()=>go('phone')}>Check Your Phone</button></>}</div>
   :at==='tv'?<div className="dr-go"><button ref={main} onClick={()=>go('hall')}>{won?'Face the Microphones':'Step Back'}</button></div>
   :won?<div className="dr-say"><h2>Your First Words</h2><div>{firstWords(r).map((c,k)=><button key={c.label} ref={k?undefined:main} onClick={()=>{act({type:'words',pick:k});done()}}><b>{c.label}</b><small>{c.about}<br/>{effect(c.fx)}</small></button>)}</div></div>:<div className="dr-go"><button ref={main} onClick={done}>Read the Paper</button></div>}
 </div>
}
