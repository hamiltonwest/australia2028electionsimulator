import {useId} from 'react'
import {labels,band,type Attributes} from './attributes'
import {income,type Treasury} from './politicalPower'
import './resources.css'

export const trial=new URLSearchParams(location.search).get('effects')==='1'
export const trialPrefix=trial?'effects1_':''

export function Resources({tracks,pp,done}:{tracks:Attributes,pp:Treasury,done:boolean}){
 const id=useId(),names=labels[tracks.scope]
 const gain=income(pp,tracks),credited=Math.min(100-pp.balance,gain)
 return <>
  <button type="button" className="resourceRail" popoverTarget={id} aria-label="Campaign resources and rules">
   <span>Unity <b>{tracks.unity}%</b></span>
   <span>{tracks.scope==='local'?'Support':'Confidence'} <b>{tracks.support}%</b></span>
   <span>PP <b>{pp.balance}</b></span>
  </button>
  <section className="resourceInfo" popover="auto" id={id} aria-label="Campaign resources">
   <button type="button" popoverTarget={id} popoverTargetAction="hide">Close</button>
   <small>Phase A · Playtest</small>
   <h3>{names.unity} · {tracks.unity}% · {band(tracks.unity)}</h3>
   How well your team works together. At 75% or above, earn 1 extra PP each morning. Crew limits are still in development.
   <h3>{names.support} · {tracks.support}% · {band(tracks.support)}</h3>
   How willing people are to listen. The election forecast tracks voting intentions separately.
   <p>Low 1–30% · Steady 31–74% · High 75–100%</p>
   <h3>Political Power · {pp.balance} / 100</h3>
   {done?'Campaign complete.':<>At current Unity, next income is +{credited} PP{gain>credited?' ('+(gain-credited)+' over cap)':''}.</>}
   {tracks.scope==='local'?' Redraw once a turn for 10 PP. Press replies can earn up to 20 PP.':' Campaign funds pay for visits separately. National decisions are in development.'}
   <p>Last transaction · Turn {pp.entries.at(-1)!.turn} · {pp.entries.at(-1)!.source} · {pp.entries.at(-1)!.change} PP</p>
  </section>
 </>
}
