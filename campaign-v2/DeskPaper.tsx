// The newspaper on the menu's desk. A computer shows the whole broadsheet, a phone shows it folded in half, so the columns run off over the fold.
// Every size is a share of the page's width, so it's laid out the same however big it's printed.
import {Fragment,useLayoutEffect,useRef,type CSSProperties,type ReactNode} from 'react'
import {Boot} from './collection/Store'
import './deskPaper.css'

/** Narrow justified columns need words that can break. */
const shy=(s:string)=>s.replace(/[A-Za-z]{6,}/g,w=>w.replace(/([aeiouy][b-df-hj-np-tv-z])(?=[b-df-hj-np-tv-z][aeiouy])/gi,(m,a,i)=>i<1||i+2>w.length-4||/^(th|ch|sh|ph|ck|gh|wh|qu)/i.test(w.slice(i+1,i+3))?m:a+'\u00ad'))
/** Set in columns. Only whole lines are printed, and whatever doesn't fit is on another page. */
const Cols=({n,of,drop}:{n:number,of:string[],drop?:boolean})=><div className="npCols"><div style={{columnCount:n}}>{of.map((p,i)=>p[0]==='#'?<h5 key={i}>{p.slice(1)}</h5>:<p key={i} className={drop&&!i?'drop':!i||of[i-1][0]==='#'?'first':''}>{shy(p)}</p>)}</div></div>

const LEAD=['The writs are out, the corflutes are up and somebody has already parked a campaign bus across a school crossing. For the next three weeks the country belongs to the candidates, and to anyone holding a clipboard.',
 'There are one hundred and fifty seats to choose from. Some have not changed hands since the footy was in black and white. Others were settled by fewer votes than a school raffle, and nobody in them has stopped talking about it.',
 'Both sides told this paper they were quietly confident. Neither side has been quiet. One campaign began the day with a street walk and finished it hiding from a magpie. The other announced a plan, then announced what the plan was.',
 'Voters, meanwhile, would like it known that they are busy. “I have been handed nine leaflets and a potted plant,” said a woman waiting for the 7.15 bus. “I will vote for whoever fixes the bus.”',
 'The parties say they will look into the bus. A working group is expected to meet beside it later in the week, subject to the bus turning up.',
 'What happens next is anyone’s guess. The map on this page will not look like this when the counting is done. Seats that were safe are being called interesting. Seats that were interesting are being called at dinner time.',
 'Candidates have until Friday to nominate. They will need a seat, a slogan and shoes they do not mind losing. A sense of humour is optional, though those who have been through it before recommend packing two.',
 'Polls open at eight. The barbecue will be lit well before that, and the onions will be on the bottom, where they belong.']
// Bend one continuous column layout into five strips, from face-up to nearly edge-on.
const foldBand=7
const foldAngles=[8,24,42,60,76]
const foldLength=foldBand*foldAngles.length
const projected=(angle:number)=>foldBand*Math.cos(angle*Math.PI/180)
const foldedHeight=foldAngles.reduce((height,angle)=>height+projected(angle),0)
function FoldedLead(){
 const copy=LEAD.slice(0,2).map((paragraph,i)=><p className={i?'':'drop'} key={i}>{shy(paragraph)}</p>)
 const style={columnCount:2,bottom:foldedHeight-foldLength} as const
 return <div className="npCols npFoldedLead">
  <div style={{...style,clipPath:`inset(0 0 ${foldLength}px)`}}>{copy}</div>
  {foldAngles.map((angle,i)=>{
   const start=i*foldBand
   const shift=foldAngles.slice(0,i).reduce((height,previous)=>height+projected(previous),0)-start
   const top=`calc(100% - ${foldLength-start}px)`
   const strip:CSSProperties={
    ...style,
    clipPath:`inset(${top} 0 ${foldLength-start-foldBand}px)`,
    transformOrigin:`center ${top}`,
    transform:`translateY(${shift}px) rotateX(${-angle}deg)`
   }
   return <div key={angle} className="npFoldStrip" aria-hidden="true" style={strip}>{copy}</div>
  })}
 </div>
}
const EMPTY=['Every seat in the House was free yesterday, and for once nobody interjected.',
 'The green benches will stay empty until voters decide who gets to fall asleep on them. Cleaners reported finding eleven pens, a lost speech and half a lamington.',
 'The lamington has been claimed by both sides.',
 'Attendants said the quiet was pleasant but would not last. “You can still hear the echo from the last Question Time,” one said.',
 'The clocks have been wound and the water jugs put away. All that is missing is a government.',
 'Whoever wins will find a fresh notepad on every desk, a list of rules nobody has finished reading, and a very firm chair.']
