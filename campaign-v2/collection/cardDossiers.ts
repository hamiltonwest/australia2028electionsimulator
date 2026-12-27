import offices from '../offices.json'
import {seats} from '../data'
import {partyWord} from '../partyColours'
import {partyOf} from '../service'
import {leaderDossiers} from './leaderDossiers'

export type Dossier={subtitle:string,/** One line about the seat or team, for cards with a short career. */about?:string}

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

export function candidateDossier(seat:string,code?:string):Dossier{
 const s=seats.find(x=>x.n===seat) as ({n:string,st:string,rg:string,cz?:number[]}|undefined)
 const state=s?.st??''
 const party=code??partyOf(seat)
 const hub=((offices as unknown as Record<string,[string,string]>)[seat]?.[1])??seat
 const rural=s?.rg==='Rural'||s?.rg==='Provincial'
 const rg=({'Inner Metro':'Inner-metro','Outer Metro':'Outer-metro','Provincial':'Provincial','Rural':'Rural'} as Record<string,string>)[s?.rg??'']??'Federal'
 const ranked=censusFeatures
  .map(([idx,urbanLabel,ruralLabel])=>({label:rural&&ruralLabel?ruralLabel:urbanLabel,z:s?.cz?.[idx]??0}))
  .sort((a,b)=>b.z-a.z)
 const top=ranked.slice(0,2).filter(x=>x.z>0.25).map(x=>x.label)
 const joiner=top.some(t=>t.includes(' and '))?' alongside ':' and '
 const community=top.length===2?top[0]+joiner+top[1]:top[0]??'mixed suburban and regional communities'
 return {
  subtitle:`Member for ${seat}${state?` (${state})`:''} · ${partyWord(party)}`,
  about:`${rg} seat centred on ${hub}, shaped by ${community}.`
 }
}

export function leaderDossier(personId:string):Dossier{
 const d=leaderDossiers[personId]??leaderDossiers.campaign_manager
 return {subtitle:d[1],...(d===leaderDossiers.campaign_manager?{about:'A local team with no party leader behind it. Volunteers, neighbours and a borrowed trestle table run this campaign.'}:{})}
}
