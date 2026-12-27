import {ModIcon,modifierOf,mods} from '../Mod'
import careers from './careers.json'
import {careerLog,sideAt} from './careerLog'
import './career.css'

/** Real careers from the Parliamentary Handbook and ministry records (tools/careers.py). Service counts to the 2028 election. */
export type Career={surname:string,since:number,federal?:number,years:number,cabinet:number,premier?:number,wins?:number,
 /** A state politician's state, and the words for their job at the foot of the card. */
 state?:string,role?:string,
 /** Senate elections won: place on the ticket, the ticket's share of the state's first preferences, seats it won there. */
 senate?:[year:number,place:number,vote:number,seats:number][],
 margins?:[year:number,margin:number|null][],spans?:[name:string,years:[from:number,to:number][]][],career:[year:number,text:string][]}
export const nameKey=(name:string)=>name.toLowerCase().replaceAll('ö','o').replaceAll('à','a').replace(/['’]/g,'').replace(/[^a-z]+/g,'_')
export const careerOf=(name:string)=>(careers as unknown as Record<string,Career|undefined>)[nameKey(name)]
const signed=(n:number)=>'+'+n.toFixed(1)
type Stat=[value:string|number,label:string]
const known=(c:Career)=>(c.margins??[]).map(m=>m[1]).filter((m):m is number=>m!==null)
const bestVote=(c:Career)=>Math.max(...(c.senate??[]).map(s=>s[2])).toFixed(1)+'%'
const yrs=(n:number)=>n===1?'Yr':'Yrs'
/** Years in a state house are labelled with the state, so nobody reads them as Canberra. */
const house=(c:Career)=>c.state&&!c.spans?.some(s=>s[0]==='Senate')?c.state+' ':''
function frontStats(c:Career):Stat[]{
 const m=known(c)
 return [[c.years,yrs(c.years)+' in '+(house(c)?house(c)+'Parl.':'Parliament')],[c.cabinet,yrs(c.cabinet)+' in '+house(c)+'Cabinet'],
  c.premier?[c.premier,yrs(c.premier)+' as '+(house(c)?'':c.state+' ')+'Premier']:c.senate?[bestVote(c),'Best State Vote']:m.length?[signed(Math.max(...m)),m.length>1?'Best Margin':'Margin']:[c.since||'–','First Elected']]
}
function backStats(c:Career):Stat[]{
 const m=known(c),years:Stat[]=house(c)?[[c.years,'Years in '+house(c)+'Parliament'],[c.cabinet,'Years in '+house(c)+'Cabinet']]:[[c.years,'Years in Parliament'],[c.cabinet,'Years in Cabinet']]
 if(m.length>1)return [...years,[signed(Math.max(...m)),'Highest Margin'],[signed(Math.min(...m)),'Lowest Margin']]
 if(c.senate)return [...years,[c.senate.length,c.senate.length===1?'Senate Win':'Senate Wins'],[bestVote(c),'Best State Vote']]
 return [...years,[c.since||'–','First Elected'],...(m.length?[[signed(m[0]),'Winning Margin'] as Stat]:c.premier!==undefined?[[c.premier,'Years as Premier'] as Stat]:[])]
}
const Stats=({list,of}:{list:Stat[],of:string})=><span className={'cr-stats '+of}>{list.map(([n,l])=><span key={l}><b>{n}</b><small>{l}</small></span>)}</span>
/** The state on the nameplate of anyone who made their name in a state parliament. */
export const StateTag=({name}:{name:string})=>{const s=careerOf(name)?.state;return s?<span className="cr-state"><span className="srOnly">State parliament: </span>{s}</span>:null}
export const FrontStats=({name}:{name:string})=>{const c=careerOf(name);return c?<Stats of="front" list={frontStats(c)}/>:null}

/** One strength or weakness: the icon says what it changes, the corner says which way. */
export function Perk({good,name,text}:{good:boolean,name:string,text:string}){
 return <span className={'cr-perk '+(good?'good':'bad')}>
  <span className="cr-icon"><ModIcon of={/check/i.test(text)?'risk':modifierOf(text)??'reach'}/><i aria-hidden="true">{good?'+':'−'}</i></span>
  <span className="cr-words"><b style={name.length>23?{fontSize:14}:undefined}><span className="srOnly">{good?'Strength: ':'Weakness: '}</span>{name}</b><span>{mods(text)}</span></span>
 </span>
}

/** State politicians have no seat margins in the records, so the card says how long they held each job. */
function Jobs({c}:{c:Career}){
 const both=c.spans!.some(([n])=>n==='Senate'),total=(name:string)=>name==='Premier'?c.premier:name==='Cabinet'?c.cabinet:name==='Parliament'?c.years:undefined
 return <span className="cr-log cr-jobs"><span className="cr-heads"><b>Time in Each Job</b><b>From</b><b>To</b><b>Years</b></span>
  {c.spans!.flatMap(([name,list])=>list.map(([a,b])=><span key={name+a}><b>{name==='Senate'||name==='Premier'?name:c.state+' '+(name==='State'?'Parliament':name)}</b><span>{a}</span><span>{b}</span><b>{(list.length===1&&!(both&&name==='Parliament')?total(name):undefined)??b-a}</b></span>))}</span>
}
export function CareerBack({name,party,about}:{name:string,party?:string,about?:string}){
 const c=careerOf(name)
 if(!c)return <span className="cr-about">{about}</span>
 const log=careerLog(c,y=>sideAt(nameKey(name),party,y)),polled=!!(c.margins||c.senate)
 return <>
  <span className={'cr-log'+(log.some(r=>r.under)?' cr-tall':'')}><span className="cr-heads"><b>Year</b><b>What Happened</b>{polled&&<><b>{c.senate?'Vote':'Margin'}</b><b>Change</b></>}</span>
   {log.map(r=><span key={r.year+r.text} className={r.best?'best':undefined}><b>{r.year}</b>
    <span className={(r.job?'job':'')+(r.result?'':' wide')}>{r.text}{r.under&&<small>{r.under}</small>}</span>
    {r.result&&<><b>{r.result}</b><span className={r.change===undefined?'':r.change<0?'down':'up'}>{r.change===undefined?'–':(r.change<0?'−':'+')+Math.abs(r.change).toFixed(1)}</span></>}</span>)}
  </span>
  {c.spans&&<Jobs c={c}/>}
  {!c.years&&<span className="cr-about"><b>Never stood for Parliament.</b></span>}
  <Stats of="back" list={backStats(c)}/>
 </>
}
