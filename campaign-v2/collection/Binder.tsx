// The card binder: a ring binder on the desk. Pages turn in 3D, cards sit in clear sleeves, and gaps carry their Dust price.
import {memo,useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties} from 'react'
import {byId,known,type Edition} from './catalogue'
import {legends,type Legend} from './legends'
import {foundIn,seriesCards,seriesList,seriesOf,type SeriesCard as SCard} from './series'
import {SeriesCard,SeriesViewer} from './SeriesCard'
import {Checklist,ChecklistViewer,type ChecklistPage} from './Checklist'
import {LegendCard,LegendViewer} from './LegendCard'
import {buy,favouritesKey,priceOf,wearBorder,type Profile} from './profile'
import {BorderTray} from './BorderTray'
import type {BorderKey} from './borders'
import {progress} from './mastery'
import {packName} from './access'
import {CARD_H,CARD_W,Inspector,TradingCard,type Face} from './TradingCard'
import {shelves,titles} from './store'
import {animationPace} from '../motion'
import {playCue,soundPref} from '../sound'
import {takeSeam} from './seam'
import './binder.css'

export const gradeNames:Record<string,string>={P:'Prism',A:'Holo Rare',B:'Gold',C:'Silver',D:'Bronze',E:'Common',F:'Unnumbered'}
export const stateColours:Record<string,string>={VIC:'#34317c',NSW:'#246892',QLD:'#873051',WA:'#8a6217',SA:'#96333b',TAS:'#246757',ACT:'#355c91',NT:'#a24c28','♛':'#5a4632','☑':'#b98a10','★':'#8a6a1c'}
const TURN=620,FLICK=.06,STAGGER=70
type Page={key:string,section:string,kind:'contents'|'cards'|'vault'|'series'|'checks',sheet?:ChecklistPage,series?:SCard[],title?:string,cards:Edition[],legends:Legend[]}
type Section={key:string,title:string,have:number,of:number}
function favourites(){
 try{return new Set<string>(JSON.parse(localStorage.getItem(favouritesKey)??'[]'))}catch{return new Set<string>()}
}
/** The closed binder's width for its height. It's the same binder on every screen, so only its size changes, never its shape. */
const SHAPE=.78
/** Every sleeve is the card's own shape plus an even margin, nine to a page. */
export function measure(){
 // A phone on its side opens the binder flat, like a computer does, with everything drawn finer.
 const W=innerWidth,H=innerHeight,short=H<560&&W>H*1.3,two=short||W>=900&&W>H*1.15,cols=3,rows=3
 const pick=(big:number,side:number,phone:number)=>short?side:two?big:phone
 const top=pick(56,46,56),chips=two?0:50,foot=pick(12,4,70),r=pick(40,17,21),hole=pick(17,8,10),gap=2*(r-hole),edge=pick(22,9,10),edgeY=pick(20,8,12),g=pick(8,3,6),m=pick(5,2,4),pad=pick(12,5,12)
 let ring=pick(44,20,26),outer=pick(14,6,8),cw=CARD_W,w=0,h=0
 const wide=two?(W-(short?150:108))/2:W-8,high=H-top-chips-foot-(two?short?4:10:10)
 for(;cw>30;cw-=.25){
  w=gap/2+edge+ring+outer+cols*(cw+2*m)+(cols-1)*g;h=2*edgeY+2*pad+rows*(cw*CARD_H/CARD_W+2*m)+(rows-1)*g
  h=Math.max(h,w/SHAPE);const more=h*SHAPE-w;if(h*SHAPE<=wide&&h<=high){ring+=more/2;outer+=more/2;w+=more;break}
 }
 const ch=cw*CARD_H/CARD_W,pw=w-gap/2-edge,ph=h-2*edgeY
 const x=two?W/2:Math.max((W-w)/2,6),y=top+chips+(H-top-chips-foot-ph)/2
 const sheet=Math.min((pw-ring-outer)/1000,(ph-20)/1310)
 return {two,short,cols,rows,per:cols*rows,phone:!two,
  style:{'--cs':cw/CARD_W,'--cw':cw+'px','--ch':ch+'px','--m':m+'px','--g':g+'px','--pw':pw+'px','--ph':ph+'px','--gap':gap+'px','--edge':edge+'px','--edgeY':edgeY+'px','--ring':ring+'px','--r':r+'px','--hole':hole+'px','--outer':outer+'px','--x':x+'px','--y':y+'px',
   '--sheet':sheet,'--sw':(pw-ring-outer)/sheet+'px','--sh0':(ph-20)/sheet+'px','--cols':cols} as CSSProperties,pw}
}
type Tools={album:Profile,face:(c:Edition)=>Face,stars:Set<string>,fresh:ReadonlySet<string>,pick:(c:Edition)=>void,order:(c:Edition)=>void,hold:(l:Legend)=>void,lift:(c:SCard)=>void,read:(p:ChecklistPage)=>void,visit:(section:string)=>void,sections:Section[]}
const hash=(s:string)=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7)
/** Light falls a little differently on every sleeve. */
const glare=(id:string)=>{const h=hash(id);return {'--ga':112+h%13+'deg','--gp':14+h%46+'%','--gr':(h%9-4)*.9+'deg'} as CSSProperties}

