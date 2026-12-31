// HQ2: what office purchases do in a local campaign. The forecast and the result both call these, so they always agree.
import {attributes,depleted,handSlots,type Attributes} from './attributes.ts'
import {applySwap,cardOf,dealDay,endDay,exchangeNights,exchangeOffers,goneFrom,nextUp,typeOf,types,type Deck,type DeckDay,type Row} from './deck.ts'
import {deckWork,effectsOf,everyday,nameOf,owed,termsOf,type Past,type State} from './everyday.ts'
import type {Change} from './campaignEffects.ts'
import {DAYS,earlyVoting} from './days.ts'
import {atRival,isForum,printed,type Card,type Carry,type Hand,type Keep,type Pick3} from './hand.ts'
import {numbers,pay,type Receipt} from './newRules.ts'
import type {Note} from './planNotes.ts'
import {enter,item,perkLevel,step,visitOf,type Action,type Office,type Tomorrow} from './office.ts'
import {bookings} from './officeStock.ts'
import {officePost,type Treasury} from './politicalPower.ts'
import {shuffled} from './trail.ts'

export const office={riser:2,loan:3,interest:5,team:2,trade:[20,-10],legs:3,barbecue:10,cry:8,open:10,rehearsal:15,match:4,dinner:35,over:4,owed:2,apology:10} as const
/** An Advantage played today. Some act on one card. */
export type Use={id:string,uid:number,row?:1|2,card?:string}
export type HQ={/** N3: every finished day. */log:Past[],/** Today's issue, for a candidate. */issue?:'local'|'media',/** Everyday cards' gifts to today: a cheaper stop or Crew, and a safer broadcast. */coupon?:0|2,prep?:boolean,/** Airport, yesterday: travel is free today. */fly?:boolean,/** Unity and Support as the day began. */unity:number,support:number,office:Office,/** C3: the campaign's deck as today began, and as it stands with today's hand out. */deck?:Deck,today?:Deck,/** Good Local Diaries since the last reserved Volunteers. */grass:number,/** Last campaign week with a free Crew, and with a look ahead. */crewWeek:number,peekWeek:number,
 /** Cards promised to today's hand. */booked?:string,booked2?:string,reserve?:boolean,/** Started the day behind. */behind:boolean,/** Areas or states already campaigned in. */visited:string[],/** Stamina today's choices add to or take from tomorrow. */dawn:number,/** Yesterday backfired. */burned?:boolean,/** Turns remaining of low-Support scrutiny waiver (Steady Hands Lv3). */burnedTurns?:number,/** Good days in a row. */streak:number,/** Good Media Diaries since the last story. */media:number,/** Yesterday's Diary was Local or Media. */lastTag?:string,/** The rival took a Standing yesterday. */struck?:boolean,/** Power at the start of the day. */purse:number,/** Last day Hold the Line covers. */guard:number,/** Last week Teflon Don, Fixer, New Area Standing, Off-issue Media, Survivor, or Shadow Cabinet were used. */spinWeek:number,fixerWeek:number,newAreaWeek?:number,offIssueWeek?:number,surviveWeek?:number,survivedNext?:boolean,shadowWeek?:number,shadowCount?:number,restReach?:boolean,forceIssue?:'local'|'media',roadTurn?:number,extraDiary?:boolean,use?:Use,uses?:Use[],crew2?:string,borrow?:number,peek?:boolean}
export const newHQ=(s:Office):HQ=>({office:s,log:[],grass:0,crewWeek:-1,peekWeek:-1,behind:false,visited:[],dawn:0,streak:0,media:0,purse:0,guard:0,unity:50,support:50,spinWeek:-1,fixerWeek:-1})
export const weekOf=(turn:number)=>Math.floor((turn-1)/7)
export const has=(h:HQ,id:string)=>h.office.perks.some(p=>p.id===id)
export const lv=(h:HQ,id:string):0|1|2|3=>perkLevel(h.office.perks,id)
const lowestOther=(h:HQ)=>{
 const others=h.office.perks.filter(p=>p.id!=='kingmaker')
 if(!others.length)return undefined
 return others.slice().sort((a,b)=>lv(h,a.id)-lv(h,b.id))[0].id
}
const bonus=(h:HQ,id:string,n:number)=>has(h,'kingmaker')&&lowestOther(h)===id?n*2:n
const hasPairedCategory=(h:HQ)=>{
 if(lv(h,'factionalPact')<3)return false
 const counts=new Map<string,number>()
 for(const p of h.office.perks){const c=item(p.id).category;if(c)counts.set(c,(counts.get(c)??0)+1)}
 return [...counts.values()].some(v=>v>=2)
}
/** These change what you can see or draw, so they are spent on the spot. */
export const instant=(id:string)=>id==='lateChange'||id==='internalPolling'||id==='extraShift'||id==='freshPack'

