import {DEAL_DAY} from './preferences.ts'
import {nationalPolicy,type Defaults,type NationalTicket} from './nationalPreferences.ts'
import {DAYS} from './days.ts'
import {national as stakes,rivalForm,swings,voteScale} from './voting.ts'
import {nationalChoices,blitzTargets,adTargets,tourTargets} from './nationalDecisions.ts'
import {debateTurn} from './days.ts'
import {commitDecision,officePost,type Treasury,treasury,openTurn} from './politicalPower.ts'
import {stateHearing,type ReturnVisit,previewEffects,type EffectReport} from './campaignEffects.ts'
import {attributes} from './attributes.ts'
import {assignCrew} from './localDecisions.ts'
import {combinations,dealtId} from './hand.ts'
import {nationalHand,itinerary,drawTour,quiet,readTour,type TourM5,type TourPlay,type Trip} from './tour.ts'
import type {Carry,Card} from './hand.ts'
import {type Party,type Desk,type Move,openingDesk,plan} from './federalAI.ts'
import {house,neutral,scenarios,type Scenario,type Prepared,type Counter,type House} from './house.ts'
import {federalAgenda,resolveFederal} from './national.ts'
import {baseCities,baseCityNames,type BaseCity} from './states.ts'
import {roll} from './trail.ts'
import {national as fresher,newGround,echoSeats,reaches,settleStates,stateIntent,type Fresh,type Ground} from './newRulesNational.ts'
import {comboEffects,type Receipt} from './newRules.ts'
import {campaignOffice,officeOpen,type Action as OfficeAction} from './office.ts'
import {newDeck} from './deck.ts'
import {answerBlock,answerOutcome,debate,debateOutcome,DEBATE,eventAt,eventDays,questionOn,rivalAnswer,ROUNDS,scoreRound,styles,type EventReport,type Outcome,type Question,type Round,type Style} from './nationalEvents.ts'
import {banksStory,closeDeck,dusk,newHQ,officeChanges,officeReceipts,plainCard,startDay,tomorrowFor,visitOffice,visitsBy,type Choice,type HQ} from './officeEffects.ts'
import {officeDecision} from './dilemmas.ts'
import {talks as hold,type Talk} from './negotiation.ts'
import {dailyPower,mods,progress,taskPay,withMods,type Held,type Task} from './partyRoomMods.ts'

import {roles,challengers,isChallenger,profileOf,type Challenger,type Profile} from './nationalLeaders.ts'
import {nationalTraitsFx} from './nationalTraits.ts'
export {roles,challengers,isChallenger,profileOf,type Challenger,type Profile}
export const actions=[
 {mode:'Volunteer Drive',cost:1,risk:5,gain:14,loss:10},
 {mode:'Town Hall',cost:2,risk:14,gain:28,loss:10},
 {mode:'Ad Blitz',cost:4,risk:30,gain:46,loss:25}
]
export type Order={seat:string,action:number,play?:TourPlay}
/** What a new leader brings from the party room. It is applied once, before the first day. */
export type Opening={/** The challenge it came from. */room?:number,unity:number,support:number,power:number,/** Points of primary vote for the leader's side. */swing:number,states?:Record<string,number>,/** Part of the swing that fades after the first week. */fade?:number,mods?:Held[],/** Promises made to win the room. */tasks?:Task[]}
export type Leadership=Choice&{/** Phase F: someone other than the usual leader. */leader?:Challenger,/** Phase F: how they start after a leadership challenge. */opening?:Opening,/** Phase F: talks with the crossbench after a hung result, one entry a night. */talks?:Talk[],/** Phase E: your answers, one list for each event evening. A debate takes four. */answers?:number[][],/** Phase E is on. Needs the new rules. */events?:true,/** C3: play from a finite deck. Needs the office. */deck?:true,/** HQ2: one list of actions for each visit to Campaign HQ. Needs the new rules. */office?:OfficeAction[][],/** N1.4 preview. Unset plays the current rules. */rules?:'new',experiment?:true,seed:number,party:Party,scenario:Scenario,base?:BaseCity,ticket?:NationalTicket,orders:Order[],review?:boolean}
export const funds=(desk:Desk)=>Math.min(8,desk.funds+2)
const weekOf=(turn:number)=>Math.floor((turn-1)/7)
/** The opposing leader sets up headquarters in the state capital with the thickest cluster of close contests. */
export function rivalBase(poll:House,party:Party):BaseCity{
 let best:BaseCity='Sydney',top=-1
 for(const city of baseCityNames){
  const st=baseCities[city].state
  const close=poll.rows.filter(r=>r.state===st&&(r.winner===party||r.runner===party)&&r.margin<6).length
  const held=poll.rows.filter(r=>r.state===st&&r.winner===party).length
  const score=close*100+held
  if(score>top){top=score;best=city}
 }
 return best
}
export function terms(who:Party|Profile,desk:Desk,turn:number,order:Order,trip?:Trip,standing=0){
 const {seat,action}=order,fx=(typeof who==='string'?roles[who]:who).fx
 const option=actions[action]
 if(!Number.isInteger(action)||!option)throw Error('Unknown action')
 const repeat=desk.recent.includes(seat)
 const late=stakes.visit*(order.play?.decision==='prepoll'||trip?.office?.full?1:voteScale(turn,trip?.cards[0].poll)),scale=late*(repeat?.5:1)
 const now=trip?.now,bonus=standing*(now?fresher.step:2)
 const rush=trip?.office?.viral?1.5:1
 const gain=Math.round(rush*((trip?Math.max(2,option.gain+(.55*(trip.reach+(trip.office?.wins??0)-39+(now?.ease??0)))):option.gain)*scale*(fx.gain??1)*(fx.gainAt?.[option.cost]??1)+bonus))
 const shield=fx.shield?Math.max(0,1-fx.shield):1
 const loss=trip?.office?.shield?0:Math.round(option.loss*late*(fx.loss??1)*shield*(now?.lossScale??1))
 return {...option,repeat,gain,loss,standing,bonus,risk:Math.max(0,Math.max(3,option.risk+Number(repeat)*(fx.repeat??0)+(fx.riskAt?.[option.cost]??0)+(fx.risk??0)+(trip?.risk??0))-(trip?.office?.odds??0))}
}

