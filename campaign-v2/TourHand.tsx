import {everyday} from './everyday'
import {rarityOf} from './rarity'
import {DAYS,when} from './days'
import {createPortal} from 'react-dom'
import {Chip,DeskHand,RowLimit,type Spot} from './DeskHand'
import type {Projection} from './DeskBar'
import {withIcons} from './Mod'
import {cardRules,site,tagName} from './cardRules'
import {comboSlots} from './verdict'
import {nationalChoices,blitzTargets,adTargets,tourTargets,type Strategy} from './nationalDecisions'
import {voteDay,voteScale} from './voting'
import {nationalHand} from './tour'
import {previewEffects,stateHearing} from './campaignEffects'
import {applySwap,hearingSwap,dealtId} from './hand'
import type {Treasury} from './politicalPower'
import {item} from './office'
import {OfficeTray} from './OfficeTray'
import {aheadLine,deckAhead,instant,loanLimit,lookAhead,officeChanges,stateOf,officeReceipts,useBlock,type Choice} from './officeEffects'
import {officeDecision} from './dilemmas'
import {depleted,type Attributes} from './attributes'
import type {Card} from './hand'
import {useHandMotion} from './motion'
import {Compare} from './Compare'
import {linkPlans,pairGaps,pairHints,pairPlans,compare,nextHand,outlook} from './compare'
import {signedNote,tripCostNotes} from './planNotes'
import {overlap} from './recipes'
import {comboBadges,comboLine,partsOf,pay as payNew} from './newRules'
import {echoSeats,reaches,secondSeat,settleStates} from './newRulesNational'
import {inBrief,Receipts} from './Receipts'
import {useEffect,useState,type RefObject} from 'react'
import {type Desk,type Party} from './federalAI'
import type {House} from './house'
import {pollPlace} from './data'
import {atRival,holdBlock,type Keep,type Pick3} from './hand'
import {itinerary,quiet,routeHand,type Tour} from './tour'
import {funds,terms,type Order,type Profile} from './leadership'
import {pts} from './trail'
import {playCue,soundPref} from './sound'