const flag=(row:Card[],f:(c:Card)=>Card)=>row.map(f)
/** A pinned card goes to tomorrow as it was printed. */
export const plainCard=({also,endorsed,booked,temp,kept,...c}:Card):Card=>c
/** Cards a day can still draw: not in the hand, and not resting after yesterday. */
function pool(row:1|2,hand:Card[],previous:Card[],final:boolean){
 return printed[row].filter(c=>!hand.some(x=>(x.original??x.id)===c.id)&&!(final&&c.next>0)&&!(c.next!==0&&previous.some(p=>p.id===c.id)))
}
const nextCard=(row:1|2,hand:Card[],previous:Card[],seed:number,turn:number)=>shuffled(seed,'office-draw-'+turn+'-'+row,pool(row,hand,previous,turn===DAYS))[0]
type Day={seed:number,turn:number,previous:Card[],/** A hearing or forum is due today. */due:boolean,/** Low Support guarantees a Listening Session. */low:boolean,redraw:boolean}
const keepsItsPlace=(c:Card,d:Day)=>!!c.carried||!!c.booked||c.kept==='Hearing due'||c.kept==='Low Support'||!!c.swap||d.due&&isForum(c)||d.low&&c.id==='listen'
export function officeHand(drawn:Hand,h:HQ,d:Day):Hand{
 const hand=drawn.map(r=>r.slice()) as Hand
 // Deep Bench & Shadow Cabinet Lv3 & 24-Hour News Cycle extra draws.
 const bench=lv(h,'deepBench')
 if(bench>=1&&hand[2].length<3)hand[2].push({...nextCard(2,hand[2],d.previous,d.seed,d.turn)})
 if(bench>=2&&hand[1].length<3)hand[1].push({...nextCard(1,hand[1],d.previous,d.seed,d.turn)})
 if(bench>=3&&hand[0].length<3){
  const vPool=printed[0].filter(c=>!hand[0].some(x=>x.id===c.id))
  if(vPool.length)hand[0].push({...shuffled(d.seed,'office-v-'+d.turn,vPool)[0]})
 }
 if(lv(h,'shadowCabinet')>=3&&hand[2].length<3)hand[2].push({...nextCard(2,hand[2],d.previous,d.seed,d.turn)})
 if(h.extraDiary&&hand[1].length<3){
  const m=pool(1,hand[1],d.previous,d.turn===DAYS).filter(c=>c.tag==='media')
  if(m.length)hand[1].push({...shuffled(d.seed,'office-m-'+d.turn,m)[0]})
 }
 // A redraw gives bookings up. The screen says so first.
 if(!d.redraw)for(const id of [h.booked,h.booked2,h.reserve?'volunteers':undefined]){
  if(!id)continue
  const k=printed[1].some(c=>c.id===id)?1:2,at=hand[k].findIndex(c=>c.id===id)
  if(at>=0){hand[k][at]={...hand[k][at],booked:true};continue}
  const mine=printed[k].find(c=>c.id===id)!
  // One hearing card is enough for a promise, and one Listening Session for low Support. A second can make way.
  const spare=(c:Card)=>{const rest=[...hand[k].filter(x=>x!==c),mine];return !c.carried&&!c.booked&&!c.swap&&!(k===1&&(d.due&&isForum(c)&&!rest.some(isForum)||d.low&&c.id==='listen'&&!rest.some(x=>x.id==='listen')))}
  let j=hand[k].length-1;while(j>=0&&!spare(hand[k][j]))j--
  if(j>=0)hand[k][j]={...printed[k].find(c=>c.id===id)!,booked:true}
 }
 const u=h.use
 if(u?.id==='lateChange'){
  const j=hand[u.row!]?.findIndex(c=>c.id===u.card)??-1
  if(j<0||keepsItsPlace(hand[u.row!][j],d))throw Error('That card is protected')
  hand[u.row!][j]={...nextCard(u.row!,hand[u.row!],d.previous,d.seed,d.turn)}
 }
 if((u?.id==='extraShift'||u?.id==='internalPolling')&&hand[2].length<3){
  if(u.id==='extraShift'&&hand[2].length>=3)throw Error('Your Crew row is full')
  hand[2].push({...nextCard(2,hand[2],d.previous,d.seed,d.turn),temp:true})
 }
 return withFlags(hand,h)
}
/** Links that purchases add, shown on the cards. */
function withFlags(hand:Hand,h:HQ):Hand{
 const u=h.use
 if(has(h,'mediaEmpire'))hand[1]=flag(hand[1],c=>c.tag==='media'?{...c,also:'local'}:c)
 for(const row of [0,1,2] as const)if(hand[row].some(c=>everyday.get(c.id)?.also))hand[row]=flag(hand[row],c=>everyday.get(c.id)?.also?{...c,also:'local'}:c)
 if(u?.id==='endorsement')hand[2]=flag(hand[2],c=>({...c,endorsed:true}))
 return hand
}
/** C3: today's hand off the top of the campaign's own deck. */
export function deckHand(h:HQ,x:Omit<DeckDay,'booked'|'reserve'|'change'|'extra'>):Hand{
 const u=h.use
 if(u?.id==='extraShift'&&x.slots[1]>=3)throw Error('Your Crew row is full')
 const slots:[number,number]=[
  Math.min(3,x.slots[0]+(lv(h,'deepBench')>=2?1:0)+(h.extraDiary?1:0)),
  Math.min(3,x.slots[1]+(lv(h,'deepBench')>=1?1:0)+(lv(h,'shadowCabinet')>=3?1:0))
 ]
 const {hand,deck}=dealDay(h.deck!,{...x,slots,booked:h.booked,reserve:h.reserve,...(u?.id==='lateChange'?{change:{row:u.row!,card:u.card!}}:{}),...(u?.id==='extraShift'||u?.id==='internalPolling'&&slots[1]<3?{extra:true}:{})})
 if(h.booked2){
  const k=printed[1].some(c=>c.id===h.booked2)?1:2
  if(!hand[k].some(c=>c.id===h.booked2)){
   const mine=printed[k].find(c=>c.id===h.booked2)!
   let j=hand[k].length-1;while(j>=0&&(hand[k][j].carried||hand[k][j].booked||hand[k][j].swap))j--
   if(j>=0)hand[k][j]={...mine,booked:true}
  }
 }
 h.today=deck;return withFlags(hand,h)
}
/** Put today's cards away. Call it once, when the day is settled. */
export function closeDeck(h:HQ,keep:Carry,turn:number,flip=false,/** Today's cards, for Encore and N4. */cards?:Pick3){if(h.deck&&h.today){h.deck=endDay(h.today,keep,turn,{flip,...nightWork(h,cards)});delete h.today}}
const nightWork=(h:HQ,cards?:Pick3|null)=>{const work=cards?deckWork(cards):[];return {again:h.use?.id==='encore'?cards?.[2].copy:undefined,fresh:h.use?.id==='freshPack'||work.includes('shuffle')?h.office.setup.seed:undefined,work}}
export type RowAhead={/** What comes off the pile tomorrow, in order. */next:string[],/** Why no new card comes, or what comes before it. */note:string,draw:number,discard:number,cycle:number,/** What is left, by name, in no order. */pile:[string,number][],used:[string,number][]}
/** Tomorrow's draw for each row, for the plan and pins on the table. Exact, unless a dear hand has to be made affordable. */
export function deckAhead(h:HQ,x:{turn:number,/** Today's tracks, or both ways the plan can leave them. */tracks:Attributes[],keep:Keep,cards?:Pick3|null,/** A hearing falls due tomorrow. */due:boolean,/** Polling places among tomorrow's stops. */polls:number,flip?:boolean}):RowAhead[]|undefined{
 if(!h.deck||!h.today||x.turn>=DAYS)return
 const far=h.use?.id==='internalPolling'
 const tracks=x.tracks.slice().sort((a,b)=>handSlots(a)[0]+handSlots(a)[1]-handSlots(b)[0]-handSlots(b)[1])[0]
 const t=tomorrowFor(tracks,0,x.keep,(x.cards??[]) as unknown as Pick3,{reserve:!!x.cards&&termsOf(x.cards,stateOf(h)).reserve},x.due)
 const pins=x.keep.map((k,row)=>{const copy=k&&h.today!.hand[row].find(c=>typeOf(c)===k.id);return k&&copy?{slot:k.slot,card:cardOf(row as Row,copy)}:null}) as Carry
 const deck=endDay(h.today,pins,x.turn,{flip:x.flip,...nightWork(h,x.cards)}),stops=3-x.polls-Number(!!pins[0]),show=[1,far||h.peek?3:x.cards?.[0].id==='platform'&&x.cards?.[1].tag==='local'?2:1,far?3:1]
 const name=(row:Row,copy:string)=>row===0?cardOf(row,copy).text.split(' · ')[0]:cardOf(row,copy).name
 const tally=(row:Row,list:string[])=>{const n=new Map<string,number>();for(const c of list){const k=name(row,c);n.set(k,(n.get(k)??0)+1)}return [...n].sort((a,b)=>a[0].localeCompare(b[0]))}
 return ([0,1,2] as const).map(row=>{
  const held=t.held.filter(z=>z.row===row),free=row===0?stops:t.rows[row]-held.length,p=deck.piles[row],first=held.find(z=>z.why!=='Pinned')
  const next=free>0?nextUp(deck,row,show[row],x.turn+1,held.map(z=>z.id)):[]
  return {next:next.map(c=>name(row,c)),draw:p.draw.length,discard:p.discard.length,cycle:p.cycle,pile:tally(row,p.draw),used:tally(row,p.discard),
   note:free<=0?row===0?'Polling places only':first?first.name+' takes the place · '+first.why:'Your pin fills the row':
    first?first.name+' first · '+first.why:row===0&&stops===1&&typeOf(next[0]??'.')==='hq'?'Your rival never stands at Headquarters, so another stop may come first':''}
 })
}
/** The same facts in one line, for Internal Polling and Campaign Manager. */
export const aheadLine=(rows:RowAhead[])=>'Diary: '+(rows[1].next.join(', ')||rows[1].note||'reshuffle')+(rows[2].next.length>1?'. Crew: '+rows[2].next.join(', '):'')
/** Why an Advantage can't be played now. Empty when it can. */
export function useBlock(h:HQ,id:string,x:{turn:number,hand:Hand,tracks:Attributes,card?:Card,due:boolean,low:boolean}){
 const maxUses=lv(h,'blankCheque')>=3?2:1
 if((h.uses?.length??(h.use?1:0))>=maxUses)return maxUses>1?'Two Advantages a day':'One Advantage a day'
 if(id==='extraShift'&&x.hand[2].length>=3)return 'Your Crew row is already full'
 if((id==='internalPolling'||id==='exclusive'||id==='freshLegs'||id==='encore'||id==='freshPack'||id==='donorDinner')&&x.turn>=DAYS)return 'There is no tomorrow to plan for'
 if(id==='donorDinner'&&x.tracks.support<=10)return 'Needs at least 11% '+(x.tracks.scope==='national'?'Confidence':'Support')
 if(id==='postalPush'&&x.turn<earlyVoting)return 'Early voting hasn’t started'
 if(id==='freshPack'&&!h.deck)return 'Nothing to shuffle'
 if(id==='openHouse'&&x.tracks.support>=100)return (x.tracks.scope==='national'?'Confidence':'Support')+' is already full'
 if(id==='barbecue'&&x.tracks.unity>=100)return 'Unity is already full'
 if(id==='intervention'&&x.tracks.support<=10)return 'Needs at least 11% '+(x.tracks.scope==='national'?'Confidence':'Support')
 if(id==='lateChange'){if(!x.card)return 'Choose a Diary or Crew card first';if(keepsItsPlace(x.card,{due:x.due,low:x.low} as Day))return x.card.name+' is protected'}
 return ''
}
/** The most you can borrow today with Whatever It Takes (legacy helper, 0 in Phase B). */
export const loanLimit=(h:HQ,tracks:Attributes,turn:number)=>has(h,'whateverItTakes')&&turn<DAYS?Math.min(office.loan,Math.max(0,Math.floor((tracks.unity-1)/office.interest))):0
/** How many Shadow Cabinet 2-Crew plays remain this week. */
export const shadowLeft=(h:HQ,turn:number)=>{const l=lv(h,'shadowCabinet');if(!l)return 0;const cap=l>=2?2:1;return h.shadowWeek===weekOf(turn)?Math.max(0,cap-(h.shadowCount??0)):cap}
/** What a player chose this morning. */
export type Choice={use?:Use,uses?:Use[],crew2?:string,borrow?:number,peek?:true}
/** Check and apply this morning's choices. Returns the stamina they add. `look` is the hand as it was dealt. */
export function startDay(h:HQ,{use,uses,crew2,borrow,peek}:Choice,x:{turn:number,tracks:Attributes,due:boolean,/** Power in hand. */purse:number,look:()=>Hand}){
 const lent=borrow??0,low=depleted(x.tracks.support)
 h.purse=x.purse;h.unity=x.tracks.unity;h.support=x.tracks.support;delete h.use;delete h.uses;delete h.crew2;delete h.borrow;delete h.peek
 if(!Number.isInteger(lent)||lent<0||lent>loanLimit(h,x.tracks,x.turn))throw Error('Invalid loan')
 if(peek)throw Error('No look ahead left this week')
 const list=uses?.length?uses:use?[use]:[]
 const maxUses=lv(h,'blankCheque')>=3?2:1
 if(list.length>maxUses)throw Error('Too many Advantages')
 for(const u of list){
  if(!h.office.reserves.some(r=>r.uid===u.uid&&r.id===u.id))throw Error('Not in reserve')
  const hand=x.look(),card=u.id==='lateChange'&&(u.row===1||u.row===2)?hand[u.row].find(c=>(c.original??c.id)===u.card):undefined
  if(useBlock(h,u.id,{turn:x.turn,hand,tracks:x.tracks,card,due:x.due,low}))throw Error('Invalid Advantage')
  h.use=u;h.uses=[...(h.uses??[]),u]
 }
 if(crew2){
  if(shadowLeft(h,x.turn)<=0)throw Error('No Shadow Cabinet plays left this week')
  h.crew2=crew2
 }
 if(lent)h.borrow=lent
 return lent+list.reduce((n,u)=>n+(u.id==='emergencyTeam'?office.team:u.id==='overtime'?office.over:0),0)
}
/** Settle counters, spent cards and spare stamina once the day is decided. Returns the tracks and any Power earned. */
export function dusk(h:HQ,x:{cards:Pick3,terms:OfficeTerms,success:boolean,spare:number,/** Stamina the plan cost. */spent:number,turn:number,tracks:Attributes,keep?:Keep,place?:string,/** A promised hearing was kept, and the rival took a Standing. */kept?:boolean,struck?:boolean,/** You met the rival. */met?:boolean,/** Political Survivor saved a track today. */survived?:boolean}){
 const d=x.cards[1];let {tracks}=x
 const isNew=!!x.place&&!h.visited.includes(x.place)
 if(isNew)h.visited=[...h.visited,x.place!]
 const usedList=h.uses?.length?h.uses:h.use?[h.use]:[]
 for(const u of usedList){
  if(fixes(h,x.turn)&&h.fixerWeek!==weekOf(x.turn))h.fixerWeek=weekOf(x.turn)
  else h.office={...h.office,reserves:h.office.reserves.filter(r=>r.uid!==u.uid)}
 }
 if(h.crew2){
  const w=weekOf(x.turn)
  h.shadowCount=(h.shadowWeek===w?(h.shadowCount??0):0)+1
  h.shadowWeek=w
 }
 if(x.terms.freeTravel&&lv(h,'longRoad')===1&&x.turn%2===1)h.roadTurn=x.turn
 if(x.terms.teflon&&!x.success)h.spinWeek=weekOf(x.turn)
 if(lv(h,'walkingShoes')>=3&&isNew&&x.success&&h.newAreaWeek!==weekOf(x.turn))h.newAreaWeek=weekOf(x.turn)
 if(lv(h,'onMessage')>=3&&d.tag==='media'&&h.issue&&d.tag!==h.issue&&h.offIssueWeek!==weekOf(x.turn))h.offIssueWeek=weekOf(x.turn)
 if(x.survived){
  if(lv(h,'survivor')===1)h.office={...h.office,perks:h.office.perks.filter(p=>p.id!=='survivor')}
  else h.surviveWeek=weekOf(x.turn)
  if(lv(h,'survivor')>=3)h.survivedNext=true
 }else delete h.survivedNext
 const [v,,c]=x.cards
 const isRest=c.meeting||c.tag==='rest'||d.tag==='rest'||v.tag==='rest'
 const cardEffects=effectsOf(x.cards,stateOf(h,x),x.success)
 const cardPower=cardEffects.reduce((n,e)=>n+e.power,0)
 // War Chest, Penny Pincher, Street Stall, Member Drive, Quiet Operators, Grand Tour Lv2, Survivor Lv3.
 const wcLv=lv(h,'warChest'),wcMax=wcLv>=3?12:wcLv===2?9:6,wcRate=wcLv>=2?3:2
 const pennyLv=lv(h,'penny')
 const mdLv=lv(h,'memberDrive')
 const mdGain=mdLv?Math.min(mdLv>=2?9:6,cardEffects.filter(e=>e.unity>0||e.support>0).length*(mdLv>=2?3:2)):0
 const qoLv=lv(h,'quietOperators')
 const chest=(wcLv&&x.spare>0?Math.min(wcMax,x.spare*wcRate):0)
  +(wcLv>=3&&v.poll&&x.success?5:0)
  +(pennyLv&&x.spent<=5?bonus(h,'penny',pennyLv>=2?5:3):0)
  +(has(h,'streetStall')&&(v.id==='shops'||v.id==='hall')&&x.success?bonus(h,'streetStall',lv(h,'streetStall')>=2?5:3):0)
  +mdGain
  +(qoLv&&isRest?bonus(h,'quietOperators',qoLv>=2?6:4):0)
  +(lv(h,'grandTour')>=2&&isNew&&h.visited.length===4?10:0)
  +(x.survived&&lv(h,'survivor')>=3?5:0)
  +(usedList.some(u=>u.id==='donorDinner')?office.dinner:0)
  +cardPower
 if(usedList.some(u=>u.id==='holdTheLine'))h.guard=x.turn+2
 if(lv(h,'quietOperators')>=3&&isRest)h.guard=Math.max(h.guard,x.turn)
 h.restReach=qoLv>=2&&isRest||undefined
 h.forceIssue=lv(h,'editorialBoard')>=3&&!c.meeting&&(c.id==='press'||c.id==='media')&&x.success?'media':undefined
 h.extraDiary=has(h,'newsCycle')&&d.tag==='media'||undefined
 // Story Factory: every 2nd Media win at Lv1, every Media win at Lv2+.
 const sfLv=lv(h,'storyFactory')
 if(sfLv>=2)h.media=0
 else if(sfLv===1)h.media=(h.media+Number(x.success&&d.tag==='media'))%2
 else h.media=0
 h.lastTag=d.tag;h.struck=x.struck
 h.burned=!x.success
 if(!x.success&&lv(h,'steadyHands')>=3)h.burnedTurns=2
 else if(h.burnedTurns)h.burnedTurns=Math.max(0,h.burnedTurns-1)
 h.streak=x.success?h.streak+1:0
 h.reserve=false;delete h.booked;delete h.booked2
 const gift=termsOf(x.cards,stateOf(h,x))
 if(gift.reserve&&!h.reserve){const t=tomorrowFor(tracks,0,x.keep,x.cards,{},false);h.reserve=t.rows[2]-t.held.filter(z=>z.row===2).length>0&&!t.held.some(z=>z.id==='volunteers')}
 h.dawn=x.terms.next
 const past:Past={turn:x.turn,ids:[v.id,d.id,c.meeting?'meeting':c.id],tags:[v.tag,d.tag,c.meeting?'rest':c.tag],place:x.place,ok:x.success,cheap:v.cost<=2,reach:d.reach,met:!!x.met,crew:c.meeting?0:c.reach,links:pay(x.cards).boost,...(x.struck?{struck:true}:{})}
 h.coupon=gift.coupon;h.prep=gift.prep||undefined;h.fly=gift.fly||undefined
 if(gift.guards&&x.success)h.guard=Math.max(h.guard,x.turn+1)
 h.log=[...h.log,past]
 delete h.use;delete h.uses;delete h.crew2;delete h.borrow;delete h.peek
 return {tracks,chest}
}
/** Run tonight's visit from its saved actions and post every trade once. True while the player is still inside. */
export function visitOffice(h:HQ,book:Treasury,visits:Action[][],day:number,t:Tomorrow){
 if(has(h,'blankCheque'))book.cap=150
 const offers=h.deck&&(exchangeNights as readonly number[]).includes(day)?exchangeOffers(h.deck,h.office.setup.seed,day,bookings):undefined
 h.office=enter(h.office,day,book.balance,h.deck?{...t,resting:undefined,gone:goneFrom(h.deck,bookings)}:t,offers)
 for(const move of visits[visitOf(day)-1]??[]){const was=h.office;h.office=step(was,move);if(h.office===was)throw Error('Invalid office action')}
 if(has(h,'blankCheque'))book.cap=150
 for(const p of h.office.posts)officePost(book,day,'office-'+p.id,p.change)
 if(h.office.swapped&&h.deck)h.deck=applySwap(h.deck,h.office.swapped,day)
 if(!h.office.closed)return true
 h.booked=h.office.booking?.id;h.booked2=h.office.booking2?.id;delete h.office.booking;delete h.office.booking2
 return false
}
/** Visits a save may hold after this many days. */
export const visitsBy=(days:number)=>Math.ceil(Math.min(days,DAYS-1)/2)
export const canPeek=(_h:HQ,_turn:number)=>false

