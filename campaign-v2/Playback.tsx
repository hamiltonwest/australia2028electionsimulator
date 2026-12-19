import {useState} from 'react'
import {speeds,speedKey,speedPref,type Speed} from './motion'
import {playCue,saveSoundPref,soundPref} from './sound'

export function usePlayback(settled:boolean){
 const [speed,change]=useState(speedPref)
 const [soundOn,setSound]=useState(soundPref)
 const [skipped,skip]=useState(settled)
 const [run,restart]=useState(0)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const pace=reduced?0:speeds[speed]
 const factor=skipped?0:pace
 const controls=<div className="footerControls">
  <label>Speed<select aria-label="Playback speed" disabled={reduced} value={reduced?'Instant':speed} onChange={e=>{
   const value=e.target.value as Speed
   change(value)
   skip(true)
   try{localStorage.setItem(speedKey,value)}catch{}
  }}>{Object.keys(speeds).map(k=><option key={k}>{k}</option>)}</select></label>
  <button type="button" className="soundToggle" aria-pressed={soundOn} onClick={()=>{
    setSound(!soundOn);saveSoundPref(!soundOn)
    if(!soundOn)playCue('card-2',true)
  }}>Sound {soundOn?'on':'off'}</button>
  {pace>0&&<button className="revealControl" type="button" onClick={()=>{
    if(factor)skip(true)
    else{restart(n=>n+1);skip(false)}
  }}>{factor?'Skip':'Replay'}</button>}
 </div>
 return {factor,controls,run,skip,soundOn}
}
