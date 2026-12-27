import {daily,DAYS} from './days.ts'
import {byCrowd,type Vote} from './voting.ts'
import {shuffled} from './trail.ts'
import {paid} from './recipes.ts'

export type Card={/** Office purchases: a second type to link with, a link with any Diary, a promised place, and a card for today only. */also?:string,endorsed?:true,booked?:true,temp?:true,/** C3: which physical card this is, and why it was given a place. */copy?:string,kept?:string,poll?:true,swap?:true,original?:string,relief?:number,meeting?:boolean,carried?:boolean,contested?:boolean,id:string,name:string,cost:number,next:number,text:string,tag:string,reach:number}
function card(id:string,name:string,cost:number,next:number,text:string,tag:string,reach:number):Card{
 return {id,name,cost,next,text,tag,reach}
}
const diary=[
 card('forum','Community Forum',4,0,'Meet locals. Keeps hearing promises.','local',18),
 card('radio','Morning Radio',3,0,'Reach commuters. Risk a gaffe.','media',16),
 card('rally','Marathon Rally',6,-2,'Big crowd. Drains tomorrow’s energy.','local',28),
 card('walk','Street Walk',2,0,'Personal contact, limited reach.','local',10),
 card('post','Social Post',1,0,'Quick exposure. Risk a backlash.','media',7),
 card('policy','Policy Launch',5,0,'Make headlines. Face scrutiny.','media',23),
 card('prep','Quiet Preparation',0,3,'Skip a public appearance.','rest',0),
 card('doors','Doorknocking',3,0,'Persuade a few streets at a time.','local',14),
 card('listen','Listening Session',2,0,'Small hearing. Keeps promises.','local',9)
]
const crews=[
 card('leaflet','Letterbox Run',1,0,'Cover a few streets cheaply.','local',5),
 card('volunteers','Volunteers',2,0,'Extra feet on the ground.','local',10),
 card('media','Media Advisers',3,0,'Shield against a bad interview.','media',9),
 card('blitz','Full Mobilisation',5,-2,'Every team out. Heavy fatigue.','local',22),
 card('off','Stand Down',0,2,'Forgo field support.','rest',0),
 card('research','Research Desk',2,0,'Prepare for tough questions.','media',7),
 card('phones','Phone Bank',3,0,'Reach households across the seat.','local',13),
 card('press','Press Delegation',4,0,'Amplify your national profile.','media',16)
]
const venues=[
 card('market','',1,0,'Shopping Strip · modest reach','local',4),
 card('home','',2,0,'Friendly Crowd · low risk','local',8),
 card('swing','',3,0,'Marginal Area · persuade undecideds','local',13),
 card('hostile','',5,0,'Hostile Turf · high risk','contest',22),
 card('hq','',0,2,'Headquarters · no public exposure','rest',0),
 card('studio','',2,0,'Local Studio · media bonus','media',7)
]
const extraDiary=[
 card('commute','Station Greetings',2,-1,'Catch the early train crowd.','local',13),
 card('callin','Talkback Calls',4,0,'Take questions live on air.','media',19),
 card('night','TV Debate',5,-2,'Go head to head on TV.','media',27),
 card('letters','Reply to Residents',1,1,'A quiet hour on local mail.','local',4),
 card('photo','Photo Opportunity',2,0,'Get into the local paper.','media',11)
]
const extraCrews=[
 card('union','Union Organisers',4,-1,'Bring in a field team.','local',20),
 card('camera','Camera Operator',2,0,'Film a campaign clip.','media',8),
 card('drivers','Volunteer Drivers',1,1,'Share the driving.','local',3),
 card('digital','Digital Team',3,-1,'Push out clips overnight.','media',14),
 card('mentors','Branch Mentors',2,0,'Coach first-time callers.','local',9)
]
const extraVenues=[
 card('platform','',2,0,'Station · pairs with Station Greetings','local',8),
 card('hall','',3,0,'Town Hall · pairs with Community Forum','local',12),
 card('tv','',4,0,'TV Studio · pairs with TV Debate','media',16),
 card('road','',3,-1,'Road Trip · cover more ground','local',16),
 card('office','',1,1,'Office · pairs with Reply to Residents','local',2)
]
// Early Voting Centres open on day 10. Election day belongs to the booths.
const poll=(id:string,cost:number,text:string,tag:string,reach:number):Card=>({...card(id,'',cost,0,text+' · counts in full',tag,reach),poll:true})
export const earlyPolls=[
 poll('prepoll',2,'Early Voting Centre','local',9),
 poll('queue',3,'Pre-Poll Queue','local',12),
 poll('prepollshop',3,'Shopping Centre Pre-Poll','media',13),
 poll('mobile',2,'Mobile Polling Team','local',7)
]
export const dayPolls=[
 poll('schoolbooth',3,'School Polling Place','local',14),
 poll('church',2,'Church Hall Booth','local',10),
 poll('sausage',4,'Democracy Sausage Stall','local',20),
 poll('showground',5,'Showground Booth','local',26)
]
const venueIds=new Set([...venues,...extraVenues,...earlyPolls,...dayPolls].map(c=>c.id))
/** Every printed card by row, for the gallery and its tests. */
export const printed:Card[][]=[[...(daily?[]:[card('rival','',4,0,'','contest',18)]),...venues,...extraVenues,...(daily?[...earlyPolls,...dayPolls]:[])],[...diary,...extraDiary],[...crews,...extraCrews]]
export type Hand=[Card[],Card[],Card[]]
export type Pick3=[Card,Card,Card]
export const isForum=(c:Card)=>c.id==='forum'||c.id==='listen'
export const nextStamina=(cards:Card[])=>Math.max(7,Math.min(15,10+cards.reduce((n,c)=>n+c.next,0)))
/** The pair these cards are paid for. The list, and which one wins, is in recipes.ts. */
export function combo(plan:Pick3){
 const {name,boost,discount}=paid(plan)??{name:'',boost:0,discount:0}
 return {name,boost,discount}
}
export const cost=(p:Pick3)=>p.reduce((n,c)=>n+c.cost,0)-combo(p).discount
export function combinations([v,d,c]:Hand){
 return v.flatMap(a=>d.flatMap(b=>c.map(x=>[a,b,x] as Pick3)))
}
export type Carry=({slot:number,card:Card}|null)[]
export type Keep=({slot:number,id:string,name:string}|null)[]
export const atRival=(c:Card)=>c.id==='rival'||!!c.contested
export function holdBlock(c:Card,turn:number){
 if(turn>=DAYS-1)return 'Final turn'
 if(c.temp)return 'Today only'
 if(c.carried)return 'Kept · use now'
 if(atRival(c))return 'Rival moves'
 if(daily&&turn===DAYS-2&&venueIds.has(c.id))return 'Election day tomorrow'
 if(turn===DAYS-2&&c.next>0)return 'Recovery ends'
 return ''
}
export function checkKeeps(hand:Hand,played:Pick3,keep:Keep|undefined,turn:number):Carry{
 if(keep===undefined)return []
 if(!Array.isArray(keep)||keep.length!==3)throw Error('Invalid keeps')
 return keep.map((ref,k)=>{
  if(ref===null)return null
  const c=hand[k][ref?.slot]
  if(!c||!Number.isInteger(ref.slot)||c.id!==ref.id||c.name!==ref.name||(played[k].original??played[k].id)===c.id||holdBlock(c,turn))throw Error('Invalid keep')
  return {slot:ref.slot,card:c}
 })
}
// A pin can fill the only Diary slot. Offer a Listening Session in its place for
// this turn. The pinned card stays available until the player commits the swap.
export function hearingSwap(hand:Hand):Hand|undefined{
 const [pinned]=hand[1]
 if(hand[1].length!==1||!pinned.carried||isForum(pinned))return undefined
 return [hand[0],[{...diary.find(c=>c.id==='listen')!,original:pinned.id,carried:true,swap:true}],hand[2]]
}
export function applySwap(hand:Hand,swap?:boolean):Hand{
 if(swap===undefined)return hand
 const result=swap===true?hearingSwap(hand):undefined
 if(!result)throw Error('Hearing swap unavailable')
 return result
}
/** Three stops: the rival is at one of them, and the calendar says how many are polling places. Types come from `ordinary` and `polling`, and places are named last. */
export function placeStops({seed,turn,redraw,vote,rival,names,fixed,ordinary,polling}:{seed:number,turn:number,redraw:number,vote:Vote,rival:string,names:readonly string[],fixed?:{slot:number,card:Card},ordinary:(rival:boolean)=>Card,polling:Card[]}):Card[]{
 const {polls,rivalPoll}=vote,slots:Card[]=new Array(3)
 const stops=[{rival:true,poll:rivalPoll},...[0,1].map(n=>({rival:false,poll:n<polls-Number(rivalPoll)}))]
 if(fixed){
  // A kept stop takes the place of one like it. If the rival turns up there, it is the rival's stop.
  const clash=fixed.card.name===rival,like=stops.findIndex(s=>!s.rival&&s.poll===!!fixed.card.poll)
  stops.splice(clash?0:like>0?like:1,1)
  slots[fixed.slot]={...fixed.card,carried:true,contested:clash}
  if(polls&&!fixed.card.poll&&!stops.some(s=>s.poll))stops.at(-1)!.poll=true
 }
 const centres=vote.names&&byCrowd(seed,'polls'+turn+'-'+redraw,vote.names.filter(n=>n!==rival&&n!==fixed?.card.name),vote.votes)
 const suburbs=[...names],free=shuffled(seed,'slots'+turn+'-'+redraw,[0,1,2].filter(j=>!slots[j]))
 // No early voting centre left to visit: the stop is an ordinary one.
 if(centres){let left=centres.length;for(const s of stops)if(s.poll&&!s.rival&&--left<0)s.poll=false}
 stops.forEach((s,n)=>{
  const c=s.poll?polling.splice(Math.max(0,s.rival?polling.findIndex(c=>c.tag!=='rest'):0),1)[0]:ordinary(s.rival)
  slots[free[n]]={...c,name:s.rival?rival:(s.poll&&centres?.shift()||suburbs.shift())!,...(s.rival?{contested:true,text:'Rival Here · '+c.text}:{})}
 })
 return slots
}
export function deal(seed:number,turn:number,locations:readonly string[],rival:string,stamina:number,previous:Card[]=[],due=false,redraw=0,length=10,carry:Carry=[],discountVolunteers=false,listen=false,[diarySlots,crewSlots]:readonly [number,number]=[3,3],vote?:Vote):Hand{
 const reduced=diarySlots<3||crewSlots<3
 const extended=length>=20
 const locationsPool=extended?venues.concat(extraVenues):venues
 const diaryPool=extended?diary.concat(extraDiary):diary
 const crewPool=extended?crews.concat(extraCrews):crews
 const final=turn===length-1
 const available=(c:Card)=>!(final&&c.next>0)&&!(c.next!==0&&previous.some(last=>last.id===c.id))
 const names=shuffled(seed,'sites'+turn+'-'+redraw,locations.filter(n=>n!==rival&&n!==carry[0]?.card.name))
 const contest=card('rival',rival,4,0,'Rival Here · disrupt or backfire','contest',18)
 const held=carry.some(Boolean)
 function venueRow(attempt:number):Card[]{
  const fixed=carry[0]
  const pick=(pool:Card[],tag:string)=>{
   const options=pool.filter(c=>available(c)&&c.id!==fixed?.card.id)
   return attempt<32?shuffled(seed,[turn,redraw,tag,attempt].join('/'),options):options.sort((a,b)=>a.cost-b.cost)
  }
  const ordinary=pick(locationsPool,'venue'),polling=pick(final?dayPolls:earlyPolls,'polling')
  return placeStops({seed,turn,redraw,vote:vote!,rival,names,fixed:fixed??undefined,polling,ordinary:met=>ordinary.splice(Math.max(0,met?ordinary.findIndex(c=>c.tag!=='rest'):0),1)[0]})
 }
 function drawHand(attempt:number):Hand{
  function row(pool:Card[],k:number,tag:string){
   const fixed=carry[k]
   const options=pool.filter(c=>available(c)&&c.id!==fixed?.card.id)
   const draw=attempt<32?shuffled(seed,[turn,redraw,tag,attempt].join('/'),options):options.sort((a,b)=>a.cost-b.cost)
   const slots:Card[]=new Array([3,diarySlots,crewSlots][k])
   if(k===0)slots[0]=contest
   if(fixed){
    // The rival always occupies pin 1. A collision retains the venue's native combo and price.
    const clash=k===0&&fixed.card.name===rival
    slots[clash?0:Math.min(fixed.slot,slots.length-1)]={...fixed.card,carried:true,contested:clash}
   }
   let index=0
   for(let j=0;j<slots.length;j++)if(!slots[j]){
    slots[j]=k===0?{...draw[index],name:names[index]}:draw[index]
    index++
   }
   // Hearings take the last fresh slot. A pin filling the row relies on hearingSwap.
   const replace=slots.map(c=>!!c.carried).lastIndexOf(false)
   if(k===1&&replace>=0&&listen&&!slots.some(c=>c.id==='listen')){
    slots[replace]=diary.find(c=>c.id==='listen')!
   }
   if(k===1&&replace>=0&&due&&!slots.some(isForum)){
    slots[replace]=attempt<32?diary[0]:diary.find(c=>c.id==='listen')!
   }
   return slots
  }
  return [vote?venueRow(attempt):row(locationsPool,0,'venue'),row(diaryPool,1,'diary'),row(crewPool,2,'crew')]
 }
 function affordable(h:Hand){
  // Price reduced hands without combos or crew discounts so a Team Meeting
  // or hearing swap cannot remove the only affordable plan.
  const swap=hearingSwap(h)
  return combinations(h).concat(swap?combinations(swap):[]).filter(p=>reduced?
   p.reduce((total,c)=>total+c.cost,0)<=stamina:
   cost(p)-Number(held&&discountVolunteers&&p[2].id==='volunteers')<=stamina)
 }
 function playable(h:Hand,wanted=3){
  const valid=affordable(h)
  return valid.length>=wanted&&(!listen||valid.some(p=>p[1].id==='listen'))&&(!due||valid.some(p=>isForum(p[1])))
 }
 // One Diary and one Crew leave only three trios. Ask for two affordable ones.
 const wanted=Math.min(3,diarySlots*crewSlots+1)
 for(let attempt=0;attempt<32;attempt++){
  const h=drawHand(attempt)
  if(playable(h,wanted))return h
 }
 if(reduced){
  const h=drawHand(32)
  // A carried crew can occupy the whole row. Apply the smallest price
  // reduction that leaves one plan after trying the cheapest fresh cards.
  const forced=h[2].find(c=>c.carried)
  while(!playable(h,1)&&forced&&forced.cost>0){
   forced.cost--
   forced.relief=(forced.relief??0)+1
  }
  return h
 }
 if(held||listen||vote)return drawHand(32)
 return [[contest,...venues.slice(0,2).map((c,i)=>({...c,name:names[i]}))],
  [diary[0],diary[3],diary[4]],crews.slice(0,3)]
}

