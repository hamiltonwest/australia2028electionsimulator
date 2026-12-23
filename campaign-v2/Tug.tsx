import type {CSSProperties} from 'react'
import {Mark} from './Mark'
import {official} from './partyColours'
import {Ticker} from './Ticker'
import {sliceName,type Poll,type Slice} from './VotePie'

/** Left to right as the House sits: Labor, then everyone in the middle, then the Coalition's side. */
const rank=(p:string)=>p==='ALP'?0:p==='ON'?1:['COA','LIB','NAT','LNP','CLP'].includes(p)?3:2
/** One brass-framed bar for the vote, with a pin at the winning line, and the House race underneath. */
export function Tug({poll,note,behind,house,twice}:{twice?:boolean,poll:Poll,note?:string,behind?:boolean,house?:Slice[]}){
 const sum=poll.slices.reduce((a,s)=>a+s.value,0)||1,race=poll.slices.length===2||poll.id==='house'
 const parts=poll.id==='house'?[...poll.slices].sort((a,b)=>rank(a.party)-rank(b.party)):race?poll.slices:[...poll.slices].sort((a,b)=>b.value-a.value)
 const seats=house&&[...house].sort((a,b)=>rank(a.party)-rank(b.party)),of=(p:string)=>house?.find(s=>s.party===p)?.value??0
 return <span className="tug" data-race={race||undefined}>
  <small className="tugLabel">{poll.label}</small>
  <span className="tugBar">{parts.map((s,k)=>{const share=s.value/sum
   return <span key={race?k:s.party} className={share<.1?'slim':share<.19?'tiny':undefined} title={sliceName(s.party)} style={{'--p':official[s.party==='COA'?'LIB':s.party]??official.OTH,flexGrow:share} as CSSProperties}>
    {s.party!=='OTH'&&<em><Mark code={s.party==='COA'?'LIB':s.party}/></em>}<b><Ticker value={s.value} digits={race?poll.digits:0}/></b></span>})}{race&&<u/>}</span>
  <span className="tugLow">{note?<span className={'scoreNote'+(behind?' behind':'')+(twice?' twice':'')}>{note}</span>:null}{poll.id==='house'&&<span className="tugGoal">76 of 150 to Govern</span>}
   {seats&&<span className="tugHouse"><b className="a">{of('ALP')}</b><span className="tugSeats">{seats.map(s=><i key={s.party} style={{flexGrow:s.value,background:official[s.party==='COA'?'LIB':s.party]}}/>)}<u/></span><b className="c">{of('COA')}</b></span>}</span>
 </span>
}
