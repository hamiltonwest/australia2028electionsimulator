// HQ2: what office purchases do in a local campaign. The forecast and the result both call these, so they always agree.
import {attributes,depleted,handSlots,type Attributes} from './attributes.ts'
import {applySwap,cardOf,dealDay,endDay,exchangeNights,exchangeOffers,goneFrom,nextUp,typeOf,types,type Deck,type DeckDay,type Row} from './deck.ts'
import {deckWork,effectsOf,everyday,nameOf,owed,termsOf,type Past,type State} from './everyday.ts'
import type {Change} from './campaignEffects.ts'
import {DAYS,earlyVoting} from './days.ts'
import {atRival,isForum,printed,type Card,type Carry,type Hand,type Keep,type Pick3} from './hand.ts'
import {numbers,pay,type Receipt} from './newRules.ts'
import type {Note} from './planNotes.ts'
import {enter,item,step,visitOf,type Action,type Office,type Tomorrow} from './office.ts'
import {bookings} from './officeStock.ts'
import {officePost,type Treasury} from './politicalPower.ts'
import {shuffled} from './trail.ts'

export const office={support:5,press:5,riser:2,volunteers:3,fallback:2,brand:-2,underdog:6,chest:2,chestMost:6,debater:8,loan:3,interest:5,empire:-10,team:2,trade:[20,-10],regulars:3,steady:10,phones:3,discipline:2,echo:.5,legs:3,barbecue:10,dayOff:4,mixed:3,hearing:3,penny:3,cheap:5,cry:8,open:10,rehearsal:15,skin:4,favour:10,fortress:10,match:3,dinner:30,over:3,owed:2,apology:10,lunch:1,advance:2} as const
/** An Advantage played today. Some act on one card. */
export type Use={id:string,uid:number,row?:1|2,card?:string}
export type HQ={/** N3: every finished day. */log:Past[],/** Today's issue, for a candidate. */issue?:'local'|'media',/** Everyday cards' gifts to today: a cheaper stop or Crew, and a safer broadcast. */coupon?:0|2,prep?:boolean,/** Airport, yesterday: travel is free today. */fly?:boolean,/** Unity and Support as the day began. */unity:number,support:number,office:Office,/** C3: the campaign's deck as today began, and as it stands with today's hand out. */deck?:Deck,today?:Deck,/** Good Local Diaries since the last reserved Volunteers. */grass:number,/** Last campaign week with a free Crew, and with a look ahead. */crewWeek:number,peekWeek:number,
 /** Cards promised to today's hand. */booked?:string,reserve?:boolean,/** Started the day behind. */behind:boolean,/** Areas or states already campaigned in. */visited:string[],/** Stamina today's choices add to or take from tomorrow. */dawn:number,/** Yesterday backfired. */burned?:boolean,/** Good days in a row. */streak:number,/** Good Media Diaries since the last story. */media:number,/** Yesterday's Diary was Local or Media. */lastTag?:string,/** The rival took a Standing yesterday. */struck?:boolean,/** Power at the start of the day. */purse:number,/** Last day Hold the Line covers. */guard:number,/** Last week Spin Doctor and The Fixer were used. */spinWeek:number,fixerWeek:number,use?:Use,borrow?:number,peek?:boolean}