export const stateOf=(h:HQ,x?:{turn?:number,place?:string,far?:boolean}):State=>({far:x?.far,spare:h.today?.hand[1].map(k=>cardOf(1,k)),log:h.log,turn:x?.turn,place:x?.place,unity:h.unity,support:h.support,leader:h.office.setup.role==='leader',purse:h.purse,issue:h.office.setup.role==='leader'?undefined:(h.forceIssue??h.issue)})
const fixes=(h:HQ,turn:number)=>has(h,'fixer')&&h.fixerWeek!==weekOf(turn)

export type OfficeTerms={/** Rival pressure steps a good day clears. */calm:number,hush:boolean,/** Reach that only counts if the day works. */wins:number,/** Teflon Don / Spin Doctor active today. */spin:boolean,teflon:boolean,/** Viral Moment. */viral:boolean,/** Postal Push or Pre-Poll Lv3: early voting takes nothing. */full:boolean,/** Places that echo a good day. */echo:string[],messiah:boolean,/** Extra Standing to add on a win (or Teflon Lv3). */extraStanding:number,/** Echo +1 Standing to another held area. */echoStanding:number,/** Strip 1 rival Standing on meet. */stripRival:boolean,/** Waive Repeat Diary penalty. */waiveRepeat:boolean,/** Waive low-Support scrutiny. */waiveScrutiny:boolean,/** Early vote bonus (24-Hour News Cycle Lv2). */earlyBonus:number,odds:number,discount:number,/** Reach from perks. */reach:number,reachNotes:Note[],freeTravel:boolean,shield:boolean,next:number,crew:boolean,notes:Note[]}
/** Prices, reach and chances for one plan. */
export function officeTerms(h:HQ,[v,d,c]:Pick3,turn:number,x:{/** What a leader already takes off this Crew card. */off:number,/** Standing where you are going, and in every other place. */held:number,others:readonly (readonly [string,number])[],/** A stop that costs stamina to reach, before anything waives it. */far:boolean,unity:number,place?:string,marginal?:boolean,crew2?:Card}):OfficeTerms{
 const active=!c.meeting,notes:Note[]=[],reachNotes:Note[]=[]
 const isNew=!!x.place&&!h.visited.includes(x.place)
 const isStudio=v.id==='studio'||v.id==='lclstudio'
 const isPress=!c.meeting&&(c.id==='press'||c.id==='media')
 const mixed=!c.meeting&&(d.tag==='local'&&c.tag==='media'||d.tag==='media'&&c.tag==='local')
 const paid=pay([v,d,c]),links=paid.links.filter(Boolean).length
 const usedList=h.uses?.length?h.uses:h.use?[h.use]:[]

 // Stamina discounts
 const shoeOff=has(h,'walkingShoes')&&d.id==='doors'?1:0
 if(shoeOff)notes.push(['Doorstep Blitz',-1])
 const pmOff=has(h,'partyMachine')&&active&&c.cost>=4?1:0
 if(pmOff)notes.push(['Party Machine',-1])
 const rcOff=lv(h,'rosterCaptain')>=2&&active&&c.cost<=2?1:0
 if(rcOff)notes.push(['Roster Captain',-1])
 const ptOff=has(h,'primeTime')&&isStudio?1:0
 if(ptOff)notes.push(['Prime-Time Slot',-1])
 const mdOff=has(h,'masterDebater')&&d.id==='night'?1:0
 if(mdOff)notes.push(['Master Debater',-1])
 const ebOff=lv(h,'editorialBoard')>=2&&isPress?1:0
 if(ebOff)notes.push(['Editorial Board',-1])
 const pbOff=lv(h,'prepared')>=2&&d.carried&&c.carried?1:0
 if(pbOff)notes.push(['Prepared Brief',-1])
 const ppOff=lv(h,'prePoll')>=2&&v.poll?1:0
 if(ppOff)notes.push(['Pre-Poll Blitz',-1])
 const tbOff=lv(h,'trueBelievers')>=2&&links===2?1:0
 if(tbOff)notes.push(['True Believers',-1])
 const scOff=x.crew2&&lv(h,'shadowCabinet')>=3?1:0
 if(scOff)notes.push(['Shadow Cabinet',-1])

 const left=(z:Card)=>z===v?Math.max(0,z.cost-ptOff-ppOff):z===d?Math.max(0,z.cost-shoeOff-mdOff):Math.max(0,z.cost-x.off-pmOff-rcOff-ebOff)
 const advLv=lv(h,'advanceTeam'),advAmt=advLv>=2?2:advLv===1?1:0
 const dblLv=lv(h,'doubleBooked'),dblAmt=dblLv>=3?99:dblLv===2?1:0
 const bookedOff=[v,d,c].filter(z=>z.booked).reduce((n,z)=>n+Math.min(Math.max(advAmt,dblAmt),Math.max(0,left(z))),0)
 if(bookedOff)notes.push([dblLv>=2&&advAmt<dblAmt?'Double-Booked':'Advance Team',-bookedOff])

 // Reach bonuses
 const addR=(id:string,name:string,n:number)=>{if(n)reachNotes.push([name,bonus(h,id,n)])}
 if(lv(h,'walkingShoes')>=2&&isNew)addR('walkingShoes','Doorstep Blitz',3)
 if(has(h,'longRoad')&&x.far)addR('longRoad','The Long Road',lv(h,'longRoad')>=2?5:4)
 if(has(h,'marginalia')&&(atRival(v)||x.marginal))addR('marginalia','Marginalia',lv(h,'marginalia')>=2?6:4)
 if(has(h,'counterpunch')&&h.struck)addR('counterpunch','Counter-Ground',lv(h,'counterpunch')>=2?9:6)
 if(has(h,'grandTour')&&h.visited.length>=3)addR('grandTour','Grand Tour',lv(h,'grandTour')>=2?6:4)
 if(has(h,'prePoll')&&v.poll)addR('prePoll','Pre-Poll Blitz',lv(h,'prePoll')>=2?8:5)
 if(lv(h,'wildfire')>=3&&x.held>=3)addR('wildfire','Grassroots Wildfire',4)

 const issueNow=h.forceIssue??h.issue
 const onIssue=issueNow&&d.tag===issueNow||lv(h,'onMessage')>=3&&d.tag==='media'&&h.issue&&d.tag!==h.issue&&h.offIssueWeek!==weekOf(turn)
 if(has(h,'onMessage')&&onIssue)addR('onMessage','On Message',lv(h,'onMessage')>=2?5:3)
 if(has(h,'primeTime')&&isStudio)addR('primeTime','Prime-Time Slot',lv(h,'primeTime')>=2?6:4)
 if(has(h,'masterDebater')&&d.id==='night')addR('masterDebater','Master Debater',lv(h,'masterDebater')>=2?10:6)
 if(has(h,'editorialBoard')&&isPress)addR('editorialBoard','Editorial Board',lv(h,'editorialBoard')>=2?8:5)

 const pinned=[v,d,c].filter(z=>z.carried).length
 if(has(h,'prepared')&&pinned)addR('prepared','Prepared Brief',(lv(h,'prepared')>=2?5:3)*pinned)
 if(lv(h,'partyMachine')>=2&&active&&c.cost>=4)addR('partyMachine','Party Machine',4)
 if(h.restReach)addR('quietOperators','Quiet Operators',4)
 if(has(h,'advanceTeam')&&[v,d,c].some(z=>z.booked))addR('advanceTeam','Advance Team',lv(h,'advanceTeam')>=2?6:4)
 if(dblLv>=2&&[v,d,c].some(z=>z.booked))addR('doubleBooked','Double-Booked',4*[v,d,c].filter(z=>z.booked).length)

 if(lv(h,'streetStall')>=2&&(v.id==='shops'||v.id==='hall'))addR('streetStall','Street Stall',3)
 if(has(h,'deepPockets')&&h.purse>=40)addR('deepPockets','Deep Pockets',lv(h,'deepPockets')>=2?6:4)

 if(has(h,'discipline')&&x.unity>=67)addR('discipline','Iron Discipline',lv(h,'discipline')>=2?6:4)
 const tbThresh=lv(h,'trueBelievers')>=3?55:67
 if(has(h,'trueBelievers')&&x.unity>=tbThresh&&h.support>=tbThresh)addR('trueBelievers','True Believers',lv(h,'trueBelievers')>=2?7:5)
 if(hasPairedCategory(h))reachNotes.push(['Factional Pact',5])

 if(x.crew2){reachNotes.push([x.crew2.name+' (2nd Crew)',x.crew2.reach])}

 const own=termsOf([v,d,c],stateOf(h,{turn,place:x.place,far:x.far}))
 reachNotes.push(...own.reach);notes.push(...own.cost)
 if(h.coupon!==undefined&&(h.coupon===0?v.cost>0:active&&left(c)-bookedOff>0&&!own.cost.length))notes.push(['Yesterday’s head start',-1])
 if(usedList.some(u=>u.id==='extraShift')&&active&&left(c)-bookedOff>0)notes.push(['Double Shift',-1])
 if(usedList.some(u=>u.id==='perfectMatch')&&links)reachNotes.push(['Perfect Match',office.match*links])
 if(usedList.some(u=>u.id==='endorsement')&&links)reachNotes.push(['Last-Minute Endorsement',4*links])
 if(usedList.some(u=>u.id==='postalPush'))reachNotes.push(['Postal Push',4])
 if(usedList.some(u=>u.id==='rallyCry'))reachNotes.push(['Rally Cry',office.cry])
 if(lv(h,'newsCycle')>=3&&d.tag==='media'&&c.tag==='media'&&links>0)reachNotes.push(['24-Hour News Cycle',d.reach+c.reach])

 // Odds
 let odds=0
 if(has(h,'friendlyPress')&&d.tag==='media')odds+=bonus(h,'friendlyPress',lv(h,'friendlyPress')>=2?10:6)
 if(has(h,'steadyHands')&&h.burned)odds+=bonus(h,'steadyHands',lv(h,'steadyHands')>=2?18:12)
 if(lv(h,'counterpunch')>=2&&h.struck)odds+=bonus(h,'counterpunch',10)
 if(lv(h,'primeTime')&&isStudio)odds+=bonus(h,'primeTime',10)
 if(lv(h,'masterDebater')&&d.id==='night')odds+=bonus(h,'masterDebater',15)
 if(lv(h,'deepPockets')>=3&&h.purse>=50)odds+=bonus(h,'deepPockets',10)
 if(has(h,'trueBelievers')&&x.unity>=tbThresh&&h.support>=tbThresh)odds+=bonus(h,'trueBelievers',lv(h,'trueBelievers')>=2?15:10)
 if(h.survivedNext)odds+=10
 if(usedList.some(u=>u.id==='rehearsal'))odds+=office.rehearsal
 odds=odds-own.risk+(h.prep&&d.tag==='media'?h.office.setup.role==='leader'?6:20:0)

 // Calm (rival pressure reduction)
 let calm=own.calm
 if(lv(h,'marginalia')>=2&&atRival(v))calm+=4
 if(has(h,'editorialBoard')&&isPress)calm+=lv(h,'editorialBoard')>=2?4:3
 if(lv(h,'broadChurch')>=3&&mixed)calm+=3
 if(lv(h,'storyFactory')>=3&&d.tag==='media')calm+=4
 if(usedList.some(u=>u.id==='holdTheLine'))calm+=1
 if(usedList.some(u=>u.id==='spoiler'))calm+=1
 if(usedList.some(u=>u.id==='crisis'))calm+=2

 // Travel waiver
 const longRoadFree=lv(h,'longRoad')>=2&&d.tag==='local'||lv(h,'longRoad')===1&&turn%2===1
 const wildfireFree=lv(h,'wildfire')>=2&&d.tag==='local'
 const freeTravel=usedList.some(u=>u.id==='bus')||!!h.fly||longRoadFree||wildfireFree

 // Echoes (Groundswell)
 const messiahLv=lv(h,'messiah')
 const messiahEcho=messiahLv>=2&&h.behind?x.others.filter(([,n])=>n>0).slice().sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,messiahLv>=3?3:2).map(([k])=>k):[]
 const second=own.tours?x.others.filter(([k,n])=>n>0&&!messiahEcho.includes(k)).slice().sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,1).map(([k])=>k):[]

 // Extra Standing
 let extraStanding=0
 if(lv(h,'walkingShoes')>=3&&isNew&&h.newAreaWeek!==weekOf(turn))extraStanding++
 if(lv(h,'longRoad')>=3&&x.far)extraStanding++
 if(lv(h,'marginalia')>=3&&atRival(v))extraStanding++
 if(lv(h,'grandTour')>=3&&h.visited.length>=5)extraStanding++
 if(lv(h,'prePoll')>=3&&v.poll)extraStanding++
 if(lv(h,'wildfire')>=2&&v.tag==='local'&&d.tag==='local'&&c.tag==='local')extraStanding++
 const echoStanding=messiahLv>=1&&h.behind?1:(has(h,'wildfire')&&v.tag==='local'&&d.tag==='local'&&c.tag==='local'?1:0)

 const teflon=has(h,'teflonDon')&&h.spinWeek!==weekOf(turn)&&!usedList.some(u=>u.id==='crisis')
 const total=(list:Note[])=>list.reduce((n,[,v])=>n+v,0)
 const nextStam=(turn<DAYS?own.next:0)
  +(has(h,'rosterCaptain')&&active&&c.cost<=2&&turn<DAYS?1:0)
  +(lv(h,'dayOff')>=3&&(c.meeting||c.tag==='rest'||v.cost+d.cost+c.cost<=4)&&turn<DAYS?2:0)
  +(lv(h,'streetStall')>=3&&(v.id==='shops'||v.id==='hall')&&turn<DAYS?1:0)
  +(usedList.some(u=>u.id==='freshLegs')?office.legs:0)
  -(usedList.some(u=>u.id==='overtime')?office.owed:0)
  -(h.borrow??0)

 return {
  calm,hush:own.hush,wins:own.wins,
  echo:[...messiahEcho,...second],messiah:messiahLv>=2&&h.behind&&messiahEcho.length>0,
  extraStanding,echoStanding,stripRival:lv(h,'counterpunch')>=3,
  waiveRepeat:lv(h,'mediaEmpire')>=2,
  waiveScrutiny:(lv(h,'partyMachine')>=3&&active&&c.cost>=4)||(lv(h,'steadyHands')>=3&&!!h.burnedTurns),
  earlyBonus:lv(h,'newsCycle')>=2&&d.tag==='media'?.15:0,
  odds,discount:0-total(notes),reach:total(reachNotes),reachNotes,freeTravel,
  shield:own.shield||usedList.some(u=>u.id==='crisis')||teflon,spin:teflon,teflon,
  viral:usedList.some(u=>u.id==='viral'),full:usedList.some(u=>u.id==='postalPush')||lv(h,'prePoll')>=3,
  next:nextStam,crew:false,notes
 }
}
/** Deep Canvass. */
export const deepens=(h:HQ|undefined)=>!!h&&(h.use?.id==='deepCanvass'||!!h.uses?.some(u=>u.id==='deepCanvass'))
/** Spoiler Campaign: the rival's announced move finds nothing to do. */
export const spoiled=(h:HQ|undefined)=>!!h&&(h.use?.id==='spoiler'||!!h.uses?.some(u=>u.id==='spoiler'))
/** Hold the Line: today and the two days after. */
export const guarded=(h:HQ|undefined,turn:number)=>!!h&&(h.use?.id==='holdTheLine'||!!h.uses?.some(u=>u.id==='holdTheLine')||turn<=h.guard)
/** A story to run tomorrow, from a debate or an exclusive. */
export const banksStory=(h:HQ,d:Card,ok:boolean,turn:number)=>{
 if(turn>=DAYS)return false
 if((ok||!!everyday.get(d.id)?.sure)&&!!everyday.get(d.id)?.story)return true
 if(lv(h,'masterDebater')>=3&&d.id==='night'&&ok)return true
 if(lv(h,'storyFactory')>=2&&d.tag==='media'&&ok)return true
 if(lv(h,'storyFactory')===1&&h.media===1&&d.tag==='media'&&ok)return true
 if(lv(h,'newsCycle')>=3&&d.tag==='media'&&ok)return true
 if(lv(h,'teflonDon')>=2&&!ok&&h.spinWeek!==weekOf(turn))return true
 return h.use?.id==='exclusive'||!!h.uses?.some(u=>u.id==='exclusive')
}
type Ctx={/** Stamina the plan costs, for receipts. */spent?:number,/** The area or state of today's stop. */place?:string,national?:boolean,turn:number,/** Met the rival at their stop. */met:boolean,/** A promised hearing is kept today. */kept:boolean,crew2?:string}
/** Unity and Support changes on each branch. */
export function officeChanges(h:HQ,cards:Pick3,x:Ctx){
 const [v,d,c]=cards,usedList=h.uses?.length?h.uses:h.use?[h.use]:[],crisis=usedList.some(u=>u.id==='crisis'),both:Change[]=[],good:Change[]=[],bad:Change[]=[]
 const add=(list:Change[],source:string,unity:number,support:number,spend=false)=>{list.push({source,name:item(source).name,unity,support,...(spend?{spend:true}:{})})}
 for(const [list,ok] of [[good,true],[bad,false]] as const)for(const e of effectsOf(cards,stateOf(h,x),ok))if(e.unity||e.support)list.push({source:'card-'+e.id,name:e.name,unity:e.unity,support:e.support})
 {const bill=owed(cards,stateOf(h,x));if(bill)both.push({source:'pledge-due',name:'Cost-of-Living Pledge',unity:0,support:bill})}
 const isNew=!!x.place&&!h.visited.includes(x.place)
 const isStudio=v.id==='studio'||v.id==='lclstudio'
 const mixed=!c.meeting&&(d.tag==='local'&&c.tag==='media'||d.tag==='media'&&c.tag==='local')
 const paid=pay(cards)
 const spent=x.spent??(v.cost+d.cost+c.cost)

 if(has(h,'walkingShoes')&&isNew)add(good,'walkingShoes',0,bonus(h,'walkingShoes',lv(h,'walkingShoes')>=2?6:4))
 const issueNow=h.forceIssue??h.issue
 const onIssue=issueNow&&d.tag===issueNow||lv(h,'onMessage')>=3&&d.tag==='media'&&h.issue&&d.tag!==h.issue&&h.offIssueWeek!==weekOf(x.turn)
 if(has(h,'onMessage')&&onIssue)add(good,'onMessage',0,bonus(h,'onMessage',lv(h,'onMessage')>=2?5:3))
 if(has(h,'friendlyPress')&&d.tag==='media')add(bad,'friendlyPress',0,bonus(h,'friendlyPress',lv(h,'friendlyPress')>=2?6:4))
 if(lv(h,'primeTime')>=3&&isStudio)add(good,'primeTime',0,bonus(h,'primeTime',4))
 if(has(h,'masterDebater')&&d.id==='night')add(good,'masterDebater',bonus(h,'masterDebater',lv(h,'masterDebater')>=2?8:6),0)
 if(has(h,'quietOperators')&&(c.meeting||c.tag==='rest'||d.tag==='rest'||v.tag==='rest'))add(both,'quietOperators',bonus(h,'quietOperators',lv(h,'quietOperators')>=2?8:5),0)
 if(has(h,'steadyHands')&&h.burned)add(good,'steadyHands',0,bonus(h,'steadyHands',lv(h,'steadyHands')>=2?6:4))
 if(has(h,'dayOff')&&(c.meeting||c.tag==='rest'||spent<=4))add(both,'dayOff',bonus(h,'dayOff',lv(h,'dayOff')>=2?7:5),lv(h,'dayOff')>=2?3:0)
 if(has(h,'broadChurch')&&mixed)add(good,'broadChurch',lv(h,'broadChurch')>=2?3:0,bonus(h,'broadChurch',lv(h,'broadChurch')>=2?6:4))
 if(has(h,'discipline')&&paid.links[0]&&paid.links[1])add(good,'discipline',bonus(h,'discipline',lv(h,'discipline')>=2?4:3),lv(h,'discipline')>=3?4:0)
 if(hasPairedCategory(h))add(good,'factionalPact',4,0)

 for(const u of usedList){
  if(u.id==='apology')add(bad,'apology',0,office.apology)
  if(u.id==='donorDinner')add(both,'donorDinner',0,-8)
  if(u.id==='openHouse')add(both,'openHouse',0,office.open)
  if(u.id==='barbecue')add(both,'barbecue',office.barbecue,0)
  if(u.id==='viral')add(good,'viral',0,5)
  if(u.id==='intervention')add(both,'intervention',...office.trade)
 }
 if(crisis&&x.national&&d.tag==='media')add(bad,'crisis',0,10)
 if(h.borrow)add(both,'whateverItTakes',-office.interest*h.borrow,0,true)
 // Teflon Don Lv1+: first backfire each week loses 0 Support/Unity.
 const teflon=has(h,'teflonDon')&&h.spinWeek!==weekOf(x.turn)&&!crisis
 if(teflon){
  for(let i=0;i<bad.length;i++)if(bad[i].unity<0||bad[i].support<0)bad[i]={...bad[i],unity:Math.max(0,bad[i].unity),support:Math.max(0,bad[i].support)}
 }
 const surv=has(h,'survivor')&&(lv(h,'survivor')>=2?h.surviveWeek!==weekOf(x.turn):true)
 return {success:[...both,...good],backfire:[...both,...bad],...(surv?{floor:true}:{})}
}
const tonight={post:'Residents’ mail or a Phone Bank comes back next',crew:'Your best used Crew card comes back next',cheap:'A cheap Diary is next',order:'The stronger of your next two Crew cards is next',shuffle:'Your used cards are shuffled back in'} as const
const words=(c:Change,track='Support')=>[c.unity&&(c.unity>0?'+':'−')+Math.abs(c.unity)+' Unity',c.support&&(c.support>0?'+':'−')+Math.abs(c.support)+' '+track].filter(Boolean).join(', ')
/** One line for each purchase that changed the day, for the forecast and the report. */
export function officeReceipts(h:HQ,cards:Pick3,x:Ctx,t:OfficeTerms,ok:boolean,spare:number,/** Votes a shield saved. */saved:boolean):Receipt[]{
 const gift=termsOf(cards,stateOf(h,x)),out:Receipt[]=[],say=(mark:Receipt['mark'],id:string,text:string,name?:string)=>{out.push({mark,source:name??item(id).name,text})},[,d]=cards
 for(const c of officeChanges(h,cards,x)[ok?'success':'backfire'])if(c.source!=='crisis')say(c.unity<0&&!c.support||c.support<0&&!(c.unity>0)?'loss':'gain',c.source,words(c,x.national?'Confidence':'Support'),c.name)
 for(const e of effectsOf(cards,stateOf(h,x),ok))if(e.power&&x.turn<DAYS)out.push({mark:e.power>0?'gain':'loss',source:e.name,text:(e.power>0?'+':'−')+Math.abs(e.power)+' PP tonight'});else if(e.missed)out.push({mark:'note',source:e.name,text:'Nothing extra on a backfire'})
 if(t.wins&&ok)out.push({mark:'gain',source:'Viral Stunt',text:'It took off. +'+t.wins+' reach'})
 if(ok&&t.messiah&&!x.national)say('gain','messiah','Echoed in '+t.echo.slice(0,gift.tours?3:undefined).join(', '))
 if(ok&&gift.tours&&!t.messiah)out.push(t.echo.length?{mark:'gain',source:gift.from.tours!,text:'Half the gain also lands in '+t.echo[0]}:{mark:'note',source:gift.from.tours!,text:'You hold no Standing anywhere else yet'})
 if(gift.shield&&!ok)out.push({mark:'held',source:gift.from.shield!,text:saved?'The backfire cost no votes':'Nothing to protect'})
 for(const [name,n] of t.reachNotes)out.push({mark:'note',source:name,text:(n>0?'+':'−')+Math.abs(n)+' reach'})
 if(t.calm&&ok)out.push({mark:'gain',source:x.national?'On the front foot':'Rival pressure',text:x.national?'+'+t.calm/2+' pitch':'Down '+t.calm+(t.calm===1?' step':' steps')})
 if(t.hush&&(ok||!x.national))out.push({mark:'gain',source:'Memorial Hall',text:x.national?'+0.5 pitch':'Rival pressure halved'})
 if(x.turn<DAYS){
  if(everyday.get(d.id)?.story)out.push(ok||everyday.get(d.id)?.sure?{mark:'gain',source:d.name,text:'Story banked for tomorrow’s Media Diary'}:{mark:'note',source:d.name,text:'No story on a backfire'})
  if(gift.next)out.push({mark:gift.next>0?'gain':'loss',source:gift.from.next!,text:(gift.next>0?'+':'−')+Math.abs(gift.next)+' stamina tomorrow'})
  if(gift.fly)out.push({mark:'gain',source:gift.from.fly!,text:'Travel is free tomorrow'})
  if(gift.reserve)out.push({mark:'gain',source:gift.from.reserve!,text:'Volunteers reserved for tomorrow, if there’s room'})
  for(const w of deckWork(cards))out.push({mark:'note',source:nameOf(cards.find(c=>everyday.get(c.id)?.deck===w)!.id)!,text:tonight[w]})
  if(gift.coupon!==undefined)out.push({mark:'gain',source:gift.from.coupon!,text:gift.coupon===0?'Tomorrow’s stop costs 1 less':'Tomorrow’s Crew card costs 1 less'})
  if(gift.prep)out.push({mark:'gain',source:'Debate Prep',text:'Tomorrow’s Media Diary is safer'})
  if(gift.guards&&ok)out.push({mark:'held',source:gift.from.guards!,text:'No Standing lost to your rival tomorrow'})
 }
 if(h.prep&&cards[1].tag==='media')out.push({mark:'note',source:'Debate Prep',text:(x.national?6:20)+' points less risk on air'})
 for(const [name,n] of t.notes)out.push({mark:'note',source:name,text:'−'+Math.abs(n)+' stamina'})
 const wcLv=lv(h,'warChest'),wcMax=wcLv>=3?12:wcLv===2?9:6,wcRate=wcLv>=2?3:2
 if(wcLv&&spare>0&&x.turn<DAYS)say('gain','warChest','+'+Math.min(wcMax,spare*wcRate)+' PP from '+spare+' spare stamina')
 if(has(h,'penny')&&x.spent!==undefined&&x.spent<=5&&x.turn<DAYS)say('gain','penny','+'+bonus(h,'penny',lv(h,'penny')>=2?5:3)+' PP for a cheap day')
 if(t.teflon&&!ok)say('held','teflonDon',saved?'The backfire cost no votes or tracks. Used for this week':'Nothing to protect')
 const usedList=h.uses?.length?h.uses:h.use?[h.use]:[]
 for(const u of usedList){
  if(fixes(h,x.turn))say('held','fixer',item(u.id).name+' stays in reserve')
  if(u.id==='donorDinner'&&x.turn<DAYS)say('gain','donorDinner','+'+office.dinner+' PP')
  if(u.id==='overtime')say('note','overtime','+'+office.over+' stamina today, −'+office.owed+' tomorrow')
  if(u.id==='postalPush')say('gain','postalPush','Counts in full today')
  if(u.id==='holdTheLine')say('held','holdTheLine','No Standing lost to your rival for three days')
  if(u.id==='freshPack')say('note','freshPack','Your discards are shuffled back in tonight')
  if(u.id==='rehearsal')say('note','rehearsal',office.rehearsal+' points less risk today')
  if(u.id==='viral'&&ok)say('gain','viral','Half as many votes again')
  if(u.id==='encore'&&x.turn<DAYS&&cards[2].copy)say('gain','encore',cards[2].name+' goes back on top of the pile')
  if(u.id==='exclusive'&&x.turn<DAYS)say('gain','exclusive','Story banked. Tomorrow’s Media Diary gains '+numbers.story+' reach')
  if(u.id==='freshLegs')say('gain','freshLegs','+'+office.legs+' stamina tomorrow, up to 15')
  if(u.id==='spoiler')say('held','spoiler','Your rival’s move did nothing')
  if(u.id==='emergencyTeam')say('gain','emergencyTeam','+'+office.team+' stamina today')
  if(u.id==='bus')say('gain','bus','Free travel today')
  if(u.id==='crisis'&&!ok)say('held','crisis',saved?'The backfire cost no votes'+(x.national&&d.tag==='media'?' or Confidence':''):'Nothing to protect')
 }
 return out
}