const nameOf=(s:SCard)=>s.who.map(p=>byId.get('leader:'+p)!.name).join(' and ')
const Sheet=memo(function Sheet({page,live,per,tools}:{page:Page,live:boolean,per:number,tools:Tools}){
 const {album,fresh}=tools
 if(page.kind==='contents'){
  const counted=tools.sections.filter(s=>s.key!=='★'&&s.key!=='☑'),have=counted.reduce((n,s)=>n+s.have,0),of=counted.reduce((n,s)=>n+s.of,0)
  const lead=counted.find(s=>s.key==='♛')!,vault=tools.sections.find(s=>s.key==='★')
  const bar=(s:{have:number,of:number})=><u style={{'--done':s.have/(s.of||1)} as CSSProperties}/>
  return <div className="bdContents">
   <h3>Card Binder</h3>
   <p><b>{have}</b> of {of} cards</p>{bar({have,of})}
   <div className="bdBig">
    <button onClick={()=>tools.visit('♛')}><span className="bdFan" aria-hidden="true">{['uh-01','gw-03','sh-09'].map(k=><img key={k} src={'../assets/series/'+k+'.webp'} alt="" draggable={false}/>)}</span><span className="bdSay"><b>{lead.title}</b><small>{lead.have} of {lead.of}</small>{bar(lead)}</span></button>
    <button onClick={()=>tools.visit('☑')}><span className="bdTicks" aria-hidden="true">{[1,1,0,1].map((on,i)=><i key={i} className={on?'on':undefined}/>)}</span><span className="bdSay"><b>Checklist</b><small>Every card and the odds</small></span></button>
   </div>
   <h4>Candidates</h4>
   <div className="bdStates">{counted.filter(s=>s!==lead).map(s=><button key={s.key} style={{'--c':stateColours[s.key]} as CSSProperties} aria-label={s.title+', '+s.have+' of '+s.of} onClick={()=>tools.visit(s.key)}><b>{s.key}</b><small>{s.have} of {s.of}</small>{bar(s)}</button>)}</div>
   {vault&&<button className="bdVault" onClick={()=>tools.visit('★')}><b>★ Vault Legends</b><small>{vault.have} found</small></button>}
  </div>
 }
 if(page.kind==='checks'&&page.sheet)return <button type="button" className="ckOpen" aria-label={'Read the '+page.sheet+' checklist'} onClick={()=>tools.read(page.sheet!)}><Checklist page={page.sheet} album={album}/></button>
 if(page.kind==='series')return <>{Array.from({length:per},(_,i)=>{
  const s=page.series?.[i],c=s&&byId.get('leader:'+s.who[0])
  if(!s||!c)return <div key={i} className="pocket" style={glare(page.key+i)}/>
  const owned=album.series.has(s.code),name=nameOf(s),ids=s.who.map(p=>'leader:'+p)
  return <div key={s.code} className={'pocket'+(owned?' mini':' missing')+(owned&&ids.some(id=>fresh.has(id))?live?' arrive':' await':'')} style={glare(s.code)}>
   {owned?<><div className="fitCard fitSeries"><SeriesCard card={s} name={name} number={album.series.get(s.code)} open={()=>tools.lift(s)}/></div>{ids.some(id=>tools.stars.has(id))&&<b className="starStick" aria-label="Favourite">★</b>}</>:
    <button className="gap" onClick={()=>tools.order(c)} aria-label={'Missing: '+name+' · '+s.series.name}><small>{s.code.toUpperCase()}</small><b>{name}</b><small>{s.series.name}</small><span className="priceTag packOnly">In packs</span></button>}
  </div>
 })}</>
 if(page.kind==='vault')return <>{Array.from({length:per},(_,i)=>{
  const l=page.legends[i]
  return <div key={l?.key??i} className={'vaultCase'+(l?'':' bare')+(l&&fresh.has('legend:'+l.key)?live?' arrive':' await':'')} style={glare(l?.key??'v'+i)}>
   {l&&<div className="vaultFit"><LegendCard legend={l} number={album.legends.get(l.key)!} open={()=>tools.hold(l)}/></div>}<i/><i/><i/><i/></div>
 })}</>
 return <>{Array.from({length:per},(_,i)=>{
  const c=page.cards[i]
  if(!c)return <div key={i} className="pocket" style={glare(page.key+i)}/>
  const owned=album.owned.has(c.id),price=priceOf(c.id)
  return <div key={c.id} data-card={c.id} className={'pocket'+(owned?' mini':' missing')+(owned&&fresh.has(c.id)?live?' arrive':' await':'')} style={glare(c.id)}>
   {owned?<><div className="fitCard"><TradingCard card={tools.face(c)} album={album} open={()=>tools.pick(c)}/></div>{tools.stars.has(c.id)&&<b className="starStick" aria-label="Favourite">★</b>}</>:
    <button className="gap" onClick={()=>tools.order(c)} aria-label={'Missing: '+c.name+' · '+c.number}><small>{c.number}</small><b>{c.name}</b><small>{c.seat??c.home??'Party Leader'}</small>
     <span className={'priceTag'+(price?'':' packOnly')}>{price?<>{price.toLocaleString()} <em>Dust</em></>:'In packs'}</span></button>}
  </div>
 })}</>
})

