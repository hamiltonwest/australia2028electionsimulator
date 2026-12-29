import {useEffect,useRef,type CSSProperties} from 'react'
import {legendKinds,pieceOf,type Legend} from './legends'
import './legend.css'

const at='../assets/legends/'
/** Where the number is printed on the front, as a share of the card. The others carry it on the back. */
const front:Record<string,[top:number,colour?:string]>={hawke:[77.4],rudd:[39.9],abbott:[95.7],steps:[95.8,'#f2d891'],palace:[95.8,'#f2d891']}
/** A Vault Legend lying flat, with the player's own number. */
export function LegendCard({legend,number,open}:{legend:Legend,number:number,open?:()=>void}){
 const spot=front[legend.key],face=<>
  <img src={at+legend.key+(pieceOf(legend.key,number)??'')+'-flat.webp'} alt="" loading="lazy" draggable={false}/>
  {spot&&<b style={{top:spot[0]+'%',color:spot[1]}} className={spot[1]?undefined:'foil'}>{String(number).padStart(2,'0')}/{legend.run}</b>}<i/></>
 const label=legend.name+' · Vault Legend · '+legendKinds[legend.kind].name+' · Number '+number+' of '+legend.run
 return open?<button type="button" className={'legendCard k-'+legend.kind} aria-label={label+'. Pick up'} onClick={open}>{face}</button>:<span className={'legendCard k-'+legend.kind} role="img" aria-label={label}>{face}</span>
}
/** The card in hand: tilt it, spin it, flip it. */
export function LegendViewer({legend,number,close}:{legend:Legend,number:number,close:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  if(!dialog.current?.open)dialog.current?.showModal()
  const heard=(e:MessageEvent)=>{if(e.origin===location.origin&&e.data==='legend-close')dialog.current?.close()}
  window.addEventListener('message',heard)
  return ()=>window.removeEventListener('message',heard)
 },[])
 return <dialog ref={dialog} className="legendViewer" aria-label={legend.name+', Vault Legend'} onClose={close} style={{'--glow':legend.kind==='spill'?'#c9973a':'#6d5a34'} as CSSProperties}>
  <iframe src={at+'view.html#'+legend.key+'/'+number} title={legend.name+'. Drag to spin the card, tap to flip it'}/>
  <p>{legendKinds[legend.kind].name} · {number} of {legend.run}<small>Drag to spin. Tap to flip.</small></p>
  <button type="button" onClick={()=>dialog.current?.close()} aria-label="Put the card back">×</button>
 </dialog>
}
