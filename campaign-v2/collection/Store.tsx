// Daintree, the pack shop. On a computer it runs on the laptop on your desk. On a phone it fills the screen.
import {useEffect,useLayoutEffect,useMemo,useRef,useState,type CSSProperties,type FormEvent} from 'react'
import {known,type Edition} from './catalogue'
import {allFound,shelves,stock,ticketFor,titles} from './store'
import {income,PACK} from './rewards'
import {Inspector,TradingCard,type Face} from './TradingCard'
import type {Profile} from './profile'
import {imageOf,isSenator} from '../data'
import {takeSeam} from './seam'
import {animationPace} from '../motion'
import {playCue,soundPref} from '../sound'
import './store.css'

export const palette:Record<string,string>={ALP:'#a42539',LIB:'#144b9d',NAT:'#08714e',GRN:'#297139',ONP:'#b45a12',IND:'#565371',VIC:'#34317c',NSW:'#246892',QLD:'#873051',TAS:'#246757',NT:'#a24c28',WA:'#996e1b',ACT:'#355c91',SA:'#96333b',KAP:'#934229',DEM:'#bb6424'}
export type Cart=Record<string,number>
const cartKey='campaign_v2_cart'
export function savedCart():Cart{
 try{const v=JSON.parse(localStorage.getItem(cartKey)??'{}') as Cart;return Object.fromEntries(shelves.filter(k=>Number.isInteger(v?.[k])&&v[k]>0).map(k=>[k,Math.min(20,v[k])]))}catch{return {}}
}
export function saveCart(cart:Cart){try{localStorage.setItem(cartKey,JSON.stringify(cart))}catch{}}
export const cartSize=(cart:Cart)=>Object.values(cart).reduce((n,v)=>n+v,0)

type View={at:'home'|'list'|'item'|'cart'|'account',key?:string,q?:string}
type Sort='missing'|'ready'|'az'
const sorts:Record<Sort,string>={missing:'Most Missing',ready:'Playable Straight Away',az:'A to Z'}
const tokens=(n:number)=>n+(n===1?' token':' tokens')
const packs=(n:number)=>n+(n===1?' pack':' packs')
// A Daintree fan palm leaf.
const Leaf=()=><svg className="dtLeaf" viewBox="0 0 48 40" aria-hidden="true"><g fill="none" stroke="currentColor" strokeLinecap="round">{[-84,-60,-36,-12,12,36,60,84].map(a=><path key={a} transform={`rotate(${a} 24 31)`} d="M24 29V6" strokeWidth="5.4"/>)}<path d="M24 31v7" strokeWidth="3"/></g></svg>
const CartIcon=()=><svg className="dtCartIcon" viewBox="0 0 40 30" aria-hidden="true"><path d="M2 4h6l5 16h18l5-12H11" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round"/><circle cx="15.500" cy="25.500" r="2.500" fill="currentColor"/><circle cx="29" cy="25.500" r="2.500" fill="currentColor"/></svg>
const Lens=()=><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" fill="none" stroke="currentColor" strokeWidth="2.600"/><path d="m15.500 15.500 5.500 5.500" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round"/></svg>
const Pin=()=><svg className="dtPin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.200 7 13 7 13s7-7.800 7-13a7 7 0 0 0-7-7Zm0 9.500A2.500 2.500 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5Z" fill="currentColor"/></svg>
const Pack=({k}:{k:string})=><img className="dtPack" src={'../assets/img/packs/'+k.toLowerCase()+'.webp'} alt="" draggable={false}/>
const Price=({n=PACK}:{n?:number})=><p className="dtPrice"><b>{n}</b><sup>{n===1?'token':'tokens'}</sup></p>