export function Binder({album,face,refresh,focus,close,shop}:{album:Profile,face:(c:Edition)=>Face,refresh:()=>void,/** Cards that have just arrived. */focus?:string[],close:()=>void,shop?:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),leafs=useRef(new Map<number,HTMLElement>())
 const [box,fit]=useState(measure),{two,per}=box
 const [query,search]=useState(''),[status,setStatus]=useState(''),[grade,setGrade]=useState(''),[kind,setKind]=useState('')
 const [panel,setPanel]=useState(false),[ordering,order]=useState<Edition>(),[note,warn]=useState('')
 const [stars,setStars]=useState(favourites),[held,hold]=useState<Legend>(),[lifted,lift]=useState<SCard>(),[reading,readSheet]=useState<ChecklistPage>(),[inspect,view]=useState<{items:Edition[],index:number}>()
 const [fresh,setFresh]=useState<ReadonlySet<string>>(()=>new Set(focus))
 const [turned,setTurned]=useState(0),[settled,settle]=useState(0),[flight,fly]=useState<{from:number,to:number}>()
 const at=useRef(0),wanted=useRef<number|undefined>(undefined),moving=useRef(true),timers=useRef<number[]>([])
 const pace=animationPace()
 const later=(f:()=>void,ms:number)=>{timers.current.push(window.setTimeout(f,ms))}

 const cards=useMemo(()=>known(album.owned),[album])
 const searching=!!(query.trim()||status||grade||kind)
 const order_=(a:Edition,b:Edition)=>a.kind===b.kind?a.number.localeCompare(b.number):a.kind==='candidate'?-1:1
 const {pages,sections}=useMemo(()=>{
  const home=(c:Edition)=>c.hidden?'★':c.kind==='leader'?'♛':c.pool??'★'
  const groups=['♛',...shelves,'★'].map(key=>({key,title:key==='★'?'Vault Legends':key==='♛'?'Leader Series':titles[key],cards:cards.filter(c=>home(c)===key).sort(order_)}))
  const found=legends.filter(l=>album.legends.has(l.key))
  const sections:Section[]=groups.filter(g=>g.key!=='★'||found.length||g.cards.length).map(g=>g.key==='★'?{key:g.key,title:g.title,have:found.length,of:found.length}:{key:g.key,title:g.title,have:g.cards.filter(c=>album.owned.has(c.id)).length,of:g.cards.length})
  sections.unshift({key:'☑',title:'Checklist',have:0,of:0})
  const pages:Page[]=[]
  const lay=(section:string,list:Edition[],kept:Legend[]=[])=>{
   const start=pages.length
   for(let i=0;i<kept.length;i+=per)pages.push({key:section+'v'+i,section,kind:'vault',cards:[],legends:kept.slice(i,i+per)})
   for(let i=0;i<list.length;i+=per)pages.push({key:section+i,section,kind:'cards',cards:list.slice(i,i+per),legends:[]})
   // A state always opens on a fresh spread.
   if(two&&!searching&&(pages.length-start)%2)pages.push({key:section+'end',section,kind:pages.at(-1)!.kind,cards:[],legends:[]})
  }
  if(searching){
   const words=query.trim().toLowerCase()
   lay('found',cards.filter(c=>(!kind||c.kind===kind)&&(!grade||c.grade===grade)&&[c.name,c.pool,c.state,c.party,c.seat,c.home,c.number].join(' ').toLowerCase().includes(words)&&
    (status==='stars'?stars.has(c.id):status==='played'?!!album.mastery[c.id]:status==='mastered'?progress(album.mastery[c.id]).stars===5:!status||album.owned.has(c.id)===(status==='owned')))
    .sort((a,b)=>Number(album.owned.has(b.id))-Number(album.owned.has(a.id))||order_(a,b)))
  }else{
   pages.push({key:'contents',section:'',kind:'contents',cards:[],legends:[]})
   for(const sheet of ['candidates','leaders'] as const)pages.push({key:'☑'+sheet,section:'☑',kind:'checks',sheet,cards:[],legends:[]})
   // Each series opens on its own page. The starter card shares one with Acting PM.
   const start=pages.length
   for(const s of [...seriesList].sort((a,b)=>+(b.key==='tb'||b.key==='bc')-+(a.key==='tb'||a.key==='bc')))if(s.key!=='db'){
    const list=seriesCards.filter(c=>c.series===s||s.key==='ap'&&c.series.key==='db')
    for(let i=0;i<list.length;i+=per)pages.push({key:s.key+i,section:'♛',title:s.name,kind:'series',series:list.slice(i,i+per),cards:[],legends:[]})
   }
   if(two&&(pages.length-start)%2)pages.push({key:'♛end',section:'♛',kind:'cards',cards:[],legends:[]})
   for(const g of groups)if(g.key!=='♛')lay(g.key,g.cards,g.key==='★'?found:[])
  }
  return {pages,sections}
 },[cards,album,per,two,searching,query,status,grade,kind,stars])
 const leaves=two?Math.ceil(pages.length/2):pages.length,last=two?Math.floor(pages.length/2):Math.max(0,pages.length-1)
 const front=(i:number)=>two?i*2:i,back=(i:number)=>two?i*2+1:-1
 const spot=(page:number)=>two?Math.ceil(page/2):page
 const shown=(two?[turned*2-1,turned*2]:[turned]).map(i=>pages[i]).filter((p):p is Page=>!!p)
 const section=(shown.find(p=>p.section)??shown[0])?.section??'',info=sections.find(s=>s.key===section)

 // ——— Turning ———
 const go=useCallback((to:number)=>{
  to=Math.max(0,Math.min(last,to))
  if(moving.current){wanted.current=to;return}
  const from=at.current,speed=animationPace()
  if(to===from)return
  if(!speed){at.current=to;setTurned(to);settle(to);return}
  moving.current=true
  fly({from,to});ride()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{at.current=to;setTurned(to);for(let i=0;i<Math.min(3,Math.abs(to-from));i++)later(()=>playCue('page',soundPref()),i*STAGGER*speed)}))
  later(land,(TURN+(Math.min(7,Math.abs(to-from))-1)*STAGGER)*speed+50)
 },[last])
 function land(){
  settle(at.current);fly(undefined);moving.current=false
  const next=wanted.current;wanted.current=undefined
  if(next!==undefined&&next!==at.current)later(()=>goRef.current(next),0)
 }
 // Each ring passes through the holes. It shows only on the near side of a turning page, so the page rides over it.
 const rings=useRef<HTMLDivElement>(null),riding=useRef(0)
 function ride(){
  cancelAnimationFrame(riding.current);let still=0
  const step=()=>{
   let l=-1,r=1,busy=false
   for(const el of leafs.current.values()){const c=new DOMMatrix(getComputedStyle(el).transform).m11;if(Math.abs(c)>.9995)continue;busy=true;if(Math.abs(c)<.045)continue;if(c>0)r=Math.min(r,c);else l=Math.max(l,c)}
   rings.current?.style.setProperty('--from',((l+1)*50).toFixed(2)+'%');rings.current?.style.setProperty('--to',((1-r)*50).toFixed(2)+'%')
   still=busy?0:still+1;if(still<12)riding.current=requestAnimationFrame(step)
  }
  riding.current=requestAnimationFrame(step)
 }
 useEffect(()=>()=>cancelAnimationFrame(riding.current),[])
 const goRef=useRef(go);goRef.current=go
 const visit=useCallback((key:string)=>{
  const page=pages.findIndex(p=>p.section===key)
  if(page>=0)go(spot(page))
 },[pages,go])
 function choose(key:string){
  if(!searching)return visit(key)
  clear();later(()=>visitRef.current(key),30)
 }
 const visitRef=useRef(visit);visitRef.current=visit
 function clear(){search('');setStatus('');setGrade('');setKind('');reset()}
 function reset(){timers.current.forEach(clearTimeout);timers.current=[];moving.current=false;wanted.current=undefined;fly(undefined);at.current=0;setTurned(0);settle(0)}
 function find(f:()=>void){f();reset()}

 // ——— Opening: the binder lands, the cover swings, then the pages run to anything new ———
 useLayoutEffect(()=>{
  const el=dialog.current!
  if(!el.open)el.showModal()
  playCue('thud',soundPref())
  const begin=()=>{
   moving.current=false
   const id=focus?.find(id=>pagesRef.current.some(p=>holds(p,id)))
   if(id)goRef.current(spotRef.current(pagesRef.current.findIndex(p=>holds(p,id))))
  }
  if(pace)later(begin,980*pace);else begin()
  const resize=()=>fit(measure())
  window.addEventListener('resize',resize)
  return ()=>{window.removeEventListener('resize',resize);timers.current.forEach(clearTimeout)}
 },[])
 const holds=(p:Page,id:string)=>!!p.series?.some(s=>s.who.some(w=>'leader:'+w===id))||p.cards.some(c=>c.id===id)||p.legends.some(l=>'legend:'+l.key===id)
 const pagesRef=useRef(pages);pagesRef.current=pages
 const spotRef=useRef(spot);spotRef.current=spot
 // Keep the same page in view when the window changes shape.
 const seen=useRef<string|undefined>(undefined)
 useLayoutEffect(()=>{
  const id=seen.current
  if(!id)return
  const p=pages.findIndex(p=>holds(p,id))
  if(p>=0){at.current=spot(p);setTurned(spot(p));settle(spot(p))}
 },[box])
 useEffect(()=>{const p=shown.find(p=>p.cards.length||p.legends.length||p.series);seen.current=p&&(p.series?'leader:'+p.series[0].who[0]:p.cards[0]?.id??'legend:'+p.legends[0].key)},[turned,pages])
 // New cards slide into their sleeves once, when their page is in front of you.
 const arriving=!flight&&!moving.current&&shown.some(p=>[...fresh].some(id=>holds(p,id)))
 useEffect(()=>{
  if(!arriving)return
  playCue('slide',soundPref())
  const ids=[...fresh].filter(id=>shown.some(p=>holds(p,id)))
  const timer=window.setTimeout(()=>setFresh(v=>new Set([...v].filter(id=>!ids.includes(id)))),900*pace+60)
  return ()=>clearTimeout(timer)
 },[arriving,turned])

 // ——— A finger or the mouse can take hold of the page ———
 const drag=useRef<{x:number,y:number,when:number,leaf:number,dir:number,f:number,lx:number,at:number,v:number}|undefined>(undefined)
 function down(e:React.PointerEvent){
  if(e.button||!e.isPrimary||moving.current||(e.target as Element).closest('.bdTabs,.bdTop,.bdFind,.bdVeil,.orderSlip,.bdTurn'))return
  drag.current={x:e.clientX,y:e.clientY,when:e.timeStamp,leaf:-1,dir:0,f:0,lx:e.clientX,at:e.timeStamp,v:0}
 }
 function pull(e:React.PointerEvent<HTMLElement>){
  const d=drag.current
  if(!d||!e.isPrimary)return
  const dx=e.clientX-d.x,dy=e.clientY-d.y
  if(!d.dir){
   // A thumb swings in an arc, so only a clearly downward stroke is let go.
   if(Math.abs(dy)>30&&Math.abs(dy)>Math.abs(dx)*2.2){drag.current=undefined;return}
   if(Math.abs(dx)<7)return
   d.dir=dx<0?1:-1;d.leaf=d.dir>0?at.current:at.current-1
   if(d.dir>0?at.current>=last:!at.current){drag.current=undefined;return}
   e.currentTarget.setPointerCapture(e.pointerId)
   if(pace)leafs.current.get(d.leaf)?.classList.add('held')
  }
  d.v=d.v*.5+(e.clientX-d.lx)/Math.max(1,e.timeStamp-d.at)*.5;d.lx=e.clientX;d.at=e.timeStamp
  // On a phone a short stroke of the thumb carries the page all the way.
  d.f=Math.max(0,Math.min(1,-dx*d.dir/(box.pw*(two?1.5:.62))))
  const el=leafs.current.get(d.leaf)
  if(!el||!pace)return
  const angle=d.dir>0?d.f*180:180-d.f*180
  ride();el.style.setProperty('--a',-angle+'deg');el.style.setProperty('--sh',String(Math.sin(angle*Math.PI/180)))
  el.style.setProperty('--z',String(angle>90?d.leaf+1:leaves-d.leaf))
 }
 function drop(e:React.PointerEvent){
  const d=drag.current;drag.current=undefined
  if(!d?.dir)return
  const el=leafs.current.get(d.leaf),flick=-d.v*d.dir,turn=e.type==='pointerup'&&(d.f>.3&&flick>-.1||Math.abs(e.clientX-d.x)>22&&flick>FLICK),rest=Math.max(.38,turn?1-d.f:d.f)*pace
  el?.classList.remove('held');el?.style.setProperty('--sh','0')
  const over=turn?d.dir>0:d.dir<0
  el?.style.setProperty('--a',over?'-180deg':'0deg');el?.style.setProperty('--z',String(over?d.leaf+1:leaves-d.leaf))
  if(el&&pace){el.style.setProperty('--turn',TURN*rest+'ms');later(()=>el.style.removeProperty('--turn'),TURN*rest+60);ride()}
  if(!turn)return
  at.current+=d.dir;setTurned(at.current);playCue('page',soundPref())
  if(!pace)return settle(at.current)
  moving.current=true
  later(land,TURN*rest+30)
 }

 /** A tap turns one page. Holding an arrow keeps turning. */
 const hold_=useRef(0),held_=useRef(false),press=(way:number)=>{
  const turn=()=>goRef.current((wanted.current??at.current)+way),stop=()=>{clearInterval(hold_.current);clearTimeout(hold_.current)}
  return {onClick:(e:React.MouseEvent)=>{if(e.detail===0||!held_.current)turn();held_.current=false},onPointerDown:()=>{held_.current=false;stop();hold_.current=window.setTimeout(()=>{held_.current=true;turn();hold_.current=window.setInterval(turn,430)},420)},onPointerUp:stop,onPointerCancel:stop,onPointerLeave:stop}
 }
 function favourite(id:string){
  const next=favourites()
  if(next.has(id))next.delete(id)
  else next.add(id)
  try{
   if(next.size)localStorage.setItem(favouritesKey,JSON.stringify([...next]))
   else localStorage.removeItem(favouritesKey)
   setStars(next)
  }catch{warn('Could not save favourite.')}
 }
 const [tray,setTray]=useState(false),[trying,tryOn]=useState<{id:string,key:BorderKey}>(),[trayProblem,trayWarn]=useState('')
 async function wear(id:string,key:BorderKey){
  try{
   const pay=()=>wearBorder(localStorage,id,key)
   await (navigator.locks?navigator.locks.request('campaign-28-wallet',pay):pay())
   tryOn(undefined);trayWarn('');refresh()
  }catch(e){trayWarn(e instanceof Error?e.message:'Could not change the border.')}
 }
 // What the card in hand looks like with the border being tried on.
 const inHand=useMemo(()=>trying?{...album,finishes:new Map(album.finishes).set(trying.id,trying.key)}:album,[album,trying])
 async function purchase(c:Edition){
  try{
   const pay=()=>buy(localStorage,c.id)
   await (navigator.locks?navigator.locks.request('campaign-28-wallet',pay):pay())
   setFresh(new Set([c.id]));order(undefined);warn('');refresh()
  }catch(e){warn(e instanceof Error?e.message:'Could not buy this card.')}
 }
 const [leaving,leave]=useState(false),[seam]=useState(takeSeam),[waiting,wait]=useState(!!seam)
 useLayoutEffect(()=>{if(!seam)return;let on=true;seam.arrive(dialog.current!.querySelector<HTMLElement>('.board.right')!).then(()=>{if(on)wait(false)});return ()=>{on=false;seam.back()}},[])
 function shut(){
  if(leaving)return
  if(!pace)return dialog.current?.close()
  leave(true);later(()=>dialog.current?.close(),(seam?520:240)*pace)
 }
 const pick=useCallback((c:Edition)=>{const items=pagesRef.current.filter(p=>p.section===pagesRef.current.find(p=>holds(p,c.id))?.section).flatMap(p=>p.cards).filter(x=>album.owned.has(x.id));view({items,index:items.indexOf(c)})},[album])
 const ask=useCallback((c:Edition)=>{warn('');order(c)},[])
 const tools=useMemo<Tools>(()=>({album,face,stars,fresh,pick,order:ask,hold,lift,read:readSheet,visit:k=>visitRef.current(k),sections}),[album,stars,fresh,pick,ask,sections])

 // Only the leaves near the open page exist. A long run borrows a few plain ones on the way.
 const mounted:{i:number,order:number}[]=[]
 const a=flight?Math.min(flight.from,flight.to):turned,b=flight?Math.max(flight.from,flight.to):turned
 const run=b-a,skip=run>7?run-7:0
 for(let i=Math.max(0,a-2);i<=Math.min(leaves-1,b+1);i++){
  const n=i-a
  if(skip&&n>=4&&n<4+skip)continue
  const slot=n<0||n>=run?0:n>=4+skip?n-skip:n
  mounted.push({i,order:flight&&flight.to<flight.from&&n>=0&&n<run?Math.min(run,7)-1-slot:slot})
 }
 const near=(i:number,t:number)=>i>=t-2&&i<=t+1
 const filled=(i:number)=>near(i,settled)||near(i,turned)||!!flight&&(i===flight.to||i===flight.to-1)
 /** Which rows of a leaf have cards in them, front or back. They make it thicker, and show at its edge. */
 const cardRows=(...both:(Page|undefined)[])=>Array.from({length:box.rows},(_,r)=>both.some(p=>p&&Array.from({length:box.cols},(_,c)=>r*box.cols+c).some(k=>p.series?p.series[k]&&album.series.has(p.series[k].code):p.legends.length?p.legends[k]:p.cards[k]&&album.owned.has(p.cards[k].id))))
 const side=(p:Page|undefined,which:string,visible:boolean,full:boolean)=>
  <div className={'side '+which+(p?.kind==='vault'?' dark':'')+(p?.kind==='contents'?' paper':p?.kind==='checks'?' paper checks':'')} inert={!visible}>
   {p&&full&&<Sheet page={p} live={visible&&!flight&&settled===turned} per={per} tools={tools}/>}
   {p&&!full&&p.kind!=='contents'&&p.kind!=='checks'&&Array.from({length:per},(_,k)=><div key={k} className={p.kind==='vault'?'vaultCase bare':'pocket'}/>)}
   <span className="shade"/><span className="holes" aria-hidden="true"><i/><i/><i/></span></div>
 const seriesTitle=[...new Set(shown.flatMap(p=>p.title??[]))].join(' · ')
 const inSeries=seriesCards.filter(c=>seriesTitle.split(' · ').includes(c.series.name))
 const total=cards.filter(c=>!c.hidden),have=total.filter(c=>album.owned.has(c.id)).length
 const inSection=pages.filter(p=>p.section===section&&(p.cards.length||p.legends.length||p.series)),pageNo=inSection.indexOf(shown.find(p=>inSection.includes(p))!)+1
 const tabs=<nav className="bdTabs" aria-label="Binder sections">{sections.map(s=><button key={s.key} aria-label={s.title} aria-pressed={!searching&&section===s.key} style={{'--tab':stateColours[s.key]} as CSSProperties} onClick={()=>choose(s.key)}><span>{s.key==='♛'?'Leaders':s.key==='☑'?'Checklist':s.key}</span></button>)}</nav>
 const chips=useRef<HTMLDivElement>(null)
 useEffect(()=>{const el=chips.current?.querySelector<HTMLElement>('[aria-pressed=true]'),nav=el?.parentElement;if(el&&nav)nav.scrollTo({left:el.offsetLeft-nav.clientWidth/2+el.offsetWidth/2,behavior:pace?'smooth':'auto'})},[section])
 const price=ordering&&priceOf(ordering.id)
 const count=searching?pages.flatMap(p=>p.cards):[]
 return <>
 <dialog ref={dialog} className={'binderDesk cmp'+(two?' two':' one')+(box.short?' short':'')+(leaving?' leaving':'')+(seam?' seam':'')+(waiting?' wait':'')} style={{...box.style,'--pace':pace,'--turn':TURN*pace+'ms'} as CSSProperties} aria-label="Card Binder"
  onPointerDown={down} onPointerMove={pull} onPointerUp={drop} onPointerCancel={drop}
  onClose={e=>{if(e.target===e.currentTarget)close()}}
  onCancel={e=>{e.preventDefault();if(e.target!==e.currentTarget)return;if(ordering)order(undefined);else if(panel)setPanel(false);else shut()}}
  onKeyDown={e=>{if((e.target as Element).matches('input,select'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go((wanted.current??at.current)+(e.key==='ArrowRight'?1:-1))}}}>
  <div className="bdScene" aria-hidden="true"><img className="bdPen" src="../assets/img/spill/pen-above.webp" alt=""/><img className="bdMug" src="../assets/img/spill/mug-above.webp" alt=""/></div>
  <header className="bdTop">
   <button className="bdPill" onClick={shut} aria-label="Close binder">‹ Back</button>
   <h2 aria-live="polite">{searching?'Found':seriesTitle||(info?.title??'Card Binder')}<small>{searching?count.length+(count.length===1?' card':' cards'):info?(section==='☑'?have+' of '+total.length+' cards':section==='★'?info.have+' found':inSeries.length?inSeries.filter(c=>album.series.has(c.code)).length+' of '+inSeries.length+' cards':info.have+' of '+info.of+' cards'):have+' of '+total.length+' cards'}</small></h2>
   <div><span className="bdDust"><b>{album.dust.toLocaleString()}</b> Dust</span><button className="bdPill" aria-expanded={panel} onClick={()=>setPanel(v=>!v)}>Find{searching&&<i/>}</button></div>
  </header>
  {!two&&<div ref={chips} className="bdChips">{tabs}</div>}
  <div className="book">
   <div className="board right"/>
   {two&&tabs}
   <div className="board left"><div className="lining">{two&&<div className="masteryCard"><h3>Card Mastery</h3><p>Earn a point each time you finish, win, or meet your target with a card.</p><dl>{[1,3,6,10,15].map((n,i)=><div key={n}><dt>{'★'.repeat(i+1)}</dt><dd>{n} {n===1?'point':'points'}</dd></div>)}</dl><p>Stars are for show. They never change what a card does.</p></div>}</div>
    <div className="outside"><b>Campaign ’28</b><span>Card Binder</span></div></div>
   <div className="spine"/>
   {two&&a>0&&<div className="stack left" style={{'--n':Math.min(12,a)} as CSSProperties}/>}
   {b<leaves&&<div className="stack right" style={{'--n':Math.min(12,leaves-b)} as CSSProperties}/>}
   {mounted.map(({i,order})=>{
    const over=i<turned,full=filled(i),rows=cardRows(pages[front(i)],pages[back(i)])
    return <div key={i} ref={el=>{if(el)leafs.current.set(i,el);else leafs.current.delete(i)}} className={'leaf'+(rows.some(Boolean)?' full':'')+(over?' over':'')+(flight&&i>=a&&i<b?' turning':'')}
     style={{'--a':over?'-180deg':'0deg','--z':over?i+1:leaves-i,'--d':order*STAGGER*pace+'ms'} as CSSProperties}>
     <div className="flex">{side(pages[front(i)],'front',i===turned,full)}{side(pages[back(i)],'back',two&&i===turned-1,full)}
      {rows.length>0&&<><span className="edge out" aria-hidden="true">{rows.map((r,k)=><i key={k} className={r?'cards':undefined}/>)}</span><span className="edge top" aria-hidden="true"/><span className="edge base" aria-hidden="true"/></>}</div>
    </div>
   })}
   <div className="rings" ref={rings} aria-hidden="true"><i/><i/><i/></div>
  </div>
  {!pages.length&&<p className="bdNone">No matching cards.<button className="bdPill" onClick={clear}>Clear Search</button></p>}
  <button className="bdTurn prev" aria-label="Previous page" disabled={!turned} {...press(-1)}>‹</button>
  {box.phone&&<span className="bdPage">{pageNo?<>Page {pageNo} of {inSection.length}<small>Swipe to turn</small></>:'Swipe to turn'}</span>}
  <button className="bdTurn next" aria-label="Next page" disabled={turned>=last} {...press(1)}>›</button>
  {panel&&<><div className="bdVeil" onClick={()=>setPanel(false)}/><aside className="bdFind" aria-label="Find cards">
   <div className="bdFindHead"><h3>Find Cards</h3><button aria-label="Close find" onClick={()=>setPanel(false)}>×</button></div>
   <input type="search" aria-label="Search binder" placeholder="Name, seat or number" value={query} onChange={e=>find(()=>search(e.target.value))}/>
   <div className="bdPick">{([['Collection status',status,setStatus,{'':'All cards',owned:'Collected',missing:'Missing',stars:'★ Favourites',played:'Played',mastered:'Mastered'}],['Card kind',kind,setKind,{'':'Everyone',candidate:'Candidates',leader:'Party Leaders'}],['Rarity',grade,setGrade,{'':'All rarities',...gradeNames}]] as const).map(([label,value,set,options])=>
    <select key={label} aria-label={label} value={value} onChange={e=>find(()=>set(e.target.value))}>{Object.entries(options).sort(([x],[y])=>Number(!!x)-Number(!!y)).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>)}</div>
   <div className="bdFindFoot"><b aria-live="polite">{searching?count.length+' found, '+count.filter(c=>album.owned.has(c.id)).length+' collected':have+' of '+total.length+' collected'}</b>{searching&&<button className="bdPill" onClick={clear}>Clear</button>}<button className="bdPill gold" onClick={()=>setPanel(false)}>Show Pages</button></div>
   {!two&&<details><summary>Card Mastery</summary>Earn a point for finishing, winning and meeting your target. Stars appear at 1, 3, 6, 10 and 15 points. They don’t change card effects.</details>}
   <details><summary>Photo Credits</summary><ul className="photoCredits">{[...new Map(cards.map(c=>[c.name+c.art.credit,c])).values()].map(c=><li key={c.id}><b>{c.name}</b> {c.art.credit}</li>)}</ul></details>
  </aside></>}
  {ordering&&<><div className="bdVeil" onClick={()=>order(undefined)}/><div className="orderSlip" role="group" aria-label={'Get '+ordering.name}>
   <button className="slipX" aria-label="Put the slip away" onClick={()=>order(undefined)}>×</button>
   <small>{seriesOf(ordering.id)?seriesOf(ordering.id)!.code.toUpperCase()+' · '+seriesOf(ordering.id)!.series.name:ordering.number+' · '+gradeNames[ordering.grade]}</small><h3>{ordering.name}</h3><p>{ordering.seat??ordering.home??'Party Leader'} · {seriesOf(ordering.id)&&foundIn(seriesOf(ordering.id)!)?'In '+foundIn(seriesOf(ordering.id)!):seriesOf(ordering.id)?'In every pack, one at a time':'Found in '+packName(ordering)}</p>
   {price?<><p className="slipPrice"><b>{price.toLocaleString()}</b> Dust <span>You have {album.dust.toLocaleString()}</span></p>
    <button className="slipBuy" disabled={album.dust<price} onClick={()=>purchase(ordering)}>{album.dust<price?'Need '+(price-album.dust).toLocaleString()+' More Dust':'Buy This Card'}</button></>:<p>Leaders only come in packs.</p>}
   <button className="slipShop" onClick={()=>view({items:[ordering],index:0})}>Look at the Card</button>
   {shop&&<button className="slipShop" onClick={()=>{dialog.current?.close();shop()}}>Go to the Shop</button>}
   {note&&<p role="alert">{note}</p>}
  </div></>}
 </dialog>
 {reading&&<ChecklistViewer page={reading} album={album} close={()=>readSheet(undefined)}/>}
 {lifted&&<SeriesViewer card={lifted} name={nameOf(lifted)} number={album.series.get(lifted.code)} close={()=>lift(undefined)}>
  <span className="seriesDo"><button type="button" onClick={()=>{const items=lifted.who.flatMap(p=>byId.get('leader:'+p)??[]);lift(undefined);view({items,index:0})}}>See Playing Card</button></span>
 </SeriesViewer>}
 {held&&<LegendViewer legend={held} number={album.legends.get(held.key)!} close={()=>hold(undefined)}/>}
 {inspect&&<Inspector origin={i=>dialog.current?.querySelector('.side:not([inert]) [data-card="'+inspect.items[i]?.id+'"] .interactiveCard')} cards={inspect.items.map(face)} start={inspect.index} album={inHand} room={tray?190:0} onSelect={()=>{tryOn(undefined);trayWarn('')}} close={()=>{view(undefined);setTray(false);tryOn(undefined);trayWarn('')}}
  foot={c=>album.owned.has(c.id)&&(tray?<BorderTray card={c} album={album} trying={trying?.id===c.id?trying.key:undefined} tryOn={key=>{trayWarn('');tryOn(key&&{id:c.id,key})}} wear={key=>wear(c.id,key)} close={()=>{setTray(false);tryOn(undefined);trayWarn('')}} problem={trayProblem}/>:<><button aria-pressed={stars.has(c.id)} onClick={()=>favourite(c.id)}>{stars.has(c.id)?'★ Favourite':'☆ Add to Favourites'}</button><button onClick={()=>setTray(true)}>Borders</button></>)}/>}
 </>
}
