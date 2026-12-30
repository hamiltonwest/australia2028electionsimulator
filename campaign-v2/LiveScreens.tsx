// What the big studio screen can show. Sizes are in em, so the same screens fit the set on a computer and the page on a phone.
import {useState,type CSSProperties,type ReactNode} from 'react'
import {Chamber} from './NightMap'
import type {House} from './NightMap'
import {Mark} from './Mark'
import {official,partyNames} from './partyColours'
import {abbr,firstPrefs,gained,group,partyTotals,seatsWon,stateName,swings,tpp2025,type LiveRow} from './broadcast'
import type {Booth,Tick} from './night'
export const ink=(code:string)=>({ALP:'#d9202c',COA:'#1c4fa0',LIB:'#1c4fa0',GRN:'#2f9e44',ON:'#ee6a1f',IND:'#6d7783'} as Record<string,string>)[code]??official[code]??official.OTH
export const tag=(code:string)=>abbr[code]??code
const P=({c,style}:{c:string,style?:CSSProperties})=><i className="tvMark" style={{'--p':ink(c),...style} as CSSProperties}><Mark code={c==='COA'?'LIB':c}/></i>
const name=(c:string)=>({COA:'Coalition',OTH:'Others',IND:'Independents'} as Record<string,string>)[c]??partyNames[c]??c
/** A split bar, the winner's share written on it. */
export const Pair=({a,b,v}:{a:string,b:string,v:number})=><span className="tvPair"><span style={{'--p':ink(b),flex:100-v} as CSSProperties}>{tag(b)}</span><span style={{'--p':ink(a),flex:v} as CSSProperties}>{tag(a)} {v.toFixed(1)}%</span></span>
/** Pages of a long list, turned by hand. */
function Pages<T>({items,by,empty,row,cols=2}:{items:readonly T[],by:number,empty:string,row:(x:T)=>ReactNode,cols?:number}){
 const [at,go]=useState(0),n=Math.max(1,Math.ceil(items.length/by)),i=Math.min(at,n-1)
 if(!items.length)return <p className="tvNone">{empty}</p>
 return <div className="tvList"><ul key={i} style={{'--cols':cols} as CSSProperties}>{items.slice(i*by,i*by+by).map(row)}</ul>
  {n>1&&<div className="tvPages"><button type="button" disabled={!i} aria-label="Previous page" onClick={()=>go(i-1)}>‹</button><span>{i+1} of {n}</span><button type="button" disabled={i===n-1} aria-label="Next page" onClick={()=>go(i+1)}>›</button></div>}</div>
}
export type Local={me:string,rival:string,seat:string,share?:number,k:number,n:number,pct:number,booths:readonly Booth[],ticks:readonly Tick[],times:string[],primary:Record<string,number>,names:Record<string,string>}
export type Shown={rows:readonly LiveRow[],called:readonly LiveRow[],house:House,final:boolean,votes:Record<string,number>,local?:Local}
export type ScreenId='map'|'chamber'|'votes'|'swings'|'changing'|'close'|'defeated'|'totals'|'worm'|'booths'
export const titles:Record<ScreenId,string>={map:'Results Map',chamber:'The Chamber',votes:'Primary Vote',swings:'Swings',changing:'Seats Changing',close:'Close Seats',defeated:'Defeated Members',totals:'Party Totals',worm:'The Count',booths:'Booths'}
export const country:ScreenId[]=['map','chamber','votes','swings','changing','close','defeated','totals'],seatScreens:ScreenId[]=['map','worm','votes','booths','chamber','swings','changing','totals']
/** These wait for the national count in a local campaign. */
export const national=new Set<ScreenId>(['chamber','swings','changing','close','defeated','totals'])
const past:Record<string,number>={ALP:34.56,COA:31.82,GRN:12.20,ON:6.40}
export function Screen({id,rows,called,house,final,votes,local}:Shown&{id:ScreenId}){
 if(id==='chamber')return <div className="tvChamber"><Chamber house={house} gov={house.c>house.a?'COA':'ALP'}/><div>{(([['ALP',house.a],['COA',house.c]] as const).map(([c,n])=><p key={c} style={{'--p':ink(c)} as CSSProperties}><b>{n}</b>{name(c)}</p>))}<p style={{'--p':'#6d7783'} as CSSProperties}><b>{house.o}</b>Others</p><p style={{'--p':'#11151f'} as CSSProperties}><b>{150-house.n}</b>In Doubt</p></div></div>
 if(id==='votes'){
  const now=local?local.primary:final?votes:firstPrefs(called),main=local?Object.keys(now):['ALP','COA','ON','GRN','IND'],rest=local?0:Object.entries(now).filter(([c])=>!main.includes(c)).reduce((n,[,v])=>n+v,0)
  const list:[string,number][]=[...main.map(c=>[c,now[c]??0] as [string,number]).sort((a,b)=>b[1]-a[1]).slice(0,7),...(rest?[['OTH',rest] as [string,number]]:[])],top=Math.max(1,...list.map(x=>x[1])),any=local?local.k>0:called.length>0
  return <div className="tvBars">{list.map(([c,v])=><div key={c}><P c={c}/><b>{local?.names[c]??name(c)}</b><span><u style={{'--p':ink(c),width:any?100*v/top+'%':0} as CSSProperties}/></span><strong>{any?v.toFixed(1)+'%':'–'}</strong>{!local&&<em>{final&&past[c]!==undefined?<Move v={v-past[c]}/>:''}</em>}</div>)}{!local&&<small>{final?'Change since the 2025 election':'From the seats called so far'}</small>}</div>
 }
 if(id==='swings')return <div className="tvDials">{swings(called,rows).map(s=><Dial key={s.state} {...s}/>)}</div>
 if(id==='changing')return <Pages items={called.filter(gained).slice().reverse()} by={14} empty="No seats have changed hands yet." row={r=><li key={r.name}><b>{r.name}</b><small>{r.state}</small><P c={r.held}/><i className="tvTo" aria-label="to">→</i><P c={r.winner}/></li>}/>
 if(id==='close')return <Pages items={called.slice().sort((a,b)=>a.margin-b.margin).slice(0,14)} by={7} cols={1} empty="No seats called yet." row={r=><li key={r.name} className="tvClose"><b>{r.name}</b><small>{r.state}</small><Pair a={r.winner} b={r.runner} v={50+r.margin}/><strong>{r.margin.toFixed(2)}</strong></li>}/>
 if(id==='defeated')return <Pages items={called.filter(r=>gained(r)&&r.mem&&r.mem!=='—').slice().reverse()} by={14} empty="No sitting members have lost their seats yet." row={r=><li key={r.name}><P c={r.held}/><b>{r.mem}</b><small>{r.name}, {r.state}</small></li>}/>
 if(id==='totals'){const t=partyTotals(called);return called.length?<table className="tvTotals"><thead><tr><th>Party</th><th>Won</th><th>Change</th></tr></thead><tbody>{t.filter(x=>x.won||x.change).slice(0,8).map(x=><tr key={x.code}><th><P c={x.code}/>{name(x.code)}</th><td><b>{x.won}</b></td><td><Move v={x.change} whole/></td></tr>)}</tbody></table>:<p className="tvNone">No seats called yet.</p>}
 if(id==='worm'&&local)return <Worm {...local}/>
 if(id==='booths'&&local)return <Pages items={local.booths.slice(0,local.k).map((b,i)=>({b,at:local.times[i]})).reverse()} by={7} cols={1} empty="The first booths report from about 6:45 pm." row={({b,at})=>{const up=b.v>=50;return <li key={b.name} className="tvClose"><b>{b.kind==='postal'?'Postal Votes':b.name}</b><small>{at.replace(' pm','')}</small><Pair a={up?local.me:local.rival} b={up?local.rival:local.me} v={up?b.v:100-b.v}/></li>}}/>
 return null
}
function Move({v,whole}:{v:number,whole?:boolean}){const n=whole?v:Math.round(v*10)/10;return <span className={'tvMove'+(n>0?' up':n<0?' down':'')}>{n>0?'▲':n<0?'▼':'–'}{n?' '+(whole?Math.abs(n):Math.abs(n).toFixed(1)):''}</span>}
/** The swing dial: a wedge from upright towards the party it favours, 15 points to a full quarter. */
function Dial({state,tpp,swing,called,of}:{state:string,tpp?:number,swing?:number,called:number,of:number}){
 const s=swing??0,a=Math.min(90,Math.abs(s)*6)*Math.PI/180*(s>0?1:-1),x=60+52*Math.sin(a),y=60-52*Math.cos(a),lab=(tpp??50)>=50
 return <figure className={swing===undefined?'wait':''}><svg viewBox="0 0 120 62" role="img" aria-label={stateName[state]+(swing===undefined?', still counting':', '+Math.abs(s).toFixed(1)+'% swing to '+(s>0?'Labor':'the Coalition'))}>
  <path d="M8 60a52 52 0 0 1 104 0z" fill="#fff" stroke="#c3cbe0"/>{swing!==undefined&&<path className="wedge" d={`M60 60L60 8A52 52 0 0 ${s>0?1:0} ${x.toFixed(2)} ${y.toFixed(2)}z`} fill={ink(s>0?'ALP':'COA')}/>}
  <path d="M30 60a30 30 0 0 1 60 0z" fill={swing===undefined?'#8b94a8':'#4a5163'}/><text x="60" y="54" textAnchor="middle">{swing===undefined?called+'/'+of:Math.abs(s).toFixed(1)+'%'}</text></svg>
  <span className="tvTpp">{tpp===undefined?<span style={{'--p':'#8b94a8',flex:1} as CSSProperties}>Counting</span>:<><span style={{'--p':ink('COA'),flex:100-tpp} as CSSProperties}>{lab?'L/NP':'L/NP '+(100-tpp).toFixed(1)+'%'}</span><span style={{'--p':ink('ALP'),flex:tpp} as CSSProperties}>{lab?tpp.toFixed(1)+'% ALP':'ALP'}</span></>}</span><figcaption>{stateName[state]}</figcaption></figure>
}
/** The two-party count as it moved through the night. */
function Worm({ticks,k,me,rival,names,booths}:Local){
 const t=ticks.slice(0,k),far=Math.max(6,...t.slice(2).map(x=>Math.abs(x.tpp-50)))*1.15,x=(p:number)=>44+p*5.4,y=(v:number)=>150-Math.max(-far,Math.min(far,v-50))/far*128,pre=booths.findIndex(b=>b.kind!=='booth'),at=pre>0?ticks[pre-1].pct:undefined,end=t.at(-1)
 return <svg className="tvWorm" viewBox="0 0 640 320" role="img" aria-label={'How the count moved. '+(end?(names[me]??me)+' is on '+end.tpp.toFixed(1)+'% with '+Math.round(end.pct)+'% of tonight’s count in.':'No booths yet.')}>
  <rect x="44" y="22" width="540" height="128" fill={ink(me)} opacity=".09"/><rect x="44" y="150" width="540" height="128" fill={ink(rival)} opacity=".09"/>
  {[25,50,75,100].map(p=><g key={p}><path d={`M${x(p)} 22V278`} stroke="#b9c3da" strokeDasharray="2 5"/><text x={x(p)} y="299" textAnchor="middle">{p}%</text></g>)}<text x="44" y="299">Counted</text>
  {at!==undefined&&<g><path d={`M${x(at)} 22V278`} stroke="#6b7489" strokeWidth="1.500"/><text x={x(at)+7} y="272" className="note">Early voting centres begin</text></g>}
  <path d="M44 150H584" stroke="#141a3a" strokeWidth="2"/><text x="592" y="155" className="fifty">50</text><text x="54" y="42" fill={ink(me)} className="who">{names[me]??me}</text><text x="54" y="270" fill={ink(rival)} className="who">{names[rival]??rival}</text>
  {t.length>1&&<path d={'M'+t.map(q=>x(q.pct).toFixed(1)+' '+y(q.tpp).toFixed(1)).join('L')} fill="none" stroke="#141a3a" strokeWidth="4" strokeLinejoin="round"/>}{end&&<g transform={`translate(${x(end.pct)} ${y(end.tpp)})`}><circle r="8" fill={ink(end.tpp>=50?me:rival)} stroke="#fff" strokeWidth="3"/><text y={end.tpp>=50?-16:28} textAnchor={end.pct>85?'end':'middle'} className="who">{(end.tpp>=50?end.tpp:100-end.tpp).toFixed(1)}%</text></g>}</svg>
}
/** The second screen: seats won across the country. */
export function SeatsWon({called,house}:Shown){
 const w=seatsWon(called),n=called.length,bar=(v:number)=>88*Math.min(v,86)/76+'%',seats={ALP:w.a,COA:w.c}
 return <div className="tvSide"><header><b>Seats Won</b><span>{n} of 150 called</span></header>
  <div className="tvBig">{(['ALP','COA'] as const).map(c=><div key={c} style={{'--p':ink(c)} as CSSProperties}><small>{tag(c)}</small><b className="aPct">{seats[c]}</b></div>)}</div>
  <div className="tvRace" aria-hidden="true">{(['ALP','COA'] as const).map(c=><i key={c} style={{'--p':ink(c),width:bar(seats[c])} as CSSProperties}/>)}<u/><em>76</em></div>
  <div className="tvSeats"><Chamber house={house} gov={house.c>house.a?'COA':'ALP'}/></div>
  <div className="tvRest">{([['ON',w.on],['GRN',w.g],['OTH',w.o]] as const).map(([c,v])=><div key={c} style={{'--p':c==='OTH'?'#6d7783':ink(c)} as CSSProperties}><b>{v}</b>{c==='OTH'?'Others':tag(c)}</div>)}<div style={{'--p':'#11151f'} as CSSProperties}><b>{150-n}</b>In Doubt</div></div></div>
}
/** The second screen in a local campaign: the seat itself. */
export function SeatBoard({me,rival,seat,share,k,n,pct,primary,names,note}:Local&{note?:string}){
 const v=share??50,list=Object.entries(primary).sort((a,b)=>b[1]-a[1]).slice(0,6),top=Math.max(1,...list.map(x=>x[1]))
 return <div className="tvSide"><header><b>{seat}</b><span>{Math.round(pct)}% counted</span></header>
  <div className="tvBig two">{([[me,share],[rival,share===undefined?undefined:100-share]] as const).map(([c,x])=><div key={c} style={{'--p':ink(c)} as CSSProperties}><small>{tag(c)}</small><b className="aPct">{x===undefined?'–':x.toFixed(1)}</b></div>)}</div>
  <div className="tvHalf" aria-hidden="true"><i style={{'--p':ink(me),width:v+'%'} as CSSProperties}/><i style={{'--p':ink(rival),flex:1} as CSSProperties}/><u/></div>
  <div className="tvBars small">{list.map(([c,x])=><div key={c}><P c={c}/><b>{names[c]??name(c)}</b><span><u style={{'--p':ink(c),width:k?100*x/top+'%':0} as CSSProperties}/></span><strong>{k?x.toFixed(1):'–'}</strong></div>)}</div>
  <footer>{note??k+' of '+n+' polling places in'}</footer></div>
}
export {tpp2025,group}
/** Your count against the range a campaign here usually finishes in. */
export function Typical({ticks,par,mine}:{ticks:readonly Tick[],par:number,mine:boolean}){
 const all=ticks.slice(2).map(t=>t.tpp),lo=Math.min(par-3,50,...(mine?all:[]))-1,hi=Math.max(par+3,50,...(mine?all:[]))+1,x=(p:number)=>4+p*3.36,y=(v:number)=>8+(hi-Math.max(lo,Math.min(hi,v)))/(hi-lo)*104
 return <figure className="rsChart"><svg viewBox="0 0 380 134" role="img" aria-label={'A typical campaign here finishes on '+par.toFixed(1)+'%.'}><rect x="4" y={y(par+1.5)} width="336" height={y(par-1.5)-y(par+1.5)} fill="#e3e6ea"/><path d={`M4 ${y(50)}H340`} stroke="#9aa1ab" strokeDasharray="3 4"/><text x="345" y={y(50)+4}>50%</text>
  {mine&&<><path d={'M'+ticks.map(t=>x(t.pct).toFixed(1)+' '+y(t.tpp).toFixed(1)).join('L')} fill="none" stroke="#0c7fb8" strokeWidth="2.600" strokeLinejoin="round"/><circle cx={x(100)} cy={y(ticks.at(-1)!.tpp)} r="4.500" fill="#0c7fb8"/></>}<text x="4" y="131">First booth</text><text x="340" y="131" textAnchor="end">Full count</text></svg><figcaption>{mine&&<span><i style={{background:'#0c7fb8'}}/>Your count</span>}<span><i style={{background:'#d3d7dc'}}/>Typical result</span></figcaption></figure>
}
