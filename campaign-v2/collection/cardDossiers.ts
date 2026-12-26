import offices from '../offices.json'
import {historical,results,seats} from '../data'
import {partyWord} from '../partyColours'
import {byElections,memberService,partyOf} from '../service'
import {leaderDossiers} from './leaderDossiers'

export type Dossier={
 caption:string
 subtitle:string
 heading:string
 ticket?:string
 lines:string[]
 traits?:readonly [string,string,string,string]
}

const censusFeatures:readonly [number,string,string?][]=[
 [15,'farming and grazing districts'],
 [26,'resources-sector households','mining and resources towns'],
 [30,'high-density apartments'],
 [28,'public-service and defence workers'],
 [19,'First Nations communities'],
 [13,'multilingual migrant households'],
 [4,'mortgage-belt families'],
 [5,'renters and students'],
 [7,'graduate professionals'],
 [23,'tradies and technicians'],
 [24,'manufacturing and logistics workers'],
 [10,'older retiree households'],
 [29,'health and teaching staff'],
 [1,'established high-income suburbs'],
 [6,'growing family suburbs']
]

function marginSummary(seat:string,party:string):string{
 const bye=byElections[seat]
 if(bye){
  const gap=(bye.share-50).toFixed(1)
  return `Won ${bye.year} by-election on ${bye.share.toFixed(1)}% TPP (+${gap} pts vs ${partyWord(bye.runner)}).`
 }
 const r=results(seat)
 if(!r)return `Contested federal division in ${partyWord(party)} hands.`
 let a=0,b=0
 for(const p of Object.values(r.t)){a+=p[0];b+=p[1]}
 const total=a+b||1
 const first=a>=b?0:1,winShare=(first===0?a:b)/total*100,gap=winShare-50
 const runnerCode=r.f?.[1-first]?.[1]??(party==='ALP'?'LIB':'ALP')
 const runner=partyWord(({LP:'LIB',NP:'NAT',LNP:'LNP',GVIC:'GRN',XEN:'CA'} as Record<string,string>)[runnerCode]??runnerCode)
 const verb=historical(seat)!==seat?`Notional 2025 result`:gap<2?`Held narrowly in 2025`:`Won 2025`
 return `${verb} on ${winShare.toFixed(1)}% TPP (+${gap.toFixed(1)} pts vs ${runner}).`
}

export function candidateDossier(seat:string,code?:string,service?:[number,number]):Dossier{
 const s=seats.find(x=>x.n===seat) as ({n:string,st:string,rg:string,cz?:number[]}|undefined)
 const state=s?.st??''
 const party=code??partyOf(seat)
 const srv=service??memberService[seat]
 const hub=((offices as unknown as Record<string,[string,string]>)[seat]?.[1])??seat
 const rural=s?.rg==='Rural'||s?.rg==='Provincial'
 const rg=({'Inner Metro':'Inner-metro','Outer Metro':'Outer-metro','Provincial':'Provincial','Rural':'Rural'} as Record<string,string>)[s?.rg??'']??'Federal'
 const ranked=censusFeatures
  .map(([idx,urbanLabel,ruralLabel])=>({label:rural&&ruralLabel?ruralLabel:urbanLabel,z:s?.cz?.[idx]??0}))
  .sort((a,b)=>b.z-a.z)
 const top=ranked.slice(0,2).filter(x=>x.z>0.25).map(x=>x.label)
 const joiner=top.some(t=>t.includes(' and '))?' alongside ':' and '
 const community=top.length===2?top[0]+joiner+top[1]:top[0]??'mixed suburban and regional communities'
 const elected=srv?`Elected ${srv[0]} (${srv[1]} ${srv[1]===1?'yr':'yrs'} by 2028) · `:''
 return {
  caption:seat,
  subtitle:`Member for ${seat}${state?` (${state})`:''} · ${partyWord(party)}`,
  heading:'Electorate Profile',
  lines:[
   elected+marginSummary(seat,party),
   `${rg} seat centred on ${hub}, shaped by ${community}.`
  ]
 }
}

export function leaderDossier(personId:string,ticket:readonly string[]=[],service?:[number,number]):Dossier{
 const d=leaderDossiers[personId]??leaderDossiers.campaign_manager
 const [caption,subtitle,p1,d1,p2,d2]=d
 const srv=service?`Elected ${service[0]} · ${service[1]} yrs in Parliament`:''
 const mates=ticket.length?`Ticket: ${ticket.join(' · ')}`:''
 const leadLine=[mates,srv].filter(Boolean).join(' · ')
 return {
  caption,
  subtitle,
  heading:'Political Profile',
  ticket:leadLine||undefined,
  lines:[],
  traits:[p1,d1,p2,d2]
 }
}
