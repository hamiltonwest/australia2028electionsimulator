import {useId} from 'react'
import {labels,band,type Attributes} from './attributes'
import {income,type Treasury} from './politicalPower'
import './resources.css'

export {trial,trialPrefix} from './beta'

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
   <small>Campaign beta</small>
   <h3>{names.unity} · {tracks.unity}% · {band(tracks.unity)}</h3>
   How well your team works together. At 75% or above, earn 1 extra PP each morning. Draws one Crew card at 1–33%, two at 34–66% and three from 67%. A pinned Crew card uses a slot. From 75%, trade 20 Unity for {tracks.scope==='local'?'a replacement crew':'interstate travel cover'} in Decisions.
   <h3>{names.support} · {tracks.support}% · {band(tracks.support)}</h3>
   How willing people are to listen. Draws one Diary card at 1–33%, two at 34–66% and three from 67%. A pinned Diary card uses a slot. At 75% or more, spend 20 points for {tracks.scope==='local'?'a Listening session':'a Community forum'}. Vote estimates remain separate.
   <p>You always draw three Venues. Special rules · Recovery actions 1–33% · Low 1–30% · Steady 31–74% · High 75–100%</p>
   <h3>Political Power · {pp.balance} / 100</h3>
   {done?'Campaign complete.':<>At current Unity, next income is +{credited} PP{gain>credited?' ('+(gain-credited)+' over cap)':''}.</>}
   {tracks.scope==='local'?' Redraw once a turn for 10 PP. Press replies can earn up to 20 PP.':' Campaign funds pay for visits separately. Use Decisions to organise a summit or extend a visit.'}
   <p>Last transaction · Turn {pp.entries.at(-1)!.turn} · {pp.entries.at(-1)!.source} · {pp.entries.at(-1)!.change} PP</p>
  </section>
 </>
}