/** The leader on a given day in a given seat, with whatever the party room left behind. */
export const leaderAt=(save:Pick<Leadership,'party'|'leader'|'opening'>,turn:number,row?:{state:string,margin:number})=>{
 const base=profileOf(save),fx=save.leader?{...nationalTraitsFx(save.leader),...base.fx}:base.fx
 return withMods({...base,fx},save.opening?.mods,turn,row)
}
export const HONEYMOON=7
function validOpening({opening:o,leader}:Leadership){
 return o===undefined||!!leader&&!!o&&[o.unity,o.support,o.power].every(n=>Number.isInteger(n)&&n>=1&&n<=100)&&Number.isFinite(o.swing)&&Math.abs(o.swing)<=3&&
  Object.values(o.states??{}).every(n=>Number.isFinite(n)&&Math.abs(n)<=3)&&
  (o.fade===undefined||Number.isFinite(o.fade)&&Math.abs(o.fade)<=3)&&(o.mods??[]).every(m=>Object.hasOwn(mods,m.id))&&(o.tasks??[]).length<=3&&(o.tasks??[]).every(t=>['state','seat','policy'].includes(t.kind)&&t.by>=1&&t.by<=DAYS&&t.need>=1)
}
/** The leader's traits that changed this visit, for the report. */
function notes({fx,strength,liability}:Profile,cost:number,repeat:boolean,backfire:boolean){
 const out:string[]=[],pct=(n:number)=>Math.round((n-1)*100)+'%'
 const gain=(fx.gain??1)*(fx.gainAt?.[cost]??1),pitch=(fx.pitch??0)+(fx.pitchAt?.[cost]??0),risk=(fx.risk??0)+(fx.riskAt?.[cost]??0)
 if(repeat&&fx.repeat)out.push(liability+' · +'+fx.repeat+' risk points')
 if(risk>0)out.push(liability+' · +'+risk+' risk points')
 if(risk<0)out.push(strength+' · −'+-risk+' risk points')
 if(backfire&&fx.loss)out.push(liability+' · +'+pct(fx.loss)+' visit loss')
 if(backfire&&fx.shield)out.push(strength+' · −'+Math.round(fx.shield*100)+'% visit loss')
 if(!backfire&&gain>1)out.push(strength+' · +'+pct(gain)+' visit gain')
 if(!backfire&&pitch>0)out.push(strength+' · +'+pitch+' pitch')
 if(!backfire&&fx.pp)out.push(strength+' · +'+fx.pp+' PP')
 if(!backfire&&fx.sup)out.push(strength+' · +'+fx.sup+' Confidence')
 if(!backfire&&fx.uni)out.push(strength+' · +'+fx.uni+' Unity')
 if(!backfire&&fx.stand)out.push(strength+' · +'+fx.stand+' Standing')
 return out
}

