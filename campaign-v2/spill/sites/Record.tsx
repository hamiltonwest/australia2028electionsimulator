// The Capital Record online. It prints what is public, and nothing you've done in private.
import {useState} from 'react'
import {photoOf} from '../../ballot/photos'
import type {Room} from '../../partyRoom'
import {Face,last,when} from '../../partyRoomParts'
import {clock} from '../mails'
import {roll} from '../../trail'
import {Scene} from './Scenes'
import {cap,dayName,many,type Props} from './shared'
import {sections,stories,type Story} from './stories'
/** How you voted in the readers' poll. It counts for nothing, like the real ones. */
const voted=new Map<number,number>()
const Pic=({s}:{s:Story})=>s.photo?<img className="cr-pic" src={photoOf(s.photo)} alt=""/>:s.pic?<Scene of={s.pic}/>:null
export function Record({r,call,now,at,go}:Props){
 const all=stories(r),page=all.find(s=>s.id===at),sec=sections.find(s=>s===at),x=r.exposure,read=['overpass','swan','pool','final','fuel'].map(id=>all.find(s=>s.id===id)!)
 if(x>=40)read.unshift(all[0]),read.pop()
 const Card=({s,big}:{s:Story,big?:true})=><button className={'cr-card'+(big?' cr-large':'')} onClick={()=>go(s.id)}>{(s.pic||s.photo)&&<i><Pic s={s}/></i>}<span><small>{s.in}</small><b>{s.head}</b><span>{s.sub}</span></span></button>
 const Most=()=><div className="cr-most"><h3>Most read</h3>{read.map((s,k)=><button key={s.id} onClick={()=>go(s.id)}><i>{k+1}</i>{s.head}</button>)}</div>
 return <div className="cr"><div className="cr-bar"><span>{r.timing==='early'?cap(when(r)):cap(when(r).split(' ')[0])} · {clock(now)}</span><span className="cr-sky"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-7.950A6 6 0 0 0 6.200 11.200 3.500 3.500 0 0 0 7 18z"/></svg>Canberra 14°</span></div><button className="cr-name" onClick={()=>go('')} aria-label="The Capital Record, front page">The Capital Record</button>
  <div className="cr-nav">{sections.map(s=><button key={s} aria-current={sec===s||page?.in===s?'page':undefined} onClick={()=>go(s)}>{s}</button>)}</div>
  {x>=60&&page?.id!=='lead'&&<button className="cr-break" onClick={()=>go('lead')}><b>Breaking</b><span>{all[0].head}. {all[0].sub}</span></button>}
  {page?<div className="cr-body cr-story"><div className="cr-art"><button className="cr-back" onClick={()=>go(page.in)}>‹ {page.in}</button><h1>{page.head}</h1><p className="cr-stand">{page.sub}</p><p className="cr-by"><b>{page.by}</b> · {page.mins} minute read</p>{(page.pic||page.photo)&&<><div className="cr-shot"><Pic s={page}/></div><p className="cr-cap">{page.cap??'Illustration.'}</p></>}
    <div className="cr-text">{page.text.map((t,k)=><p key={k}>{t}</p>)}{page.table&&<div className="cr-table" role="table">{page.table.map((row,k)=><div role="row" key={k}>{row.map((c,j)=><span role={k?'cell':'columnheader'} key={j}>{c}</span>)}</div>)}</div>}</div>
    <div className="cr-says"><h3>{many(page.says.length,'comment')}</h3>{page.says.map(([t,n],k)=><Comment key={k} {...{t,n}} seed={roll(r.seed,'like-'+page.id,k)}/>)}<p className="cr-cap">Comments are closed, for the usual reasons.</p></div></div>
    <div className="cr-side"><h3>More from {page.in}</h3>{all.filter(s=>s.in===page.in&&s!==page).slice(0,3).map(s=><Card key={s.id} s={s}/>)}<Most/></div></div>
  :sec?<div className="cr-body"><h2 className="cr-sec">{sec}</h2><div className="cr-tiles">{all.filter(s=>s.in===sec).map((s,k)=><Card key={s.id} s={s} big={k===0||undefined}/>)}</div>{sec==='Politics'&&<div className="cr-cols"><Live {...{r,call}}/><Vote r={r}/></div>}</div>
  :<div className="cr-body"><button className="cr-lead" onClick={()=>go('lead')}><i><Pic s={all[0]}/></i><span>{x>=60?<em>Leadership</em>:<small>Politics</small>}<b>{all[0].head}</b><span>{all[0].sub}</span><small>{all[0].by} · {all[0].mins} minute read</small></span></button>
   <div className="cr-row">{['overpass','swan','fuel'].map(id=><Card key={id} s={all.find(s=>s.id===id)!}/>)}</div>
   <div className="cr-cols"><Live {...{r,call}}/><div className="cr-side"><Vote r={r}/><Most/></div></div>
   <div className="cr-row cr-end">{['final','pool','corridors'].map(id=><Card key={id} s={all.find(s=>s.id===id)!}/>)}</div></div>}
  <div className="cr-foot"><b>The Capital Record</b><p>A made-up newspaper in a made-up contest. Corrections are printed on page 34, in the crossword.</p></div></div>
}
function Live({r,call}:{r:Room,call:(id:string)=>void}){
 const [n,more]=useState(6),known=r.news.filter(n=>n.kind==='leak'||n.kind==='rival').reverse()
 return <div className="cr-live"><h3><i/>Leadership live</h3>{known.slice(0,n).map((x,k)=>{const m=x.who?r.cast.byId.get(x.who):undefined;return <div key={known.length-k} className="cr-post"><small>{k===0?'Latest · ':''}{dayName(r,x.round)}</small><div>{m&&<i><Face m={m}/></i>}<p>{x.text}</p></div>{m&&!r.minds[m.id].said&&<button onClick={()=>call(m.id)}>Call {last(m.name)}</button>}</div>})}{!known.length&&<div className="cr-post"><small>Latest</small><div><p>There’s no sign of a challenge. We’ll be here all night in case.</p></div></div>}{known.length>n&&<button className="cr-more" onClick={()=>more(n+8)}>Earlier Updates</button>}</div>
}
function Vote({r}:{r:Room}){
 const [v,set]=useState(voted.get(r.seed)),yes=Math.round(38+r.exposure*.2),share=[yes,100-yes-17,17]
 return <div className="cr-vote"><h3>Have your say</h3><p>Should the party change leader?</p>{['Yes','No','Is this instead of the cricket?'].map((t,k)=><button key={t} disabled={v!==undefined} data-mine={v===k||undefined} onClick={()=>{voted.set(r.seed,k);set(k)}}>{v!==undefined&&<i style={{width:share[k]+'%'}}/>}<span>{t}</span>{v!==undefined&&<b>{share[k]}%</b>}</button>)}<small>{v===undefined?'Vote to see the result.':(4212+Math.round(r.exposure*61)).toLocaleString('en-AU')+' readers. Not a scientific poll.'}</small></div>
}
function Comment({t,n,seed}:{t:string,n:string,seed:number}){const [on,like]=useState(false);return <div className="cr-c"><i aria-hidden="true">{n[0]}</i><div><b>{n}</b><p>{t}</p><button aria-pressed={on} onClick={()=>like(!on)}>Agree <span>{Math.round(seed*180)+3+(on?1:0)}</span></button></div></div>}