const CORFLUTES=['A quiet street of fourteen houses now has thirty-one corflutes, and one of the houses is empty.',
 'Residents say the signs arrived overnight. By breakfast two candidates were smiling at each other across a roundabout, and a third had blown into a pool.',
 'Council rangers measured every sign and found most were legal, although one was upside down and polling better for it.',
 'A spokesperson for the street said people were used to it. “You draw the blinds in April and open them in June,” he said. “The dog has learned to bark in sentences.”',
 'All signs must come down after polling day. Last time the final one was found eighteen months later, holding up tomatoes.']
const GUIDE=['Every one of the 150 has its own streets, its own grudges and its own margin. Start with one you know, or one you would like to.',
 '#Bring a Candidate','Local members know the place and it knows them. A good one opens doors. A great one remembers whose dog bit them last time. Read the card before you play it, because every strength comes with a catch.',
 '#Choose a Leader','A leader travels with you whether you like it or not. Some lift the whole ticket. Some are best kept in another state until the weekend.',
 '#Watch the Clock','You have three weeks and never enough hours in them. Doors, phones, cameras and money all want the same afternoon. You cannot do everything, and trying to is how people end up on the news.',
 '#Mind the Preferences','Almost nobody wins on first choices alone. Be the second pick of people who will never put you first. It is not flattering, but it does count.',
 '#Keep Your Head','Something will go wrong. It might be a microphone, a cousin or a hard hat. Say sorry quickly, mean it if you can, and get back to the doors.',
 'On the last night there is nothing left to do but watch the numbers come in, booth by booth, from the smallest hall to the biggest school. Bring a jumper. The close ones run late.',
 'And if it all falls over, there is always another seat, another candidate and another Saturday. Some of the best careers in the country started with a very bad night in a very small hall.']
const LETTERS=['I have voted at the same primary school for forty years and the sausages have never been this political.','Could someone tell the candidate for our street that it is a cul-de-sac? He has driven past four times.',
 'My dog has met three senators this week. He was not consulted on any of them.','If I am promised one more roundabout I will be dizzy by polling day.','I asked for a straight answer and was given a tote bag. It is a good tote bag.',
 'To whoever is campaigning outside the bakery: you are blocking the bakery.','My grandson asked what a preference is. I told him it is what you get when you cannot have what you want.','Bring back the short campaign. Bring back the short speech, too.',
 'I would like to thank all five candidates for returning my bins.']

/** Page 3's list of the tightest seats, and a ballot somebody has started filling in. */
const Closest=({close}:{close:Seats})=><section className="npClose"><h4>Closest Seats</h4><ol>{close.map(c=><li key={c.name}><span>{c.name}</span><b>{c.margin.toFixed(1)}</b></li>)}</ol><small>Margin in points, 2025</small></section>
const Ballot=()=><section className="npVote"><h4>Number Every Box</h4><ul>{([['2','A Safe Pair of Hands'],['1','You'],['4','A Man With a Ute'],['3','Someone’s Cousin']] as const).map(([n,t])=><li key={t}><i>{n}</i>{t}</li>)}</ul></section>
const Folio=({page,name,left}:{page:number,name:string,left?:boolean})=><header className="npFolio head">{left&&<span>{page}</span>}<b>{name}</b>{!left&&<span>{page}</span>}</header>
type Seats={name:string,margin:number}[]