type Props={album:Profile,cart:Cart,setCart:(c:Cart|((now:Cart)=>Cart))=>void,close:()=>void,open:(keys:string[])=>void,binder:()=>void,face:(c:Edition)=>Face}
let visited=false
export function Store({album,cart,setCart,close,open,binder,face}:Props){
 const dialog=useRef<HTMLDialogElement>(null),page=useRef<HTMLDivElement>(null),bag=useRef<HTMLButtonElement>(null),strip=useRef<HTMLDivElement>(null)
 const [trail,setTrail]=useState<View[]>([{at:'home'}]),[ahead,setAhead]=useState<View[]>([]),view=trail.at(-1)!
 const [draft,type]=useState(''),[area,setArea]=useState(''),[hint,setHint]=useState(false)
 const [sort,setSort]=useState<Sort>('missing'),[gaps,setGaps]=useState(false)
 const [inspect,look]=useState<{items:Edition[],index:number}>(),[picture,show]=useState(0)
 const [stage,setStage]=useState<'opening'|'on'|'closing'>('opening'),[loading,load]=useState(0)
 const [seam]=useState(takeSeam),[waiting,wait]=useState(!!seam)
 const pace=animationPace(),laptop=useWide()
 const shelf=useMemo(()=>shelves.map(k=>stock(k,album)),[album]),of=(k:string)=>shelf.find(g=>g.key===k)!
 const size=cartSize(cart),done=allFound(album),have=(k:string)=>of(k).editions.length-of(k).missing.length

 useLayoutEffect(()=>{
  const el=dialog.current!
  if(!el.open)el.showModal()
  if(seam){
   let on=true
   seam.arrive(el.querySelector<HTMLElement>(laptop?'.shopLid':'.shopScreen')!).then(()=>{if(!on)return;wait(false);setStage('on');visited=true})
   return ()=>{on=false;seam.back()}
  }
  if(laptop)playCue('lid',soundPref())
  const timer=window.setTimeout(()=>{setStage('on');visited=true},(visited?720:1500)*pace)
  return ()=>clearTimeout(timer)
 },[])
 function leave(then?:()=>void){
  if(stage==='closing')return
  const end=()=>{dialog.current?.close();then?.()}
  if(!pace)return end()
  if(seam?.leave&&!then&&!waiting){setStage('closing');wait(true);return void seam.leave(dialog.current!.querySelector<HTMLElement>(laptop?'.shopLid':'.shopScreen')!).then(end)}
  setStage('closing');window.setTimeout(end,(seam?200:360)*pace)
 }
 function go(next:View){
  if(next.at===view.at&&next.key===view.key&&next.q===view.q){page.current?.scrollTo({top:0,behavior:pace?'smooth':'auto'});return}
  setTrail(t=>[...t.slice(-30),next]);setAhead([]);arrive()
 }
 function arrive(){load(n=>n+1);show(0);setHint(false);page.current?.scrollTo(0,0)}
 const back=()=>{if(trail.length>1){setAhead([view,...ahead]);setTrail(trail.slice(0,-1));arrive()}}
 const forward=()=>{if(ahead.length){setTrail([...trail,ahead[0]]);setAhead(ahead.slice(1));arrive()}}
 const list=(s:Sort)=>{setSort(s);go({at:'list'})}

 // ——— Search: packs, members and seats all lead to the pack that holds them ———
 const all=useMemo(()=>known(album.owned).filter(c=>!c.hidden),[album]),stateOf=(c:Edition)=>(c.kind==='leader'?c.state:c.pool)??''
 const matches=(q:string)=>{const w=q.trim().toLowerCase();return w?all.filter(c=>[c.name,c.seat,c.home,c.number].join(' ').toLowerCase().includes(w)&&shelves.includes(stateOf(c))):[]}
 const suggestions=hint&&draft.trim()?[...shelves.filter(k=>(titles[k]+' '+k).toLowerCase().includes(draft.trim().toLowerCase())).map(k=>({label:titles[k]+' State Pack',key:k,sub:of(k).missing.length+' missing'})),
  ...matches(draft).slice(0,6).map(c=>({label:c.name,key:stateOf(c),sub:(c.seat??c.home??'Leader')+(album.owned.has(c.id)?' · in your binder':' · missing')}))].slice(0,7):[]
 function submit(e:FormEvent){e.preventDefault();(document.activeElement as HTMLElement|null)?.blur();if(!draft.trim()&&area)go({at:'item',key:area});else go({at:'list',q:draft.trim()||undefined})}
 const hits=view.q?matches(view.q):[]
 const results=shelf.filter(g=>(!view.q||(titles[g.key]+' '+g.key+' state pack').toLowerCase().includes(view.q.toLowerCase())||hits.some(c=>stateOf(c)===g.key))&&(!area||g.key===area)&&(!gaps||g.missing.length))
  .sort((a,b)=>sort==='az'?titles[a.key].localeCompare(titles[b.key]):sort==='ready'?b.playable.length-a.playable.length:b.missing.length-a.missing.length)

 // ——— The cart ———
 function put(k:string,n:number){setCart(now=>{const next={...now};if(n>0)next[k]=Math.min(20,n);else delete next[k];return next})}
 function add(keys:string[],from?:HTMLElement|null){
  // Every tap counts at once. The flying pack only follows it.
  setCart(now=>{const next={...now};for(const k of keys)next[k]=Math.min(20,(next[k]??0)+1);return next})
  const img=from?.closest('[data-buy]')?.querySelector<HTMLElement>('.dtPack'),to=bag.current,host=dialog.current
  if(!pace||!img||!to||!host?.animate||host.querySelectorAll('.dtGhost').length>5)return
  // The pack hops into the cart.
  const a=img.getBoundingClientRect(),b=to.getBoundingClientRect(),ghost=img.cloneNode() as HTMLElement
  ghost.classList.add('dtGhost')
  Object.assign(ghost.style,{position:'fixed',zIndex:'99',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',margin:'0',pointerEvents:'none',transform:'none'})
  host.append(ghost)
  const dx=b.left+b.width*.34-a.left-a.width/2,dy=b.top+b.height*.4-a.top-a.height/2,small=Math.min(.3,26/a.width)
  const fly=ghost.animate([{transform:'none'},{transform:`translate(${dx*.42}px,${Math.min(dy*.42,0)-46}px) scale(.62) rotate(${dx>0?9:-9}deg)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${small}) rotate(${dx>0?22:-22}deg)`,opacity:.9}],{duration:560*pace,easing:'cubic-bezier(.45,.05,.4,1)'})
  const land=()=>{ghost.remove();playCue('cart',soundPref());to.animate([{transform:'none'},{transform:'translateY(3px) scale(1.12,.92)'},{transform:'translateY(-4px) scale(.97,1.06)'},{transform:'none'}],{duration:340*pace,easing:'ease-out'})}
  fly.finished.then(land,land)
 }
 const queue=shelves.flatMap(k=>Array<string>(cart[k]??0).fill(k)),over=size*PACK-album.tokens
 const buyNow=(k:string)=>open([k])
 const blocked=album.opening?'Finish Your Open Pack':done?'Collection Complete':album.tokens<PACK?'Need 1 More Token':''
 // Called, not mounted, so the button under the finger is never swapped for a new one.
 const Buy=({k}:{k:string})=><button className="dtBuy" disabled={done} onClick={e=>add([k],e.currentTarget)}>{done?'Complete':cart[k]?'Add Another':'Add to Cart'}</button>
 const link=(k:string)=>({href:'#',onClick:(e:React.MouseEvent)=>{e.preventDefault();go({at:'item',key:k})}})

 const tile=(k:string,n:number)=>{
  const g=of(k),got=have(k),inPack=hits.filter(c=>stateOf(c)===k)
  return <li key={k} className="dtTile" data-buy data-pack={k} style={{'--i':n} as CSSProperties}>
   {!!cart[k]?<span className="dtFlag navy">In Your Cart</span>:n===0&&sort==='missing'&&!view.q&&g.missing.length>0&&<span className="dtFlag">Most Missing</span>}
   <a className="dtPic" {...link(k)} tabIndex={-1} aria-hidden="true"><Pack k={k}/></a>
   <div><h3><a {...link(k)}>{titles[k]} State Pack, 3 Candidates + 1 Leader</a></h3>
    <div className="dtBar"><i style={{width:got/g.editions.length*100+'%'}}/></div>
    <p className="dtSmall">{g.missing.length?<><b>{g.missing.length} missing</b> of {g.editions.length}{g.playable.length>0&&', '+g.playable.length+' you could play straight away'}</>:'✓ You have all '+g.editions.length}</p>
    {inPack.length>0&&<p className="dtHas">Holds {inPack.slice(0,2).map(c=>c.name).join(' and ')}{inPack.length>2&&' and '+(inPack.length-2)+' more'}</p>}
    <Price/><p className="dtDel">FREE delivery <b>to your desk, now</b></p>{Buy({k})}</div>
  </li>
 }
 const quad=(title:string,items:{key:string,label:string,node:React.ReactNode,go:()=>void}[],more:string,act:()=>void)=><section className="dtQuad"><h2>{title}</h2><div>{items.map(i=><button key={i.key} onClick={i.go}><span>{i.node}</span>{i.label}</button>)}</div><a href="#" onClick={e=>{e.preventDefault();act()}}>{more}</a></section>
 // The parliamentary portrait, whole, at its own shape. Leaders without one wait for the item page.
 const portrait=(c:Edition)=><img className="dtFace" src={imageOf(c.name)} alt="" loading="lazy" draggable={false}/>
 const sitting=useMemo(()=>new Set(all.filter(c=>c.seat).map(c=>c.name)),[all])
 const byMissing=[...shelf].filter(g=>g.missing.length).sort((a,b)=>a.missing.length-b.missing.length)
 const ready=[...shelf].flatMap(g=>g.playable.filter(c=>c.kind==='candidate').slice(0,2)).slice(0,4)
 const lost=[...shelf].flatMap(g=>g.missing.filter(c=>c.kind==='leader'&&(sitting.has(c.name)||isSenator(c.name))).slice(0,1)).slice(0,4)

 const home=<>
  <section className="dtHero"><div><h1>Every seat has a story.<br/>It’s in a pack.</h1><p>Three candidates. One leader. One token.</p><button onClick={()=>list('missing')}>Shop State Packs</button></div><span aria-hidden="true">{['WA','QLD','VIC','NSW','TAS'].map((k,i)=><i key={k} style={{'--k':i-2} as CSSProperties}><Pack k={k}/></i>)}</span></section>
  <div className="dtQuads">
   {byMissing.length>0&&quad('Nearly finished',byMissing.slice(0,4).map(g=>({key:g.key,label:titles[g.key].replace('Australian Capital Territory','ACT')+', '+g.missing.length+' to go',node:<Pack k={g.key}/>,go:()=>go({at:'item',key:g.key})})),'See all state packs',()=>list('missing'))}
   {ready.length>0&&quad('Find one and play it straight away',ready.map(c=>({key:c.id,label:c.name,node:portrait(c),go:()=>go({at:'item',key:stateOf(c)})})),'Find more to play tonight',()=>list('ready'))}
   {lost.length>0&&quad('Leaders still out there',lost.map(c=>({key:c.id,label:c.name,node:portrait(c),go:()=>go({at:'item',key:stateOf(c)})})),'Shop all leaders by state',()=>list('missing'))}
   <section className="dtQuad dtAccount"><h2>Your account</h2><dl><div><dt>Pack tokens</dt><dd>{album.tokens}</dd></div><div><dt>Card Dust</dt><dd>{album.dust.toLocaleString()}</dd></div><div><dt>Cards</dt><dd>{all.filter(c=>album.owned.has(c.id)).length} of {all.length}</dd></div></dl><a href="#" onClick={e=>{e.preventDefault();go({at:'account'})}}>How to earn tokens</a></section>
  </div>
  <section className="dtShelf"><h2>State packs</h2><ul className="dtGrid">{results.map((g,i)=>tile(g.key,i))}</ul></section>
 </>
 const options=<><h3>Sort by</h3>{(Object.keys(sorts) as Sort[]).map(s=><button key={s} role="radio" aria-checked={sort===s} onClick={()=>setSort(s)}>{sorts[s]}</button>)}<h3>Show</h3><button role="checkbox" aria-checked={gaps} onClick={()=>setGaps(!gaps)}>Unfinished only</button></>
 const listing=<div className="dtResults"><p className="dtCount">{results.length} {results.length===1?'result':'results'}{view.q&&<> for <b>“{view.q}”</b></>}</p>
  <aside>{options}<h3>Inside every pack</h3><p>Three candidates, at least one of them new. One leader card. About 1 pack in 5 swaps it for a Cabinet-in-Confidence, Upper House, Lower House or State Heroes card, and 1 in 15 for The Concession or Acting PM. Very rarely, something else.</p></aside>
  {results.length?<ul className="dtGrid">{results.map((g,i)=>tile(g.key,i))}</ul>:<div className="dtEmpty"><h2>No results</h2><p>Try a state, a seat or a member’s name.</p><button className="dtBuy" onClick={()=>{type('');setArea('');setGaps(false);go({at:'list'})}}>See All Packs</button></div>}</div>

 const item=(k:string)=>{
  const g=of(k),got=have(k),name=titles[k],own=g.editions.filter(c=>album.owned.has(c.id)),want=[...g.playable,...g.missing.filter(c=>!g.playable.includes(c))]
  const pictures=[...want.filter(c=>c.kind==='candidate').slice(0,2),...g.editions.filter(c=>c.kind==='leader').slice(0,2)],card=picture?pictures[picture-1]:undefined
  const rest=(want.length?want:own).slice(0,12),mate=[...byMissing].find(x=>x.key!==k),away=({TAS:1,ACT:2,NT:2} as Record<string,number>)[k]
  return <div className="dtItem" data-buy key={k}>
   <p className="dtCrumb"><a href="#" onClick={e=>{e.preventDefault();list(sort)}}>State Packs</a> › {name}</p>
   <div className="dtCols">
    <div className="dtThumbs">{[null,...pictures].map((c,i)=><button key={c?.id??'pack'} aria-label={c?'Show '+c.name:'Show the pack'} aria-pressed={picture===i} onClick={()=>show(i)} onPointerEnter={e=>{if(e.pointerType==='mouse')show(i)}}>{c?<span className="dtMini mini" style={{'--cs':.118} as CSSProperties} inert><TradingCard card={face(c)} album={album} open={()=>{}}/></span>:<Pack k={k}/>}</button>)}</div>
    <div className="dtStage" onPointerMove={e=>{if(e.pointerType!=='mouse'||!pace)return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*26+'deg');e.currentTarget.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*16+'deg')}} onPointerLeave={e=>{e.currentTarget.style.removeProperty('--rx');e.currentTarget.style.removeProperty('--ry')}}>
     <span className="dtBig" key={picture}>{card?<span className="dtMini mini"><TradingCard card={face(card)} album={album} open={()=>look({items:pictures,index:picture-1})}/></span>:<Pack k={k}/>}</span></div>
    <div className="dtInfo"><h1>{name} State Pack, 3 Candidates + 1 Leader, Campaign Series 2028</h1>
     <p className="dtBrand">Visit the {name} collection in <a href="#" onClick={e=>{e.preventDefault();leave(binder)}}>your binder</a></p>
     <div className="dtHave"><b>You have {got} of {g.editions.length} {k} cards</b><div className="dtBar"><i style={{width:got/g.editions.length*100+'%'}}/></div><p className="dtSmall">{g.missing.length?<><b>{g.missing.length} missing</b>{g.playable.length>0&&', '+g.playable.length+' you could play straight away'}</>:'✓ Finished. Extra cards become Dust.'}</p></div>
     <h3>About this item</h3><ul><li>{away?(3-away)+(away===2?' candidate':' candidates')+' from '+name+' and '+away+' from elsewhere':'Three '+name+' candidates'}, at least one of them new while any are missing</li><li>One leader card: Green Wave, Please Explain or The Crossbench</li><li>About 1 pack in 5 has Cabinet-in-Confidence, Upper House, Lower House or State Heroes instead, often from {name}</li><li>About 1 in 15 has The Concession or Acting PM instead</li><li>40 Dust in every pack, plus 50–360 for each double</li><li>Very rarely, something else takes the leader’s place</li></ul></div>
    <div className="dtBox"><Price/><p className="dtDel">FREE delivery <b>to your desk, now</b></p><p className="dtTo"><Pin/>Deliver to Parliament House 2600</p><p className="dtStock">In stock</p>
     {Buy({k})}<button className="dtNow" disabled={!!blocked&&!album.opening} onClick={()=>buyNow(k)}>{blocked||'Buy Now'}</button>
     <dl><div><dt>You have</dt><dd>{tokens(album.tokens)}</dd></div><div><dt>Ships from</dt><dd>Daintree</dd></div><div><dt>Returns</dt><dd>None. It’s politics</dd></div></dl></div>
   </div>
   {mate&&g.missing.length>0&&<section className="dtPair"><h2>Buy it with</h2><div><a {...link(k)}><Pack k={k}/></a><i>+</i><a {...link(mate.key)}><Pack k={mate.key}/></a><p><b>{titles[mate.key]} State Pack</b><br/>Only {mate.missing.length} missing<br/>Total: <b>{tokens(2*PACK)}</b></p><button className="dtBuy" onClick={e=>add([k,mate.key],e.currentTarget)}>Add Both to Cart</button></div></section>}
   {rest.length>0&&<section className="dtRow"><h2>{want.length?name+' cards you’re missing':'Your '+name+' cards'}</h2><div ref={strip}>{rest.map((c,i)=><figure key={c.id}><span className="dtMini mini" data-card={c.id}><TradingCard card={face(c)} album={album} open={()=>look({items:rest,index:i})}/></span><figcaption>{album.owned.has(c.id)?'In your binder':ticketFor(c,album)?<b>Playable as soon as you find it</b>:c.seat?'Needs a leader':'Needs a candidate'}</figcaption></figure>)}</div></section>}
  </div>
 }
 const basket=<div className="dtCartPage"><section><h1>Shopping Cart</h1>{size?<ul>{shelves.filter(k=>cart[k]).map(k=><li key={k}><a {...link(k)} tabIndex={-1} aria-hidden="true"><Pack k={k}/></a><div><h3><a {...link(k)}>{titles[k]} State Pack, 3 Candidates + 1 Leader</a></h3><p className="dtStock">In stock</p><p className="dtSmall">{of(k).missing.length?of(k).missing.length+' cards still missing':'You have every card'}</p>
    <div className="dtQty"><span><button aria-label={cart[k]===1?'Remove '+titles[k]:'One fewer '+titles[k]} onClick={()=>put(k,cart[k]-1)}>{cart[k]===1?'×':'−'}</button><b aria-live="polite">{cart[k]}</b><button aria-label={'One more '+titles[k]} onClick={()=>put(k,cart[k]+1)}>+</button></span><button className="dtLink" onClick={()=>put(k,0)}>Delete</button></div></div><Price n={cart[k]*PACK}/></li>)}</ul>:<div className="dtEmpty"><h2>Your cart is empty</h2><p>Pick a state and see who turns up.</p><button className="dtBuy" onClick={()=>list('missing')}>Shop State Packs</button></div>}</section>
  {size>0&&<aside className="dtBox"><p className="dtSum">Subtotal ({packs(size)}): <b>{tokens(size*PACK)}</b></p><p className="dtSmall">You have {tokens(album.tokens)}. A token is only spent when you tear a pack.</p>
   <button className="dtBuy" disabled={!album.opening&&(album.tokens<PACK||done)} onClick={()=>open(queue.slice(0,Math.floor(album.tokens/PACK)))}>{blocked||(over>0?'Open '+packs(Math.floor(album.tokens/PACK))+' Now':'Proceed to Checkout')}</button>{over>0&&!blocked&&<p className="dtSmall">The other {over===1?'pack waits':over+' packs wait'} in your cart.</p>}</aside>}</div>
 const account=<div className="dtAccountPage"><h1>Your Account</h1><div><section><h2>Balances</h2><dl><div><dt>Pack tokens</dt><dd>{album.tokens}</dd></div><div><dt>Card Dust</dt><dd>{album.dust.toLocaleString()}</dd></div><div><dt>Cards</dt><dd>{all.filter(c=>album.owned.has(c.id)).length} of {all.length}</dd></div></dl><button className="dtBuy" onClick={()=>leave(binder)}>Open Your Binder</button></section>
  <section><h2>How to earn</h2><dl><div><dt>Finish a campaign</dt><dd>{income.tokens} tokens, {income.finish} Dust</dd></div><div><dt>Win</dt><dd>+{income.winTokens} tokens, {income.win} Dust</dd></div><div><dt>Meet your target</dt><dd>+{income.goalTokens} tokens, {income.goal} Dust</dd></div></dl><p>Spend Dust in your binder. Any gap with a price on it can be bought outright.</p></section></div></div>

 const url={home:'',list:view.q?'s?k='+encodeURIComponent(view.q).replaceAll('%20','+'):'state-packs',item:'state-packs/'+(titles[view.key??'']??'').toLowerCase().replaceAll(' ','-'),cart:'cart',account:'account'}[view.at]
 const title=view.at==='item'?titles[view.key!]+' State Pack':view.at==='cart'?'Shopping Cart':view.at==='account'?'Your Account':view.q?view.q:'State Packs'
 const site=<div className="dtSite" ref={page}>
  <div role="banner" className="dtHead">
   <button className="dtLogo" aria-label="Daintree home" onClick={()=>{setSort('missing');setArea('');setGaps(false);go({at:'home'})}}><Leaf/>daintree</button>
   <span className="dtDeliver"><Pin/><span>Deliver to<b>Parliament House 2600</b></span></span>
   <form role="search" onSubmit={submit}><select aria-label="Search in" value={area} onChange={e=>setArea(e.target.value)}><option value="">All</option>{shelves.map(k=><option key={k}>{k}</option>)}</select>
    <input aria-label="Search Daintree" placeholder="Search packs, members and seats" value={draft} onChange={e=>{type(e.target.value);setHint(true)}} onFocus={()=>setHint(true)} onBlur={()=>window.setTimeout(()=>setHint(false),180)} autoComplete="off" enterKeyHint="search"/><button aria-label="Search"><Lens/></button>
    {suggestions.length>0&&<ul className="dtHints">{suggestions.map((s,i)=><li key={i}><button type="button" onPointerDown={e=>e.preventDefault()} onClick={()=>{type('');go({at:'item',key:s.key})}}><Lens/><b>{s.label}</b><small>{s.sub}</small></button></li>)}</ul>}</form>
   <button className="dtMe" onClick={()=>go({at:'account'})}>Hello, Candidate<b>{tokens(album.tokens)}<i> · {album.dust.toLocaleString()} Dust</i></b></button>
   <button className="dtBag" ref={bag} aria-label={'Cart, '+packs(size)} onClick={()=>go({at:'cart'})}><em key={size}>{size}</em><CartIcon/><span>Cart</span></button>
  </div>
  <nav className="dtNav" aria-label="Shop"><button onClick={()=>{setGaps(false);list('missing')}}>State Packs</button><button onClick={()=>list('ready')}>Play Straight Away</button><button onClick={()=>leave(binder)}>Your Binder</button><button onClick={()=>go({at:'account'})}>Earn Tokens</button><span>Finish a campaign, earn {income.tokens} tokens</span></nav>
  {album.opening&&<button className="dtOpen" onClick={()=>open([])}>Your {titles[album.opening.key]} pack is half open. <b>Finish it</b></button>}
  <div role="main" className="dtMain" key={loading}>{view.at==='home'?home:view.at==='list'?<>{!laptop&&<div className="dtSorts">{options}</div>}{listing}</>:view.at==='item'?item(view.key!):view.at==='cart'?basket:account}</div>
  <div className="dtFoot"><button onClick={()=>page.current?.scrollTo({top:0,behavior:pace?'smooth':'auto'})}>Back to top</button><p><Leaf/>daintree</p><small>From the oldest rainforest to your desk.</small></div>
 </div>
 return <>
 <dialog ref={dialog} className={'storeDesk '+stage+(laptop?' laptop':' phone')+(visited||seam?' again':'')+(seam?' seam':'')+(waiting?' fly':'')} style={{'--pace':pace} as CSSProperties} aria-label="Pack Store" onClose={e=>{if(e.target===e.currentTarget)close()}} onCancel={e=>{e.preventDefault();if(e.target===e.currentTarget)leave()}}>
  {laptop&&<div className="shopRoom" aria-hidden="true"/>}
  <div className="shopBar"><button className="bdPill" aria-label="Close store" onClick={()=>leave()}>‹ Back</button><span><small>Tokens</small><b>{album.tokens}</b></span><span><small>Dust</small><b>{album.dust.toLocaleString()}</b></span><span><small>Cards</small><b>{all.filter(c=>album.owned.has(c.id)).length} / {all.length}</b></span>{!laptop&&<button className="bdPill" aria-label="Previous page of the shop" disabled={trail.length<2} onClick={back}>←</button>}</div>
  <div className="shopLap"><div className="shopLid"><i className="shopCam"/><div className="shopScreen">
   {laptop&&<div className="shopTabs" aria-hidden="true"><span><Leaf/>{title}</span></div>}
   {laptop&&<div className="shopUrl"><button aria-label="Back a page" disabled={trail.length<2} onClick={back}>←</button><button aria-label="Forward a page" disabled={!ahead.length} onClick={forward}>→</button><p><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M2 6h8v7H2zM4 6V4a2 2 0 0 1 4 0v2" fill="none" stroke="currentColor" strokeWidth="1.500"/></svg>daintree.shop/<b>{url}</b></p></div>}
   {loading>0&&<i className="shopLoad" key={'l'+loading}/>}
   {site}
   <div className="shopBoot" aria-hidden="true"><Leaf/><b>daintree</b><i/></div>
  </div></div>{laptop&&<div className="shopBase"/>}</div>
 </dialog>
 {inspect&&<Inspector origin={i=>dialog.current?.querySelector('[data-card="'+inspect.items[i]?.id+'"] .interactiveCard')} cards={inspect.items.map(face)} album={album} start={inspect.index} close={()=>look(undefined)}/>}
 </>
}
export const Boot=()=><><Leaf/><b>daintree</b></>
export function useWide(){
 const query='(min-width:1000px) and (min-height:600px)',[wide,set]=useState(()=>matchMedia(query).matches)
 useEffect(()=>{const q=matchMedia(query),f=()=>set(q.matches);q.addEventListener('change',f);return ()=>q.removeEventListener('change',f)},[])
 return wide
}
