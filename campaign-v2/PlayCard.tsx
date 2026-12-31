import {memo} from 'react'
import {daily} from './days'
import {everyday} from './everyday'
import {artSrc,cardArt} from './cardArt'
import {ModIcon,ruleIcon} from './Mod'
import type {Delta} from './compare'
import {shortPair} from './recipes'
import {cardNumber,totalFor,flavour,shortRule,type Rule} from './cardRules'

export type Tier='common'|'uncommon'|'rare'|'legendary'
export const finishes:Record<Tier,string>={common:'Plain stock',uncommon:'Silver foil',rare:'Gold foil',legendary:'Holo foil'}
const marks:Record<Tier,string>={common:'M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3z',uncommon:'M8 1.5 14.500 8 8 14.500 1.500 8z',rare:'M8 1.500l6 4.500-2.300 8H4.300L2 6z',
 legendary:'M8 1l2.100 4.600 5 .6-3.700 3.400 1 5L8 12.100 3.600 14.600l1-5L.9 6.200l5-.6z'}
export const TierMark=({tier}:{tier:Tier})=><svg className="tierMark" viewBox="0 0 16 16" aria-hidden="true"><path d={marks[tier]}/></svg>

// Each card type has an icon here and a pastel in desk.css, keyed by the frame's data-row.
export const rows=['Venue','Diary','Crew']
const glyphs=['M12 21s-6-7-6-11a6 6 0 0 1 12 0c0 4-6 11-6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z','M4 6h16v14H4zM4 10h16M8 3v5M16 3v5','M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.500 20c0-7 11-7 11 0M16 11.500a2.500 2.500 0 1 0 0-5M16.500 14.500c3 .300 5 2 5 5.500']
export const Glyph=({row}:{row:number})=><svg viewBox="0 0 24 24" aria-hidden="true"><path d={glyphs[row]}/></svg>

export type Face={row:number,id:string,name:string,cost:number,reach:number,tag:string,rules:Rule[],rival?:boolean,site?:string,tier?:Tier,hint?:string,delta?:Delta}
const same=(a:Face,b:Face)=>(Object.keys({...a,...b}) as (keyof Face)[]).every(k=>k==='rules'||k==='delta'?JSON.stringify(a[k])===JSON.stringify(b[k]):a[k]===b[k])
const Photo=({id}:{id:string})=>{
 const art=cardArt[id]
 return <img src={artSrc(id)} alt="" width="600" height="400" loading="lazy" draggable={false} style={{objectPosition:art?art.x+'% '+art.y+'%':undefined}}/>
}
const Line=({row,tag,reach}:{row:number,tag:string,reach:number})=><span className="pcLine"><Glyph row={row}/><span className="srOnly">{rows[row]} · </span><span>{tag}</span>
 <span className="pcReach"><ModIcon of="reach"/>+{reach}<small>reach</small></span></span>

const signed=(n:number)=>(n>0?'+':n<0?'−':'')+Math.abs(n)
/** What the plan gains or loses if this card replaces the chosen one. Less stamina left is a minus. */
const Swap=({delta:{stamina,reach,short,pair,lost}}:{delta:Delta})=><span className="ribbon swapNote" data-warn={!!short||!!lost||undefined}>
 <span>{stamina!==0&&<><ModIcon of="stamina"/>{signed(stamina)}<span className="srOnly"> stamina left, </span></>}{(reach!==0||stamina===0)&&<><ModIcon of="reach"/>{reach?signed(reach):'Same'}<span className="srOnly"> reach. </span></>}</span>
 {(short>0||lost||pair)&&<small><span className="srOnly">{[short>0&&short+' stamina short',lost&&'Lose '+lost,!short&&pair&&'Gain '+pair].filter(Boolean).join('. ')}. </span>
  <span aria-hidden="true">{short>0?short+' short':lost&&pair?<>Now {shortPair(pair)}</>:lost?'Lose '+shortPair(lost):'★ '+shortPair(pair)}</span></small>}</span>

/** Phones use the pair's short name, so the photo and the place still show. */
const Hint=({text}:{text:string})=>{
 const tier=text.match(/^x([23]) \+(\d+)$/)
 if(tier)return <span className="ribbon hintNote" data-tier={tier[1]}><b>x{tier[1]}</b><ModIcon of="reach"/>+{tier[2]}{tier[1]==='3'&&<><ModIcon of="stamina"/>−1</>}</span>
 const [,name,plus]=text.match(/^(.*?)( \+\d+)?$/)!
 return <span className="ribbon hintNote"><span className="wide">★ {name}</span><span className="slim">★ {shortPair(name)}</span>{plus&&<><ModIcon of="reach"/>{plus.trim()}</>}</span>
}