// A replacement is tied to the original deal. Changing the selected slot
// cannot fish for a different card. Save the original ID for replay.
export function replacement(hand:Hand,action:string,turn:number,seed:number,previous:Card[]){
 const pool=action==='relief'?crews.concat(extraCrews):diary
 const row=action==='relief'?2:1
 const options=pool.filter(c=>!hand[row].some(x=>x.id===c.id)&&
  (action==='relief'?!(turn===DAYS&&c.next>0)&&!(c.next&&previous[2]?.id===c.id):c.id===(action==='host'?'listen':'forum')))
 return shuffled(seed,'reserve-'+turn,options)[0] as Card|undefined
}
export function replaceSelected(hand:Hand,row:number,index:number,card?:Card):Hand{
 const prior=hand[row][index]
 if(!card||!prior||prior.carried)return hand
 const result:Hand=[...hand]
 result[row]=hand[row].map((c,i)=>i===index?{...card,original:c.id}:c)
 return result
}
/** The stop that gives way when another place is put in the hand: the last fresh one the rival is not at. */
export const spareStop=(stops:readonly Card[],poll?:boolean)=>{
 const open=stops.flatMap((c,j)=>c.carried||atRival(c)?[]:[j])
 return open.filter(j=>poll!==undefined&&!!stops[j].poll===poll).at(-1)??open.at(-1)??stops.length-1
}
export const dealtId=(card:Card)=>card.original??card.id