export const newHQ=(s:Office):HQ=>({office:s,log:[],grass:0,crewWeek:-1,peekWeek:-1,behind:false,visited:[],dawn:0,streak:0,media:0,purse:0,guard:0,unity:50,support:50,spinWeek:-1,fixerWeek:-1})
export const weekOf=(turn:number)=>Math.floor((turn-1)/7)
export const has=(h:HQ,id:string)=>h.office.perks.some(p=>p.id===id)
/** Political Dynasty doubles one number: the earliest perk you hold that adds reach, Unity, Support or safety. Never Power, stamina, cards or itself. */
const doubled=['localHero','friendlyPress','personalBrand','underdog','regulars','steadyHands','phoneTree','discipline','dayOff','localPaper','frontFoot','longRoad','weekend','prepared','prePoll','onARoll','broadChurch','happyTeam','openDoor','newFaces','changeOfTune','finalStretch','thickSkin','cornerStore','counterpunch','fortress','deepPockets','grandTour']
const bonus=(h:HQ,id:string,n:number)=>has(h,'dynasty')&&h.office.perks.find(p=>doubled.includes(p.id))?.id===id?n*2:n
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
 // A redraw gives the booking up. The screen says so first.
 if(!d.redraw)for(const id of [h.booked,h.reserve?'volunteers':undefined]){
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
 if(u?.id==='extraShift'){
  if(hand[2].length>=3)throw Error('Your Crew row is full')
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
 const {hand,deck}=dealDay(h.deck!,{...x,booked:h.booked,reserve:h.reserve,...(u?.id==='lateChange'?{change:{row:u.row!,card:u.card!}}:{}),...(u?.id==='extraShift'?{extra:true}:{})})
 h.today=deck;return withFlags(hand,h)
}
/** Put today's cards away. Call it once, when the day is settled. */
export function closeDeck(h:HQ,keep:Carry,turn:number,flip=false,/** Today's cards, for Encore and N4. */cards?:Pick3){if(h.deck&&h.today){h.deck=endDay(h.today,keep,turn,{flip,...nightWork(h,cards)});delete h.today}}
const nightWork=(h:HQ,cards?:Pick3|null)=>{const work=cards?deckWork(cards):[];return {again:h.use?.id==='encore'?cards?.[2].copy:undefined,fresh:h.use?.id==='freshPack'||work.includes('shuffle')?h.office.setup.seed:undefined,work}}
export type RowAhead={/** What comes off the pile tomorrow, in order. */next:string[],/** Why no new card comes, or what comes before it. */note:string,draw:number,discard:number,cycle:number,/** What is left, by name, in no order. */pile:[string,number][],used:[string,number][]}
/** Tomorrow's draw for each row, for the plan and pins on the table. Exact, unless a dear hand has to be made affordable. */
export function deckAhead(h:HQ,x:{turn:number,/** Today's tracks, or both ways the plan can leave them. */tracks:Attributes[],keep:Keep,cards?:Pick3|null,/** A hearing falls due tomorrow. */due:boolean,/** Polling places among tomorrow's stops. */polls:number,flip?:boolean}):RowAhead[]|undefined{
 if(!h.deck||!h.today||x.turn>=DAYS)return
 const [,d,]=x.cards??[],far=h.use?.id==='internalPolling'
 // If the plan could leave fewer places, promise only what is certain.
 const tracks=x.tracks.slice().sort((a,b)=>handSlots(a)[0]+handSlots(a)[1]-handSlots(b)[0]-handSlots(b)[1])[0]
 const t=tomorrowFor(tracks,0,x.keep,(x.cards??[]) as unknown as Pick3,{reserve:has(h,'grassroots')&&h.grass===2&&d?.tag==='local'||!!x.cards&&termsOf(x.cards,stateOf(h)).reserve},x.due)
 const pins=x.keep.map((k,row)=>{const copy=k&&h.today!.hand[row].find(c=>typeOf(c)===k.id);return k&&copy?{slot:k.slot,card:cardOf(row as Row,copy)}:null}) as Carry
 const deck=endDay(h.today,pins,x.turn,{flip:x.flip,...nightWork(h,x.cards)}),stops=3-x.polls-Number(!!pins[0]),show=[1,far||h.peek?3:x.cards?.[0].id==='platform'&&d?.tag==='local'?2:1,far?3:1]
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
 if(h.use)return 'One Advantage a day'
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
/** The most you can borrow today with Whatever It Takes. */
export const loanLimit=(h:HQ,tracks:Attributes,turn:number)=>has(h,'whateverItTakes')&&turn<DAYS?Math.min(office.loan,Math.max(0,Math.floor((tracks.unity-1)/office.interest))):0
/** What a player chose this morning. */
export type Choice={use?:Use,borrow?:number,peek?:true}
/** Check and apply this morning's choices. Returns the stamina they add. `look` is the hand as it was dealt. */
export function startDay(h:HQ,{use,borrow,peek}:Choice,x:{turn:number,tracks:Attributes,due:boolean,/** Power in hand. */purse:number,look:()=>Hand}){
 const lent=borrow??0,low=depleted(x.tracks.support)
 h.purse=x.purse;h.unity=x.tracks.unity;h.support=x.tracks.support;delete h.use;delete h.borrow;delete h.peek
 if(!Number.isInteger(lent)||lent<0||lent>loanLimit(h,x.tracks,x.turn))throw Error('Invalid loan')
 if(peek&&!canPeek(h,x.turn))throw Error('No look ahead left this week')
 if(use){
  if(!h.office.reserves.some(r=>r.uid===use.uid&&r.id===use.id))throw Error('Not in reserve')
  const hand=x.look(),card=use.id==='lateChange'&&(use.row===1||use.row===2)?hand[use.row].find(c=>(c.original??c.id)===use.card):undefined
  if(useBlock(h,use.id,{turn:x.turn,hand,tracks:x.tracks,card,due:x.due,low}))throw Error('Invalid Advantage')
  h.use=use
 }
 if(lent)h.borrow=lent
 if(peek)h.peek=true
 return lent+(use?.id==='emergencyTeam'?office.team:use?.id==='overtime'?office.over:0)
}
/** Settle counters, spent cards and spare stamina once the day is decided. Returns the tracks and any Power earned. */
export function dusk(h:HQ,x:{cards:Pick3,terms:OfficeTerms,success:boolean,spare:number,/** Stamina the plan cost. */spent:number,turn:number,tracks:Attributes,keep?:Keep,place?:string,/** A promised hearing was kept, and the rival took a Standing. */kept?:boolean,struck?:boolean,/** You met the rival. */met?:boolean,/** Political Survivor works once. The Messiah does too, and its own terms say when. */survived?:boolean}){
 const d=x.cards[1];let {tracks}=x
 if(x.place&&!h.visited.includes(x.place))h.visited=[...h.visited,x.place]
 if(h.use){
  // The Fixer keeps the week's first Advantage in reserve.
  if(fixes(h,x.turn))h.fixerWeek=weekOf(x.turn)
  else h.office={...h.office,reserves:h.office.reserves.filter(r=>r.uid!==h.use!.uid)}
 }
 if(x.terms.crew)h.crewWeek=weekOf(x.turn)
 if(h.peek)h.peekWeek=weekOf(x.turn)
 const chest=(has(h,'warChest')&&x.spare>0?Math.min(office.chestMost,x.spare*office.chest):0)+(has(h,'penny')&&x.spent<=office.cheap?office.penny:0)+(has(h,'favours')&&x.kept?office.favour:0)+(h.use?.id==='donorDinner'?office.dinner:0)+effectsOf(x.cards,stateOf(h,x),x.success).reduce((n,e)=>n+e.power,0)
 if(h.use?.id==='holdTheLine')h.guard=x.turn+2
 h.media=has(h,'storyFactory')?(h.media+Number(x.success&&d.tag==='media'))%3:0
 h.lastTag=d.tag;h.struck=x.struck
 if(has(h,'masterDebater')&&d.id==='night'&&x.success)h.office={...h.office,perks:h.office.perks.filter(p=>p.id!=='masterDebater')}
 for(const [id,spent] of [['messiah',x.success&&x.terms.messiah],['survivor',x.survived]] as const)if(spent)h.office={...h.office,perks:h.office.perks.filter(p=>p.id!==id)}
 if(!x.success&&x.terms.spin)h.spinWeek=weekOf(x.turn)
 h.burned=!x.success;h.streak=x.success?h.streak+1:0
 h.reserve=false;delete h.booked
 if(!has(h,'grassroots'))h.grass=0
 else if(x.success&&d.tag==='local'&&++h.grass===3){
  h.grass=0
  const t=tomorrowFor(tracks,0,x.keep,x.cards,{},false),free=t.rows[2]-t.held.filter(z=>z.row===2).length>0&&!t.held.some(z=>z.id==='volunteers')
  if(free)h.reserve=true;else tracks=attributes(tracks.scope,tracks.unity+office.fallback,tracks.support)
 }
 const gift=termsOf(x.cards,stateOf(h,x))
 if(gift.reserve&&!h.reserve){const t=tomorrowFor(tracks,0,x.keep,x.cards,{},false);h.reserve=t.rows[2]-t.held.filter(z=>z.row===2).length>0&&!t.held.some(z=>z.id==='volunteers')}
 h.dawn=x.terms.next
 const [v,,c]=x.cards,past:Past={turn:x.turn,ids:[v.id,d.id,c.meeting?'meeting':c.id],tags:[v.tag,d.tag,c.meeting?'rest':c.tag],place:x.place,ok:x.success,cheap:v.cost<=2,reach:d.reach,met:!!x.met,crew:c.meeting?0:c.reach,links:pay(x.cards).boost,...(x.struck?{struck:true}:{})}
 h.coupon=gift.coupon;h.prep=gift.prep||undefined;h.fly=gift.fly||undefined
 // Rival Watchers cover tomorrow only.
 if(gift.guards&&x.success)h.guard=Math.max(h.guard,x.turn+1)
 h.log=[...h.log,past]
 delete h.use;delete h.borrow;delete h.peek
 return {tracks,chest}
}
/** Run tonight's visit from its saved actions and post every trade once. True while the player is still inside. */
export function visitOffice(h:HQ,book:Treasury,visits:Action[][],day:number,t:Tomorrow){
 const offers=h.deck&&(exchangeNights as readonly number[]).includes(day)?exchangeOffers(h.deck,h.office.setup.seed,day,bookings):undefined
 h.office=enter(h.office,day,book.balance,h.deck?{...t,resting:undefined,gone:goneFrom(h.deck,bookings)}:t,offers)
 for(const move of visits[visitOf(day)-1]??[]){const was=h.office;h.office=step(was,move);if(h.office===was)throw Error('Invalid office action')}
 for(const p of h.office.posts)officePost(book,day,'office-'+p.id,p.change)
 if(h.office.swapped&&h.deck)h.deck=applySwap(h.deck,h.office.swapped,day)
 if(!h.office.closed)return true
 h.booked=h.office.booking?.id;delete h.office.booking
 return false
}
/** Visits a save may hold after this many days. */
export const visitsBy=(days:number)=>Math.ceil(Math.min(days,DAYS-1)/2)
export const canPeek=(h:HQ,turn:number)=>has(h,'campaignManager')&&turn<DAYS&&h.peekWeek!==weekOf(turn)

export const stateOf=(h:HQ,x?:{turn?:number,place?:string,far?:boolean}):State=>({far:x?.far,spare:h.today?.hand[1].map(k=>cardOf(1,k)),log:h.log,turn:x?.turn,place:x?.place,unity:h.unity,support:h.support,leader:h.office.setup.role==='leader',purse:h.purse,issue:h.office.setup.role==='leader'?undefined:h.issue})
const fixes=(h:HQ,turn:number)=>has(h,'fixer')&&h.fixerWeek!==weekOf(turn)
type Facts={v:Card,d:Card,c:Card,active:boolean,turn:number,h:HQ,held:number,far:boolean,unity:number,fresh:boolean}
/** Perks that add reach: how much, and when. */
const reachPerks:[id:string,name:string,amount:number,when:(f:Facts)=>number|boolean][]=[
 ['regulars','The Regulars',office.regulars,f=>f.held>=2],
 ['phoneTree','Phone Tree',office.phones,f=>f.active&&(f.c.id==='phones'||f.c.id==='leaflet')],
 ['localPaper','Local Paper',5,f=>f.d.id==='photo'||f.d.id==='letters'],
 ['frontFoot','Front Foot',3,f=>atRival(f.v)],
 ['longRoad','The Long Road',3,f=>f.far],
 // Day 1 is a Sunday.
 ['weekend','Weekend Crowd',5,f=>f.turn%7<=1],
 ['prepared','Well Prepared',3,f=>[f.v,f.d,f.c].filter(c=>c.carried).length],
 ['prePoll','Pre-Poll Crew',3,f=>!!f.v.poll],
 ['onARoll','On a Roll',3,f=>f.h.streak>=2],
 ['happyTeam','Happy Team',4,f=>f.unity>=67],
 ['newFaces','New Faces',5,f=>f.fresh],
 ['changeOfTune','Change of Tune',3,f=>f.d.tag==='local'&&f.h.lastTag==='media'||f.d.tag==='media'&&f.h.lastTag==='local'],
 ['finalStretch','Final Stretch',3,f=>f.turn>=15],
 ['cornerStore','Corner Store',4,f=>f.v.cost<=1],
 ['counterpunch','Counterpunch',6,f=>!!f.h.struck],
 ['deepPockets','Deep Pockets',3,f=>f.h.purse>=40],
 ['grandTour','Grand Tour',4,f=>f.h.visited.length>=4]
]
export type OfficeTerms={/** Rival pressure steps a good day clears, and Memorial Hall's quiet. */calm:number,hush:boolean,/** Reach that only counts if the day works. */wins:number,/** Fortress applies here. */fort:boolean,/** Spin Doctor is ready to absorb a backfire. */spin:boolean,/** Viral Moment. */viral:boolean,/** Postal Push: early voting takes nothing. */full:boolean,/** Places that echo a good day, thanks to The Messiah or Two-Town Tour. */echo:string[],messiah:boolean,odds:number,discount:number,/** Reach from perks. */reach:number,reachNotes:Note[],freeTravel:boolean,shield:boolean,next:number,crew:boolean,notes:Note[]}
/** Prices, reach and chances for one plan. */
export function officeTerms(h:HQ,[v,d,c]:Pick3,turn:number,x:{/** What a leader already takes off this Crew card. */off:number,/** Standing where you are going, and in every other place. */held:number,others:readonly (readonly [string,number])[],/** A stop that costs stamina to reach, before anything waives it. */far:boolean,unity:number,place?:string}):OfficeTerms{
 const active=!c.meeting,crew=has(h,'volunteerNetwork')&&h.crewWeek!==weekOf(turn)&&active&&(c.cost===1||c.cost===2),notes:Note[]=[],reachNotes:Note[]=[]
 if(crew&&c.cost>x.off)notes.push(['Volunteer Network',x.off-c.cost])
 if(has(h,'partyMachine')&&active&&c.cost>=4)notes.push(['Party Machine',-1])
 if(has(h,'walkingShoes')&&d.id==='doors')notes.push(['Walking Shoes',-1])
 if(has(h,'nightOwl')&&(d.id==='night'||d.id==='callin'))notes.push(['Night Owl',-1])
 // Never more than a card still costs after everything else has come off it.
 const left=(z:Card)=>z===v?z.cost:z===d?z.cost-(has(h,'walkingShoes')&&d.id==='doors'?1:0)-(has(h,'nightOwl')&&(d.id==='night'||d.id==='callin')?1:0):crew?0:z.cost-x.off-(has(h,'partyMachine')&&active&&c.cost>=4?1:0)
 const booked=has(h,'advanceTeam')?[v,d,c].filter(z=>z.booked).reduce((n,z)=>n+Math.min(office.advance,Math.max(0,left(z))),0):0
 if(booked)notes.push(['Advance Team',-booked])
 for(const [id,name,amount,when] of reachPerks)if(has(h,id)){const n=Number(when({v,d,c,active,turn,h,held:x.held,far:x.far,unity:x.unity,fresh:!!x.place&&!h.visited.includes(x.place)}));if(n)reachNotes.push([name,bonus(h,id,amount)*n])}
 const links=pay([v,d,c]).links.filter(Boolean).length
 const own=termsOf([v,d,c],stateOf(h,{turn,place:x.place,far:x.far})),messiah=echoes(h,x.others),second=own.tours?x.others.filter(([k,n])=>n>0&&!messiah.includes(k)).slice().sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,1).map(([k])=>k):[];reachNotes.push(...own.reach);notes.push(...own.cost)
 if(h.coupon!==undefined&&(h.coupon===0?v.cost>0:active&&left(c)-booked>0&&!own.cost.length))notes.push(['Yesterday’s head start',-1])
 if(h.use?.id==='perfectMatch'&&links)reachNotes.push(['Perfect Match',office.match*links])
 if(h.use?.id==='rallyCry')reachNotes.push(['Rally Cry',office.cry])
 const wakes=h.office.perks.some(p=>p.id==='earlyRiser'&&(turn+1-p.day)%3===0)&&turn<DAYS,total=(list:Note[])=>list.reduce((n,[,v])=>n+v,0)
 return {fort:has(h,'fortress')&&x.held>=3,echo:[...messiah,...second],messiah:messiah.length>0,odds:(has(h,'friendlyPress')&&d.tag==='media'?bonus(h,'friendlyPress',office.press):0)+(has(h,'steadyHands')&&h.burned?bonus(h,'steadyHands',office.steady):0)+(h.use?.id==='rehearsal'?office.rehearsal:0)+(has(h,'fortress')&&x.held>=3?bonus(h,'fortress',office.fortress):0)-own.risk+(h.prep&&d.tag==='media'?h.office.setup.role==='leader'?6:20:0),wins:own.wins,calm:own.calm,hush:own.hush,
  discount:0-total(notes),reach:total(reachNotes),reachNotes,crew,freeTravel:h.use?.id==='bus'||!!h.fly,shield:own.shield||h.use?.id==='crisis'||has(h,'spinDoctor')&&h.spinWeek!==weekOf(turn),spin:h.use?.id!=='crisis'&&has(h,'spinDoctor')&&h.spinWeek!==weekOf(turn),viral:h.use?.id==='viral',full:h.use?.id==='postalPush',
  next:(turn<DAYS?own.next:0)+(wakes?office.riser:0)+(h.use?.id==='freshLegs'?office.legs:h.use?.id==='overtime'?-office.owed:0)+(has(h,'packedLunch')&&active&&(c.id==='volunteers'||c.id==='drivers')&&turn<DAYS?office.lunch:0)-(h.borrow??0),notes}
}
/** Deep Canvass. */
export const deepens=(h:HQ|undefined)=>h?.use?.id==='deepCanvass'
/** Spoiler Campaign: the rival's announced move finds nothing to do. */
export const spoiled=(h:HQ|undefined)=>h?.use?.id==='spoiler'
/** Hold the Line: today and the two days after. */
export const guarded=(h:HQ|undefined,turn:number)=>!!h&&(h.use?.id==='holdTheLine'||turn<=h.guard)
/** The other places that would echo today: up to three you hold, the strongest first. */
const echoes=(h:HQ,others:readonly (readonly [string,number])[])=>{
 const open=others.filter(([,n])=>n>0)
 return has(h,'messiah')&&h.behind&&open.length>=2?open.slice().sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3).map(([k])=>k):[]
}
/** A story to run tomorrow, from a debate or an exclusive. */
export const banksStory=(h:HQ,d:Card,ok:boolean,turn:number)=>turn<DAYS&&((ok||!!everyday.get(d.id)?.sure)&&!!everyday.get(d.id)?.story||has(h,'masterDebater')&&d.id==='night'&&ok||has(h,'storyFactory')&&h.media===2&&d.tag==='media'&&ok||h.use?.id==='exclusive')
type Ctx={/** Stamina the plan costs, for receipts. */spent?:number,/** The area or state of today's stop. */place?:string,national?:boolean,turn:number,/** Met the rival at their stop. */met:boolean,/** A promised hearing is kept today. */kept:boolean}
/** Unity and Support changes on each branch. */
export function officeChanges(h:HQ,cards:Pick3,x:Ctx){
 const [v,d,c]=cards,crisis=h.use?.id==='crisis',both:Change[]=[],good:Change[]=[],bad:Change[]=[]
 const add=(list:Change[],source:string,unity:number,support:number,spend=false)=>{list.push({source,name:item(source).name,unity,support,...(spend?{spend:true}:{})})}
 for(const [list,ok] of [[good,true],[bad,false]] as const)for(const e of effectsOf(cards,stateOf(h,x),ok))if(e.unity||e.support)list.push({source:'card-'+e.id,name:e.name,unity:e.unity,support:e.support})
 {const bill=owed(cards,stateOf(h,x));if(bill)both.push({source:'pledge-due',name:'Cost-of-Living Pledge',unity:0,support:bill})}
 if(has(h,'localHero')&&x.place&&!h.visited.includes(x.place))add(good,'localHero',0,bonus(h,'localHero',office.support))
 if(has(h,'personalBrand')&&x.kept)add(both,'personalBrand',office.brand,bonus(h,'personalBrand',office.support))
 if(has(h,'underdog')&&h.behind&&x.met&&atRival(v))add(good,'underdog',bonus(h,'underdog',office.underdog),0)
 const paid=pay(cards)
 if(has(h,'discipline')&&paid.links[0]&&paid.links[1])add(good,'discipline',bonus(h,'discipline',office.discipline),0)
 if(has(h,'dayOff')&&cards.some(z=>z.tag==='rest'))add(both,'dayOff',bonus(h,'dayOff',office.dayOff),0)
 if(has(h,'broadChurch')&&!c.meeting&&(d.tag==='local'&&c.tag==='media'||d.tag==='media'&&c.tag==='local'))add(good,'broadChurch',0,bonus(h,'broadChurch',office.mixed))
 if(has(h,'openDoor')&&isForum(d))add(good,'openDoor',0,bonus(h,'openDoor',office.hearing))
 if(has(h,'thickSkin'))add(bad,'thickSkin',0,bonus(h,'thickSkin',office.skin))
 if(h.use?.id==='apology')add(bad,'apology',0,office.apology)
 if(h.use?.id==='donorDinner')add(both,'donorDinner',0,-office.apology)
 if(h.use?.id==='openHouse')add(both,'openHouse',0,office.open)
 if(h.use?.id==='barbecue')add(both,'barbecue',office.barbecue,0)
 if(has(h,'masterDebater')&&d.id==='night')add(good,'masterDebater',office.debater,0)
 if(has(h,'mediaEmpire')&&d.tag==='media'&&!crisis)add(bad,'mediaEmpire',0,office.empire)
 // A leader's Media backfire normally costs 10 Confidence. The shield gives it back.
 if(crisis&&x.national&&d.tag==='media')add(bad,'crisis',0,10)
 if(h.use?.id==='intervention')add(both,'intervention',...office.trade)
 if(h.borrow)add(both,'whateverItTakes',-office.interest*h.borrow,0,true)
 return {success:[...both,...good],backfire:[...both,...bad],...(has(h,'survivor')?{floor:true}:{})}
}
const tonight={post:'Residents’ mail or a Phone Bank comes back next',crew:'Your best used Crew card comes back next',cheap:'A cheap Diary is next',order:'The stronger of your next two Crew cards is next',shuffle:'Your used cards are shuffled back in'} as const
const words=(c:Change,track='Support')=>[c.unity&&(c.unity>0?'+':'−')+Math.abs(c.unity)+' Unity',c.support&&(c.support>0?'+':'−')+Math.abs(c.support)+' '+track].filter(Boolean).join(', ')
/** One line for each purchase that changed the day, for the forecast and the report. */
export function officeReceipts(h:HQ,cards:Pick3,x:Ctx,t:OfficeTerms,ok:boolean,spare:number,/** Votes a shield saved. */saved:boolean):Receipt[]{
 const gift=termsOf(cards,stateOf(h,x)),out:Receipt[]=[],say=(mark:Receipt['mark'],id:string,text:string,name?:string)=>{out.push({mark,source:name??item(id).name,text})},[,d]=cards
 for(const c of officeChanges(h,cards,x)[ok?'success':'backfire'])if(c.source!=='crisis')say(c.unity<0&&!c.support||c.support<0&&!(c.unity>0)?'loss':'gain',c.source,words(c,x.national?'Confidence':'Support'),c.name)
 for(const e of effectsOf(cards,stateOf(h,x),ok))if(e.power&&x.turn<DAYS)out.push({mark:e.power>0?'gain':'loss',source:e.name,text:(e.power>0?'+':'−')+Math.abs(e.power)+' PP tonight'});else if(e.missed)out.push({mark:'note',source:e.name,text:'Nothing extra on a backfire'})
 if(t.wins&&ok)out.push({mark:'gain',source:'Viral Stunt',text:'It took off. +'+t.wins+' reach'})
 if(t.odds&&d.tag==='media'&&has(h,'friendlyPress'))say('note','friendlyPress',bonus(h,'friendlyPress',office.press)+' points less risk on air')
 if(has(h,'steadyHands')&&h.burned)say('note','steadyHands',bonus(h,'steadyHands',office.steady)+' points less risk after yesterday')
 if(ok&&t.messiah&&!x.national)say('gain','messiah','Echoed in '+t.echo.slice(0,gift.tours?3:undefined).join(', ')+'. The perk is finished')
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
 for(const [name,n] of t.notes)out.push({mark:'note',source:name,text:name==='Volunteer Network'?'Free Crew card, used for this week':'−'+Math.abs(n)+' stamina'})
 if(has(h,'grassroots')&&ok&&d.tag==='local'&&x.turn<DAYS)say(h.grass===2?'gain':'note','grassroots',h.grass===2?'Volunteers reserved for tomorrow, or +'+office.fallback+' Unity with no place':h.grass+1+' of 3 Local Diaries')
 if(has(h,'warChest')&&spare>0&&x.turn<DAYS)say('gain','warChest','+'+Math.min(office.chestMost,spare*office.chest)+' PP from '+spare+' spare stamina')
 if(has(h,'masterDebater')&&d.id==='night'&&ok&&x.turn<DAYS)say('gain','masterDebater','Story banked for tomorrow. The perk is finished')
 if(has(h,'penny')&&x.spent!==undefined&&x.spent<=office.cheap&&x.turn<DAYS)say('gain','penny','+'+office.penny+' PP for a cheap day')
 if(has(h,'favours')&&x.kept&&x.turn<DAYS)say('gain','favours','+'+office.favour+' PP for a promise kept')
 if(has(h,'fortress')&&t.fort)say('note','fortress',bonus(h,'fortress',office.fortress)+' points less risk here')
 if(has(h,'storyFactory')&&d.tag==='media'&&ok&&x.turn<DAYS)say(h.media===2?'gain':'note','storyFactory',h.media===2?'Story banked for tomorrow':h.media+1+' of 3 Media Diaries')
 if(has(h,'packedLunch')&&!cards[2].meeting&&(cards[2].id==='volunteers'||cards[2].id==='drivers')&&x.turn<DAYS)say('note','packedLunch','+1 stamina tomorrow')
 if(h.use?.id==='donorDinner'&&x.turn<DAYS)say('gain','donorDinner','+'+office.dinner+' PP')
 if(h.use?.id==='overtime')say('note','overtime','+'+office.over+' stamina today, −'+office.owed+' tomorrow')
 if(h.use?.id==='postalPush')say('gain','postalPush','Counts in full today')
 if(h.use?.id==='holdTheLine')say('held','holdTheLine','No Standing lost to your rival for three days')
 if(h.use?.id==='freshPack')say('note','freshPack','Your discards are shuffled back in tonight')
 if(t.spin&&!ok)say('held','spinDoctor',saved?'The backfire cost no votes. Used for this week':'Nothing to protect')
 if(h.use&&fixes(h,x.turn))say('held','fixer',item(h.use.id).name+' stays in reserve')
 if(h.use?.id==='rehearsal')say('note','rehearsal',office.rehearsal+' points less risk today')
 if(h.use?.id==='viral'&&ok)say('gain','viral','Half as many votes again')
 if(h.use?.id==='encore'&&x.turn<DAYS&&cards[2].copy)say('gain','encore',cards[2].name+' goes back on top of the pile')
 if(h.use?.id==='exclusive'&&x.turn<DAYS)say('gain','exclusive','Story banked. Tomorrow’s Media Diary gains '+numbers.story+' reach')
 if(h.use?.id==='freshLegs')say('gain','freshLegs','+'+office.legs+' stamina tomorrow, up to 15')
 if(h.use?.id==='spoiler')say('held','spoiler','Your rival’s move did nothing')
 if(h.use?.id==='emergencyTeam')say('gain','emergencyTeam','+'+office.team+' stamina today')
 if(h.use?.id==='bus')say('gain','bus','Free travel today')
 if(h.use?.id==='crisis'&&!ok)say('held','crisis',saved?'The backfire cost no votes'+(x.national&&d.tag==='media'?' or Confidence':''):'Nothing to protect')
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
