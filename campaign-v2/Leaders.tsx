import {useState} from 'react'
import {leaders,type Leader} from './calendar'
import {effects} from './cardRun'
import {nominees,localTraits,type Nominee} from './nominees'
import '../assets/css/campaign.css?card-front'

export const slot=(id?:Leader,nominee?:Nominee)=>id?'campaign_v2_dickson_5_'+nominee+'_'+id:'campaign_v2_dickson_cards_3'
function status(id?:Leader,nominee?:Nominee){
 try{
  const data=localStorage.getItem(slot(id,nominee))
  if(!data)return 'Start campaign'
  const last=JSON.parse(data)
  const n=last.orders.length
  return n===(id?20:10)?'View result':'Resume · Turn '+(n+1)
 }catch{return 'Open campaign'}
}

function Card({id,party,choose,label}:{id:Nominee,party?:Leader,choose:()=>void,label:string}){
 const person=nominees[id]
 const l=party&&leaders[party]
 const [good,bonus,bad,cost]=party&&l?[l.strength,effects[party][0],l.liability,effects[party][1]]:localTraits[id]
 return <div className="cardSlot">
 <button className={'cmp-ltile tcard r-'+person.grade} data-leader={party} data-nominee={party?undefined:id} onClick={choose}>
 <span className="tc-3d"><span className="tc-flip"><span className="tc-face tc-front">
 <span className="tc-top"><b className="lt-name">{person.name}</b><img className="crest" src="../assets/img/logos/alp.png" alt=""/></span>
 <span className="tc-art"><img className="lt-ph" src={'../'+person.art.src} alt="" style={{objectPosition:person.art.pos}}/>
 <i className="tc-holo"/><span className="lt-badge ch">{party?'Party leader':'Candidate'}</span></span>
 <span className="tc-type">Labor <small>{party?'Party-wide':'Dickson · QLD'}</small></span>
 <span className="tc-moves">
 <span className="pk good"><b>+ {good}</b><br/>{bonus}</span>
 <span className="pk bad"><b>− {bad}</b><br/>{cost}</span>
 </span>
 <span className="tc-foot"><span>{person.number?'No. '+String(person.number).padStart(3,'0')+'/'+person.total:'Local edition'}</span>
 <span className="tc-rar">{person.grade==='A'?'Holo Rare':person.grade==='B'?'Gold':'Unnumbered'}</span></span>
 </span></span></span>
 <span className="selectRole">{label} →</span></button>
 <details><summary>Photo credit</summary>{person.art.credit}</details>
 </div>
}

export function Leaders({open,back}:{open:(id:Leader|'old',nominee?:Nominee)=>void,back:()=>void}){
 const [candidate,setCandidate]=useState<Nominee>()
 return <div className="leadPick cmp">
 <small>Dickson · Labor · 20 turns · {candidate?'2':'1'} of 2</small>
 <h1>{candidate?'Choose your party leader':'Choose your local candidate'}</h1>
 {candidate?<div className="shortlist"><button onClick={()=>setCandidate(undefined)}>‹ Change candidate</button>
 <div><b>{nominees[candidate].name} · Dickson</b><br/>{localTraits[candidate][1]} {localTraits[candidate][3]}</div></div>:
 <p>Defend Dickson in a fictional 2028 election. Ali France is the sitting member. The other cards let you try an alternative Labor nomination.</p>}
 {candidate&&<p>Only the chosen leader adds party effects. Choosing your nominee again combines both roles. Each pairing saves separately.</p>}
 <div className={'leaders'+(candidate?'':' nominees')}>
 {candidate?(Object.keys(leaders) as Leader[]).map(id=>
 <Card key={'party'+id} id={id} party={id} choose={()=>open(id,candidate)} label={status(id,candidate)}/>):
 (Object.keys(nominees) as Nominee[]).map(id=>
 <Card key={id} id={id} choose={()=>{setCandidate(id);window.scrollTo(0,0)}} label="Choose candidate"/>)}
 </div>
 <div className="archive"><button onClick={back}>‹ Electorate explorer</button><button data-classic onClick={()=>open('old')}>10-turn version · {status()}</button></div>
 </div>
}
