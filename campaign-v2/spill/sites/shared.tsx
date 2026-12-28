// What every website on the laptop shares.
import type {CSSProperties,ReactNode} from 'react'
import {costOf,sideOf,type Act,type Room} from '../../partyRoom'
import {when} from '../../partyRoomParts'
import type {Colleague} from '../../partyRoster'
import {people,type Person} from '../mails'
import type {App} from '../Laptop'
export type Props={r:Room,/** The room as each day began. */history:Room[],act:(a:Act)=>void,call:(id:string)=>void,now:number,/** The page that's open, as in the address bar. */at:string,go:(page:string)=>void,open:(app:App,page?:string)=>void}
export const cap=(s:string)=>s[0].toUpperCase()+s.slice(1)
export const stands={confirmed:'Said yes',leaning:'Leaning to you',open:'Undecided',rival:'With the leader'}
export const mine=(r:Room,ms:Colleague[])=>ms.filter(m=>['confirmed','leaning'].includes(sideOf(r,m.id))).length
export const price=(r:Room,a:Act)=>{const c=costOf(r,a);return [c.time&&c.time+' time',c.capital&&c.capital+' capital'].filter(Boolean) as string[]}
export const dayName=(r:Room,round:number)=>cap(when({...r,round}))
export const many=(n:number,a:string,b=a+'s')=>n+' '+(n===1?a:b)
export const css=(o:Record<string,string|number>)=>o as CSSProperties
export const Dot=({r,who}:{r:Room,who:Person})=>{const [name,,ink]=people(r)[who];return <i className="st-dot" style={{background:ink}} title={name} aria-hidden="true">{name.split(' ').map(w=>w[0]).slice(0,2).join('')}</i>}
export const Ico=({d}:{d:string})=><svg className="st-ico" viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>
export const Stand=({r,m}:{r:Room,m:Colleague})=><em className="st-stand" data-side={sideOf(r,m.id)}>{stands[sideOf(r,m.id)]}</em>
/** A row of choices, one of them on. */
export const Chips=<T extends string>({all,on,pick,label}:{all:readonly (readonly [T,ReactNode])[],on:T,pick:(t:T)=>void,label:string})=><div className="st-chips" role="group" aria-label={label}>{all.map(([k,t])=><button key={k} aria-pressed={on===k} onClick={()=>pick(k)}>{t}</button>)}</div>
