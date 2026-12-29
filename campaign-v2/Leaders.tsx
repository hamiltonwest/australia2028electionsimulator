import {countdown,daily,DAYS,runLength} from './days'
import {trial,trialPrefix} from './beta'
import {ModIcon,mods} from './Mod'
import {parties} from './service'
import {betaScenarios,house,scenarios,standardScenarios,type Scenario} from './house'
import {d} from './Local'
import {homes,seatNames,eligible,incumbent,progress,type SeatName} from './progress'
import {useState} from 'react'
import {leaders,originalLeaders,type Leader} from './calendar'
import {candidatePair,leaderPair} from './cardRun'
import {hurts} from './leaderTraits'
import {careerOf,FrontStats,Perk,StateTag} from './collection/Career'
import {nominees,type Nominee} from './nominees'
import '../assets/css/campaign.css?card-front'

export const slot=(id?:Leader,nominee?:Nominee,seat?:SeatName,scenario:Scenario='tight')=>id?trialPrefix+'campaign_v2_7_'+scenario+'_'+seat+'_'+nominee+'_'+id:trialPrefix+'campaign_v2_dickson_cards_3'
function status(id?:Leader,nominee?:Nominee,seat?:SeatName,scenario?:Scenario){
 try{
  const data=localStorage.getItem(slot(id,nominee,seat,scenario))
  if(!data)return 'Start Campaign'
  const last=JSON.parse(data)
  const n=last.orders.length
  return n===(id?DAYS:10)?'View Result':'Resume · '+(id&&daily?countdown(n+1):'Turn '+(n+1))
 }catch{return 'Open campaign'}
}

function Card({id,seat,party,choose,label}:{seat:SeatName,id:Nominee,party?:Leader,choose:()=>void,label:string}){
 const person=nominees[id]
 const l=party&&leaders[party]
 const [good,bonus,bad,cost]=party&&l?leaderPair(party,trial):candidatePair(id,trial)
 return <Portrait person={person} party={party} candidate={party?undefined:id} choose={choose} label={label}
  badge={party?'Party Leader':'Candidate'} caption={party?'Party-Wide':seat} traits={[good,bonus,bad,trial&&!party&&id==='ali_france'?'Media checks lose 10 points, reduced to 5 at 30% Support or less.':cost]}/>
}

function modifierText(text:string){
 // Success checks use the risk icon. Their points are not vote margins.
 if(trial&&/check/i.test(text))return <><ModIcon of="risk"/>{text}</>
 return mods(text)
}

