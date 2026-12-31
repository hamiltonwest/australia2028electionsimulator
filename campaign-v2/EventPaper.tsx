import {useLayoutEffect,useRef,useState,type ComponentProps,type CSSProperties,type ReactNode,type RefObject} from 'react'
import type {Dispatch} from './Campaign'
import type {TurnResult} from './cardRun'
import {bounce,leave,settle} from './deskMotion'
import {stakes} from './events'
import {pressConsequence} from './headlines'
import {ModIcon,type Modifier} from './Mod'
import {animationPace} from './motion'
import {playCue,soundPref} from './sound'
import {fullDate} from './verdict'
import './paper.css'
import {eventGroups,eventGroupShift,groups,groupIndex,type GroupId,type Shift} from './groups'
import type {BetaNewsFx} from './betaNews'

type Event=Pick<ComponentProps<typeof Dispatch>['card'],'id'|'title'|'question'|'photo'|'odds'|'reward'|'options'> & {
 intro?:string,rival?:string,stories?:[string,string,string],fx?:readonly [BetaNewsFx,BetaNewsFx,BetaNewsFx],groups?:readonly [Shift,Shift,Shift,Shift]
}
type Effect={when:string,amount:string,good:boolean,of:Modifier}
// Every event offers the same three kinds of answer, in this order.
const kinds=[
 {name:'Promise',verb:'Make the promise',icon:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4'},
 {name:'Gamble',verb:'Go on air',icon:'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M8.500 21h7'},
 {name:'Sure Thing',verb:'Stay steady',icon:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5'}]
// The story under each answer, written for its event. The rule that matters is printed separately.
const stories:Record<string,[string,string,string,string]>={
 CAMP_ECON_02:['Shoppers want answers, and the campaign has until tonight to give one.','Families would bring their dockets and have their say.','A sharp answer wins the breakfast audience. A stumble leads the evening news.','Volunteers would collect dockets while the rival takes tonight’s headline.'],
 CAMP_HOUS_02:['Open inspections are drawing queues around the block.','Tenants would put their leases on the table.','Landlords will be listening too. Get the figures right.','A quiet word with the housing team, while the rival takes tonight’s headline.'],
 CAMP_HLTH_01:['Crews are waiting with patients they cannot hand over.','Patients and nurses would tell it in their own words.','The minister’s office will have its numbers ready. So should you.','Cases would go to the committee while the rival takes tonight’s headline.'],
 CAMP_CRIS_01:['Towns are cut off and the river is still rising.','Residents would ask for help face to face.','The right tone wins respect. The wrong one looks like point-scoring.','Trucks first, cameras later. The rival takes tonight’s headline.'],
 CAMP_IR_01:['Both sides want to know where the campaign stands.','Bosses and staff would sit on the same side of the table.','Callers on both sides are already on hold.','A private briefing, while the rival takes tonight’s headline.'],
 CAMP_B2_01:['Commuters are losing hours to the same stretch of road.','Passengers would meet the candidate at the platform.','Every driver stuck in traffic will be listening.','The project figures first, while the rival takes tonight’s headline.']}
const ads:[string,string,string][]=[
 ['Pearl’s Pies','Hot by seven. Gone by ten.','M3 13h18l-2 6H5zM4 13c0-4 4-6 8-6s8 2 8 6M9 4c0 1-1 1-1 2M13 3c0 1-1 1-1 2M16 4c0 1-1 1-1 2'],
 ['Lost','One ute key. Answers to Daryl.','M8 15a4 4 0 1 1 3-6l10 0v3h-2v2h-3v-2h-5a4 4 0 0 1-3 3zM7 11h.01'],
 ['Big Trev’s Sheds','Big sheds. Small talk.','M3 20V10l9-6 9 6v10zM8 20v-7h8v7M8 16.500h8'],
 ['For sale','Trampoline. Some bounce left.','M3 9c0-2 4-3 9-3s9 1 9 3-4 3-9 3-9-1-9-3zM5 11v8M19 11v8M12 12v8'],
 ['Chook raffle','Friday, front bar. Bring coins.','M6 14c0-4 3-5 5-5 0-3 1-5 3-5s3 2 3 4l2 1-2 1c0 5-2 8-6 8s-5-2-5-4zM10 18v3M13 18v3M14 7h.01'],
 ['Piano lessons','Patience included.','M9 18V5l10-2v13M9 18a3 2.500 0 1 1-3-2.500M19 16a3 2.500 0 1 1-3-2.500M9 9l10-2'],
 ['Found','One thong, left foot. Still looking.','M12 3c4 0 5 4 5 8s-1 10-5 10-5-6-5-10 1-8 5-8zM12 8l-3 5M12 8l3 5'],
 ['Mattress Madness','Ends never.','M3 18v-6h18v6M3 15h18M5 12V8h14v4M8 12v-2h3v2M13 12v-2h3v2M4 18v2M20 18v2']]
const adPage=(id:Event['id'])=>Math.max(0,Object.keys(stories).indexOf(id))*2||id.split('').reduce((n,c)=>n+c.charCodeAt(0),0)%16
const points=(n:number)=>(n>0?'+':n<0?'−':'')+(Math.abs(n)/100).toFixed(2)+' pts'
/** The figures printed on each answer come from the same numbers the game applies. */
export const eventEffects=({odds,reward,fx}:Pick<Event,'odds'|'reward'|'fx'>):Effect[][]=>{
 if(fx){
  const f0=fx[0] as Extract<BetaNewsFx,{kept:number}>
  const f1=fx[1] as Extract<BetaNewsFx,{win:number}>
  const f2=fx[2] as Extract<BetaNewsFx,{pts:number}>
  const r2:Effect[]=[]
  if(f2.ppCost)r2.push({when:'You spend',amount:'−'+f2.ppCost+' Power',good:false,of:'power'})
  else if(f2.pp)r2.push({when:'You gain',amount:'+'+f2.pp+' Power',good:true,of:'power'})
  if(f2.pts)r2.push({when:f2.pts>0?'Local swing':'Rival headline',amount:points(f2.pts),good:f2.pts>0,of:'votes'})
  if(f2.unity)r2.push({when:'Party room',amount:'+'+f2.unity+' Unity',good:true,of:'unity'})
  if(f2.support)r2.push({when:'Momentum',amount:'+'+f2.support+' Support',good:true,of:'support'})
  if(f2.calm)r2.push({when:'Rival',amount:'−'+f2.calm+' Pressure',good:true,of:'pressure'})
  return [
   [{when:'If you keep it',amount:points(f0.kept)+(f0.standing?' · +1 Standing':''),good:true,of:'votes'},{when:'If you break it',amount:points(f0.broken),good:false,of:'votes'}],
   [{when:odds+'% goes well',amount:points(f1.win)+(f1.supportWin?' · +'+f1.supportWin+' Sup':f1.calmWin?' · −'+f1.calmWin+' Rival':''),good:true,of:'votes'},
    {when:(100-odds)+'% goes badly',amount:points(f1.lose)+(f1.unityLose?' · −'+f1.unityLose+' Uni':''),good:false,of:'votes'}],
   r2
  ]
 }
 return [
  [{when:'If you keep it',amount:points(stakes.kept),good:true,of:'votes'},{when:'If you break it',amount:points(stakes.broken),good:false,of:'votes'}],
  [{when:odds+'% goes well',amount:points(stakes.win),good:true,of:'votes'},{when:100-odds+'% goes badly',amount:points(stakes.lose),good:false,of:'votes'}],
  [{when:reward?'You gain':'Power is full',amount:'+'+reward+' Power',good:true,of:'power'},{when:'You lose',amount:points(stakes.quiet),good:false,of:'votes'}]
 ]
}
// H2: who each answer pleases or annoys. A gamble's groups depend on how it goes.
type GroupPill={id:string,name:string,delta:number}
const toPills=(shift:Shift):GroupPill[]=>Object.entries(shift).filter(([,v])=>v).map(([id,v])=>({id,name:groups[groupIndex[id as GroupId]].name,delta:v!}))
export function answerGroupPills(id:string,k:number,cardGroups?:readonly [Shift,Shift,Shift,Shift]):{win:GroupPill[],lose:GroupPill[]}|undefined{
 const e=cardGroups??eventGroupShift(id)??eventGroups[id];if(!e)return undefined
 if(k===1){const win=toPills(e[1]),lose=toPills(e[2]);return win.length||lose.length?{win,lose}:undefined}
 const win=toPills(e[k===0?0:3]);return win.length?{win,lose:[]}:undefined
}
const terms=['Hold a Community Forum or Listening Session next turn.','Settled tonight.','No risk.']

const Line=({d}:{d:string})=><svg className="inkIcon" viewBox="0 0 24 24" aria-hidden="true"><path d={d}/></svg>
const Kind=({k}:{k:number})=><p className="paperKind" data-kind={k}><Line d={kinds[k].icon}/>{kinds[k].name}</p>
const Box=({effects}:{effects:Effect[]})=><ul className="paperBox">{effects.map(e=><li key={e.when}><ModIcon of={e.of}/><span>{e.when}</span><strong className={e.good?'gain':'cost'}>{e.amount}</strong></li>)}</ul>
function Photo({photo,children}:{photo:Event['photo'],children?:ReactNode}){
 const [missing,failed]=useState(false)
 const blank=!photo.src||missing
 return <figure className="paperPhoto"><div className={blank?'paperBlankPhoto':undefined}>{!blank?<img src={'../'+photo.src} alt={photo.alt} style={{objectPosition:photo.pos}} onError={()=>failed(true)}/>:<span aria-hidden="true">Local Press Desk</span>}{children}</div></figure>
}
function Ad({n}:{n:number}){const [name,line,icon]=ads[n%ads.length];return <aside className="paperAd"><Line d={icon}/><div><b>{name}</b><span>{line}</span></div></aside>}
function Masthead({seat,date,edition,n}:{seat:string,date:string,edition:string,n:number}){
 return <header className="masthead"><Ad n={n}/><p className="paperName" style={{'--letters':seat.length+15} as CSSProperties}><span>The {seat}</span> <span>Advertiser</span></p><Ad n={n+1}/>
  <p className="dateline"><span>{fullDate(date.replace(/ 2028$/,''))}</span><span>{edition}</span><span>$2.80</span></p></header>
}

/** The paper spins in and settles, like the front page in an old film. */
function useDelivery(dialog:RefObject<HTMLDialogElement|null>,still:boolean,late:boolean){
 useLayoutEffect(()=>{
  const el=dialog.current!,sheet=el.querySelector<HTMLElement>('.paper28')!
  el.showModal()
  el.scrollTo(0,0)
  const pace=animationPace()
  if(!pace||still)return
  const runs=[sheet.animate([{opacity:0,transform:late?'translate(60px,-60px) rotate(14deg) scale(1.18)':'rotate(-380deg) scale(.08)'},{opacity:1,offset:late?.3:.22},{opacity:1,transform:'none'}],{duration:(late?460:760)*pace,easing:late?settle:'cubic-bezier(.16,.84,.28,1)',fill:'backwards'}),
   ...[...sheet.querySelectorAll<HTMLElement>('.paperStory')].map((s,i)=>s.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:340*pace,delay:((late?260:560)+i*70)*pace,easing:settle,fill:'backwards'}))]
  const stamp=sheet.querySelector<HTMLElement>('.paperStamp')
  if(stamp)runs.push(stamp.animate([{opacity:0,transform:'rotate(-8deg) scale(2.2)'},{opacity:1,offset:.45},{opacity:1,transform:'rotate(-8deg)'}],{duration:360*pace,delay:420*pace,easing:bounce,fill:'backwards'}))
  return ()=>runs.forEach(r=>r.cancel())
 },[])
}

export function EventQuestion({seat='Dickson',card,date,respond,groupsOn=false,ppBalance=100,followUp}:{seat?:string,card:Event,date:string,respond:(n:number)=>void,groupsOn?:boolean,ppBalance?:number,followUp?:string}){
 const ref=useRef<HTMLDialogElement>(null),chosen=useRef(false)
 const effects=eventEffects(card),copy=stories[card.id]
 const intro=card.intro??copy?.[0]??'',optCopy=card.stories??(copy?copy.slice(1):['','',''])
 useDelivery(ref,false,false)
 function answer(k:number){
  if(chosen.current)return
  chosen.current=true
  playCue((['card-0','card-1','card-2'] as const)[k],soundPref())
  const pace=animationPace()
  if(!pace){respond(k);return}
  const all=[...ref.current!.querySelectorAll<HTMLElement>('.paperStory')]
  all.forEach((el,i)=>{if(i!==k)el.animate([{},{opacity:.12}],{duration:200*pace,fill:'forwards'})})
  all[k].animate([{},{transform:'scale(1.025)'},{transform:'none'}],{duration:260*pace,easing:settle}).finished.catch(()=>{}).then(()=>respond(k))
 }
 return <dialog className="paperStage" aria-labelledby="event-title" ref={ref} onCancel={e=>e.preventDefault()}>
  <div className="paper28"><Masthead seat={seat} date={date} edition="Morning edition" n={adPage(card.id)}/>
   {followUp&&<p className="paperStopPress"><b>Stop Press</b>{followUp}</p>}
   <div className="paperLead"><Photo photo={card.photo}/><div className="paperSplash"><h2 id="event-title">{card.title}</h2><p className="paperDeck">{card.question}</p><p className="paperIntro">{intro}</p>{card.rival&&<p className="paperRival"><b>Rival Watch</b>{card.rival}</p>}</div></div>
   <div className="paperStories">{card.options.map((o,k)=>{
    const f2=k===2&&card.fx?card.fx[2] as Extract<BetaNewsFx,{pts:number}>:undefined
    const needPP=f2?.ppCost&&ppBalance<f2.ppCost?f2.ppCost:0
    const gp=groupsOn?answerGroupPills(card.id,k,card.groups):undefined
    return <article className="paperStory" key={o.label} data-kind={k} aria-labelledby={'answer-'+k}>
     <Kind k={k}/><h3 id={'answer-'+k}>{o.label}</h3><p className="paperCopy">{optCopy[k]} <b>{terms[k]}</b></p>
     <Box effects={effects[k]}/>
     {gp&&<div className="paperGroups"><b>Voters</b>
      {gp.win.length>0&&<span className="voterRow">{k===1&&<small>Win:</small>}{gp.win.map(p=><span key={p.id} className="voterPill" data-dir={p.delta>0?'up':'down'}>{p.name} {p.delta>0?'▲':'▼'}{Math.abs(p.delta)}</span>)}</span>}
      {gp.lose.length>0&&<span className="voterRow"><small>Loss:</small>{gp.lose.map(p=><span key={p.id} className="voterPill" data-dir={p.delta>0?'up':'down'}>{p.name} {p.delta>0?'▲':'▼'}{Math.abs(p.delta)}</span>)}</span>}
     </div>}
     <button type="button" className="paperChoose" disabled={!!needPP} onClick={()=>answer(k)}><Line d={kinds[k].icon}/>{needPP?`Needs ${needPP} Power`:kinds[k].verb}</button>
    </article>
   })}</div></div>
 </dialog>
}

/** The next edition carries the result. */
export function EventResult({seat='Dickson',entry,archived=false,close}:{seat?:string,entry:TurnResult,archived?:boolean,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const r=entry.response! as NonNullable<TurnResult['response']> & {extra?:{unity:number,support:number,calm:number,ppCost:number,standing:number}}
 const {card,option:k,effect,power,success,extra}=r,result=pressConsequence(entry.response!,seat)
 const bad=k===1&&!success
 useDelivery(ref,archived,true)
 useLayoutEffect(()=>{
  ref.current?.querySelector<HTMLButtonElement>('.advance')?.focus({preventScroll:true})
  if(!archived)playCue(bad?'risk-bad':'press',soundPref())
 },[])
 const effects:Effect[]=k===0?eventEffects(card)[0]:k===1?[
  {when:seat+' vote',amount:points(effect),good:!!success,of:'votes'},
  ...(extra?.support?[{when:'Momentum',amount:'+'+extra.support+' Support',good:true,of:'support' as Modifier}]:[]),
  ...(extra?.calm?[{when:'Rival',amount:'−'+extra.calm+' Pressure',good:true,of:'pressure' as Modifier}]:[]),
  ...(extra?.unity?[{when:'Party room',amount:extra.unity+' Unity',good:false,of:'unity' as Modifier}]:[])
 ]:extra?(eventEffects(card)[2]):[
  {when:power?'You gain':'Power is full',amount:'+'+power+' Power',good:true,of:'power'},{when:'You lose',amount:points(effect),good:false,of:'votes'}
 ]
 const finish=()=>leave(ref.current,close)
 return <dialog className="paperStage pressResult" aria-labelledby="pressTitle" ref={ref} onCancel={e=>{e.preventDefault();finish()}}>
  <div className="paper28 late"><Masthead seat={seat} date={entry.date} edition={archived?'From the archive':'Late edition'} n={adPage(card.id)+3}/>
   <div className="paperLead"><Photo photo={card.photo}><span className={'paperStamp '+(bad?'cost':'gain')}>{k===0?'Promised':k===1?success?'It worked':'It backfired':extra?.ppCost?'Launched':'Banked'}</span></Photo>
    <div className="paperSplash"><Kind k={k}/><h2 id="pressTitle">{result.headline}</h2><p className="paperDeck">{result.summary}</p>
     <p className="paperIntro">Your answer: {card.options[k].label}.{k===1&&' It had a '+card.odds+'% chance.'}</p>
     <div className="paperStory" data-kind={k}><Box effects={effects}/>{k===0&&<p className="paperCopy"><b>{terms[0]}</b></p>}
      <button type="button" className="advance paperChoose" onClick={finish}>{archived?'Close':'Continue'}</button></div></div></div></div>
 </dialog>
}

/** Fetch the newspaper's type during play so the first paper lands fully set. */
export function warmPaper(){
 for(const font of ['700 60px "Paper Masthead"','700 40px "Paper Serif"','italic 400 18px "Paper Serif"'])document.fonts.load(font).catch(()=>{})
}
