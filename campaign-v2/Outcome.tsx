import {solid} from './partyColours'
import {trial} from './beta'
import type {CSSProperties,ReactNode} from 'react'

// Red and blue stay reserved for the parties. Everyone else gets the colour the map uses.
const codes:Record<string,string>={Labor:'ALP',Coalition:'COA',Greens:'GRN',Independents:'IND',Independent:'IND','One Nation':'ON'}
const partyColour:Record<string,string>={Labor:'#b03445',Coalition:'#245789',Greens:'#347852',Independents:'#887043',Independent:'#887043'}
export type Share={name:string,value:number,text:string}
/** A ranked list where the bar length carries the number beside it. */
export function Shares({rows,of,mark}:{rows:Share[],of:number,mark?:{at:number,label:string}}){
 return <div className="shares">
  {rows.map((r,i)=><div key={r.name}><span>{r.name}</span>
   <i aria-hidden="true"><u style={{'--share':Math.min(1,r.value/of),'--n':i,background:trial?solid(codes[r.name]??'OTH'):partyColour[r.name]??'#684e85'} as CSSProperties}/>
    {mark&&<s style={{left:mark.at/of*100+'%'}}/>}</i><b>{r.text}</b></div>)}
  {mark&&<small>{mark.label}</small>}
 </div>
}
/** Election night, beside the map. */
export function Outcome({kicker,title,line,won,children,actions}:{kicker:string,title:string,line:ReactNode,won:boolean,children:ReactNode,actions:ReactNode}){
 return <section className="deskOutcome"><div className={'outcome'+(won?' won':'')}>
  <div className="outcomeHead"><small>{kicker}</small><h1>{title}</h1><p>{line}</p></div>
  <div className="outcomeBody">{children}</div>
  <div className="outcomeActions">{actions}</div></div></section>
}