function visit(save:Leadership,turn:number,desk:Desk,poll:House,order:Order,trip?:Trip,pp?:Treasury,tracks=attributes('national'),stateStanding=0,fresh?:Fresh):Move{
 const {party,seed}=save 
 const target=poll.rows.find(r=>r.name===order.seat),who=leaderAt(save,turn,target),fx=who.fx
 const {cost,risk:base,mode,gain,loss,repeat,standing,bonus}=terms(who,desk,turn,order,trip,pp?stateStanding:0)
 if(!target||cost>funds(desk))throw Error('Invalid campaign stop')
 const decision=order.play?.decision,second=order.play?.target
 if(second!==undefined&&decision!=='digital'&&decision!=='adbuy'&&decision!=='tour')throw Error('Unexpected blitz target')
 let choice
 if(decision!==undefined){
  if(!pp||!trip||trip.office&&!officeDecision(decision))throw Error('Decisions unavailable')
  const eligible=blitzTargets(poll,order.seat).some(r=>r.name===second)
  const ads=adTargets(poll,order.seat),tours=tourTargets(poll,order.seat)
  choice=nationalChoices(pp,tracks,turn,funds(desk)-cost,eligible,{planned:true,spare:funds(desk)-cost,early:voteScale(turn)<1,state:target.state,ads,tours}).find(o=>o.id===decision)
  if(!choice||choice.reason)throw Error('Invalid national decision')
  if(decision==='adbuy'&&!ads.includes(second!)||decision==='tour'&&!tours.includes(second!))throw Error('Invalid national target')
  commitDecision(pp,{office:party,id:choice.id,cost:choice.cost,turn})
 }
 const prepped=turn===debateTurn&&!!pp?.entries.some(e=>e.decision==='debate')
 const risk=prepped?Math.max(3,base-10):base
 const backfire=roll(seed,party+'-event',turn)*100<risk
 const pitch=(backfire?-2:cost+(trip?.pitch??0)+(fx.pitch??0)+(fx.pitchAt?.[cost]??0))+(pp?3+(roll(seed,party+'-pitch',turn)-.5)*swings.luck:roll(seed,party+'-pitch',turn)*6)+(prepped?4:0)
 const traits:string[]=[]
 if(trip?.scrutiny)traits.push('Low confidence · +8 risk points')
 const said=notes(who,cost,repeat,backfire)
 traits.push(...said)
 if(standing>0&&!backfire)traits.push(target.state+' standing '+standing+'/3 · +'+(bonus/100).toFixed(2)+' pts')
 const effect=backfire?(loss?-loss:0):gain
 if(prepped)traits.push('Debate Prep · +4 pitch, −10 risk')
 const spread=!second?undefined:decision==='adbuy'?{seat:second,effect:Math.round(30*stakes.visit*voteScale(turn))}:{seat:second,effect:effect/2}
 const reach=fresh&&trip&&!backfire?[...reaches(fresh,trip.cards,poll,party,order.seat,target.state,gain,!!order.play?.cash),...echoSeats(poll,party,trip.office?.echo??[],gain)]:[]
 if(order.play?.cash&&!fresh?.ground.teams[target.state])throw Error('No team to spend here')
 return {...(reach.length?{reaches:reach}:{}),...(choice?{decision:choice.name,price:choice.price,ppCost:choice.cost}:{}),
  ...(spread?{spread}:{}),...(decision==='preferences'?{boost:{state:target.state,points:25*stakes.visit}}:{}),party,traits,seat:target.name,state:target.state,attack:target.winner!==party,margin:target.margin,
  mode,cost:cost+Number(decision==='digital'),risk,backfire,effect,pitch,
  next:{funds:funds(desk)-cost-Number(decision==='digital')+Number(decision==='fundraiser'),recent:[order.seat,...desk.recent.slice(0,2)]}}
}