export type PaperCollection={candidates:number,leaders:number,seats:number}
export function FrontPage({whole,play,collection}:{/** Open full length, rather than folded in half. */whole:boolean,play?:ReactNode,collection:PaperCollection}){
 const front=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
  if(whole||!front.current)return
  const paper=front.current
  const lines=Array.from(paper.querySelectorAll<HTMLElement>('.npFitText'))
  const fit=()=>{
   for(const text of lines){
    const heading=text.parentElement!
    const width=heading.clientWidth
    if(!width)continue
    heading.style.setProperty('--np-fit','1')
    const naturalWidth=text.offsetWidth
    if(naturalWidth)heading.style.setProperty('--np-fit',String(Math.min(1,width*.96/naturalWidth)))
   }
  }
  fit()
  // The text observer catches font swaps, even when the paper width stays the same.
  const observer=new ResizeObserver(fit)
  observer.observe(paper)
  for(const text of lines)observer.observe(text)
  return ()=>observer.disconnect()
 },[whole])
 return <div className="np" ref={front}>
  {whole&&<div className="npSky"><span><b>Candidate Guide</b> Every seat and who’s after it, page 3</span><span><b>Canberra 14°</b> Fog, then spin</span></div>}
  <h1>{whole?'Campaign ’28':<span className="npFitText">Campaign ’28</span>}</h1>
  <div className="npFolio"><span>Election Special</span><span>Federal Election 2028</span><span>No. 28{whole&&' · $4.50'}</span></div>
  <h2 className="npBig">{whole?'Where Will You Run?':<span className="npFitText">Where Will You Run?</span>}</h2>
  {whole?<div className="npTier">
   <div className="npMain">
    <figure><img src="../assets/menu/front.webp" alt="" draggable={false}/><figcaption>Up for grabs: any seat here could change hands.</figcaption></figure>
    {whole&&<h3>150 Seats, Three Weeks and One Very Long Barbecue</h3>}
    <Cols n={2} of={LEAD} drop/>
   </div>
   <aside><h3>All Quiet in the House</h3>{whole&&<figure><img className="chamber" src="../assets/menu/chamber.webp" alt="" draggable={false}/><figcaption>Vacant: 150 seats, one careful owner.</figcaption></figure>}
    <Cols n={1} of={EMPTY}/>
    {whole&&<div className="npIndex"><h4>Inside</h4><ul>{[['Letters',2],['Crossword',2],['Candidate Guide',3],['Closest Seats',3]].map(([t,n])=><li key={t}><span>{t}</span><b>{n}</b></li>)}</ul><i className="npBars"/></div>}</aside>
  </div>:<>
   <div className="npTier npPhoneStory">
    <div className="npMain">
     <figure><img src="../assets/menu/front.webp" alt="" draggable={false}/><figcaption>Electorates in play as nominations open.</figcaption></figure>
     <FoldedLead/>
    </div>
    <aside>
     <h3><span className="npFitText">The Shortlist</span></h3>
     <p>Your binder holds <b>{collection.candidates}</b> {collection.candidates===1?'candidate':'candidates'} and <b>{collection.leaders}</b> {collection.leaders===1?'leader':'leaders'}.</p>
     <p><b>{collection.seats} {collection.seats===1?'seat':'seats'} unlocked.</b> The field widens as more cards come out of the packs.</p>
     {play}
    </aside>
   </div>
  </>}
  {whole&&<div className="npFoot"><section><h3>Street Has More Corflutes Than Voters</h3><Cols n={2} of={CORFLUTES}/></section><div className="npAd"><Boot/><p>Every seat has a story. It’s in a pack.</p></div></div>}
 </div>
}

/** A crossword's squares: the same upside down, as they should be. */
const BLACK=new Set([4,30,56,68,74,81].flatMap(i=>[i,168-i]))
export function LettersPage({whole}:{whole:boolean}){
 return <div className="np"><Folio page={2} name="Letters" left/><h2>Sausage Politics</h2>
  <Cols n={3} of={LETTERS}/>
  {whole&&<><div className="npCross"><div><h3>Crossword No. 28</h3><p><b>Across</b> 1. Loud room, green chairs (5) 4. What a promise becomes (6) 7. Kiss one of these (4) 9. Second choice, still counts (10)</p><p><b>Down</b> 1. It might be hung (10) 2. Served in bread, never a roll (7) 3. Sign with a face on it (8) 5. Three-year job (4)</p><p>Solution on page 28.</p></div>
   <svg viewBox="-.1 -.1 13.2 13.200"><rect width="13" height="13" fill="#f4f3ef" stroke="#1b1b1b" strokeWidth=".16"/>{Array.from({length:169},(_,i)=>{const x=i%13,y=Math.floor(i/13);return (x%2&&y%2)||BLACK.has(i)?<rect key={i} x={x} y={y} width="1.01" height="1.01" fill="#1b1b1b"/>:<path key={i} d={`M${x} ${y}h1v1`} fill="none" stroke="#1b1b1b" strokeWidth=".05"/>})}</svg></div></>}
 </div>
}

/** Page 3. `plate` is the next screen, printed, and the camera flies into it. */
export function GuidePage({whole,close,plate}:{whole:boolean,close:Seats,plate:ReactNode}){
 if(!whole)return <div className="np"><Folio page={3} name="Candidate Guide"/><div className="npHalf"><div className="npSide"><h3>Pick Your Seat</h3><Cols n={1} of={GUIDE} drop/></div>{plate}<div className="npSide"><Closest close={close}/><Cols n={1} of={GUIDE.slice(3)}/></div></div></div>
 return <div className="np"><Folio page={3} name="Candidate Guide"/>{plate}<h2 className="npBig">How to Win a Seat in Three Weeks</h2>
  <div className="npTier"><div className="npMain"><Cols n={2} of={GUIDE} drop/></div><aside><Closest close={close}/><Ballot/></aside></div>
  <div className="npAds">{[['Lost','One corflute, smiling. Last seen heading north in a strong wind.'],['For Sale','Campaign bus. One careless owner. Horn stuck on.'],['Wanted','Scrutineers. Must like halls, urns and pencils on strings.']].map(([t,s])=><Fragment key={t}><p><b>{t}</b>{s}</p></Fragment>)}</div>
 </div>
}
