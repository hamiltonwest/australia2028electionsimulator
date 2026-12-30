// Election night as XYZ News streams it: the set and its two screens, the captions, the live chat, and your own results once the count is over.
import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {Mark} from './Mark'
import {animationPace} from './motion'
import {gained,newsworthy,seatsWon,type LiveRow} from './broadcast'
import {country as countryScreens,ink,national,Pair,Screen,SeatBoard,seatScreens,SeatsWon,tag,titles,type ScreenId,type Shown} from './LiveScreens'
import {comments,crowd,line,onBooth,onCall,onSeat,opening,type Line,type Mood} from './chatter'
import {imageOf} from './data'
import {partyNames} from './partyColours'
import './liveStream.css'

export type Caption={key:string,code:string,title:string,chip?:string,how?:string,pair?:{a:string,b:string,v:number},sub:string}
const seatCaption=(r:LiveRow):Caption=>{const gain=gained(r),known=r.mem&&r.mem!=='—';return {key:'s'+r.name,code:r.winner,title:r.name,chip:r.state,how:gain?'Gain':'Retain',pair:{a:r.winner,b:r.runner,v:50+r.margin},sub:known?r.mem+(gain?' defeated':' returned'):gain?'Gained from '+tag(r.held):'Held'}}
/** The studio's own logo: the one on XYZ News stories in the sandbox. */
export const Atom=()=><svg className="xyz" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="2.6"><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(45 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(-45 16 16)"/></g><circle cx="16" cy="16" r="2.6" fill="currentColor"/></svg>
export const Telly=()=><svg className="tellyMark" viewBox="0 0 30 28" aria-hidden="true"><path d="M10 1.500l5 5.500 5-5.500" fill="none" stroke="#0c5ea8" strokeWidth="2.6" strokeLinecap="round"/><rect x="1" y="7" width="28" height="20" rx="5" fill="#0c5ea8"/><rect x="5" y="11" width="14" height="12" rx="2.5" fill="#fff"/><circle cx="24" cy="14" r="1.9" fill="#f4c430"/><circle cx="24" cy="20" r="1.9" fill="#f4c430"/></svg>
const Icon=({d}:{d:string})=><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>

export const Face=({name}:{name:string})=><img className="lvMe" src={imageOf(name)} alt="" onError={e=>{e.currentTarget.style.visibility='hidden'}}/>
const Tick=()=><svg className="lvTick" viewBox="0 0 16 16" role="img" aria-label="Verified"><path d="M8 .8l1.900 1.500 2.400-.2.600 2.300 2 1.300-.9 2.300.9 2.300-2 1.300-.6 2.300-2.400-.2L8 15.200l-1.900-1.500-2.400.2-.6-2.300-2-1.300.9-2.300-.9-2.300 2-1.300.6-2.300 2.400.2z"/><path d="M5 8.200l2.100 2.100L11.200 6"/></svg>
/** What people said underneath, once the stream is over. */
export function Comments({name,place,mood,seed}:{name:string,place:string,mood:Mood,seed:number}){
 const list=useMemo(()=>comments(name,place,mood,seed),[name,place,mood,seed]),[liked,like]=useState<readonly number[]>([])
 return <section className="rsTalk"><h3>Comments <small>{(1200+seed%1900).toLocaleString('en-AU')}</small></h3>{list.map((c,i)=><article key={c.who}><i style={{'--c':c.ink} as CSSProperties} aria-hidden="true">{c.who[1].toUpperCase()}</i><div><p><b>{c.who}</b> {c.ago}</p><p>{c.text}</p>
  <button type="button" aria-pressed={liked.includes(i)} aria-label={'Like the comment by '+c.who} onClick={()=>like(x=>x.includes(i)?x.filter(y=>y!==i):[...x,i])}><Icon d="M7 11v9H4v-9zM7 11l4-8c1.700 0 2.500 1 2.200 2.700L12.500 9H19c1.200 0 2 1 1.700 2.200l-1.500 7c-.2 1-1 1.800-2.200 1.800H7"/>{(c.likes+Number(liked.includes(i))).toLocaleString('en-AU')}</button></div></article>)}</section>
}

type Props={shown:Shown,/** The live map, for the big screen. */map:ReactNode,place:string,note?:string,time:string,zone:string,
 /** Counting your own seat, counting the country, or done. */phase:'count'|'nation'|'done',/** A local call, once it is made. */call?:Caption,/** The banner across the picture. */banner?:{small:string,text:string},
 speed:number,setSpeed:(n:number)=>void,skip:()=>void,/** Whose laptop it is: the candidate, or the leader. They react as themselves. */viewer:string,/** How their night is going. */mood:Mood,results?:ReactNode}
export function LiveStream({shown,map,place,note,time,zone,phase,call,banner,speed,setSpeed,skip,viewer,mood,results}:Props){
 const {called,rows,house,local}=shown,done=phase==='done',pace=useMemo(()=>animationPace(),[])
 const [wide,setWide]=useState(()=>innerWidth>980),[screen,show]=useState<ScreenId>('map'),[tab,open]=useState<'chat'|'results'>(done?'results':'chat'),[theatre,setTheatre]=useState(false)
 useEffect(()=>{const m=matchMedia('(min-width:981px)'),f=()=>setWide(m.matches);m.addEventListener('change',f);return ()=>m.removeEventListener('change',f)},[])
 // Your results are what you came for, so they open as the count closes.
 useEffect(()=>{if(done)open('results')},[done])
 // The set is drawn at one size and scaled to the player.
 const root=useRef<HTMLDivElement>(null),player=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const el=root.current!,fit=()=>{
   el.style.setProperty('--page',el.clientHeight+'px')
   if(innerWidth>980){const room=(el.clientHeight-46-68)*16/9,most=el.clientWidth-36-(theatre?0:16+330);el.style.setProperty('--player',Math.floor(Math.max(300,Math.min(room,most)))+'px')}
   const b=player.current!;b.style.setProperty('--fit',String(b.clientWidth/(innerWidth>980?1280:760)))
  },watch=new ResizeObserver(fit)
  fit();watch.observe(el);watch.observe(player.current!);return ()=>watch.disconnect()
 },[theatre,wide])
 // Captions: the newest call worth telling, then the night's big moments once it is over.
 const [cap,say]=useState<Caption>(),shownAt=useRef(0),turn=useRef(0)
 useEffect(()=>{
  if(phase!=='nation'||!called.length)return
  const now=performance.now();if(now-shownAt.current<1500*pace/speed)return
  shownAt.current=now;const fresh=called.slice(-12),news=fresh.filter(gained);turn.current++
  say(seatCaption((turn.current%2&&news.length?news:fresh).at(-1)!))
 },[called.length,phase])
 useEffect(()=>{
  if(!done)return
  const list=[...(call?[call]:[]),...newsworthy(rows).map(seatCaption)];let i=0;say(list[0])
  if(!pace)return
  const id=setInterval(()=>say(list[++i%list.length]),4600);return ()=>clearInterval(id)
 },[done])
 const booth=local&&local.k?local.booths[local.k-1]:undefined
 const caption:Caption|undefined=phase==='count'?call??(booth&&local?{key:'b'+booth.name,code:booth.v>=50?local.me:local.rival,title:booth.kind==='postal'?'Postal Votes':booth.name,chip:booth.kind==='booth'?'BOOTH':booth.kind==='postal'?'POSTALS':'EARLY VOTING',pair:booth.v>=50?{a:local.me,b:local.rival,v:booth.v}:{a:local.rival,b:local.me,v:100-booth.v},sub:local.times[local.k-1]+' · '+local.k+' of '+local.n+' polling places in'}:{key:'open',code:'',title:place,chip:'POLLS CLOSED',sub:'First results from about 6:45 pm '+zone}):cap??(call||{key:'open',code:'',title:local?'Around the Country':'Polls Closed',sub:'76 of 150 seats are needed to govern'})
 // The chat keeps up with the captions.
 const talk=useMemo(()=>crowd(viewer,place,Math.floor(Math.random()*2**32)),[viewer,place])
 const [lines,add]=useState<Line[]>(()=>done?[line(0,'That’s the count for '+place+'. Thanks for watching.','host'),...Array.from({length:9},(_,i)=>line(i+1,talk.one(mood)))]:opening(place)),next=useRef(100),heard=useRef(0)
 const post=(text:string,from?:'host'|'you')=>add(x=>[...x.slice(-24),line(next.current++,text,from,viewer)])
 // People take a moment to type.
 const typing=useRef<number[]>([]),soon=(texts:string[],first=700)=>texts.forEach((t,i)=>{if(!pace)return post(t);typing.current.push(window.setTimeout(()=>post(t),first+i*850+(t.length*13)%420))})
 useEffect(()=>()=>typing.current.forEach(clearTimeout),[])
 // The mood of the room turns with the count, and boils over when it ends.
 const felt=useRef(mood)
 useEffect(()=>{if(felt.current===mood)return;felt.current=mood;if(pace)soon(Array.from({length:done||mood==='won'||mood==='lost'?5:2},()=>talk.one(mood)),500)},[mood])
 useEffect(()=>{
  if(!pace||!caption||caption.key==='open')return
  if(caption===call)return post(onCall(caption.title+(caption.how==='Retain'?' stays with ':' goes to ')+(partyNames[caption.code]??tag(caption.code))),'host')
  if(phase==='count'&&booth&&local)return ++heard.current%2?post(onBooth(caption.title,caption.code,caption.pair!.v,heard.current>>1)):undefined
  const r=rows.find(x=>'s'+x.name===caption.key);if(r&&!(done&&next.current%3))post(onSeat(r,next.current))
  else next.current++
 },[caption?.key])
 useEffect(()=>{if(banner&&pace&&!local)post(banner.text+'!','host')},[!!banner])
 const [floats,float]=useState<{id:number,e:string}[]>([])
 const taps=useRef<number[]>([])
 const react=(e:string)=>{
  const id=next.current,now=performance.now();post(e,'you')
  taps.current=[...taps.current.filter(t=>now-t<5000),now]
  if(taps.current.length<6)soon(talk.back(e,mood,taps.current.length>3))
  if(pace){float(f=>[...f.slice(-7),{id,e}]);setTimeout(()=>float(f=>f.filter(x=>x.id!==id)),1700)}
 }
 const w=seatsWon(called),strip=local&&phase==='count'?undefined:[['COA',w.c],['ALP',w.a],['ON',w.on],['GRN',w.g],['OTH',w.o]] as [string,number][]
 const ids=local?seatScreens:countryScreens,ready=(id:ScreenId)=>!local||!national.has(id)||phase!=='count'
 const at=ready(screen)?screen:'map',body=at==='map'?null:<Screen id={at} {...shown}/>
 const board=local?<SeatBoard {...local} note={note}/>:<SeatsWon {...shown}/>
 const buttons=ids.map(id=><button key={id} type="button" aria-pressed={at===id} disabled={!ready(id)} title={ready(id)?undefined:'Once the country is counted'} onClick={()=>show(id)}>{titles[id]}</button>)
 const watching=(184200+called.length*431+(local?.k??0)*977).toLocaleString('en-AU')
 const side=<section className="lvSide" data-tab={tab}>
  <header role="tablist" aria-label="Beside the video"><button type="button" role="tab" aria-selected={tab==='chat'} onClick={()=>open('chat')}>Live Chat</button>{done&&<button type="button" role="tab" aria-selected={tab==='results'} onClick={()=>open('results')}>Your Results</button>}<small>{watching} watching</small></header>
  {tab==='chat'&&<div className="lvChat"><div className="lvLines" aria-hidden="true">{lines.map(l=><p key={l.id} data-from={l.from} style={{'--c':l.ink} as CSSProperties}><i>{l.from==='host'?<Atom/>:l.from==='you'?<Face name={viewer}/>:l.who[0].toUpperCase()}</i><span><b>{l.who}{l.from&&<Tick/>}</b>{l.text}</span></p>)}</div>
   <div className="lvAs"><Face name={viewer}/><span>Reacting as <b>{viewer}</b></span><Tick/></div><footer role="group" aria-label={'React as '+viewer}>{[['👏','Clap'],['😮','Wow'],['😬','Yikes'],['🌭','Democracy sausage']].map(([e,n])=><button key={n} type="button" aria-label={n} onClick={()=>react(e)}>{e}</button>)}{floats.map(f=><i key={f.id} className="lvFloat" style={{'--x':f.id*37%60-30} as CSSProperties}>{f.e}</i>)}</footer></div>}
  {done&&<div className="lvResults" hidden={tab!=='results'}>{results}</div>}</section>
 return <div className={'lv'+(theatre?' theatre':'')+(done?' done':'')} ref={root}>
  <div className="lvTop"><span className="lvLogo"><Telly/>telly</span><span className="lvSearch" aria-hidden="true">{(local?place.toLowerCase()+' ':'2028 ')+'election results live'}<i><Icon d="M10.500 4a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM15.500 15.500L20 20"/></i></span><Face name={viewer}/></div>
  <div className="lvBody"><div className="lvMain">
   <div className="lvPlay" ref={player}><div className="set">
    <div className="tv tvA"><div className="tvScreen"><div className="tvHead"><b>{titles[wide?at:'map']}</b><span>{phase==='count'?Math.round(local?.pct??0)+'% counted':called.length+' of 150 called'}</span></div><div className="tvBody"><div className="tvMap" data-away={wide&&at!=='map'||undefined}>{map}</div>{wide&&body}</div>{wide&&<div className="tvMenu" role="group" aria-label="Big Screen">{buttons}</div>}</div></div>
    {wide&&<div className="tv tvB"><div className="tvScreen">{board}</div></div>}
    {banner&&<div className="lvBanner" role="status"><small><Atom/>{banner.small}</small><b>{banner.text}</b></div>}
    <div className="l3"><div className="l3Seat" key={caption?.key} data-how={caption?.how}><span className="l3Pic" style={{'--p':caption?.code?ink(caption.code):'#1f6fff'} as CSSProperties}>{caption?.code?<Mark code={caption.code}/>:<Atom/>}</span><div><p><b>{caption?.title}</b>{caption?.chip&&<i>{caption.chip}</i>}{caption?.how&&<em>{caption.how}</em>}{caption?.pair&&<Pair {...caption.pair}/>}</p><small>{caption?.sub}</small></div></div>
     <div className="l3Brand"><span><Atom/>XYZ NEWS</span><small>Election ’28</small></div>
     <div className="l3Won">{strip?<><span className="k">Seats Won</span>{strip.map(([c,n])=><span key={c} style={{'--p':c==='OTH'?'#7d8693':ink(c)} as CSSProperties}>{c==='OTH'?'OTH':tag(c)} <b>{n}</b></span>)}<span style={{'--p':'#11151f'} as CSSProperties}>? <b>{150-called.length}</b></span></>:local&&<><span className="k">{place}</span><span style={{'--p':ink(local.me)} as CSSProperties}>{tag(local.me)} <b>{local.share===undefined?'–':local.share.toFixed(1)}</b></span><span style={{'--p':ink(local.rival)} as CSSProperties}>{tag(local.rival)} <b>{local.share===undefined?'–':(100-local.share).toFixed(1)}</b></span><span style={{'--p':'#11151f'} as CSSProperties}>Counted <b>{Math.round(local.pct)}%</b></span></>}</div>
     <div className="l3Time">{time} {zone}</div></div></div>
    <i className="lvLine" aria-hidden="true"/></div>
   <div className="lvHead"><span className="lvAv"><Atom/></span><div><h1>{!done&&<em>Live</em>}{local?place+' Results':'2028 Federal Election Results'} | XYZ News</h1><small>XYZ News · 1.2M subscribers</small></div>
    {!done&&<div className="nControls" role="group" aria-label="Count Speed">{[1,2,4].map(x=><button key={x} type="button" aria-pressed={speed===x} onClick={()=>setSpeed(x)}>{x}×</button>)}<button type="button" className="nSkipBtn" onClick={skip}>Skip to Result</button></div>}
    {wide&&<button type="button" className="lvTheatre" aria-pressed={theatre} aria-label="Theatre mode" title="Theatre mode" onClick={()=>setTheatre(!theatre)}><Icon d="M3 6h18v12H3zM15 6v12"/></button>}</div>
   {wide&&<p className="lvDesc"><b>{watching} watching</b> Every seat as it’s called, with the results map, swings, close seats and defeated members on the big screen. XYZ News and its viewers are fictional, and every result here is simulated.</p>}
  </div>{side}</div>
   {!wide&&<section className="lvCount" aria-label="Live Count"><div className="lvPick" role="group" aria-label="Second Screen">{buttons.map((b,i)=>i?b:<button key="board" type="button" aria-pressed={at==='map'} onClick={()=>show('map')}>{local?place:'Seats Won'}</button>)}</div><div className="lvBoard"><div className="tvScreen">{body??board}</div></div></section>}
 </div>
}
