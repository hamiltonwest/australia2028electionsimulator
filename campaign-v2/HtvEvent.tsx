import {nationalDeals} from './nationalPreferences'
import type {Party} from './federalAI'
// H3 · "Preference Deals Close Tonight": the evening of day 8. The player orders their own how-to-vote card
// (the sandbox's Labor card, lifted 1:1) and may strike one preference deal before the cards are printed.
import {useMemo,useState,type CSSProperties} from 'react'
import {HtvCard,type HtvAction} from './HtvCard'
import {htvCardHtml,type Front} from './htvCards'
import {F0,dealOf,dealsFor,groupName,honour,honours,partners,type Deal,type Htv,type Who} from './preferences'
import './htvEvent.css'

type View={share:number,flows:Record<string,number>,changes?:string}
type Props={national?:{party:Party,seats:number},who?:Who,seat:string,colours?:[mine:string,theirs:string],front:Front,defaults:Record<number,number[]>,power:number,unity:number,follow:number,
 preview:(htv:Htv)=>View,commit:(htv:Htv)=>void}

const signed=(n:number)=>(n>=0?'+':'−')+Math.abs(n).toFixed(1)

export function HtvEvent({national,who,seat,colours,front,defaults,power,unity,follow,preview,commit}:Props){
 const options=useMemo(()=>national?nationalDeals(national.party):dealsFor(who),[national,who])
 const me=who?.me??0,order=options.map(([k])=>k),deals=Object.fromEntries(options) as Record<Deal,NonNullable<ReturnType<typeof dealOf>>>,mark=who?{who}:{}
 const [deal,setDeal]=useState<Deal>('open')
 const [o,setO]=useState<number[]>(()=>defaults[me].slice())
 const [drafts,setDrafts]=useState<Partial<Record<Deal,number[]>>>({})
 const orderFor=(d:Deal)=>honour(d,national&&d!==deal?drafts[d]??defaults[me]:o,who)
 const ok=honours(deal,o,who)
 const short=(d:Deal)=>(deals[d].cost??0)>power
 const views=useMemo(()=>Object.fromEntries(options.map(([d])=>[d,preview({...mark,deal:d,o:orderFor(d),follow})])) as Record<Deal,View>,[o,preview,follow,options,deal,drafts])
 const gains=Object.fromEntries(order.map(d=>[d,views[d].share])) as Record<Deal,number>
 // S2: the preference flows a deal changes, against an open ticket.
 const moved=(d:Deal)=>Object.entries(views[d].flows).filter(([n,v])=>Math.abs(v-(views.open.flows[n]??v))>=.005).map(([n,v])=>({n,from:views.open.flows[n]??v,to:v}))
 function pick(d:Deal){
  if(short(d))return
  if(national)setDrafts({...drafts,[deal]:o})
  setO(orderFor(d))
  setDeal(d)
 }
 // Only your own party's card is shown or edited: other parties' cards are theirs to print.
 const html=htvCardHtml(me,{o,f:Math.max(0,F0[me]+follow)},front,{edit:true,edited:o.join()!==honour(deal,defaults[me],who).join(),
  followNote:national?'This sample card sets the order for all 150 divisions.':follow?'Booth coverage '+(follow>0?'+':'−')+Math.abs(Math.round(follow*100))+' points from your standing in each area tonight.':'Your standing tonight sets how many booths you can staff.'})
 function act(a:HtvAction){
  if(a.kind==='move')setO(prev=>{const n=prev.slice();[n[a.k],n[a.k+a.d]]=[n[a.k+a.d],n[a.k]];return n})
  if(a.kind==='reset')setO(honour(deal,defaults[me].slice(),who))
  if(a.kind==='random')setO(prev=>{let n=prev.slice(),tries=0;do{for(let i=n.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[n[i],n[k]]=[n[k],n[i]]}}while((n.join()===prev.join()||!honours(deal,n,who))&&++tries<40);return honours(deal,n,who)?n:prev})
 }
 const d=deals[deal]
 const projected=gains[deal]
 return <div className="htvEvent" role="dialog" aria-modal="true" aria-labelledby="htvHead">
  <div className="htvSheet">
   <div className="htvMast"><span className="htvKick">Evening of day 8 · Early voting opens on day 10</span>
    <h2 id="htvHead">Preference Deals Close Tonight</h2>
     {national?<p>Set the order for all 150 seats using your {seat} card. Local deals take priority. Your rival responds tomorrow.</p>:<p>The printers need {seat}’s how-to-vote cards by morning. Order your card and decide whether to trade preferences.</p>}</div>
   {national?<div className="htvMeter" aria-live="polite">
    <div className="htvMeterHead"><span>Projected House · 76 to govern</span><b>{national.seats} → {projected} seats</b></div>
    <div className="htvMeterBar" aria-hidden="true" style={{background:'var(--line)'}}><i style={{width:projected/1.5+'%',background:me===0?'#c43b40':'#35699e'}}/><s/></div>
    <small>{ok?views[deal].changes:'Restore the agreed order to print this projection.'} Before your rival responds.</small>
   </div>:<div className="htvMeter" aria-live="polite"><div className="htvMeterHead"><span>{seat} after preferences</span><b>{gains.open.toFixed(1)}%{deal!=='open'&&<> → {gains[deal].toFixed(1)}%</>}</b></div>
    <div className="htvMeterBar" aria-hidden="true" style={colours&&{'--alp':colours[0],'--coa':colours[1]} as CSSProperties}><i style={{width:Math.min(gains.open,gains[deal])+'%'}}/><u className={gains[deal]>=gains.open?'up':'down'} style={{left:Math.min(gains.open,gains[deal])+'%',width:Math.abs(gains[deal]-gains.open)+'%'}}/><s/></div>
    <small>At tonight’s first preferences{deal!=='open'?', with the '+d.name:''}. {who?groupName(who.foe)[0].toUpperCase()+groupName(who.foe).slice(1)+(who.foe===2?' answer':' answers'):'The Coalition answers'} tomorrow morning.</small></div>}
   <div className="htvBody">
    <HtvCard className="htvCardHost" html={html} act={act}/>
    <section className="htvDeals" aria-label="Preference Deal">
     <h3>One deal, or none</h3>
     <div role="radiogroup" aria-label="Preference Deal">{order.map(id=>{const x=deals[id],gain=gains[id]-(national?.seats??gains.open)
      return <button key={id} type="button" role="radio" aria-checked={deal===id} className={'htvDeal'+(deal===id?' on':'')} disabled={short(id)} onClick={()=>pick(id)}>
       <span className="htvDealHead"><b>{x.name}</b>{(national||id!=='open')&&<em className={gain>=.05?'up':gain<=-.05?'down':'flat'}>{national?(gain>0?'+':'')+gain+' seat'+(Math.abs(gain)===1?'':'s'):signed(gain)}</em>}</span>
       <span className="htvDealText">{x.blurb}</span>
       {moved(id).map(f=><span key={f.n} className="htvFlow"><b>{f.n} to {who?'You':'Labor'}</b><em className={f.to>=f.from?'up':'down'}>{Math.round(f.from*100)}% → {Math.round(f.to*100)}%<small>{f.to>=f.from?'▲':'▼'} {Math.abs(Math.round(f.to*100)-Math.round(f.from*100))}</small></em><i style={{'--a':Math.round(Math.min(f.from,f.to)*100)+'%','--b':Math.round(Math.max(f.from,f.to)*100)+'%'} as CSSProperties} className={f.to>=f.from?'up':'down'}/></span>)}
       <span className="htvDealCost">{short(id)?'Needs '+x.cost+' Power · you have '+power:x.price}</span>
      </button>})}</div>
     <p className="htvNote">{national?'Seat changes include backlash and compare with tonight’s forecast.':'Each figure is the change after preferences against an open ticket.'}</p>
     {!ok&&<p className="htvWarn" role="alert">{who?deal===order.at(-1)?'Rank '+groupName(partners(who).cross)+' above '+groupName(partners(who).friend):'Number your partner 2nd':deal==='onenation'?'Rank One Nation above the Greens':'Number your partner 2nd'} to keep the {d.name.toLowerCase()}.</p>}
     <button type="button" className="htvPrint" disabled={!ok} onClick={()=>commit({...mark,o,deal,follow})}>Print the cards{d.unity?` · Unity ${unity+d.unity}%`:''} →</button>
    </section>
   </div>
  </div>
 </div>
}
