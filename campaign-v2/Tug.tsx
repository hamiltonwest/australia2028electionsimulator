import type {CSSProperties} from 'react'
import {Mark} from './Mark'
import {solid} from './partyColours'
import {Ticker} from './Ticker'
import {sliceName,type Slice} from './VotePie'

/** The House as one bar, seated left to right: Labor, everyone in the middle, then the Coalition. `OPEN` seats are still being counted. */
export function HouseBar({house,note,behind}:{house:Slice[],note:string,behind?:boolean}){
 const sum=house.reduce((a,s)=>a+s.value,0)||1,open=house.find(s=>s.party==='OPEN')?.value??0,need=Math.floor(sum/2)+1
 return <span className="tug">
  <small className="tugLabel">House</small>
  <span className="tugBar">{house.filter(s=>s.value>0).map(s=>{const share=s.value/sum,code=s.party==='COA'?'LIB':s.party
   return <span key={s.party} data-party={s.party} className={share<.045?'none':share<.1?'slim':share<.19?'tiny':undefined} title={s.party==='OPEN'?'Still counting':sliceName(s.party)+' '+s.value} style={{'--p':s.party==='OPEN'?'#2c261c':solid(code),flexGrow:share} as CSSProperties}>
    {s.party!=='OPEN'&&<>{s.party!=='OTH'&&<em><Mark code={code}/></em>}<b><Ticker value={s.value}/></b></>}</span>})}<u style={{left:(need-.5)/sum*100+'%'}}/></span>
  <span className="tugLow"><span className={'scoreNote'+(behind?' behind':'')}>{note}</span><span className="statName">House of Representatives</span><span className="statName">{open?(sum-open)+' of '+sum+' declared':need+' to Govern'}</span></span>
 </span>
}
