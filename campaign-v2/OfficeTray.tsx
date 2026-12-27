// What you bought, during the day: Advantages to play, perks and their progress, and the free choices the old Decisions tab still offers.
import {useRef,useState} from 'react'
import {ModIcon,withIcons} from './Mod'
import {dayName,DAYS} from './days'
import {item} from './office'
import {ruleOf} from './officeStock'
import {canPeek,instant,weekOf,type HQ,type Use} from './officeEffects'
import './decisions.css'
import './decisionBoard.css'

type Free={id:string,name:string,detail:string,reason:string,prompt?:string}
/** Where a perk is up to, in a few words. */
export function perkState(h:HQ,p:{id:string,day:number},turn:number){
 const week=weekOf(turn),monday=week*7+8,wake=turn+(3-(turn-p.day)%3)%3
 switch(p.id){
  case 'earlyRiser':return (turn-p.day)%3===0?'Worked this morning':wake<=DAYS?'Next on '+dayName(wake):'No more mornings'
  case 'volunteerNetwork':return h.crewWeek===week?'Used. Back on '+(monday<=DAYS?dayName(monday):'no later day'):'Ready this week'
  case 'grassroots':return h.grass+' of 3 Local Diaries'
  case 'counterpunch':return h.struck?'Your rival took a Standing yesterday, so it counts':'Waits for your rival to take a Standing'
  case 'storyFactory':return h.media+' of 3 Media Diaries'
  case 'deepPockets':return h.purse>=40?'You started with '+h.purse+' PP, so it counts':'You started with '+h.purse+' PP. It needs 40'
  case 'grandTour':return h.visited.length>=4?'Working':h.visited.length+' of 4 places visited'
  case 'finalStretch':return turn>=15?'Working':'Starts on '+dayName(15)
  case 'onARoll':return h.streak>=2?h.streak+' good days running, so it counts':h.streak===1?'One more good day':'Two good days to go'
  case 'spinDoctor':return h.spinWeek===week?'Used. Back on '+(monday<=DAYS?dayName(monday):'no later day'):'Ready this week'
  case 'fixer':return h.fixerWeek===week?'Used. Back on '+(monday<=DAYS?dayName(monday):'no later day'):'Ready this week'
  case 'prePoll':return turn<10?'Starts when early voting opens':'Working'
  case 'steadyHands':return h.burned?'Working today, after yesterday’s backfire':'Waits for a backfire'
  case 'messiah':return h.behind?'Behind today, so a good day can set it off':'Ahead today, so it waits'
  case 'survivor':return 'Ready, once'
  case 'underdog':return h.behind?'Behind today, so it counts':'Ahead today, so it waits'
  case 'campaignManager':return h.peekWeek===week?'Looked ahead this week':'A look ahead is ready'
  default:return 'Working'
 }
}
export function OfficeTray({h,turn,block,play,used,choices,queued,queue,loan,lend,peek}:{h:HQ,turn:number,/** Why an Advantage can't be played. */block:(id:string,row?:1|2)=>string,play:(u?:Use)=>void,used?:Use,
 choices:Free[],queued?:string,queue:(id?:string)=>void,loan:number,lend:(n:number)=>void,peek:()=>void}){
 const drawer=useRef<HTMLDialogElement>(null),[sure,ask]=useState('')
 const lead=h.office.setup.role==='leader',{reserves,perks}=h.office,prompt=choices.find(c=>c.prompt),recovery=choices.filter(c=>!c.prompt&&!c.reason),ready=used?0:reserves.length
 const open=()=>{
  const d=drawer.current!,news=document.querySelector('.cdesk .news');ask('')
  d.style.setProperty('--top',(innerWidth>980&&news?news.getBoundingClientRect().top:0)+'px');d.showModal()
 }
 const shut=()=>drawer.current?.close()
 const use=(o:{id:string,uid:number},row?:1|2)=>{
  const key=o.uid+'-'+(row??0)
  // These show or draw new cards, so there is no taking them back.
  if(instant(o.id)&&sure!==key){ask(key);return}
  play({id:o.id,uid:o.uid,...(row?{row}:{})});ask('');shut()
 }
 return <>
  <button type="button" className={'decisionToggle'+(used||queued?' queued':'')} aria-haspopup="dialog" onClick={open} aria-label={'Your office. '+perks.length+' perks, '+reserves.length+' in reserve'+(prompt&&!queued?'. A question for today only':'')}>
   <ModIcon of="power"/><span className="dtText" aria-hidden="true">Office</span>{(ready>0||prompt&&!queued)&&<i className="trayCount" aria-hidden="true">{prompt&&!queued?'!':ready}</i>}</button>
  <dialog ref={drawer} className="decisionDrawer board tray-office" aria-label={lead?'Campaign HQ':'Your Office'} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
   <header><span className="boardName">{lead?'Campaign HQ':'Your Office'}</span><button type="button" className="boardClose" aria-label="Close" onClick={shut}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.500 3.500l9 9M12.500 3.500l-9 9"/></svg></button></header>
   {prompt&&<section className="todayOnly"><span className="ends">Today Only · ends tonight</span><h3>{prompt.prompt}</h3><div className="answers">{choices.filter(c=>c.prompt).map(c=><button type="button" key={c.id} aria-pressed={queued===c.id} disabled={!!c.reason} onClick={()=>{queue(queued===c.id?undefined:c.id);shut()}}>
     <b>{c.name}</b><span className="chips">{c.detail.replace(/-(?=\d)/g,'−').split(' · ').map(d=><span className="effectChip" key={d}>{withIcons(d)}</span>)}</span><em>{queued===c.id?'Chosen · tap to undo':'Free'}</em></button>)}</div></section>}
   <h4>Advantages <span>{reserves.length}/2</span></h4>
   {reserves.map(o=>{const x=item(o.id),mine=used?.uid===o.uid,rows=o.id==='lateChange'?[1,2] as const:[undefined]
    return <section className={'tile'+(mine?' chosen':'')} key={o.uid}><span className="emblem"><ModIcon of={x.icon}/></span><div className="tileText"><b>{x.name}</b><p>{withIcons(ruleOf(x,lead))}</p>
     {!mine&&rows.map(r=>block(o.id,r)).every(Boolean)&&<small className="uses">{block(o.id,rows[0])}</small>}</div>
     <div className="tileSide">{mine?instant(o.id)?<span className="done">Used</span>:<button type="button" onClick={()=>play()}>Undo</button>:rows.map(r=><button type="button" key={r??0} disabled={!!block(o.id,r)} onClick={()=>use(o,r)}>{sure===o.uid+'-'+(r??0)?'Confirm':r===1?'Diary':r===2?'Crew':'Play'}</button>)}</div>
     {sure.startsWith(o.uid+'-')&&<p className="sure" role="status">This shows new cards, so you can’t undo it. Tap Confirm to go ahead.</p>}</section>})}
   {!reserves.length&&<p className="none">None in reserve. {lead?'Campaign HQ':'The office'} sells them every second evening.</p>}
   <h4>Perks <span>{perks.length}</span></h4>
   {perks.map(p=>{const x=item(p.id);return <section className="tile" key={p.uid}><span className="emblem"><ModIcon of={x.icon}/></span><div className="tileText"><b>{x.name}</b><p>{withIcons(ruleOf(x,lead))}</p><small className="uses">{perkState(h,p,turn)}</small></div>
    <div className="tileSide">{p.id==='campaignManager'&&(h.peek?<span className="done">Looked</span>:<button type="button" disabled={!canPeek(h,turn)} onClick={()=>{peek();shut()}}>Look</button>)}</div>
    {p.id==='whateverItTakes'&&<div className="loan" role="radiogroup" aria-label="Borrow stamina">{[0,1,2,3].map(n=><button type="button" role="radio" key={n} aria-checked={(h.borrow??0)===n} disabled={n>loan} onClick={()=>lend(n)}>{n?'Borrow '+n:'None'}{n>0&&<small>−{n*5} Unity</small>}</button>)}</div>}</section>})}
   {!perks.length&&<p className="none">No perks yet.</p>}
   {recovery.length>0&&<><h4>Free</h4>{recovery.map(c=><section className={'tile'+(queued===c.id?' chosen':'')} key={c.id}><span className="emblem"><ModIcon of="unity"/></span><div className="tileText"><b>{c.name}</b><p>{withIcons(c.detail)}</p></div><div className="tileSide"><button type="button" onClick={()=>{queue(queued===c.id?undefined:c.id);shut()}}>{queued===c.id?'Undo':'Hold It'}</button></div></section>)}</>}
   <footer>One Advantage a day. It’s spent when you end the turn.</footer>
  </dialog></>
}
