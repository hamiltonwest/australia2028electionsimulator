// The office calendar. Your diary secretary has been creative with it.
import {useEffect,useRef,useState} from 'react'
import {blocked,type Room} from '../../partyRoom'
import {Face,last,months} from '../../partyRoomParts'
import {suggested} from '../names'
import {clock,people,startOf,type Person} from '../mails'
import {css,Dot,Ico,many,Stand,type Props} from './shared'
type Kind='work'|'vote'|'office'|'home'|'ring'
type Event={id:string,day:number,at:number,min:number,name:string,kind:Kind,where:string,note:string,with?:Person[],call?:string}
/** Thursday 30 March to Tuesday 4 April 2028. */
const dates=[30,31,1,2,3,4],short=['Thu','Fri','Sat','Sun','Mon','Tue'],long=['Thursday 30 March','Friday 31 March','Saturday 1 April','Sunday 2 April','Monday 3 April','Tuesday 4 April'],from=6*60,to=24*60
const cals:[Kind,string][]=[['work','Correspondence'],['office','Parliament'],['home','Electorate and Home'],['ring','Ring Back']]
function eventsOf(r:Room):Event[]{
 const w=people(r),kaz=w.kaz[0].split(' ')[0],dia=w.dia[0].split(' ')[0],out:Event[]=[]
 const add=(day:number,at:number,min:number,name:string,kind:Kind,where:string,note:string,with_?:Person[])=>out.push({id:day+name,day,at,min,name,kind,where,note,with:with_})
 for(let k=0;k<6;k++)if(k<5)add(k,startOf(k+1),165,'Correspondence','work','Your office, door shut','This is you ringing colleagues. In eleven years nobody has ever questioned correspondence.',['mel','dia'])
 add(5,startOf(6),170,'Party meeting and ballot','vote',r.cast.room+', Parliament House','Bring a pen. They run out of pens.',['mel','dan'])
 add(0,7*60+15,45,'Breakfast, forklift association','office','Members’ dining room','They know a lot about forklifts. Let them tell you.',['dan']);add(0,13*60,60,'Division bells, probably','office','Chamber','If there’s no division, nobody will check.');add(0,17*60+30,45,'Photo with a large cheque','office','Forecourt','The cheque is real. The bank won’t take it.',['dan'])
 add(1,8*60+30,60,'Staff stand-up','office','Your office','Nobody stands up.',['mel','dan','dia']);add(1,10*60+30,90,'Committee on road signage','office','Committee room 2R3','Third hearing. The signs are still up.');add(1,18*60+30,90,'Flight to '+r.cast.challenger.state,'home','Gate 14','Window seat, so nobody can sit on both sides of you.',['dia'])
 add(2,6*60+50,160,'Fun run','home','The oval',kaz+' has your sneakers. You start it. You don’t run it.',['kaz']);add(2,11*60,75,'90th birthday','home','Bowls club','Two photos, one scone, and don’t mention the overpass.',['kaz']);add(2,14*60,90,'Community fair','home','Showgrounds','You’re judging the sponge cakes. Everyone’s a winner. Everyone.',['kaz'])
 add(3,9*60,60,'Market stall','home','Station car park','Folding table, two pens, one man who wants a different electorate.',['kaz']);add(3,12*60,120,'Family lunch','home','Home','Phone goes in the drawer. '+dia+' has the number of the drawer.');add(3,17*60,75,'Flight to Canberra','home','Gate 9','Several colleagues are on this flight. All of them are “just going down early”.',['dia'])
 add(4,11*60+30,60,'Staff meeting','office','Your office','Bring the numbers. Leave the marker.',['mel','dan','dia']);add(4,14*60,60,'Question time','office','Chamber','Sit still. They’re watching how you sit.');add(4,18*60,90,'Dentist','work','Not a dentist',dia+' put this in. If anyone asks, it’s the one at the back.',['dia'])
 add(5,8*60,45,'Walk past the cameras','office','Senate entrance','Slowly. Holding a coffee. Say good morning and nothing else.',['dan']);add(5,10*60,90,'Hold: do not book','work','Your office',dia+' didn’t say what this is for. You both know.',['mel','dia'])
 for(const m of r.cast.members){const c=r.minds[m.id].callback;if(c&&c>=r.round)out.push({id:'ring'+m.id,day:c-1,at:startOf(c)+30+out.filter(e=>e.kind==='ring'&&e.day===c-1).length*50,min:45,name:'Ring '+m.name,kind:'ring',where:'Desk phone','note':last(m.name)+' asked you to ring back. It matters that you do.',call:m.id})}
 return out
}
export function Week(p:Props){
 const {r,call,now,at,go}=p,all=eventsOf(r),[off,hide]=useState<Kind[]>([]),[on,pick]=useState<string>(),today=r.round-1,e=all.find(x=>x.id===on),soon=r.over?[]:suggested(r).filter(m=>!blocked(r,{type:'call',to:m.id,say:'sound'})).slice(0,3),day=at.startsWith('day/')?Number(at.slice(4)):undefined
 const main=useRef<HTMLDivElement>(null)
 // Open at the time it is now.
 useEffect(()=>{const e=main.current,g=e?.querySelector<HTMLElement>('.cw-hours');if(e&&g?.offsetParent)e.scrollTop=Math.max(0,(Math.min(now,to)-from)/(to-from)*g.offsetHeight-e.clientHeight*.45);else if(e&&day===undefined){const d=e.querySelectorAll<HTMLElement>('.cw-day')[today];if(d)e.scrollTop=Math.max(0,d.offsetTop-56)}},[at])
 if(r.timing==='early')return <Year {...p}/>
 const shown=all.filter(x=>x.kind==='vote'||!off.includes(x.kind)),cols=day===undefined?[0,1,2,3,4,5]:[day],pc=(m:number)=>(m-from)/(to-from)*100+'%'
 const tone=(k:number)=>k<today?'past':k===today?'now':undefined
 return <div className="cw"><div className="cw-side"><h3>April 2028</h3><div className="cw-mini">{['M','T','W','T','F','S','S'].map((d,k)=><b key={'h'+k}>{d}</b>)}{[27,28,29,30,31,...Array.from({length:30},(_,k)=>k+1)].map((d,k)=>{const n=k-3,here=n>=0&&n<6;return here?<button key={k} aria-label={long[n]} data-now={n===today||undefined} data-vote={n===5||undefined} onClick={()=>go('day/'+n)}>{d}</button>:<span key={k}>{d}</span>})}</div>
   <h3>Calendars</h3>{cals.map(([k,n])=><button key={k} className="cw-cal" role="switch" aria-checked={!off.includes(k)} data-k={k} onClick={()=>hide(o=>o.includes(k)?o.filter(z=>z!==k):[...o,k])}><i/>{n}</button>)}</div>
  <div className="cw-main" ref={main}><div className="cw-top"><b>{day===undefined?'30 March – 4 April':long[day]}</b><button onClick={()=>{go('day/'+today);pick(undefined)}}>Today</button><div role="group" aria-label="View"><button aria-pressed={day===undefined} onClick={()=>go('')}>Week</button><button aria-pressed={day!==undefined} onClick={()=>go('day/'+today)}>Day</button></div></div>
   <div className="cw-grid" data-days={cols.length}><div className="cw-hours" aria-hidden="true">{Array.from({length:9},(_,k)=><span key={k} style={{top:pc(from+k*120)}}>{clock(from+k*120).replace(':00','')}</span>)}</div>
    {cols.map(k=><div key={k} className="cw-day" data-s={tone(k)}><button className="cw-dh" onClick={()=>go(day===undefined?'day/'+k:'')} aria-label={long[k]}><small>{short[k]}</small><b>{dates[k]}</b></button><div className="cw-lane">{shown.filter(x=>x.day===k).sort((a,b)=>a.at-b.at).map(x=>{const clash=shown.some(z=>z!==x&&z.day===k&&z.at<x.at&&z.at+z.min>x.at);return <button key={x.id} className="cw-ev" data-k={x.kind} data-clash={clash||undefined} data-short={x.min<75||undefined} aria-expanded={on===x.id} style={css({'--t':pc(x.at),'--l':x.min/(to-from)*100+'%'})} onClick={()=>pick(on===x.id?undefined:x.id)}><b>{x.name}</b><span>{clock(x.at)}{day!==undefined&&' · '+x.where}</span></button>})}{k===today&&<i className="cw-line" style={{top:pc(Math.min(now,to-10))}}/>}</div></div>)}</div></div>
  {e&&<><div className="cw-shade" onClick={()=>pick(undefined)}/><div className="cw-pop" key={e.id} role="dialog" aria-label={e.name} data-k={e.kind}><button className="cw-x" aria-label="Close" onClick={()=>pick(undefined)}><Ico d="M6 6l12 12M18 6L6 18"/></button><h2>{e.name}</h2><p className="cw-when">{long[e.day]}, {clock(e.at)} to {clock(e.at+e.min)}</p><dl><div><dt>Where</dt><dd>{e.where}</dd></div>{e.with&&<div><dt>With</dt><dd>{e.with.map(w=><span key={w}><Dot r={r} who={w}/>{people(r)[w][0]}</span>)}</dd></div>}</dl><p>{e.note}</p>
   {e.call?<button className="cw-go" onClick={()=>call(e.call!)}>Ring Now</button>:e.kind==='work'&&e.name==='Correspondence'&&e.day===today?!soon.length?<p className="cw-out">You’re out of time for today.</p>:<><h3>Worth ringing today</h3>{soon.map(m=><button className="cw-ring" key={m.id} onClick={()=>call(m.id)}><i><Face m={m}/></i><span><b>{m.name}</b><Stand r={r} m={m}/></span><em>Ring</em></button>)}</>:null}</div></>}</div>
}
function Year({r,call}:Props){
 // May to November 2027, then February to April 2028. Weeks start on Monday.
 const first=(k:number)=>new Date(k<7?2027:2028,k<7?k+4:k-6,1),size=(k:number)=>{const d=first(k);return new Date(d.getFullYear(),d.getMonth()+1,0).getDate()}
 return <div className="cw cw-long"><div className="cw-main"><div className="cw-top"><b>May 2027 – April 2028</b><span>{many(r.rounds-r.round,'month')} to go</span></div><div className="cw-year">{months.slice(0,r.rounds).map((m,k)=><div key={m} data-s={k+1<r.round?'past':k+1===r.round?'now':undefined}><h3>{m}</h3><div className="cw-mini" aria-hidden="true">{Array.from({length:(first(k).getDay()+6)%7},(_,d)=><i key={'g'+d}/>)}{Array.from({length:size(k)},(_,d)=><span key={d}>{d+1}</span>)}</div>{k+1===r.round&&<p className="cw-chip">You are here</p>}{k+1===r.rounds&&<p className="cw-chip" data-k="vote">Party meeting and ballot</p>}{r.cast.members.filter(x=>r.minds[x.id].callback===k+1&&k+1>=r.round).map(x=><button key={x.id} className="cw-chip" data-k="ring" onClick={()=>call(x.id)}>Ring {x.name}</button>)}</div>)}</div></div></div>
}
