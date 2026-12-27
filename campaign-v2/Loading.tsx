// Covers the board while its map is drawn, then lifts to show the cards being dealt.
import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {loadShapes} from './Build'
import {Emblem} from './Emblem'
import {mapStages,onMapStage,type Stage} from './mapReady'
import {animationPace} from './motion'
import {DAYS} from './days'
import './loading.css'

const tips=['Far areas cost 1 stamina to reach.','Playing the same Diary card two days running earns less.','Early voting opens on Tuesday 18 April.','Meeting your rival at their stop clears the pressure they left.','Political Power stops at 100, so spend some at the office.']
type Props={kind:'local'|'national',title:string,line:string,seat?:string,done:()=>void}
export function Loading({kind,title,line,seat,done}:Props){
 const [stages,setStages]=useState(0),[leaving,leave]=useState(false),[tip]=useState(()=>tips[Math.floor(Math.random()*tips.length)]),[shape,setShape]=useState<{d:string,box:[number,number,number,number]}[]>([])
 const over=useRef(done);over.current=done
 const need:Stage[]=kind==='local'?['outline','seats','data','streets']:['outline','seats']
 // The deal waits behind the screen and plays as it lifts.
 useLayoutEffect(()=>{
  if(leaving)return
  const held=new Set<Animation>()
  const hold=()=>{for(const a of document.getAnimations()){const t=(a.effect as KeyframeEffect|null)?.target;if(t?.classList.contains('handSlot')&&!held.has(a)&&a.playState!=='finished'){a.pause();held.add(a)}}}
  hold();let frame=requestAnimationFrame(function again(){hold();frame=requestAnimationFrame(again)})
  return ()=>{cancelAnimationFrame(frame);held.forEach(a=>a.play())}
 },[leaving])
 useEffect(()=>{
  let gone=false
  loadShapes().then(list=>{if(!gone)setShape(seat?list.filter(s=>s.name===seat):list.map(s=>({d:s.far,box:s.box})))}).catch(()=>{})
  const pace=animationPace(),began=performance.now()
  let timer=0
  const look=()=>{
   if(gone)return
   const have=need.filter(s=>mapStages().has(s)).length,geo=document.querySelector<HTMLElement>('.geo')
   setStages(have)
   // A map that is folded away on a phone, or a finished campaign, has nothing to wait for.
   const nothing=!geo||mapStages().has('outline')&&geo.clientHeight<60,waited=performance.now()-began
   if((have===need.length||nothing)&&waited>=900*pace||waited>8000){gone=true;leave(true);timer=window.setTimeout(()=>over.current(),pace?420:0);return}
   timer=window.setTimeout(look,80)
  }
  look();const off=onMapStage(()=>setStages(need.filter(s=>mapStages().has(s)).length))
  return ()=>{gone=true;clearTimeout(timer);off()}
 },[])
 const share=leaving?1:.12+.88*stages/need.length,lit=Math.round(DAYS*share)
 const box=shape.reduce((b,s)=>[Math.min(b[0],s.box[0]),Math.min(b[1],s.box[1]),Math.max(b[2],s.box[2]),Math.max(b[3],s.box[3])],[1e9,1e9,-1e9,-1e9]),pad=Math.max(box[2]-box[0],box[3]-box[1])*.06
 const status=leaving||stages>=need.length?'Dealing Your Cards':stages<1?'Opening the Map':stages<2?'Colouring 150 Seats':kind==='local'?'Drawing the Streets of '+title:'Placing the Roads'
 return <div className={'loadScreen'+(leaving?' lift':'')} role="status" aria-label={'Loading '+title}>
  <div className="lsBrand" aria-hidden="true"><Emblem/><b>Campaign ’28</b></div>
  <div className={'lsMap '+kind} aria-hidden="true">{shape.length>0&&<svg style={{'--w':pad*(kind==='local'?.15:.05)} as CSSProperties} viewBox={[box[0]-pad,box[1]-pad,box[2]-box[0]+pad*2,box[3]-box[1]+pad*2].map(n=>n.toFixed(2)).join(' ')}>{shape.map((s,i)=><path key={i} d={s.d} pathLength={1}/>)}</svg>}</div>
  <h1>{title}</h1><p className="lsLine">{line}</p>
  <div className="lsTrack" aria-hidden="true">{Array.from({length:DAYS},(_,i)=><i key={i} data-on={i<lit||undefined} style={{transitionDelay:i%6*28+'ms'}}/>)}</div>
  <p className="lsStatus" key={status}>{status}…</p>
  <p className="lsTip"><b>Tip</b>{tip}</p>
 </div>
}