// Build an order from yesterday's geography and public results only.
// The visit roll is evaluated after the plan is locked.
function rivalOrder(seed:number,turn:number,party:Party,desk:Desk,poll:House,previous:Card[],lastStop:string,tracks:ReturnType<typeof attributes>,pp:Treasury,hearing?:ReturnVisit,m5?:TourM5,fresh?:Fresh){
 const tour=drawTour((seed^0x627573)>>>0,turn-1,poll,party,lastStop,previous,[],tracks,hearing,m5,fresh)
 if(!previous.length)tour.origin=roles[party].home
 const choices=nationalChoices(pp,tracks,turn,0,false)
 const timely=choices.find(o=>'prompt' in o&&
  ((tracks.unity<=55&&tracks.support>40&&o.id==='restTeam')||
   (tracks.support<=55&&tracks.unity>40&&o.id==='explain')))
 const recovery=choices.find(o=>o.id==='summit'&&!o.reason)??choices.find(o=>o.id==='meeting'&&!o.reason)??timely
 const hand=assignCrew(tour.hand,recovery?.id)
 let best=-Infinity
 let order:Order|undefined
 const forum=tracks.support>=75&&!recovery&&hearing?nationalHand(hand,0,'hearing'):undefined
 const plans=combinations(hand)
 if(forum&&!forum.reason)plans.push(...combinations(forum.hand).filter(p=>p[1].original))
 for(const cards of plans){
  const intervention=cards[1].original?'hearing':!recovery&&tracks.unity>=75&&itinerary(tour,poll,desk,cards).canCover?'cover':undefined
  const trip=itinerary(tour,poll,desk,cards,intervention)
  if(trip.spent>tour.stamina)continue
  const seat=cards[0].name,action=trip.action
  const row=poll.rows.find(r=>r.name===seat)!
  const t=terms(party,desk,turn,{seat,action},trip,m5?.standing[row.state]??0)
  const extra=blitzTargets(poll,seat).sort((a,b)=>a.margin-b.margin)[0]
  const digital=!intervention&&!recovery&&extra&&nationalChoices(pp,tracks,turn,funds(desk)-t.cost,true).some(o=>o.id==='digital'&&!o.reason)
  // A rival leader spends a team as soon as they are back in its state, and values what a new-rules plan leaves behind.
  const cash=!!fresh?.ground.teams[row.state],after=fresh&&trip.now?settleStates(fresh,cards,trip.now,m5?.standing??{},row.state,true,cash):undefined
  const left=after?(after.ground.teams[row.state]&&!cash?10:0)+(after.ground.story>turn?8:0)+(cash?t.gain*fresher.teamShare:0):0
  const expectation=t.gain+left-(t.gain+t.loss)*t.risk/100
  const honour=hearing&&row.state===hearing.state&&['listen','forum'].includes(cards[1].id)
  const score=(honour?20:0)+expectation*(digital?1.35:1)+(trip.pitch+t.cost)*4*(1-t.risk/100)
    -Math.min(12,row.margin)*2+(turn===DAYS?0:(trip.next-10)*2)
    +roll(seed,'rival-order-'+cards.map(c=>c.id).join('/'),turn)*8
  if(score<=best)continue
  best=score
  const pledge=cards[1].id==='forum'&&turn<=DAYS-2&&!hearing&&tracks.support<75
  order={seat,action,play:{...(cash?{cash:true as const}:{}),pledge,ids:cards.map(dealtId),decision:digital?'digital':intervention??recovery?.id,target:digital?extra.name:undefined}}
 }
 if(!order)throw Error('No affordable national stop')
 return {order,tour}
}

