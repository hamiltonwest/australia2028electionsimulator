// Talks with the crossbench after a hung result, inside election night.
import {useState,type CSSProperties} from 'react'
import {Mark} from './Mark'
import {official,partyNames} from './partyColours'
import type {Group,Talk,Talks as State} from './negotiation'
import './talks.css'

const list=new Intl.ListFormat('en-AU')
const plural=(n:number,word:string)=>n+' '+word+(n===1?'':'s')
/** A lone member goes by their seat. */
export const groupName=(g:Group)=>g.code==='IND'?'Member for '+g.seats[0]:partyNames[g.code]??g.code
const inLine=(g:Group)=>g.code==='IND'?'the member for '+g.seats[0]:g.code==='GRN'?'the Greens':groupName(g)
const mood=(g:Group)=>!g.willing?'Won’t deal with you':g.lean>25?'On your side':g.lean>5?'Leans your way':g.lean<-5?'Leans to your rival':'Could go either way'
const where=(g:Group)=>g.code==='IND'?g.state+' · 1 vote':g.seats.length>3?plural(g.seats.length,'vote'):list.format(g.seats)+' · '+plural(g.seats.length,'vote')

export function Talks({state,party,offer}:{state:State,party:'ALP'|'COA',offer:(t:Talk)=>void}){
 const [leaving,leave]=useState(false),{groups,budget,left,you,rival,next,nights,plan}=state
 const by=(key?:string)=>groups.find(g=>g.key===key),other=party==='ALP'?'COA':'ALP',last=nights.at(-1),said=last&&by(last.you)!
 const open=groups.filter(g=>!g.fate),closed=groups.filter(g=>g.fate)
 const row=(g:Group)=><li key={g.key} data-fate={g.fate} style={{'--p':official[g.code]??official.OTH} as CSSProperties}>
  <em><Mark code={g.code}/></em><div className="tkWho"><b>{groupName(g)}</b><small>{where(g)}</small></div>
  {g.fate?<span className="tkFate">{g.fate==='you'?'✓ Backs you':g.fate==='rival'?'Backs your rival':'Walked out'}</span>:<span className="tkMood">{mood(g)}</span>}
  {!g.fate&&<p>{g.willing?<>Wants <b>{g.ask}</b>.</>:'They ruled this out before the election.'}{next===g.key&&!plan&&<strong> Your rival sees them tonight.</strong>}</p>}
  {!g.fate&&g.willing&&!plan&&<div className="tkOffers"><button type="button" disabled={g.price>left} onClick={()=>{leave(false);offer([g.key,true])}}>Agree in Full<small>{g.price>left?'Needs '+plural(g.price,'concession'):'Costs '+g.price+' · Certain'}</small></button>
   {g.half&&<button type="button" disabled={g.half.price>left} onClick={()=>{leave(false);offer([g.key,false])}}>Offer Half<small>{g.half.price>left?'Needs '+plural(g.half.price,'concession'):'Costs '+g.half.price+' · '+g.half.chance+'% chance'}</small></button>}</div>}</li>
 return <div className="aSec talks"><span className="aTag">{plan?'How the Talks Went':'Form a Government'}</span><div className="cCard">
  <dl className="tkScore"><div style={{'--p':official[party]} as CSSProperties}><dt>You</dt><dd>{you}</dd></div><div className="tkNeed"><dt>To govern</dt><dd>76</dd></div><div style={{'--p':official[other]} as CSSProperties}><dt>Rival</dt><dd>{rival}</dd></div></dl>
  {!plan&&<><p className="tkLeft"><b>{left} of {budget}</b> concessions left. <span className="tkPips" aria-hidden="true">{Array.from({length:budget},(_,k)=><i key={k} data-on={k<left}/>)}</span></p>
  <p className="tkHow">See one group each night. Your rival does the same after you. Higher Unity gives you more to concede. If a half offer fails, it costs you nothing but they walk out.</p></>}
  {last&&said&&<p className="tkLast" role="status"><b>Night {nights.length}.</b> {last.won?'You signed '+inLine(said)+'.':inLine(said).replace(/^./,c=>c.toUpperCase())+' turned down half and walked out.'} {last.rival?'Your rival signed '+inLine(by(last.rival)!)+'.':plan?'':'Your rival signed nobody.'}</p>}
  {!!open.length&&<ul className="tkList">{open.map(row)}</ul>}
  {!!closed.length&&<ul className="tkList tkClosed">{closed.map(row)}</ul>}
  {!plan&&<div className="tkLeave">{leaving?<><p>Your rival will govern. You can’t undo this.</p><button type="button" onClick={()=>offer(['',false])}>Yes, Go Into Opposition</button><button type="button" onClick={()=>leave(false)}>Keep Talking</button></>:<button type="button" onClick={()=>leave(true)}>Go Into Opposition</button>}</div>}
 </div></div>
}
