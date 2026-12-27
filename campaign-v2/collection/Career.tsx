import {ModIcon,modifierOf,mods} from '../Mod'
import careers from './careers.json'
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
const place=(n:number)=>n+(['','st','nd','rd'][n]??'th')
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

/** Every win as a bar. The best one wears the party's colour, and the key says so. */
const Title=({text}:{text:string})=><span className="cr-title cr-key"><b>{text}</b><span aria-hidden="true"><i/>Best result</span></span>
function Margins({list}:{list:NonNullable<Career['margins']>}){
 const m=list.map(x=>x[1]).filter((x):x is number=>x!==null),hi=Math.max(...m),many=list.length>11
 return <span className="cr-chart"><Title text="Winning Margin by Election"/>
  <span className="cr-bars">{list.map(([y,v],i)=>{const kind=v===null?' none':v===hi?' best':''
   return <span key={y} className={'cr-bar'+kind}><span className="srOnly">{y}: {v===null?'margin not recorded':v+' points'}. </span>
    <em aria-hidden="true">{v===null?'–':many&&v!==hi&&v!==Math.min(...m)&&i!==list.length-1?'':v.toFixed(1)}</em><i style={{height:v===null?2:Math.max(4,Math.round(v/hi*94))}}/>
    <small aria-hidden="true">{many&&(list.length-1-i)%2?'':'’'+String(y).slice(2)}</small></span>})}</span></span>
}
/** Senators and premiers have no seat margin in the records, so their time in each job is drawn instead. */
function Service({list,state}:{list:NonNullable<Career['spans']>,state?:string}){
 const all=list.flatMap(([,s])=>s.flat()),a=Math.min(...all),b=Math.max(...all),at=(y:number)=>(y-a)/(b-a||1)*100
 return <span className="cr-chart"><b className="cr-title">{state?'Time in '+state+' Politics':'Time in Office'}</b>
  <span className="cr-spans">{list.map(([name,spans])=><span key={name} className={'cr-span '+name.toLowerCase()}><small>{name==='State'?state??'NSW Parl.':name}</small>
   <span>{spans.map(([x,y])=><i key={x} style={{left:at(x)+'%',width:Math.max(2,at(y)-at(x))+'%'}}><span className="srOnly">{x} to {y}. </span></i>)}</span></span>)}</span>
  <span className="cr-axis" aria-hidden="true"><small>{a}</small><small>{b}</small></span></span>
}
/** A senator's own chart: the ticket's vote across the state, then their place on it and the seats it won, one dot each. */
function Senate({list}:{list:NonNullable<Career['senate']>}){
 const votes=list.map(s=>s[2]),hi=Math.max(...votes)
 return <span className="cr-chart cr-senate"><Title text="State Vote by Senate Election"/>
  <span className="cr-bars"><span className="cr-rows" aria-hidden="true"><small>On ticket</small><small>Seats won</small></span>
   {list.map(([y,p,v,n])=><span key={y} className={'cr-bar'+(v===hi?' best':'')}>
    <span className="srOnly">{y}: {v.toFixed(1)}% of the state vote, {place(p)} on the ticket, {n} {n===1?'seat':'seats'} won. </span>
    <em aria-hidden="true">{v.toFixed(1)}%</em><i style={{height:Math.max(4,Math.round(v/hi*74))}}/><small aria-hidden="true">{'’'+String(y).slice(2)}</small>
    <small className="spot" aria-hidden="true">{place(p)}</small><span className="seats" aria-hidden="true">{Array.from({length:n},(_,k)=><u key={k}/>)}</span></span>)}</span></span>
}
export function CareerBack({name,about}:{name:string,about?:string}){
 const c=careerOf(name)
 if(!c)return <span className="cr-about">{about}</span>
 return <>
  {c.senate?<Senate list={c.senate}/>:c.margins?<Margins list={c.margins}/>:c.spans&&<Service list={c.spans} state={house(c)?c.state:undefined}/>}
  <Stats of="back" list={backStats(c)}/>
  <span className="cr-career"><b className="cr-title">Career</b>
   {c.career.map(([y,t])=><span key={y+t}><b>{y}</b><span>{t}</span></span>)}
  </span>
  {about&&c.career.length<4&&<span className="cr-about">{about}</span>}
 </>
}