/** What tomorrow's hand can hold, once today is settled. The office checks every Booking against it. */
export function tomorrowFor(tracks:Attributes,stamina:number,keep:Keep|undefined,played:Pick3,h:{reserve?:boolean},due:boolean):Tomorrow{
 const slots=handSlots(tracks),low=depleted(tracks.support),held:Tomorrow['held']=[]
 for(const [row,k] of (keep??[]).entries())if(k)held.push({row,id:k.id,name:k.name||types[row].find(c=>c.id===k.id)!.name,cost:0,why:'Pinned'})
 const has=(row:number,f:(id:string)=>boolean)=>held.some(z=>z.row===row&&f(z.id)),room=(row:number)=>[3,...slots][row]-held.filter(z=>z.row===row).length
 if(due&&!has(1,id=>id==='forum'||id==='listen')&&room(1)>0)held.push({row:1,id:'forum',name:'A hearing',cost:0,why:'Due tomorrow'})
 if(low&&!has(1,id=>id==='listen')&&room(1)>0)held.push({row:1,id:'listen',name:'Listening Session',cost:0,why:tracks.scope==='national'?'Low Confidence':'Low Support'})
 if(h.reserve)held.push({row:2,id:'volunteers',name:'Volunteers',cost:0,why:'Reserved'})
 // Cards that change stamina rest for a day, so they can't be booked the day after.
 return {rows:[3,...slots],held,stamina,resting:bookings.filter(b=>played.some(c=>c.id===b.id&&c.next!==0)).map(b=>b.id)}
}
/** The first natural cards of tomorrow's rows if this plan is played. Pins, hearings and bookings can still change them. */
export function lookAhead(seed:number,turn:number,played:Pick3,keep:Keep,n:number){
 const rest=(row:1|2)=>shuffled(seed,[turn,0,row===1?'diary':'crew',0].join('/'),printed[row].filter(c=>!(turn===DAYS-1&&c.next>0)&&!(c.next!==0&&played.some(p=>p.id===c.id))&&c.id!==keep[row]?.id)).slice(0,n).map(c=>c.name)
 return {diary:rest(1),crew:rest(2)}
}