/** What the screen needs to put tonight's question. A debate round leaves out the rival's style until it is answered. */
export type Asking={turn:number}&({kind:'question',question:Question,power:number}|{kind:'debate',rounds:(Omit<Round,'rival'>&{rival?:Style})[],picks:Style[],scores:number[]})
export type StateStep={state:string,before:number,after:number}
export function leadership(save:Leadership,data:Prepared,count:Counter,defaults?:Defaults){
 const {seed,scenario,party,orders}=save
 if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Object.hasOwn(roles,party)||save.leader!==undefined&&(!save.experiment||!isChallenger(save.leader)||challengers[save.leader].side!==party)||!validOpening(save)||!Object.hasOwn(scenarios,scenario)||
  (save.base!==undefined&&!Object.hasOwn(baseCities,save.base))||
  !Array.isArray(orders)||orders.length>DAYS||(save.review!==undefined&&typeof save.review!=='boolean'))throw Error('Invalid campaign')
 if(save.rules!==undefined&&(save.rules!=='new'||!save.experiment))throw Error('Invalid rules')
 if(save.office!==undefined&&(save.rules!=='new'||!Array.isArray(save.office)))throw Error('Invalid office')
 const hq:HQ|undefined=save.office?{...newHQ(campaignOffice(seed,'leader')),...(save.deck?{deck:newDeck(seed)}:{})}:undefined
 if(save.deck!==undefined&&(save.deck!==true||!hq))throw Error('Invalid deck')
 let open=false
 if(save.events!==undefined&&(save.events!==true||save.rules!=='new')||save.answers!==undefined&&(!save.events||!Array.isArray(save.answers)))throw Error('Invalid events')
 if((save.answers?.length??0)>eventDays.filter(d=>d<=orders.length).length)throw Error('Answer without a question')
 const nights:(EventReport|undefined)[]=[];let asking:Asking|undefined
 let ground:Ground|undefined=save.rules?newGround():undefined,rivalGround:Ground|undefined=save.rules?newGround():undefined
 const receipts:(Receipt[]|undefined)[]=[]
 const me=profileOf(save),start=save.opening,mine=party==='ALP'?1:-1
 const swing={...neutral(),seats:{} as Record<string,number>}
 if(start){swing.national+=mine*start.swing;for(const [st,n] of Object.entries(start.states??{}))swing.states[st]=(swing.states[st]??0)+mine*n}
 const agenda=federalAgenda(seed)
 if(save.ticket!==undefined&&(!save.experiment||!save.ticket||orders.length<DEAL_DAY||!defaults))throw Error('Unexpected national preferences')
 const signed=save.ticket?nationalPolicy(party,save.ticket,defaults!,seed):undefined
 const forecast=(policy?:ReturnType<typeof nationalPolicy>['policy'])=>house(data,count,me.home,0,swing,scenario,undefined,undefined,'ALP',policy)
 const previewTicket=(ticket:NationalTicket)=>{
  if(!save.experiment||orders.length!==DEAL_DAY||!defaults||signed)throw Error('Printing closed')
  return forecast(nationalPolicy(party,ticket,defaults).policy)
 }
 let morning:House|undefined
 const polls=[forecast()],reports=[]
 let desk=openingDesk(),opponent=openingDesk()
 let previous:Card[]=[],carry:Carry=[]
 const pp=save.experiment?treasury(party,seed,!!save.office,start?.power):undefined
 const visits:{seat:string,state:string,action:number,backfire:boolean}[]=[]
 let tracks=attributes('national',start?.unity,start?.support)
 let hearing:ReturnVisit|undefined,rivalHearing:ReturnVisit|undefined
 const effects:EffectReport[]=[]
 const trips:(Trip|undefined)[]=[]
 const other=party==='ALP'?'COA':'ALP'
 const rivalPP=pp?treasury(other,seed):undefined
 let rivalTracks=attributes('national'),rivalCards:Card[]=[]
 const opponentHistory=[]
 const base:BaseCity=save.base??'Sydney',baseState=baseCities[base].state
 const aiBase:BaseCity=rivalBase(polls[0],other),aiBaseState=baseCities[aiBase].state
 const form=rivalPP?rivalForm(roll(seed,'rival-form',0)):0
 let baseWeek=-1,rivalBaseWeek=-1
 const standing:Record<string,number>={},rivalStanding:Record<string,number>={}
 const standingHistory:StateStep[]=[]
 const stateOf=(poll:House,seat:string)=>poll.rows.find(r=>r.name===seat)!.state
 const playerM5=(turn:number):TourM5|undefined=>pp?{base,baseFree:baseWeek!==weekOf(turn),standing}:undefined
 const rivalM5=(turn:number):TourM5|undefined=>rivalPP?{base:aiBase,baseFree:rivalBaseWeek!==weekOf(turn),standing:rivalStanding}:undefined
 const chooseRival=(poll:House,turn:number)=>rivalPP?rivalOrder(seed,turn,other,opponent,poll,rivalCards,desk.recent[0]??me.home,rivalTracks,rivalPP,rivalHearing,rivalM5(turn),rivalGround?{ground:rivalGround,turn,tracks:rivalTracks}:undefined):null
 /** The player's hand, once this morning's office choices are in it. */
 function playerTour(choice:Choice,...a:Parameters<typeof drawTour>){
  if(!hq){if(choice.use||choice.borrow||choice.peek)throw Error('No office');return drawTour(...a)}
  const [seed_,i_,poll_,party_,rival_,previous_,carry_,tracks_,hearing_,m5_,fresh_]=a
  const draw=()=>drawTour(seed_,i_,poll_,party_,rival_,previous_,carry_,tracks_,hearing_,m5_,fresh_,hq)
  delete hq.use;delete hq.borrow;delete hq.peek
  hq.behind=(poll_.tally[party]??0)<(poll_.tally[other]??0)
  const extra=startDay(hq,choice,{turn:i_+1,tracks:tracks_!,due:hearing_?.due===i_+1,purse:pp?.balance??0,look:()=>draw().hand}),tour=draw()
  // A loan or a long day can leave too little for any plan. The day then starts with enough for the cheapest one.
  tour.stamina=Math.max(tour.stamina+extra,Math.min(...combinations(tour.hand).map(p=>itinerary(tour,poll_,desk,p).spent)))
  return tour
 }
 for(const [i,order] of orders.entries()){
  const poll=i===DEAL_DAY&&morning?morning:polls[i],turn=i+1
  const choice=chooseRival(poll,turn)
  let ai:Move
  if(choice&&rivalPP){
   const {trip}=readTour(choice.tour,poll,opponent,choice.order.play!,i)
   const aiOrigin=rivalCards[0]?.name??roles[other].home,aiState=stateOf(poll,choice.order.seat)
   ai=visit({...save,leader:undefined,party:other},turn,opponent,poll,choice.order,trip,rivalPP,rivalTracks,rivalStanding[aiState]??0,choice.tour.fresh)
   if(form){ai.pitch+=form;ai.traits=[...ai.traits??[],(form>0?'Sharp Campaign · +':'Loose Campaign · −')+Math.abs(form).toFixed(1)+' pitch']}
   if(stateOf(poll,aiOrigin)!==aiBaseState&&ai.state===aiBaseState)rivalBaseWeek=weekOf(turn)
   let rivalUnity=0
   if(rivalGround&&choice.tour.fresh&&trip.now){
    const left=settleStates(choice.tour.fresh,trip.cards,trip.now,rivalStanding,ai.state,!ai.backfire,!!choice.order.play?.cash)
    for(const k of Object.keys(rivalStanding))delete rivalStanding[k]
    Object.assign(rivalStanding,left.standing);rivalGround=left.ground;rivalUnity=left.unity
   }else if(!ai.backfire)rivalStanding[ai.state]=Math.min(3,(rivalStanding[ai.state]??0)+1)
   const followup=stateHearing(turn,rivalHearing,trip.cards[1],ai.seat,ai.state,choice.order.play?.pledge)
   rivalHearing=followup.pending
   if(followup.note)ai.hearing=followup.note
   if(rivalGround&&'support' in followup&&followup.support===10)rivalGround={...rivalGround,kept:rivalGround.kept+1}
   const outcome=previewEffects(rivalTracks,trip.cards,rivalCards,followup,choice.order.play?.decision,opponent.recent.includes(ai.seat),false,rivalUnity)[ai.backfire?'backfire':'success']
   opponentHistory.push({trip,stamina:choice.tour.stamina,slots:choice.tour.hand.map(row=>row.length),outcome,balance:rivalPP.balance})
   rivalCards=trip.cards
   rivalTracks=outcome.after
   if(turn<DAYS)openTurn(rivalPP,turn+1,rivalTracks)
  }else ai=plan(seed,turn,other,opponent,poll.rows,poll.majority)
  let trip:Trip|undefined,stamina=0
  const fresh:Fresh|undefined=ground?{...(save.deck?{decks:true as const}:{}),ground,turn,tracks,intent:stateIntent(seed,turn,ground,standing,{seat:ai.seat,state:ai.state})}:undefined
  let unity=0
  const originSeat=previous[0]?.name??me.home
  if(order.play){
   const tour=playerTour(order.play,seed,i,poll,party,ai.seat,previous,carry,pp?tracks:undefined,hearing,playerM5(turn),fresh)
   stamina=tour.stamina
   const resolved=readTour(tour,poll,desk,order.play,i)
   trip=resolved.trip
   if(trip.cards[0].name!==order.seat||trip.action!==order.action)throw Error('Invalid itinerary')
   carry=hq?resolved.carry.map(x=>x&&{...x,card:plainCard(x.card)}):resolved.carry

  }else if(previous.length)throw Error('Missing cards')
  trips.push(trip)
  const targetState=poll.rows.find(r=>r.name===order.seat)?.state??''
  const beforeStand=standing[targetState]??0
  const player=visit(save,turn,desk,poll,order,trip,pp,tracks,beforeStand,fresh)
  const who=leaderAt(save,turn,poll.rows.find(r=>r.name===order.seat))
  if(pp){
   if(stateOf(poll,originSeat)!==baseState&&player.state===baseState)baseWeek=weekOf(turn)
   let afterStand=player.backfire?beforeStand:Math.min(3,beforeStand+1)
   if(fresh&&trip?.now){
    const left=settleStates(quiet(fresh,hq),trip.cards,trip.now,standing,player.state,!player.backfire,!!order.play?.cash)
    for(const k of Object.keys(standing))delete standing[k]
    Object.assign(standing,left.standing);afterStand=standing[player.state]??0
    ground={...left.ground,intents:[...left.ground.intents,fresh.intent!.kind]};unity=left.unity;receipts[i]=left.receipts
   }else if(afterStand)standing[player.state]=afterStand
   if(!player.backfire&&who.fx.stand){
    afterStand=Math.min(3,(standing[player.state]??0)+who.fx.stand)
    if(afterStand!==standing[player.state]){standing[player.state]=afterStand;if(receipts[i])receipts[i]!.push({mark:'gain',source:who.name,text:'+'+who.fx.stand+' Standing in '+player.state})}
   }
   standingHistory.push({state:player.state,before:beforeStand,after:afterStand})
  }
  if(trip){
   if(save.experiment){
    const followup=stateHearing(turn,hearing,trip.cards[1],player.seat,player.state,order.play?.pledge)
    hearing=followup.pending
    if(followup.note)player.hearing=followup.note
    if(ground&&'support' in followup&&followup.support===10)ground={...ground,kept:ground.kept+1}
    const ctx={place:player.state,national:true,turn,spent:trip.spent,met:!!trip.now?.covered,kept:'support' in followup&&followup.support===10}
    if(hq&&trip.office){
     receipts[i]!.push(...officeReceipts(hq,trip.cards,ctx,trip.office,!player.backfire,stamina-trip.spent,true))
     if(ground&&banksStory(hq,trip.cards[1],!player.backfire,turn))ground={...ground,story:turn+1}
    }
    const traitFx=!player.backfire&&(who.fx.sup||who.fx.uni)?{source:'leader-trait',name:who.name,unity:who.fx.uni??0,support:who.fx.sup??0}:undefined
    const comboFx=trip.now?comboEffects(trip.cards,trip.now.paid):undefined
    const comboArg=comboFx?{success:(comboFx.unity||comboFx.support)?{source:'combo',name:trip.pair.name,unity:comboFx.unity,support:comboFx.support}:undefined,cushion:comboFx.cushion?trip.pair.name:undefined}:undefined
    const report=previewEffects(tracks,trip.cards,previous,followup,order.play?.decision,desk.recent.includes(player.seat),false,unity,hq&&officeChanges(hq,trip.cards,ctx),traitFx,comboArg)[player.backfire?'backfire':'success']
    effects[i]=report
    tracks=report.after
    if(order.play?.flip&&!(hq?.deck&&trip.pair.name==='Morning Rush'&&turn<DAYS))throw Error('No Diary to bring forward')
    if(hq)closeDeck(hq,carry,turn,order.play?.flip,trip.cards)
    if(pp&&!player.backfire&&who.fx.pp)officePost(pp,turn,who.name,who.fx.pp)
    if(pp&&!player.backfire&&comboFx?.pp)officePost(pp,turn,trip.pair.name,comboFx.pp)
    if(hq&&pp&&trip.office&&turn<DAYS){
     const end=dusk(hq,{cards:trip.cards,terms:trip.office,success:!player.backfire,spare:stamina-trip.spent,spent:trip.spent,turn,tracks,keep:order.play?.keep,place:player.state,kept:ctx.kept,met:ctx.met,struck:receipts[i]?.some(r=>/^Rival unanswered/.test(r.text)),survived:report.changes.some(c=>c.source==='survivor')})
     tracks=end.tracks;if(end.chest)officePost(pp,turn,'war chest',Math.max(-pp.balance,end.chest))
     if(officeOpen(turn)){
      open=visitOffice(hq,pp,save.office!,turn,tomorrowFor(tracks,trip.next,order.play?.keep,trip.cards,hq,hearing?.due===turn+1))
      if(open&&orders.length!==turn)throw Error('Campaign HQ is still open')
     }
    }
   }
   previous=trip.cards
  }
  // Phase F: a promise made to win the room is kept or broken once, on the day it is settled.
  visits.push({seat:player.seat,state:player.state,action:order.action,backfire:player.backfire})
  for(const t of progress(start?.tasks,visits))if((t.done??t.missed)===turn){
   const pay=taskPay(t,!!t.done);tracks=attributes('national',tracks.unity+pay.unity,tracks.support+pay.support)
   if(t.done&&t.state)standing[t.state]=Math.min(3,(standing[t.state]??0)+1)
  }
  if(start?.fade&&turn===HONEYMOON)swing.national-=mine*start.fade
  // Phase E: tonight's question or debate. Each answer counts once, tonight, for both sides.
  if(save.events&&pp&&eventAt(turn)>=0&&turn<DAYS){
   const k=eventAt(turn),picks=save.answers?.[k]??[],scale=voteScale(turn),mine=party==='ALP'?1:-1
   const push=(o:Outcome,sign:number)=>{swing.national+=sign*o.national*scale;for(const [where,n] of Object.entries(o.swing)){const at=where.length<=3?swing.states:swing.regions;at[where]=(at[where]??0)+sign*n*scale}}
   const settle=(title:string,kind:EventReport['kind'],answer:string,o:Outcome,more:Partial<EventReport>={})=>{
    push(o,mine);const was=tracks,cash=Math.max(-pp.balance,o.power);tracks=attributes('national',was.unity+o.unity,was.support+o.confidence);if(cash)officePost(pp,turn,'national question',cash)
    nights[turn-1]={turn,kind,title,answer,outcome:{...o,national:Math.round(o.national*scale*100)/100,swing:Object.fromEntries(Object.entries(o.swing).map(([a,n])=>[a,Math.round(n*scale*100)/100]))},...more,changed:{unity:tracks.unity-was.unity,confidence:tracks.support-was.support,power:cash}}
   }
   if(!Array.isArray(picks)||picks.length>(turn===DEBATE?ROUNDS:1))throw Error('Invalid answer')
   if(turn===DEBATE){
    const rounds=debate(seed),names=Object.keys(styles) as Style[],mineSo=picks.map(p=>names[p]);if(mineSo.some(x=>!x))throw Error('Invalid answer')
    const scores:number[]=mineSo.map((s,j)=>scoreRound(s,rounds[j].rival)),total=scores.reduce((a,b)=>a+b,0)
    // The other camp's styles stay hidden until you have answered.
    if(picks.length<ROUNDS){asking={turn,kind:'debate',rounds:rounds.map((r,j)=>j<picks.length?r:{topic:r.topic,tell:r.tell,hint:r.hint}),picks:mineSo,scores};open=true}
    else{settle('The Leaders’ Debate','debate',total>0?'You won the debate':total<0?'You lost the debate':'The debate was a draw',debateOutcome(total),{score:total,rounds:mineSo.map((s,j)=>[s,rounds[j].rival,scores[j]])})}
   }else{
    const q=questionOn(seed,turn,party)
    if(!picks.length){asking={turn,kind:'question',question:q,power:pp.balance};open=true}
    else{const a=q.options[picks[0]];if(!a||answerBlock(a,pp.balance))throw Error('Invalid answer')
     const them=rivalAnswer(seed,turn,other);settle(q.title,'question',a.text,answerOutcome(a),{rival:them.answer.text});push(answerOutcome(them.answer),-mine)}
   }
   if(asking&&orders.length!==turn)throw Error('A question is still waiting')
  }
  if(pp&&turn<DAYS&&!open)openTurn(pp,turn+1,tracks)
  if(pp&&turn<DAYS&&!open&&dailyPower(start?.mods))officePost(pp,turn+1,'leadership',Math.max(-pp.balance,dailyPower(start?.mods)))
  desk=player.next
  opponent=ai.next
  const {title,focus}=agenda[i]
  reports.push(resolveFederal(seed,turn,swing,title,focus,party==='ALP'?player:ai,party==='ALP'?ai:player,!!pp))
  polls.push(forecast(turn>DEAL_DAY?signed?.policy:undefined))
  if(turn===DEAL_DAY&&signed)morning=forecast(signed.policy)
 }
 const result=orders.length===DEAL_DAY&&morning?morning:polls[orders.length]
 const planned=orders.length<DAYS?chooseRival(result,orders.length+1):null
 const rival=planned?{seat:planned.order.seat,mode:actions[planned.order.action].mode}:
  orders.length<DAYS?plan(seed,orders.length+1,other,opponent,result.rows,result.majority):null
 const fresh:Fresh|undefined=ground&&rival?{...(save.deck?{decks:true as const}:{}),ground,turn:orders.length+1,tracks,intent:stateIntent(seed,orders.length+1,ground,standing,{seat:rival.seat,state:stateOf(result,rival.seat)})}:undefined
 if(save.office&&save.office.length>visitsBy(orders.length)||hq&&(open||orders.length===DAYS)&&(save.use||save.borrow||save.peek))throw Error('Invalid office')
 const tour=rival&&!open?playerTour(save,seed,orders.length,result,party,rival.seat,previous,carry,pp?tracks:undefined,hearing,playerM5(orders.length+1),fresh):null
 if(save.talks!==undefined&&(!Array.isArray(save.talks)||!pp||orders.length<DAYS))throw Error('Talks before the count')
 const talks=pp&&orders.length===DAYS?hold(result.rows,seed,party,tracks.unity,save.talks):undefined
 return {talks,hq,/** Promises from the party room, and how they are going. */promises:progress(start?.tasks,visits),/** Campaign HQ is open tonight, waiting for you. */officeDue:open&&!asking?hq!.office:undefined,/** Tonight's question or debate round, waiting for an answer. */asking,nights,ground,rivalGround,receipts,previewTicket,reply:signed?.reply,morning,base:pp?base:undefined,rivalBase:rivalPP?aiBase:undefined,baseFree:!!pp&&baseWeek!==weekOf(orders.length+1),standing,rivalStanding,standingHistory,rivalPP,rivalTracks,opponentHistory,pp,tracks,effects,result,polls,reports,desk,rival,tour,trips,issue:agenda[orders.length]}
}