const rarity=(grade:string)=>({V:'Vault Legend',P:'Prism',A:'Holo Rare',B:'Gold',C:'Silver',D:'Bronze',E:'Common'} as Record<string,string>)[grade]??'Unnumbered'
const partyCard:Record<string,[string,string|undefined]>={...Object.fromEntries(Object.entries(parties).map(([k,v])=>[k,[v[2],v[3]]])),DEM:['#b88200','dem']}
const nationals=new Set(['John McEwen','Doug Anthony','Tim Fischer','Joh Bjelke-Petersen'])
export function Portrait({interaction,person,party,candidate,choose,label,badge,caption,traits,coalition=false,team,art,service,code:given}:{
 interaction?:{style:React.CSSProperties,classes:string,label:string,back?:React.ReactNode,reverse:boolean,events:React.HTMLAttributes<HTMLButtonElement>},
 person:{name:string,grade:string,party:string,number:number,total:number,art:{src:string,pos:string,credit:string}},
 party?:Leader,candidate?:Nominee,choose:(e?:React.MouseEvent<HTMLButtonElement>)=>void,label:string,badge:string,caption:string,traits:string[],coalition?:boolean,team?:string,art?:React.ReactNode,service?:[number,number],code?:string}){
 const [good,bonus,bad,cost]=traits
 // Beta: every card wears its own party's colour and crest, as in the original campaign.
 const code=trial?(given??(person.party==='LNP'?'LIB':person.party==='ONP'?'ON':person.party)):''
 const nat=trial&&(code==='NAT'||nationals.has(person.name)),pc=trial?(nat?'#006946':partyCard[code]?.[0]??'#9e263b'):undefined,logo=nat?'nat':partyCard[code]?.[1]
 const partyLabel=trial?(nat?'Nationals':code==='DEM'?'Democrats':code==='KAP'?'Katter’s Party':coalition?'Coalition':parties[code]?.[0]??'Labor'):undefined
 const shownTeam=trial&&team==='Katter’s Australian'?'Katter’s Party':team
 return <div className="cardSlot">
 <button {...interaction?.events} aria-label={interaction?.label} className={'cmp-ltile tcard r-'+person.grade+(interaction?.classes??'')} data-leader={party} data-nominee={candidate} onClick={choose} style={{...interaction?.style,...(trial?{'--nl':Math.max(14,person.name.length)}:{}),...(pc?{'--pc':pc}:{})} as React.CSSProperties}>
 <span className="tc-3d"><span className="tc-flip"><span className={"tc-face tc-front"+(trial?" cr":"")} aria-hidden={interaction?.reverse}>
 {interaction&&<i className="tc-shine" aria-hidden="true"/>}
 <span className="tc-top"><b className="lt-name">{person.name}</b>{trial&&!candidate&&<StateTag name={person.name}/>}{trial?<span className="tc-pcrest">{logo?<img className={'tc-logo'+(nat?' nat':code==='KAP'?' kap':code==='DEM'?' dem':'')} src={'../assets/img/logos/'+logo+'.png'} alt=""/>:<span className="tc-oth-crest">{parties[code]?.[1]??code??'IND'}</span>}</span>:
 team&&!coalition&&team!=='Labor'?<b className="teamMark">{team}</b>:person.grade==='V'?<b>{person.party}</b>:<img className="crest" src={'../assets/img/logos/'+(coalition?'lnp':'alp')+'.png'} alt=""/>}</span>
 <span className={'tc-art'+(art?' cork':'')}>{art??<img className="lt-ph" src={'../'+person.art.src} alt="" style={{objectPosition:person.art.pos}}/>}
 <i className="tc-holo"/>{trial&&<i className="tc-glare" aria-hidden="true"/>}{!trial&&<span className="lt-badge ch">{badge}</span>}</span>
 {trial?<><FrontStats name={person.name}/>
 <span className="cr-perks"><Perk good={!hurts(good)} name={good} text={bonus}/><Perk good={false} name={bad} text={cost}/></span>
 <span className="tc-foot"><span>{badge==='Former Member'?(['Tasmania','South Australia'].includes(caption)?'Former Senator for ':'Former Member for ')+caption:candidate||badge==='Candidate'||badge==='Sitting Member'?(badge==='Sitting Member'?'Member for ':'Candidate for ')+caption:careerOf(person.name)?.role??badge}</span>
 <span className="tc-rar">{rarity(person.grade)}</span></span></>:<>
 <span className="tc-type">{shownTeam??partyLabel??(person.grade==='V'?'Vault guest':coalition?'Coalition':'Labor')} <small>{caption}</small></span>
 <span className="tc-moves">
 <span className="pk good"><b>+ {good}</b><br/>{modifierText(bonus)}</span>
 <span className="pk bad"><b>− {bad}</b><br/>{modifierText(cost)}</span>
 </span>
 <span className="tc-foot"><span>{service?'Elected '+service[0]:person.number?'No. '+String(person.number).padStart(3,'0')+'/'+person.total:caption==='National'?'National edition':'Local edition'}</span>
 <span className="tc-rar">{rarity(person.grade)}</span></span></>}
 </span>{interaction?.back}</span></span>
 {service&&service[1]>=10&&<span className="tc-stars" aria-label={Math.floor(service[1]/10)+(service[1]>=20?' service stars':' service star')}>{Array.from({length:Math.floor(service[1]/10)},(_,k)=><i key={k}/>)}</span>}
 <span className="selectRole">{label} →</span></button>
 {!trial&&<details><summary>Photo Credit</summary>{person.art.credit}</details>}
 </div>
}

