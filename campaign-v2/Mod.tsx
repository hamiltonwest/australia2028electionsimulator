import {Fragment,type ReactNode} from 'react'
import type {Rule} from './cardRules'
import {trial} from './beta'

/** One icon per modifier, used beside its number everywhere on the beta desk. The word always stays. */
export type Modifier='stamina'|'reach'|'unity'|'support'|'confidence'|'power'|'funds'|'risk'|'pitch'|'pressure'|'travel'|'votes'|'pair'
const shapes:Record<Modifier,[string,string?]>={
 stamina:['M9.800.800 3.200 9.200h3.900L6 15.200l6.800-8.900H8.700z'],
 reach:['M1.500 6h3L11 2.500v11L4.500 10h-3zM4.800 10.800l2.300 1 .5 2.700H5.600zM12.200 5.200a3.200 3.200 0 0 1 0 5.600z'],
 unity:['M8 1.300a2.900 2.900 0 0 1 1.700 5.200l1.700 2.700a2.900 2.900 0 1 1-1.400 2.600H6a2.900 2.900 0 1 1-1.400-2.600l1.700-2.700A2.900 2.900 0 0 1 8 1.300zm0 6-1.800 2.900h3.600z'],
 support:['M8 14.300 2.100 8.400a3.700 3.700 0 0 1 5.200-5.200l.7.700.7-.7a3.700 3.700 0 0 1 5.200 5.200z'],
 confidence:['M8 1 14 3v4.500c0 3.700-2.500 6.200-6 7.500-3.500-1.300-6-3.800-6-7.500V3z','M5 7.800l2.200 2.200L11.200 6'],
 power:['M8 1l6.800 3.700v1.600H1.200V4.700zM2.500 7.300h2.200v4.200H2.500zM6.900 7.300h2.200v4.200H6.900zM11.300 7.300h2.200v4.200h-2.200zM1.200 12.500h13.600V15H1.200z'],
 funds:['M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1z','M10.200 5.600C9.700 4.900 9 4.600 8 4.600c-1.300 0-2.200.600-2.200 1.600 0 2.300 4.500 1.200 4.500 3.500 0 1-.9 1.700-2.300 1.700-1.100 0-1.900-.400-2.400-1.200M8 3.200v9.600'],
 risk:['M8 1.200 15.300 14.500H.700z','M8 6v4.200M8 12.200v.300'],
 pitch:['M8 1a2.700 2.700 0 0 1 2.700 2.700v3.600a2.700 2.700 0 0 1-5.400 0V3.700A2.700 2.700 0 0 1 8 1zM3 7h1.400a3.600 3.600 0 0 0 7.200 0H13a5 5 0 0 1-4.300 4.900v1.700h2V15H5.300v-1.400h2v-1.700A5 5 0 0 1 3 7z'],
 pressure:['M8.600.800c.4 3.200 4.200 4.700 4.200 8.700A4.800 4.800 0 0 1 8 14.800a4.800 4.800 0 0 1-4.800-5c0-1.900 1-3.200 2.100-4.200.2 1.300.8 1.800 1.500 2C6.500 5 7 2.400 8.600.800z'],
 travel:['M15 8c0-.900-.7-1.300-1.500-1.300h-3.200L6.800 1H5.200l1.500 5.700H3.800L2.600 5.200H1.200L2.200 8l-1 2.800h1.400l1.200-1.500h2.900L5.200 15h1.600l3.500-5.700h3.200C14.300 9.300 15 8.900 15 8z'],
 votes:['M1.500 8.500h2V7h9v1.500h2V15h-13zM4.500 1h7v5h-7z','M4 10.300h8'],
 pair:['M8 1l2.100 4.600 5 .6-3.700 3.400 1 5L8 12.100 3.600 14.600l1-5L.900 6.200l5-.6z']
}
export const ModIcon=({of}:{of:Modifier})=><svg className="mi" data-mod={of} viewBox="0 0 16 16" aria-hidden="true"><path d={shapes[of][0]}/>{shapes[of][1]&&<path className="cut" d={shapes[of][1]}/>}</svg>

const words:[RegExp,Modifier][]=[[/stamina/i,'stamina'],[/reach/i,'reach'],[/unity/i,'unity'],[/support/i,'support'],[/confidence/i,'confidence'],[/PP|power/i,'power'],[/fund/i,'funds'],[/risk/i,'risk'],[/pitch/i,'pitch'],[/pressure/i,'pressure'],[/travel/i,'travel'],[/pts|points/i,'votes']]
/** The first modifier a line of text talks about. */
export const modifierOf=(text:string)=>modifier(text.match(amount)?.[0]??text)
const modifier=(text:string)=>words.find(([word])=>word.test(text))?.[1]
// A number with its unit, or a unit named on its own. “Support” needs its capital, so ordinary prose is left alone.
const amount=/\b\d+\.\d\d points\b|(?:[+−-]?\d[\d.]*%? (?:of |extra |less )?)?(?:(?:Party|Public|Candidate|Campaign|Political|political|rival) )?\b(?:Unity|Support|Confidence|stamina|Stamina|reach|PP|Power|power|funds?|Funds|risk points|risk|Risk|pitch|pressure|Travel|pts)\b/g
/** Put the matching icon in front of every modifier in a line of text. */
export function withIcons(text:string):ReactNode{
 const parts:ReactNode[]=[]
 let at=0
 for(const m of text.matchAll(amount)){
  const icon=modifier(m[0])
  if(!icon)continue
  parts.push(text.slice(at,m.index),<span className="mod" key={m.index}><ModIcon of={icon}/>{m[0]}</span>)
  at=m.index+m[0].length
 }
 return parts.length?[...parts,text.slice(at)].map((p,i)=><Fragment key={i}>{p}</Fragment>):text
}
const byTrigger:Record<string,Modifier>={Risk:'risk',Funds:'funds',Travel:'travel','Between states':'travel',Pressure:'pressure','Pairs with':'pair','Polling place':'votes','Early votes':'votes','Today’s Issue':'reach'}
export const ruleIcon=(r:Rule):Modifier=>byTrigger[r.when]??modifier(r.text)??'unity'
/** For screens both games share. The standard game keeps plain text. */
export const mods=(text:string):ReactNode=>trial?withIcons(text):text
