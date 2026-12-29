// The border drawer under a card in hand. Tap one to try it on; ones already owned go straight on.
import {useLayoutEffect,useRef,type CSSProperties} from 'react'
import {bordersFor,type BorderKey} from './borders'
import type {Profile} from './profile'
import type {Face} from './TradingCard'
import {animationPace} from '../motion'

export function BorderTray({card,album,trying,tryOn,wear,close,problem}:{card:Face,album:Profile,trying?:BorderKey,tryOn:(key?:BorderKey)=>void,wear:(key:BorderKey)=>void,close:()=>void,problem:string}){
 const tray=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{const p=animationPace();if(p)tray.current!.animate([{transform:'translateY(100%)',opacity:.4},{transform:'none',opacity:1}],{duration:260*p,easing:'cubic-bezier(.2,.88,.28,1)'})},[])
 const options=bordersFor(card.id,album.owned),mine=album.borders.get(card.id),worn=album.finishes.get(card.id)??'std'
 const has=(k:BorderKey)=>k==='std'||!!mine?.has(k)
 const shown=options.find(b=>b.key===(trying??worn))??options[0]
 const short=(shown.price??0)-album.dust,missing=(shown.of??0)-(shown.have??0)
 return <div ref={tray} className="borderTray" role="group" aria-label="Borders">
  <div className="btRow">{options.map(b=><button key={b.key} type="button" className={'btPick b-'+b.key.split(':')[0]} data-grade={card.person.grade} aria-pressed={shown.key===b.key} aria-label={b.name+(has(b.key)?', owned':'')} style={{'--setc':b.colour} as CSSProperties} onClick={()=>has(b.key)?(tryOn(),b.key!==worn&&wear(b.key)):tryOn(b.key)}><i/>{!has(b.key)&&<small>{b.price!.toLocaleString()}</small>}{worn===b.key&&<small>On</small>}{has(b.key)&&worn!==b.key&&<small>Owned</small>}</button>)}</div>
  <div className="btSay" aria-live="polite"><b>{shown.name}</b><span>{problem||(has(shown.key)?'On this card':missing>0?`Find the whole set first · ${shown.have}/${shown.of}`:`You have ${album.dust.toLocaleString()} Dust`)}</span></div>
  <div className="btDo">{!has(shown.key)&&<button type="button" className="btBuy" disabled={short>0||missing>0} onClick={()=>wear(shown.key)}>{missing>0?'Not for Sale Yet':short>0?`Need ${short.toLocaleString()} More Dust`:`Buy for ${shown.price!.toLocaleString()} Dust`}</button>}<button type="button" onClick={close}>Done</button></div>
 </div>
}
