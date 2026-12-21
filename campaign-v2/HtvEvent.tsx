// H3 · "Preference deals close tonight": the evening of day 8. The player orders their own how-to-vote card
// (the sandbox's Labor card, lifted 1:1) and may strike one preference deal before the cards are printed.
import {useMemo,useState} from 'react'
import {HtvCard,type HtvAction} from './HtvCard'
import {htvCardHtml,type Front} from './htvCards'
import {F0,deals,honour,honours,type Deal,type Htv} from './preferences'
import './htvEvent.css'

type Props={seat:string,front:Front,defaults:Record<number,number[]>,power:number,unity:number,follow:number,
 preview:(htv:Htv)=>number,commit:(htv:Htv)=>void}

const order:Deal[]=['open','greens','independent','onenation']
const signed=(n:number)=>(n>=0?'+':'−')+Math.abs(n).toFixed(1)

export function HtvEvent({seat,front,defaults,power,unity,follow,preview,commit}:Props){
 const [deal,setDeal]=useState<Deal>('open')
 const [o,setO]=useState<number[]>(()=>defaults[0].slice())
 const ok=honours(deal,o)
 const short=(d:Deal)=>(deals[d].cost??0)>power
 const gains=useMemo(()=>Object.fromEntries(order.map(d=>[d,preview({deal:d,o:honour(d,o),follow})])),[o,preview,follow])
 function pick(d:Deal){if(short(d))return;setDeal(d);setO(prev=>honour(d,prev))}
 // Only your own party's card is shown or edited: other parties' cards are theirs to print.
 const html=htvCardHtml(0,{o,f:Math.max(0,F0[0]+follow)},front,{edit:true,edited:o.join()!==defaults[0].join(),
  followNote:follow?'Booth coverage '+(follow>0?'+':'−')+Math.abs(Math.round(follow*100))+' points from your standing in each area tonight.':'Your standing tonight sets how many booths you can staff.'})
 function act(a:HtvAction){
  if(a.kind==='move')setO(prev=>{const n=prev.slice();[n[a.k],n[a.k+a.d]]=[n[a.k+a.d],n[a.k]];return n})
  if(a.kind==='reset')setO(honour(deal,defaults[0].slice()))
  if(a.kind==='random')setO(prev=>{let n=prev.slice(),tries=0;do{for(let i=n.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[n[i],n[k]]=[n[k],n[i]]}}while((n.join()===prev.join()||!honours(deal,n))&&++tries<40);return honours(deal,n)?n:prev})
 }
 const d=deals[deal]
 return <div className="htvEvent" role="dialog" aria-modal="true" aria-labelledby="htvHead">
  <div className="htvSheet">
   <div className="htvMast"><span className="htvKick">Evening of day 8 · Early voting opens on day 10</span>
    <h2 id="htvHead">Preference deals close tonight</h2>
    <p>The printers need {seat}’s how-to-vote cards by morning. Order your card and decide whether to trade preferences.</p></div>
   <div className="htvBody">
    <HtvCard className="htvCardHost" html={html} act={act}/>
    <section className="htvDeals" aria-label="Preference deal">
     <h3>One deal, or none</h3>
     <div role="radiogroup" aria-label="Preference deal">{order.map(id=>{const x=deals[id],gain=gains[id]-gains.open
      return <button key={id} type="button" role="radio" aria-checked={deal===id} className={'htvDeal'+(deal===id?' on':'')} disabled={short(id)} onClick={()=>pick(id)}>
       <span className="htvDealHead"><b>{x.name}</b>{id!=='open'&&<em className={gain>=.05?'up':gain<=-.05?'down':'flat'}>{signed(gain)}</em>}</span>
       <span className="htvDealText">{x.blurb}</span>
       <span className="htvDealCost">{short(id)?'Needs '+x.cost+' Power · you have '+power:x.price}</span>
      </button>})}</div>
     <p className="htvNote">Change after preferences at today’s first preferences, against an open ticket. The Coalition answers tomorrow morning.</p>
     {!ok&&<p className="htvWarn" role="alert">{deal==='onenation'?'Rank One Nation above the Greens':'Number your partner 2nd'} to keep the {d.name.toLowerCase()}.</p>}
     <button type="button" className="htvPrint" disabled={!ok} onClick={()=>commit({o,deal,follow})}>Print the cards{d.unity?` · Unity ${unity+d.unity}%`:''} →</button>
    </section>
   </div>
  </div>
 </div>
}
