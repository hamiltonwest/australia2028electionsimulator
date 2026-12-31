// The campaign office screen. Four offers, one bar that buys or sells, and what you own. Rules are in office.ts.
import {cardOf,rowNames,types} from './deck'
import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {artSrc} from './cardArt'
import {ModIcon,withIcons} from './Mod'
import {TierMark} from './PlayCard'
import {animationPace} from './motion'
import {dayName} from './days'
import {LAST,ahead,bookingBlock,bookingsOf,buyBlock,effectiveLevel,item,levelOf,perkCap,purchases,refreshBlock,refreshPrice,refund,reserveCap,sellBlock,tomorrowOf,upgradeBlock,type Office,type Owned} from './office'
import {categoryName,passOf,ruleOf,upgradePrice,type Item} from './officeStock'
import {OfficeRoom} from './OfficeRoom'
import {WallTab,type Wall} from './OfficeWall'
import './office.css'

export type Doing={type:'exchange',pick:number}|{type:'buy',slot:number}|{type:'sell',uid:number,discard?:true}|{type:'upgrade',uid:number}|{type:'undo'}|{type:'refresh'}|{type:'next'}
type Pick={from:'offer',slot:number}|{from:'owned',uid:number}
const same=(a:Pick|undefined,b:Pick)=>!!a&&a.from===b.from&&(a.from==='offer'?a.slot===(b as {slot:number}).slot:a.uid===(b as {uid:number}).uid)
const rows=['Venue','Diary','Crew']
const label=(x:Item)=>x.kind==='perk'?(x.category?categoryName[x.category]+' · ':'')+x.tier![0].toUpperCase()+x.tier!.slice(1):x.kind==='booking'?'Booking · '+rows[x.row!]:'Advantage · Once'
const Arrow=({d}:{d:string})=><svg viewBox="0 0 24 24"><path d={d}/></svg>
const Picture=({x}:{x:Item})=>x.kind==='booking'?<img src={artSrc(x.id)} alt="" draggable={false}/>:<span className="ofMark"><ModIcon of={x.icon}/></span>