export type DeskLink={slot:HTMLElement|null,view:number,setView:(n:number)=>void,act:RefObject<((j:number)=>void)|undefined>,report:(plan?:{projection:Projection,queued:boolean})=>void}
type Props={/** The leader today, with anything that applies in that seat. */lead:(row?:{state:string,margin:number})=>Profile,/** HQ2: this morning's office choices, kept in the save. */seed?:number,choice?:Choice,choose?:(c:Choice)=>void,link?:DeskLink,restorePlan:(venue:string|undefined,pin:number)=>void,pp?:Treasury,target?:string,setTarget:(seat?:string)=>void,tracks?:Attributes,previous:Card[],deal:boolean,heldStop:number,holdStop:(n:number)=>void,tour:Tour,poll:House,desk:Desk,party:Party,turn:number,route?:string,venue?:string,select:(seat:string)=>void,commit:(order:Order)=>void}
export function TourHand({lead,choice={},choose:decide=()=>{},seed=0,link,restorePlan,pp,target,setTarget,tracks,previous,deal,heldStop,holdStop,tour,poll,desk,party,turn,route,venue,select,commit}:Props){
 const [pledge,promise]=useState(''),[cash,setCash]=useState(false),[flip,setFlip]=useState(false)
 const [decision,setDecision]=useState<Strategy>()
 const [undo,setUndo]=useState<()=>void>()
 const [picks,pick]=useState([-1,-1,-1])
 const [swap,setSwap]=useState(false)
 const routed=routeHand(tour,poll,route)
 const canSwap=!!tracks&&!!hearingSwap(routed)
 const {hand,reason}=nationalHand(canSwap&&swap?applySwap(routed,true):routed,picks[1],decision)
 const [otherPins,pin]=useState([-1,-1,-1])
 const pins=[heldStop,otherPins[1],otherPins[2]]
 const selected=[hand[0].findIndex(c=>c.name===venue),picks[1],picks[2]]
 const cards=selected.map((j,k)=>hand[k][j]).filter(Boolean)
 const trip=cards.length===3?itinerary(tour,poll,desk,cards as Pick3,decision):null
 const {plans,pace}=useHandMotion(link?0:Number(deal),!link&&trip?.pair.name?trip.cards:null)
 const chosen=trip?terms(lead(poll.rows.find(r=>r.name===trip.cards[0].name)),desk,turn,{seat:trip.cards[0].name,action:trip.action,play:{decision,ids:[]}},trip,tour.standing?.[poll.rows.find(r=>r.name===trip.cards[0].name)!.state]??0):null
 const hq=tour.hq,now=tour.fresh,home=venue?poll.rows.find(r=>r.name===venue)?.state??'':'',spendable=!!now?.ground.teams[home]&&!!secondSeat(poll,party,venue!,home),cashed=cash&&spendable
 const seatState=(name:string)=>poll.rows.find(r=>r.name===name)!.state
 const facts=(plan:Pick3,t:NonNullable<typeof trip>)=>({place:seatState(plan[0].name),national:true,turn,spent:t.spent,met:!!t.now?.covered,kept:stateHearing(turn,tour.hearing,plan[1],plan[0].name,seatState(plan[0].name),false).support===10})
 // New rules: both branches of what the plan leaves in the states, and the extra seats it reaches.
 const leaves=(plan:Pick3,t:NonNullable<typeof trip>,ok:boolean)=>now&&t.now?settleStates(quiet(now,hq),plan,t.now,tour.standing??{},poll.rows.find(r=>r.name===plan[0].name)!.state,ok,cash&&!!now.ground.teams[poll.rows.find(r=>r.name===plan[0].name)!.state]):undefined
 const withHq=(plan:Pick3,t:NonNullable<typeof trip>,ok:boolean)=>{const map=leaves(plan,t,ok);if(map&&hq&&t.office)map.receipts.push(...officeReceipts(hq,plan,facts(plan,t),t.office,ok,tour.stamina-t.spent,true));return map}
 const mapOk=trip?withHq(trip.cards,trip,true):undefined,mapBad=trip?withHq(trip.cards,trip,false):undefined
 const extra=now&&trip&&chosen?[...reaches(now,trip.cards,poll,party,trip.cards[0].name,home,chosen.gain,cashed),...echoSeats(poll,party,trip.office?.echo??[],chosen.gain)]:[]
 const tracksOf=(before:Attributes,plan:Pick3,t:NonNullable<typeof trip>,follow:Parameters<typeof previewEffects>[3],repeat?:boolean)=>{
  const run=(ok:boolean)=>previewEffects(before,plan,previous,follow,decision,repeat,false,leaves(plan,t,ok)?.unity,hq&&officeChanges(hq,plan,facts(plan,t)))
  return {success:run(true).success,backfire:run(false).backfire}
 }
 const targets=blitzTargets(poll,venue).map(r=>r.name).sort()
 const state=(seat:string)=>poll.rows.find(r=>r.name===seat)!.state
 const ads=chosen&&venue?adTargets(poll,venue):[],tours=chosen&&venue?tourTargets(poll,venue):[]
 const choices=(pp&&tracks?nationalChoices(pp,tracks,turn,chosen?funds(desk)-chosen.cost:0,!!chosen&&targets.length>0,
  {planned:!!chosen,spare:chosen?funds(desk)-chosen.cost:0,early:voteScale(turn)<1,state:venue?state(venue):'',ads,tours}):[]).filter(c=>!hq||officeDecision(c.id))
 for(const choice of choices){
  if(choice.id==='hearing')choice.reason=reason
  if(choice.id==='cover'&&!trip?.canCover)choice.reason='Choose an interstate trip short by 1 stamina'
 }
 const queued=choices.find(c=>c.id===decision)
 const invalid=queued?.reason||((decision==='digital'&&!targets.includes(target??''))||(decision==='adbuy'&&!ads.includes(target??''))||(decision==='tour'&&!tours.includes(target??''))?'Target changed. Undo and select again.':'')
 const queue=(id?:Strategy,seat?:string)=>{setUndo(undefined);setDecision(id);setTarget(seat)}
 const canPledge=tracks&&turn<=DAYS-2&&!tour.hearing&&trip?.cards[1].id==='forum'
 const accepted=!!canPledge&&pledge===venue
 const followup=tracks&&trip?stateHearing(turn,tour.hearing,trip.cards[1],trip.cards[0].name,state(trip.cards[0].name),accepted):undefined
 const projected=tracks&&trip?tracksOf(tracks,trip.cards,trip,followup,chosen?.repeat):undefined
 const keep:Keep=pins.map((slot,k)=>{
  const card=hand[k][slot]
  if(!card||selected[k]===slot)return null
  return {slot,id:card.id,name:card.name}
 })
 const likely=(p:Pick3)=>{if(deckView)return aheadLine(deckView);const n=choice.use?.id==='internalPolling'?3:1,x=lookAhead(seed,turn,p,keep,n);return 'Diary: '+x.diary.join(', ')+(n>1?'. Crew: '+x.crew.join(', '):'')+'. Pins, hearings and bookings can change this'}
 const tomorrow=nextHand(tracks,projected,true,keep.map(Boolean))
 const last=turn===DAYS,canFlip=!!hq?.deck&&trip?.pair.name==='Morning Rush'&&!last,flipped=canFlip&&flip
 const deckView=hq&&tracks?deckAhead(hq,{turn,tracks:projected?[projected.success.after,projected.backfire.after]:[tracks],keep,cards:trip?.cards,due:tour.hearing?.due===turn+1&&!followup?.support,polls:voteDay(seed,turn+1)?.polls??0,flip:flipped}):undefined
 const swaps=trip?compare(hand,trip.cards,tour.stamina,last,plan=>{
  const t=itinerary(tour,poll,desk,plan,decision)
  const who=lead(poll.rows.find(r=>r.name===plan[0].name)),a=terms(who,desk,turn,{seat:plan[0].name,action:t.action},t,tour.standing?.[state(plan[0].name)]??0)
  const stateResult=stateHearing(turn,tour.hearing,plan[1],plan[0].name,state(plan[0].name),accepted&&trip.cards[0]===plan[0]&&trip.cards[1]===plan[1])
  const blocked=decision==='hearing'&&!plan[1].original||decision==='cover'&&!t.canCover||
    decision==='digital'&&(funds(desk)<=a.cost||!blitzTargets(poll,plan[0].name).some(r=>r.name===target))||
    decision==='adbuy'&&!adTargets(poll,plan[0].name).includes(target??'')||decision==='tour'&&!tourTargets(poll,plan[0].name).includes(target??'')
  const details=tracks?[t.pair.name,queued?.name,stateResult.note,!who.fx.gain?who.fx.loss?'Backfires cost '+Math.round((who.fx.loss-1)*100)+'% more':undefined:'Incumbency +20% on success',
    a.standing&&state(plan[0].name)+' standing +'+(a.bonus/100).toFixed(2)+' pts',
    a.repeat&&'Repeat · half gains',a.repeat&&!!who.fx.repeat&&'+'+who.fx.repeat+' risk',(who.fx.gainAt?.[a.cost]??0)>1&&who.strength+' +'+Math.round((who.fx.gainAt![a.cost]!-1)*100)+'% on success',(who.fx.pitch??who.fx.pitchAt?.[a.cost]??0)>0&&'+'+(who.fx.pitch??who.fx.pitchAt![a.cost])+' pitch on success',
    outlook(tracksOf(tracks,plan,t,stateResult,a.repeat),a.risk,last)].filter(Boolean):[]
  return {block:blocked?'Undo decision first':'',spent:t.spent,risk:a.risk,next:t.next,combo:t.pair.name,gain:a.gain,loss:-a.loss,reach:t.reach,
   context:[(a.cost+Number(decision==='digital'))+' funds',t.travel?'Interstate +1':t.baseTrip?'Base travel free':'Free travel',t.reach+' reach',...details].join(' · ')}
 },tracks?pins:undefined):null
 const pairPreview=(plan:Pick3)=>{
  const t=itinerary(tour,poll,desk,plan,decision)
  return {spent:t.spent,reach:t.reach,block:decision==='cover'&&!t.canCover||decision==='digital'&&!blitzTargets(poll,plan[0].name).some(r=>r.name===target)||decision==='adbuy'&&!adTargets(poll,plan[0].name).includes(target??'')||decision==='tour'&&!tourTargets(poll,plan[0].name).includes(target??'')}
 }
 const linked=now&&link&&pp?linkPlans(hand,selected,p=>{const x=payNew(p);return {...x,parts:partsOf(x.name)??x.slots,label:x.named?x.name:x.name+' +'+x.boost}},p=>{const t=pairPreview(p);return {...t,block:t.block||t.spent>tour.stamina}}):undefined,pairs=linked?linked.pairs:link&&pp?pairPlans(hand,tour.stamina,pairPreview):[],gaps=link&&pp?pairGaps(hand,tour.stamina,pairPreview,now?p=>payNew(p).name:undefined):[]
 const interstate=!!venue&&state(venue)!==state(tour.origin)
 const baseFreeHere=!!(interstate&&tour.baseFree&&state(venue!)===tour.baseState)
 const drivers=hand[2][picks[2]]?.id==='drivers'&&decision!=='meeting'
 const travel=trip?.travel??Number(interstate&&!baseFreeHere&&!drivers)
 const spent=trip?.spent??(cards.reduce((sum,c)=>sum+c.cost,0)+(pp?travel:0))
 const over=spent>tour.stamina
 function snapshot(){
  if(pp)setUndo(()=>()=>{
   pick(picks);pin(otherPins);promise(pledge);setCash(cash);setSwap(swap);restorePlan(venue,heldStop);setUndo(undefined)
  })
 }
 function play(k:number,j:number){
  snapshot()
  if(k===1)promise('')
  if(k===0){setCash(false);select(hand[0][j].name)}
  else pick(old=>old.map((x,n)=>n===k?j:x))
  if(k!==0&&pins[k]===j)pin(old=>old.map((x,n)=>n===k?-1:x))
  playCue((['card-0','card-1','card-2'] as const)[k],soundPref())
 }
 function unplay(k:number){
  snapshot()
  if(k<2)promise('')
  if(k===0)restorePlan(undefined,heldStop)
  else pick(old=>old.map((x,n)=>n===k?-1:x))
  playCue('release',soundPref())
 }
 const signature=JSON.stringify([projected?.success.after,projected?.backfire.after,decision])
 useEffect(()=>{link?.report({projection:projected,queued:!!decision})},[signature])
 if(link&&pp&&tracks){
  const points=(n:number)=>pts(n).replace('-','−')
  const hints=pairHints(hand,selected,p=>itinerary(tour,poll,desk,p,decision).spent<=tour.stamina)
  const spots:Spot[][]=hand.map((row,k)=>row.map((c,j)=>{
   const active=selected[k]===j,hint=hints.get(c)
   const cardState=k===0?state(c.name):'',cardInter=k===0&&cardState!==state(tour.origin),cardBase=!!(cardInter&&tour.baseFree&&cardState===tour.baseState)
   // The venue leads and the seat follows it, as on a local card.
   return {id:c.id,name:(k===0?(j+1)+' · '+(c.poll?pollPlace(c.name,turn,last):site(c.id)):c.name),cost:c.cost,reach:c.reach,tier:rarityOf(c.id),tag:tagName(c),rival:k===0&&atRival(c),site:k===0?c.name+', '+cardState:undefined,
    rules:[...(c.kept?[{kind:'gain' as const,when:'In Your Hand',text:c.kept}]:[]),...(c.also&&!everyday.get(c.id)?.also?[{kind:'gain' as const,when:'Media Empire',text:'Also links as Local'}]:[]),...(c.endorsed&&!c.meeting?[{kind:'gain' as const,when:'Endorsement',text:'Links with any Diary'}]:[]),...cardRules({so:tour.hq&&stateOf(tour.hq,{turn,place:k===0?cardState:undefined}),fresh:!!now,card:c,row:k,national:true,last,previous,desk,turn,baseFree:cardBase,stateStanding:k===0?tour.standing?.[cardState]:undefined,
     travel:cardInter&&!cardBase&&!drivers&&!(active&&decision==='cover'&&trip?.canCover)}).filter(r=>r.when!=='Early votes'||hq?.use?.id!=='postalPush')],
    hint:linked?active===!!trip?linked.hints.get(c):undefined:hint&&active===!!trip?hint.name+' +'+hint.boost:undefined,hintTier:linked&&active===!!trip?linked.tiers.get(c):undefined,fresh:!c.carried,carried:!!c.carried,
    blocked:c.swap?'Swapped in':c.carried?'Kept · use today':holdBlock(c,turn-1),swap:swaps?.options.find(o=>o.k===k&&o.j===j)?.changes,delta:swaps?.options.find(o=>o.k===k&&o.j===j)?.delta}
  }))
  const n=cards.length,base=cards.reduce((sum,c)=>sum+c.reach,0)
  const blankCard={id:'',name:'',cost:0,next:0,text:'',tag:'rest',reach:0} as Card
  const p0=hand[0][selected[0]],p1=hand[1][selected[1]],p2=hand[2][selected[2]]
  const partialTrio:Pick3|undefined=!trip&&now&&n===2?(p0&&p1?[p0,p1,blankCard]:p1&&p2?[blankCard,p1,p2]:p0&&p2?[p0,blankCard,p2]:undefined):undefined
  const partialPaid=partialTrio?payNew(partialTrio):undefined
  return <>
   {link.slot&&hq&&createPortal(<OfficeTray h={hq} turn={turn} used={choice.use} choices={choices} queued={decision} queue={x=>queue(x as Strategy|undefined)} loan={loanLimit(hq,tracks,turn)} lend={n=>decide({...choice,borrow:n||undefined})} peek={()=>decide({...choice,peek:true})}
     block={(x,row)=>useBlock(hq,x,{turn,hand,tracks,card:row?hand[row][picks[row]]:undefined,due:!!tour.due,low:depleted(tracks.support)})} play={u=>decide({...choice,use:u?.row?{...u,card:dealtId(hand[u.row][picks[u.row]])}:u})}/>,link.slot)}
   <DeskHand ahead={deckView} act={link.act} hand={spots} selected={selected} pins={keep.map(x=>x?.slot??-1)} combo={trip?.now?[...trip.now.paid.slots]:partialPaid?.tier?[...partialPaid.slots]:trip?.pair.name?comboSlots(trip.cards):[false,false,false]} comboTier={trip?.now?.paid.tier??partialPaid?.tier??(trip?.pair.name?2:0)} last={last} dealKey={Number(deal)}
    view={link.view} setView={link.setView} stamina={{total:tour.stamina,spent,next:trip?.next,travel}} undo={undo} play={play} unplay={unplay} pairs={pairs} gaps={gaps} pin={(k,j)=>{
     const held=keep[k]?.slot===j
     snapshot()
     if(k===0)holdStop(held?-1:j)
     else pin(old=>old.map((x,m)=>m===k?(held?-1:j):x))
     playCue(held?'release':'pin',soundPref())
    }}
    limit={k=>k>0&&hand[k].length<3?<RowLimit tracks={tracks} row={k} count={hand[k].length} last={last} swapped={swap}
     swap={k===1&&canSwap?()=>{snapshot();promise('');setSwap(!swap);pick(old=>old.map((x,m)=>m===1?0:x))}:undefined}/>:null}
    plan={{lead:!trip||!chosen?(partialPaid?.name?partialPaid.name:n?'Choose '+(3-n)+' More Card'+(n===2?'':'s'):'Choose Your Plan'):over?(spent-tour.stamina)+' Stamina Short':chosen.mode+(trip.pair.name?' · '+trip.pair.name:''),leadNote:!over&&trip?.now?comboLine(trip.cards,trip.now.paid,true)||undefined:trip?.pair.discount&&!over?'−1 stamina':undefined,
     combo:!over&&trip?.now&&trip.now.paid.tier?{tier:trip.now.paid.tier,badges:comboBadges(trip.cards,trip.now.paid,true)}:partialTrio&&partialPaid?.tier?{tier:partialPaid.tier,badges:comboBadges(partialTrio,partialPaid,true)}:undefined,
     star:!!(trip?.pair.name||partialPaid?.tier)&&!over,tone:over?'over':trip?'ready':undefined,reach:trip&&!over?trip.reach:undefined,cost:trip?{spent,of:tour.stamina,
      lines:[...tripCostNotes(trip).map(signedNote),['Total cost',spent+' of '+tour.stamina+' stamina']]}:undefined,why:trip&&!now?overlap(trip.cards):'',ready:[...new Set(pairs.filter(p=>p.named).map(p=>p.name))],
     short:!trip||!chosen?(n?'One card from each group':'Tap to play. Hold to read'):over?undefined:(100-chosen.risk)+'% for '+points(chosen.gain)+', else '+points(-chosen.loss),
     outcome:!trip||!chosen?'One card from each group':over?'Swap a card to fit your stamina':(100-chosen.risk)+'% chance of '+points(chosen.gain)+' pts, otherwise '+points(-chosen.loss)+extra.map(x=>' · '+x.seat+' '+points(x.effect)).join('')+(mapOk?inBrief(mapOk.receipts).map(x=>' · '+x).join(''):''),
     fix:over&&swaps?.fix?{label:'Use '+swaps.fix.name+' instead',act:()=>play(swaps.fix!.k,swaps.fix!.j)}:undefined,
     tomorrow:last?'Final turn':tomorrow.held+' pinned · '+tomorrow.fresh+' fresh next turn',notes:last?[]:tomorrow.notes.length?tomorrow.notes:tomorrow.held?[]:['Hover a card to pin it'],
     lines:trip&&chosen?[['Three cards',String(base)],...(trip.pair.name?[[trip.pair.name,'+'+trip.pair.boost]] as [string,string][]:[]),...[...(trip.now?.notes??[]),...(trip.office?.reachNotes??[])].map(([n,v]):[string,string]=>[n,(v>0?'+':'−')+Math.abs(v)]),['Total reach',String(trip.reach)],
      ...(chosen.standing?[[state(trip.cards[0].name)+' standing ('+chosen.standing+'/3)','+'+(chosen.bonus/100).toFixed(2)+' pts']] as [string,string][]:[]),
      ['Visit cost',chosen.cost+' fund'+(chosen.cost===1?'':'s')],['Headline pitch',(trip.pitch>=0?'+':'−')+Math.abs(trip.pitch).toFixed(2)]]:undefined,
     more:trip&&chosen&&<>{mapOk&&mapBad&&<><h3>If It Works</h3><Receipts of={[...extra.map(x=>({mark:'gain' as const,source:x.why,text:x.seat+' '+points(x.effect)+' pts too'})),...mapOk.receipts]}/><h3>If It Backfires</h3><Receipts of={mapBad.receipts}/></>}<p>{withIcons([trip.travel?'Interstate travel costs 1 stamina':trip.baseTrip?'First trip to '+tour.base+' base this week is free':'No travel cost',chosen.repeat?'Repeat visit, half the gain':'',trip.relief?'Hearing assistance saves '+trip.relief+' stamina':'',
      trip.mobilisation?'Mobilisation adds 0.5 pitch':'',trip.scrutiny?'Low Confidence adds 8 risk points on repeat visits':'',followup?.note].filter(Boolean).join(' · '))}</p></>,
     chips:(queued||canPledge&&venue||tour.hearing||spendable||canFlip||choice.use||choice.borrow||hq?.peek)&&<>
      {choice.use&&<span className="chip queued"><span>{item(choice.use.id).name}<small>{instant(choice.use.id)?'Used today':'Spent at End Turn'}</small></span>{!instant(choice.use.id)&&<button type="button" aria-label={'Undo '+item(choice.use.id).name} onClick={()=>decide({...choice,use:undefined})}>×</button>}</span>}
      {!!choice.borrow&&<span className="chip queued"><span>Borrowed {choice.borrow} Stamina<small>{withIcons('−'+choice.borrow*5+' Unity, and '+choice.borrow+' less stamina tomorrow')}</small></span><button type="button" aria-label="Undo the loan" onClick={()=>decide({...choice,borrow:undefined})}>×</button></span>}
      {(choice.use?.id==='internalPolling'||hq?.peek)&&<span className="chip queued look"><span>Likely Tomorrow<small>{trip?likely(trip.cards):'Choose a plan to see the cards that follow it'}</small></span></span>}
       {canFlip&&<Chip on={flipped} change={on=>{snapshot();setFlip(on)}} label={'Bring '+deckView![1].next[1-Number(flipped)]+' Forward'} detail="Morning Rush lets you choose tomorrow’s first Diary"/>}
      {spendable&&<Chip on={cashed} change={on=>{snapshot();setCash(on)}} label={'Spend Your '+home+' Team'} detail={'Half today’s gain in '+secondSeat(poll,party,venue!,home)+' too'}/>}
      {queued&&<span className={'chip queued'+(invalid?' invalid':'')}><span>{queued.name}{target?' · '+target:''}<small>{invalid||(queued.price??queued.cost+' PP')+(decision==='digital'&&chosen?' · '+points(chosen.gain/2)+' or '+points(-chosen.loss/2)+' pts there':' when you end the turn')}</small></span><button type="button" aria-label={'Undo '+queued.name} onClick={()=>queue()}>×</button></span>}
      {canPledge&&venue&&<Chip on={accepted} change={on=>promise(on?venue:'')} label={'Promise a '+state(venue)+' hearing by '+when(turn+2)} detail="+10 Confidence kept, −10 missed"/>}
      {tour.hearing&&venue!==tour.hearing.seat&&<button type="button" className="chip go" onClick={()=>select(tour.hearing!.seat)}><span>Return to {tour.hearing.seat}<small>{tour.hearing.state} hearing by {when(tour.hearing.due)}</small></span></button>}</>,
     compare:swaps&&<Compare data={swaps} apply={play}/>,
     end:{label:last?'Count Votes':'End Turn',disabled:!trip||over||!!invalid,act:()=>{
      if(trip&&!over&&!invalid)commit({seat:trip.cards[0].name,action:trip.action,play:{...(flipped?{flip:true as const}:{}),...(cashed?{cash:true as const}:{}),...(cards[1].swap?{swap:true as const}:{}),pledge:accepted||undefined,decision,target,ids:cards.map(dealtId),route,keep}})
     }}}}/></>
 }
 return <div ref={plans} data-motion={pace?true:undefined} className="plans tourHand">
 <div className="bank"><b>Stamina {tour.stamina-spent} / {tour.stamina}</b><span>Funds {funds(desk)} / 8</span> <span>From {tour.origin} · {state(tour.origin)}</span></div>
 <p>Play one per row. {last?'Final turn.':'Keep one spare per row for next turn.'} Interstate travel costs 1 stamina unless you take drivers.</p>
 {hand.map((row,k)=><div key={k} className={'suit s'+k}>
 <div className="suitname"><small>{['Venue','Diary','Crew'][k]}</small></div>
 {row.map((c,j)=>{
  const active=selected[k]===j
  const pinned=keep[k]?.slot===j
  const reason=holdBlock(c,turn-1)
  const title=k===0?c.text.split(' · ')[0]:c.name
  return <div key={c.id} data-fresh={!c.carried||undefined} className={'handSlot'+(pinned?' pinned':'')+(c.carried?' carried':'')}>
   <button data-card={c.id} data-swap={swaps?.options.find(o=>o.id===c.id)?.changes} aria-pressed={active} onClick={()=>play(k,j)}>
 <span className="cardCostRow"><span className="coin">{c.cost}</span>{atRival(c)?'Rival':c.tag}{active&&<b>✓</b>}</span>
    <b>{k===0?(j+1)+' · ':''}{c.name}</b>
    <span className="hint">{k===0?state(c.name)+' · '+title:k===1?(c.tag==='media'&&c.cost>=3&&funds(desk)>=4?'Ad Blitz · 4 funds':c.cost<=2?'Drive · 1 fund':'Town Hall · 2 funds'):c.meeting?c.text:c.id==='drivers'?'Free interstate travel':c.tag==='media'?'−8 risk points':c.text}</span>
    <span className="reach">{c.reach} reach</span>
    {!!c.next&&!last&&<span className={c.next>0?'positive':'negative'}>{c.next>0?'+':''}{c.next} next</span>}
 </button>
   {(!last||c.carried)&&(reason||active?<span className="pinState">{reason||'Playing'}</span>:
   <button className="holdButton" aria-label={(pinned?'Release ':'Keep ')+c.name} aria-pressed={pinned} onClick={()=>{
    snapshot()
    if(k===0)holdStop(pinned?-1:j)
    else pin(old=>old.map((x,n)=>n===k?(pinned?-1:j):x))
    playCue(pinned?'release':'pin',soundPref())
   }}>{pinned?'✓ Kept':'Keep'}</button>)}
  </div>
 })}
 </div>)}
 <div className={'resolve'+(over?' over':'')} aria-live="polite">
 <div>
 {trip&&chosen?<><b>{chosen.mode} · {trip.reach} reach {trip.pair.name&&' · '+trip.pair.name+' +'+trip.pair.boost}</b>
 <div>Pitch {trip.pitch>=0?'+':''}{trip.pitch.toFixed(2)} · {chosen.cost} funds · {pts(chosen.gain)} pts or {chosen.risk}% risk of {pts(-chosen.loss)}</div>
 <div>{trip.travel?'Travel costs 1':'Free travel'}{chosen.repeat?' · Repeat visit, half gain':''}</div></>:'Choose a venue, diary and crew'}
 {over&&<b>Over by {spent-tour.stamina} stamina{swaps?.fix&&' · Try '+swaps.fix.name+' for '+swaps.fix.from}</b>}
 {!last&&<div className="pinCount">{tomorrow.held} kept · {tomorrow.fresh} fresh next turn · {trip?.next??'—'} stamina</div>}
 </div>
 <button disabled={!trip||over} onClick={()=>{
  if(trip&&!over)commit({seat:trip.cards[0].name,action:trip.action,play:{ids:cards.map(dealtId),route,keep}})
 }}>End turn →</button>
 {swaps&&<Compare data={swaps} apply={play}/>}
 </div>
 </div>
}