// Colour the number as well as signing it.
const Amount=({rule:{kind,text}}:{rule:Rule})=>{
 const [n]=text.match(/^[+−][\d.]+%?/)??['']
 return n?<><strong className={kind}>{n}</strong>{text.slice(n.length)}</>:<>{text}</>
}
/** The card in the hand and the dispatch. Same order as the full card: cost and name, photo, type and reach, rules. */
export const PlayCard=memo(function PlayCard({row,id,name,cost,reach,tag,rules,rival,site,tier='common',hint,delta}:Face){
 // The ballot box beside a polling place already says its votes count in full.
 const main=rules.filter(r=>r.kind!=='pair'&&r.when!=='Polling place'&&!(rival&&r.when==='Risk')),risk=rival&&rules.find(r=>r.when==='Risk'),polling=rules.some(r=>r.when==='Polling place')
 return <span className="pcard">
  <span className="pcHead"><span className="coin">{cost}</span><span className="srOnly"> stamina </span><b className="pcName" data-long={name.length>17||undefined}>{name.replace('Pre-Poll','Pre\u2011Poll')}</b></span>
  <span className="pcArt"><Photo id={id}/>{rival&&<span className="rivalTag"><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M1 0h1.600v1H11L8.800 4 11 7H2.600v7H1z"/></svg><span>Rival</span>{risk&&<><ModIcon of="risk"/><span aria-hidden="true">{shortRule(risk)}</span><span className="srOnly"> here. {risk.when} {risk.text}. </span></>}</span>}
   {tier!=='common'&&<span className="tierTag"><TierMark tier={tier}/>{tier[0].toUpperCase()+tier.slice(1)}</span>}
   {delta?<Swap delta={delta}/>:hint&&<span className="ribbon">★ {hint}</span>}</span>
  <Line {...{row,tag,reach}}/>
  <span className="pcText"><span className="pcNote">{site?.trim()&&<b className="site">{polling&&<><ModIcon of="votes"/><span className="srOnly">Polling place, counts in full. </span></>}{site}</b>}{main.length?main.map((r,i)=><span key={i} className="effect" title={r.when+' '+r.text}><ModIcon of={ruleIcon(r)}/><span aria-hidden="true">{shortRule(r)}</span><span className="srOnly">{r.when} {r.text}. </span></span>):!site&&<span>No extra effects</span>}</span></span>
 </span>
},same)

/** The whole card, at a fixed 5:7 shape. */
export const FullCard=memo(function FullCard({row,id,name,cost,reach,tag,rules,rival,site,tier='common'}:Face){
 return <div className="frame fullCard" data-row={row} data-tier={tier}><div className="fcFace">
  <div className="fcHead"><span className="coin">{cost}</span><div><h3>{name}</h3><p><ModIcon of="stamina"/>{cost} stamina{site&&' · '+site}</p></div></div>
  <div className="fcArt"><Photo id={id}/>{rival&&<span className="rivalTag">Rival Here</span>}</div>
  <Line {...{row,reach}} tag={rows[row]+' · '+tag}/>
  <ul className="fcRules">{rules.length?rules.map((r,i)=><li key={i}><ModIcon of={ruleIcon(r)}/><span><b>{r.when}</b> <Amount rule={r}/></span></li>):<li><span>No extra effects</span></li>}</ul>
  <p className="fcFlavour">{flavour[id]??everyday.get(id)?.line}</p>
  <div className="fcFoot"><span><TierMark tier={tier}/>{tier[0].toUpperCase()+tier.slice(1)}</span><span>{cardNumber(id)?cardNumber(id)+' of '+totalFor(id):'Lab card'}</span></div>
 </div><span className="sheen" aria-hidden="true"/><span className="glare" aria-hidden="true"/></div>
},same)

// Two lines of effects, always. On a very full card, why it was dealt and the free trip home are left to the map and the reader.
//  A third modifier shares a line as an icon and its number.
const plainNumber=new Set(['Risk','Funds','Travel','Tomorrow','Always','Repeat','Early votes','Discount','At this stop','Tonight'])
const tight=(r:Rule)=>shortRule(r).match(/^[+−][\d.]+%?/)?.[0]??shortRule(r).split(' ')[0]
export function effectLines(rules:Rule[]):{rule:Rule,text:string}[][]{
 if(rules.length<3)return rules.map(rule=>[{rule,text:shortRule(rule)}])
 const pack=(all:boolean,room=18)=>{
  const items=rules.map(rule=>({rule,text:all||plainNumber.has(rule.when)&&/^[+−]/.test(rule.text)?tight(rule):shortRule(rule)})).sort((a,b)=>Number(b.text.length>5)-Number(a.text.length>5)),lines:typeof items[]=[]
  for(const item of items){
   const size=(list:typeof items)=>list.reduce((n,x)=>n+x.text.length+3.500,0),line=lines.find(l=>size([...l,item])<=room)
   if(line)line.push(item);else lines.push([item])
  }
  return lines
 }
 const spare=['In Your Hand','Home base'].find(w=>rules.some(r=>r.when===w))
 return [pack(false),pack(true)].find(lines=>lines.length<3)??(spare&&rules.length>4?effectLines(rules.filter(r=>r.when!==spare)):pack(true,19))
}
/** Short names for polling stops. The ballot box beside them already says what they are. */
const stops:Record<string,string>={'Early Voting Centre':'Early Voting','Shopping Centre Pre-Poll':'Shops','Pre-Poll Queue':'Queue','Church Hall Booth':'Church Hall','Showground Booth':'Showground','Mobile Polling Team':'Mobile Team','School Polling Place':'School','Democracy Sausage Stall':'Sausage Stall'}
/** Where the stop is. The area or state follows when it is news and there is room. The map and the reader always have it. */
function Where({site,place,poll}:{site:string,place:string,poll:boolean}){
 const [spot,extra]=site.split(/ · |, /)
 const trim=(t:string)=>t.replace(/^(South|North|West|East)(?= .{7})|(?<=.{6}) (Terrace|Heights|Gardens|Junction|Downs)$/g,d=>({South:'Sth',North:'Nth',West:'W',East:'E',' Terrace':' Tce',' Heights':' Hts',' Gardens':' Gdns',' Junction':' Jn',' Downs':' Dns'} as Record<string,string>)[d])
 // A polling stop keeps the ballot box beside its place, so the longest names drop back to their main word.
 const full=trim(spot.replace(/ (Pre-Poll|Booth)$/,'')),first=full.split(' ')[0]
 const name=poll&&full.length>10&&first.length>4?first:full,at=extra?.replace('Shared centre in','In')
 const show=at&&at!==name&&at!==place&&!at.startsWith(name.split(' ')[0])&&!name.startsWith(at.split(' ')[0])&&(name+at).length<=15
 return <><span aria-hidden="true" data-long={name.length>10||undefined}>{name}{show&&<i> · {trim(at)}</i>}</span><span className="srOnly">{site}. </span></>
}
/** Sits above the card, so nothing covers the picture. The button inside says the same to a screen reader. */
export const CardTab=({hint,delta}:Pick<Face,'hint'|'delta'>)=>delta||hint?<span className="cardTab" aria-hidden="true">{delta?<Swap delta={delta}/>:<Hint text={hint!}/>}</span>:null
/** A card in the hand. Every zone keeps its size whatever is printed in it: photo, two lines of name, tag and reach, two lines of effects. */
export const HandCard=memo(function HandCard({row,id,name,cost,reach,tag,rules,rival,site,hint,delta}:Face){
 const [,no,named]=name.match(/^(?:(\d) · )?(.*)$/)!,polling=rules.some(r=>r.when==='Polling place')
 // The venue leads the card and the place follows under it. A polling stop uses its short name, because the ballot box already says what it is.
 const title=polling?stops[named]??named:named
 const lines=effectLines(rules.filter(r=>r.kind!=='pair'&&r.when!=='Polling place'&&!r.quiet))
 return <span className="pcard">
  <span className="pcArt"><Photo id={id}/>{no&&<span className="stopNo" data-rival={rival||undefined} title={rival?'Map stop '+no+' · Rival campaigning here':'Map stop '+no}><span className="srOnly">Stop </span>{rival?<><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M1 0h1.600v1H11L8.800 4 11 7H2.600v7H1z"/></svg>{no} · Rival<span className="srOnly">, rival here</span></>:<><svg className="pinMark" viewBox="0 0 12 16" aria-hidden="true"><path d="M6 0a5 5 0 0 0-5 5c0 3.7 5 9.5 5 9.5s5-5.8 5-9.5a5 5 0 0 0-5-5zm0 7.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4z"/></svg>{no}</>}</span>}
  </span>
  <span className="pcHead"><span className="coin" aria-hidden="true">{cost}</span><b className="pcName" data-long={title.length>22?'very':title.length>18?'yes':undefined}>{title.replace('Pre-Poll','Pre\u2011Poll')}</b><span className="srOnly">, {cost} stamina. </span></span>
  {site?.trim()&&<span className="siteTag">{polling&&<><ModIcon of="votes"/><span className="srOnly">Polling place, counts in full. </span></>}<Where site={site} place={title} poll={polling}/></span>}
  {(delta||hint)&&<span className="srOnly">{delta?<Swap delta={delta}/>:hint}. </span>}
  <Line {...{row,tag,reach}}/>
  <span className="pcText"><span className="pcNote">{lines.length?lines.map((line,i)=><span className="effectLine" key={i} data-many={line.length>2||undefined}>{line.map(({rule:r,text},j)=><span key={j} className="effect" data-tight={text.length<6||undefined} title={r.when+' '+r.text}><ModIcon of={ruleIcon(r)}/><span aria-hidden="true">{text}</span><span className="srOnly">{r.when} {r.text}. </span></span>)}</span>):<span className="none">No extra effects</span>}</span></span>
 </span>
},same)

/** Decode every photo before the first deal so no card lands blank. */
let warmed=false
export function warmArt(){
 if(warmed)return
 warmed=true
 for(const id of Object.keys(cardArt)){
  if(!daily&&everyday.has(id))continue
  const img=new Image()
  img.src=artSrc(id)
  img.decode?.().catch(()=>{})
 }
}