export function OfficeDesk({office:s,place,dispatch,side,peek,wall}:{/** Tonight's graph and map. */wall?:Wall,office:Office,place:'Electorate Office'|'Campaign HQ',dispatch:(d:Doing)=>void,side?:ReactNode,/** Step out to the map and come back to the same desk. */peek?:()=>void}){
 const [picked,pick]=useState<Pick>(),[sure,confirm]=useState(false),[held,hold]=useState<Pick>(),[over,hover]=useState(false),[said,say]=useState(''),[tab,turn]=useState<'offers'|'wall'>('offers')
 const bar=useRef<HTMLDivElement>(null),go=useRef<HTMLButtonElement>(null),lift=useRef<{end:()=>void}>(undefined),moved=useRef(false)
 const clear=()=>{pick(undefined);confirm(false)}
 // Anything settled, or a new evening, starts from an empty bar.
 useEffect(()=>{clear();lift.current?.end()},[s.revision])
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){lift.current?.end();clear()}}
  addEventListener('keydown',key);return ()=>{removeEventListener('keydown',key);lift.current?.end()}
 },[])

 /** What the bar would do with this card. The direction follows who owns it, so a drag can never turn a purchase into a sale. */
 const deal=(p:Pick|undefined)=>{
  if(!p)return undefined
  if(p.from==='offer'){
   const o=s.stock[p.slot];if(!o||!('id' in o))return undefined
   const x=item(o.id);return {x,verb:'Buy',change:-o.price,why:buyBlock(s,o),act:{type:'buy',slot:p.slot} as Doing,free:false}
  }
  const o=[...s.perks,...s.reserves].find(q=>q.uid===p.uid);if(!o)return undefined
  const x=item(o.id),back=refund(o,s);return {x,verb:back?'Sell':'Discard',change:back,why:sellBlock(s,o.uid),act:{type:'sell',uid:o.uid,...(back?{}:{discard:true as const})} as Doing,free:!back,paid:o.paid,owned:o}
 }
 const cap=perkCap(s),now=deal(held??picked)
 const settle=(p:Pick|undefined)=>{
  const t=deal(p);if(!t||t.why||s.exchange)return
  // Selling something for nothing takes a second, deliberate tap.
  if(t.free&&!sure){pick(p);confirm(true);return}
  say((t.verb==='Buy'?'Bought ':t.verb==='Sell'?'Sold ':'Discarded ')+t.x.name+'. '+s.pp+' to '+(s.pp+t.change)+' PP.'+(t.x.kind==='perk'?' '+(purchases(s)+Number(t.verb==='Buy')-Number(t.verb!=='Buy'&&s.setup.variant==='active'))+' of '+cap+' perks '+(s.setup.variant==='active'?'held.':'purchased.'):''))
  dispatch(t.act)
 }
 /** Mouse drags start anywhere on the card. Touch drags start on the picture, so the rest of the card still scrolls. */
 const grab=(p:Pick)=>(e:React.PointerEvent<HTMLElement>)=>{
  if(e.button||lift.current||e.pointerType!=='mouse'&&!(e.target as HTMLElement).closest('[data-grip]'))return
  const el=e.currentTarget,id=e.pointerId,x=e.clientX,y=e.clientY;let up=false,on=false
  moved.current=false
  const inside=(ev:PointerEvent)=>{const b=bar.current!.getBoundingClientRect();return ev.clientX>=b.left&&ev.clientX<=b.right&&ev.clientY>=b.top-14&&ev.clientY<=b.bottom+14}
  const move=(ev:PointerEvent)=>{
   if(ev.pointerId!==id)return
   const dx=ev.clientX-x,dy=ev.clientY-y
   if(!up){if(Math.hypot(dx,dy)<9)return;up=moved.current=true;hold(p);confirm(false);el.setPointerCapture?.(id)}
   ev.preventDefault();el.style.transform=`translate(${dx}px,${dy}px) scale(1.03)`
   const hit=inside(ev);if(hit!==on)hover(on=hit)
  }
  const end=()=>{
   removeEventListener('pointermove',move);removeEventListener('pointerup',drop);removeEventListener('pointercancel',cancel);removeEventListener('blur',cancel);removeEventListener('scroll',cancel,true)
   lift.current=undefined;el.style.transform='';hold(undefined);hover(false)
  }
  const cancel=()=>end()
  const drop=(ev:PointerEvent)=>{if(ev.pointerId!==id)return;const buy=up&&inside(ev);end();if(buy){pick(p);settle(p)}}
  lift.current={end}
  addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',drop);addEventListener('pointercancel',cancel);addEventListener('blur',cancel);addEventListener('scroll',cancel,true)
 }
 const tap=(p:Pick)=>({onPointerDown:grab(p),onClick:(e:React.MouseEvent)=>{
  if(moved.current){moved.current=false;return}
  // From the keyboard, a second press moves on to the bar. It never buys by itself.
  if(same(picked,p)){if(!e.detail)go.current?.focus();else clear();return}
  confirm(false);pick(p)
 },'aria-pressed':same(picked,p),'data-held':same(held,p)||undefined})

 const lead=s.setup.role==='leader',t=tomorrowOf(s),count=purchases(s),refreshWhy=refreshBlock(s),chosen=now?.x,row=chosen?.kind==='booking'?chosen.row!:-1
 const mini=(o:Owned)=>{const x=item(o.id),elv=effectiveLevel(s.perks,o);return <span className="ofPlace" key={o.uid}><button type="button" className="ofMini" data-kind={x.kind} data-tier={x.tier} aria-label={x.name+(x.kind==='perk'?' Level '+elv:'')+'. Sells for '+refund(o,s)+' PP'} {...tap({from:'owned',uid:o.uid})}><span data-grip><Picture x={x}/></span><b>{x.name}{x.kind==='perk'&&<small> Lv {elv}</small>}</b></button></span>}
 const next=ahead(s.day,s.setup.role,s.live)
 return <OfficeRoom wall={wall} open={()=>turn('wall')}><div className="cdesk office" data-pace={animationPace()||undefined}>
  <div className="ofChrome" aria-hidden="true">
   <div className="ofTabs_"><span className="ofTab"><span className="ofFav">b</span>Backbench Bargains<u>&nbsp;– {place}</u></span><span className="ofCtl"><i/><i/><i className="ofX"/></span></div>
   <div className="ofUrl"><span className="ofNv"><i><Arrow d="M14 5l-7 7 7 7M7.500 12H20"/></i><i><Arrow d="M10 5l7 7-7 7M16.500 12H4"/></i></span>
    <p><svg viewBox="0 0 16 16"><path d="M4 7.500h8v5.500H4zM5.500 7.500v-2a2.500 2.500 0 0 1 5 0v2"/></svg><span>backbenchbargains.au/{lead?'hq':'office'}/evening-{s.day}{tab==='wall'?'/wall':''}</span></p>
    <i key={tab+s.day+s.refreshes} className="ofLd"/></div></div>
  <header className="ofTop"><h1 aria-label="Backbench Bargains">backbench<span>bargains</span></h1>
   <p className="ofWhen">{place} · Evening {s.day} of {LAST} · {dayName(s.day)} <span>{next}</span></p>
   <div className="ofTopRight">{peek&&<button type="button" className="ofPeek" onClick={peek} aria-label="See the Map"><span className="wide">See the Map</span><span className="slim">Map</span></button>}<div className="ofPower" key={s.pp}><ModIcon of="power"/><b>{s.pp}</b><small>PP</small></div></div></header>
  <div className="ofMeta">{wall&&<nav className="ofTabs" aria-label="Pages"><button type="button" aria-pressed={tab==='offers'} onClick={()=>turn('offers')}>Tonight’s Offers</button><button type="button" aria-pressed={tab==='wall'} onClick={()=>turn('wall')}>Campaign Wall</button></nav>}
   <span className="ofFind" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg>{tab==='wall'?'Search the campaign wall':'Search tonight’s offers'}</span></div>
  <div className="ofBody">{tab==='wall'&&wall?<WallTab wall={wall}/>:<div className="ofMain" role="main"><div className="ofShop">
   {s.exchange?<div className="ofSwaps"><h2>Change One Card</h2><p>Swap a card for one you left out, or a second copy of one you have. It’s free, and you can do it twice a campaign. Or keep your deck as it is. Tonight’s offers come next.</p>
    {s.exchange.map((x,k)=>{const card=types[x.row].find(c=>c.id===x.into)!,out=cardOf(x.row,x.out),call=(c:typeof card)=>x.row===0?c.text.split(' · ')[0]:c.name
     return <button type="button" key={k} onClick={()=>dispatch({type:'exchange',pick:k})}><img src={artSrc(x.into)} alt=""/><b>Add {call(card)}</b><span>{rowNames[x.row]} · {card.cost} stamina, +{card.reach} reach · {x.fresh?'New to your deck, good':'Second copy, good'} for {x.why}. Your {x.only?'only':'spare'} {call(out)} leaves</span></button>})}
    <button type="button" className="keep" onClick={()=>dispatch({type:'exchange',pick:-1})}>Keep My Deck</button></div>:<><div className="ofHeads"><b>Tonight’s Offers</b><small>{s.stock.filter(o=>'id' in o).length} of {s.stock.length} still listed · {s.pp} PP to spend</small></div><div className="ofGrid" role="group" aria-label="Tonight’s offers">{s.stock.map((o,k)=>{
    if(!('id' in o))return <div className="ofPlace ofEmpty" key={k}><p>{'sold' in o?item(o.sold).name+' bought':o.none}</p></div>
    const x=item(o.id),why=buyBlock(s,o),cut=o.price<x.price
    return <div className="ofPlace" key={s.day+'-'+s.refreshes+'-'+k} style={{'--n':k} as CSSProperties}><button type="button" className="ofCard" data-kind={x.kind} data-tier={x.tier} data-no={!!why||undefined} {...tap({from:'offer',slot:k})}>
     <span className="ofArt" data-grip><Picture x={x}/></span>
     <b className="ofName">{x.name}</b><span className="ofRule">{withIcons(ruleOf(x,lead))}</span>
     <span className="ofType">{x.kind==='perk'?<>{x.category&&<>{categoryName[x.category]} · </>}<span className="ofTier" data-tier={x.tier}>{x.tier&&<TierMark tier={x.tier}/>}{x.tier![0].toUpperCase()+x.tier!.slice(1)}</span></>:label(x)}</span><span className="ofPrice">{cut&&<s>{x.price}<span className="srOnly"> PP, now </span></s>}{o.price} PP</span>{why&&<span className="ofWhy">{why}</span>}</button><button type="button" className="ofBuy" disabled={!!why} aria-label={'Buy '+x.name+' for '+o.price+' PP'} onClick={()=>settle({from:'offer',slot:k})}>Buy</button></div>
   })}</div>
   <div className="ofBar" ref={bar} data-on={over&&!now?.why||undefined} data-lit={!!now||undefined} data-bad={!!now?.why||undefined}>
    {held&&now?<p className="ofHint" data-drag><b>{now.why||now.verb+' '+now.x.name}</b>{!now.why&&<> · {now.change>0?'+':now.change<0?'−':''}{Math.abs(now.change)} PP · {s.pp} → {s.pp+now.change}</>}</p>:now?<><div className="ofInspect"><b>{now.x.name}{now.owned&&now.x.kind==='perk'&&<small> · Lv {effectiveLevel(s.perks,now.owned)}</small>}</b><p>{withIcons(ruleOf(now.x,lead,now.owned&&now.x.kind==='perk'?effectiveLevel(s.perks,now.owned):1))}</p><p className="ofPass"><b>Pass if</b> {passOf(now.x,lead)[0].toLowerCase()+passOf(now.x,lead).slice(1)}</p>
     {now.verb!=='Buy'&&<p>{now.free?'It was free, so it sells for nothing. ':now.change===now.paid?`Kingmaker refunds all ${now.paid} PP. `:`You paid ${now.paid} PP and get half back. `}{now.x.kind==='perk'&&s.setup.variant==='lifetime'?'The purchase still counts towards '+cap+'.':now.x.kind==='perk'?'This frees a place, and you can’t buy it again.':''}</p>}</div>
     {now.owned&&now.x.kind==='perk'&&levelOf(now.owned)<3&&(()=>{const lv=levelOf(now.owned),upWhy=upgradeBlock(s,now.owned.uid),upCost=upgradePrice(now.x,lv);return <button type="button" className="ofUpgrade" disabled={!!upWhy} onClick={()=>{say('Upgraded '+now.x.name+' to Lv '+(lv+1)+'.');dispatch({type:'upgrade',uid:now.owned.uid})}}>{upWhy?<span>{upWhy}</span>:<><span>Upgrade to Lv {lv+1}</span><small>−{upCost} PP · {s.pp} → {s.pp-upCost}</small></>}</button>})()}
     <button type="button" ref={go} className="ofGo" disabled={!!now.why} onClick={()=>settle(picked)}>{now.why?<span>{now.why}</span>:sure?<span>Tap Again to Discard {now.x.name}</span>:<><span>{now.verb} {now.x.name}</span><small>{now.change>0?'+':now.change<0?'−':''}{Math.abs(now.change)} PP · {s.pp} → {s.pp+now.change}</small></>}</button></>:
     <p className="ofHint">Tap an item to read it, or drag it here to buy or sell</p>}
   </div></>}</div>
   <div className="ofOwned">
    <section aria-label="Your perks"><h2>Perks <small>{s.setup.variant==='lifetime'?'Bought '+count+'/'+cap+' · Holding '+s.perks.length:'Holding '+count+'/'+cap}</small></h2>
     <div>{s.perks.map(mini)}{!s.perks.length&&<p>None yet</p>}</div></section>
    <section aria-label="Your reserves"><h2>Reserves <small>{s.reserves.length}/{reserveCap(s)}</small></h2><div>{s.reserves.map(mini)}{!s.reserves.length&&<p>None yet</p>}</div></section>
    <section aria-label="Tomorrow’s hand" className="ofNext"><h2>Tomorrow <small>{t.stamina} stamina</small></h2>
     <ul>{rows.map((name,r)=>{const mine=t.held.filter(h=>h.row===r),b=bookingsOf(s).find(q=>item(q.id).row===r),bItem=b?item(b.id):undefined,ghost=!bItem&&row===r&&!now?.why&&held===undefined||!bItem&&row===r&&over
      const may=ghost&&!!chosen&&!bookingBlock(t,chosen.id)
      return <li key={r}><b>{name}</b><span>{mine.map(h=><em key={h.id}>{h.name} <small>{h.why}</small></em>)}{bItem&&<em className="booked">{bItem.name} <small>Booked</small></em>}{may&&<em className="maybe">{chosen.name}</em>}<small>{t.rows[r]-mine.length-Number(!!bItem||may)} open</small></span></li>})}</ul></section>
   </div>
  </div>}{side&&<div className="ofSide">{side}</div>}</div>
  <footer className="ofFoot">
   <button type="button" disabled={!!refreshWhy||!!s.exchange} onClick={()=>dispatch({type:'refresh'})}><span>Refresh</span><small>{refreshWhy||refreshPrice(s)+' PP for four new offers'}</small></button>
   <button type="button" disabled={!s.before} onClick={()=>{say('Undone. '+s.before!.pp+' PP.');dispatch({type:'undo'})}}><span>Undo</span><small>{s.before?s.before.label:'Nothing to undo'}</small></button>
   <button type="button" className="ofOn" onClick={()=>dispatch({type:'next'})}><span>Continue →</span></button></footer>
  <div className="ofTask" aria-hidden="true"><span className="ofSt"/><time>{8+Math.floor(s.day/9)}:{String(4+s.day*7%50).padStart(2,'0')} pm<br/>{dayName(s.day).split(' ')[0]}</time></div>
  <p className="srOnly" role="status">{said}</p>
 </div></OfficeRoom>
}
/** The office covers the desk until you continue. Escape lets go of a card, and never leaves. */
export function OfficeOver({name='Electorate Office',children}:{name?:string,children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{ref.current?.showModal()},[])
 return <dialog className="officeOver" ref={ref} aria-label={name} onCancel={e=>e.preventDefault()} onClose={()=>ref.current?.showModal()}>{children}</dialog>
}