export function Leaders({scenario,setScenario,seat,change,open,back}:{scenario:Scenario,setScenario:(s:Scenario)=>void,seat:SeatName,change:(s:SeatName)=>void,open:(id:Leader|'old',nominee?:Nominee)=>void,back:()=>void}){
 const [candidate,setCandidate]=useState<Nominee>()
 const p=progress(localStorage)
 const start=house(d,window.ENGINE.count,seat,0,undefined,scenario)
 const members=(Object.keys(nominees) as Nominee[]).filter(id=>eligible(p,seat,id,incumbent))
 const options=(Object.keys(originalLeaders) as (keyof typeof originalLeaders)[]).filter(id=>eligible(p,seat,homes[seat],id))
 return <div className="leadPick cmp">
 <small>{seat} · Labor · {runLength} · {candidate?'2':'1'} of 2</small>
 <h1>{candidate?'Choose your party leader':'Choose your local candidate'}</h1>
 {candidate?<div className="shortlist"><button onClick={()=>setCandidate(undefined)}>‹ Change candidate</button>
 <div><b>{nominees[candidate].name} · {seat}</b><br/>{candidatePair(candidate,trial)[1]} {candidatePair(candidate,trial)[3]}</div></div>:
 <><label>Electorate<select value={seat} onChange={e=>change(e.target.value as SeatName)}>
 {seatNames.map(s=><option key={s} value={s}>{s} · {nominees[homes[s]].name}</option>)}
 </select></label>
 <label>2028 Starting Conditions<select value={scenario} onChange={e=>setScenario(e.target.value as Scenario)}>
 {(trial?betaScenarios:standardScenarios).map(key=><option key={key} value={key}>{scenarios[key].title}</option>)}
 </select></label>
 <p><b>{seat} · {start.local.winner} ahead by {start.local.margin.toFixed(2)} pts</b> · House Forecast · Labor {start.tally.ALP} / Coalition {start.tally.COA} / Others {150-start.tally.ALP-start.tally.COA}</p>
 <p>Fictional swing from 2025 results. Win as the sitting member to field them anywhere. Each scenario saves separately.</p></>}
 {candidate&&<p>Anthony Albanese starts as Labor leader. Form government with another Labor leader in the original campaign to unlock them here.</p>}
 {p.vault.length>0&&<p>Owned Vault Legends can fill either role as fictional guests in this Labor campaign.</p>}
 <div className={'leaders'+(candidate?'':' nominees')+' career'}>
 {candidate?options.map(id=>
 <Card seat={seat} key={'party'+id} id={id} party={id} choose={()=>open(id,candidate)} label={status(id,candidate,seat,scenario)}/>):
 members.map(id=>
 <Card seat={seat} key={id} id={id} choose={()=>{setCandidate(id);window.scrollTo(0,0)}} label={id===homes[seat]?'Sitting Member':'Unlocked candidate'}/>)}
 </div>
 <details className="careerRecord"><summary>Career Unlocks · {p.members.length}/{seatNames.length} members · {p.vault.length} Vault Legends</summary>
 {seatNames.map(s=><p key={s}>{nominees[homes[s]].name} · {p.members.includes(homes[s])?'Available everywhere':'Win '+s}</p>)}
 <p>Party Leaders · {options.map(id=>leaders[id].name).join(', ')}</p>
 <p>Progress is saved in this browser. Original campaign rewards must be on this same site.</p></details>
 <div className="archive"><button onClick={back}>‹ Electorate explorer</button><button data-classic onClick={()=>open('old')}>10-turn version · {status()}</button></div>
 </div>
}
