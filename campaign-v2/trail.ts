import {daily,DAYS} from './days.ts'
import {byCrowd,voteDay} from './voting.ts'
import type {Sites} from './places.ts'
import {datedNews,fullNews,type Leader} from './calendar.ts'
import {dates,news,diary,crew,type Plan} from './game.ts'

// Address each roll by purpose and turn. UI reads, previews and retries consume no draws.
export function roll(seed:number,channel:string,turn:number){
 let n=seed|0
 for(const c of channel+':'+turn)n=Math.imul(n^c.charCodeAt(0),16777619)
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
export function shuffled<T>(seed:number,channel:string,items:readonly T[]){
 const pool=[...items]
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(roll(seed,channel,i)*(i+1))
  ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 return pool
}
export const initial=(seed:number)=>({
 seed,power:4,volunteers:0,shift:0,visits:[] as string[],log:[] as string[],orders:[] as Plan[],
 targets:[] as string[],briefed:false
})
export type Run=ReturnType<typeof initial>
export function briefing(g:Run & {leader?:Leader,sites?:Sites}){
 const i=g.orders.length
 const deck=g.leader?fullNews:news
 const dated=g.leader&&daily
 if(i>=(dated?DAYS:deck.length))throw Error('Count complete')
 const end=deck.length-(g.leader?2:1)
 const items=shuffled(g.seed,'issues',deck.slice(1,end))
 const [headline,,issue]=dated?datedNews[i+1]??(i===0?deck[0]:items[i-1-Object.keys(datedNews).filter(day=>Number(day)<=i).length]):
  i===0||i>=end?deck[i]:items[i-1]
 // Prefer places the campaign has left open and avoid repeating the last two visits.
 const unguarded=new Set(g.orders.slice(-3).filter(p=>p.action===0||p.team===0).map(p=>p.venue))
 const vote=dated?voteDay(g.seed,i+1,g.sites):undefined
 const every=vote?.rivalPoll&&vote.names||g.sites||news.map(x=>x[1]),fresh=every.filter(n=>!g.targets.slice(-2).includes(n))
 // With a single early voting centre the rival has to go back to it.
 const pool=fresh.length?fresh:every
 const left=pool.filter(n=>!unguarded.has(n)),open=vote&&!left.length?pool:left
 const target=vote?.rivalPoll&&vote.votes?byCrowd(g.seed,'rival'+i,open,vote.votes)[0]:open[Math.floor(roll(g.seed,'rival',i)*open.length)]
 const repeat=g.orders.at(-1)?.action
 return {headline,issue,target,repeat,oddsChange:Math.floor(roll(g.seed,'poll',i)*11)-5}
}
export const pts=(n:number)=>(n>=0?'+':'')+(n/100).toFixed(2)
export function preview(g:Run,p:Plan){
 const {action:a,team:t,venue}=p
 const i=g.orders.length
 const b=briefing(g)
 const fatigue=a===b.repeat
 const cost=Number(a===0)+Number(t===0)
 const covered=(a===0||t===0)&&venue===b.target
 const odds=(t===1||g.briefed?85:55)+b.oddsChange-(fatigue?15:0)
 const donation=a===2?(fatigue?1:3):0
 const field=t===0?16+6*g.volunteers:0
 const risk=a===1
 const forum=g.visits.includes(venue)?9:27
 const fit=b.issue===a?12:0
 const pressure=(covered?17:35)+Math.floor(roll(g.seed,"rival-effort",i)*13)-6+(a===2?6:0)
 const swing=(won:boolean)=>{
  const personal=a===0?forum-(fatigue?14:0):risk?(won?33:-13):0
  return Math.round((personal+field+fit-pressure)*(i>=8?.6:1))
 }
 const block=cost>g.power?'Insufficient power':t===2&&g.volunteers===3?'All teams recruited':''
 const upside=[(forum===27?'Fresh audience':'Return visit')+' in '+venue,
   'Interview · '+odds+'% chance of a strong result','Raise '+donation+' power'][a]
 const downside=['Costs 1 power. Repeated forums lose impact.',
   'A stumble costs support. A briefing uses the crew.',
   'Your opponent gets extra airtime.'][a]
 const crewNote=['Reach extra homes for 1 power. A volunteer team rests after the shift.',
   risk?'Prepare the interview and forgo fieldwork.':'Bank a briefing for next turn only. No fieldwork.',
   'Add a team for later at the cost of today’s fieldwork.'][t]
 return {...b,block,cost,covered,odds,donation,risk,swing,upside,downside,crewNote}
}
export function advance(g:Run,p:Plan):Run{
 if(!Number.isInteger(p.action)||!diary[p.action]||!Number.isInteger(p.team)||!crew[p.team]||!p.venue)throw Error('Invalid order')
 const v=preview(g,p)
 if(v.block)throw Error(v.block)
 const i=g.orders.length
 const success=roll(g.seed,'interview',i)*100<v.odds
 const change=v.swing(success)
 const report=[dates[i],p.venue,diary[p.action],crew[p.team],v.risk?(success?'Interview landed':'Stumbled on air'):'',
 v.covered?'Rival countered':'Rival unopposed in '+v.target,v.issue===p.action?'Issue bonus':'',pts(change)+' pts'].filter(Boolean).join(' · ')
 return {...g,shift:g.shift+change,orders:[...g.orders,{action:p.action,team:p.team,venue:p.venue}],
  visits:p.action===0?[...g.visits,p.venue]:g.visits,targets:[...g.targets,v.target],
  volunteers:Math.max(0,g.volunteers+Number(p.team===2)-Number(p.team===0)),
  power:g.power-v.cost+v.donation+(i%2===1?1:0),briefed:p.team===1&&!v.risk,log:[...g.log,report]}
}
