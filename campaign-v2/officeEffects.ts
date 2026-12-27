// HQ2: what office purchases do in a local campaign. The forecast and the result both call these, so they always agree.
import {areaOf} from './areas.ts'
import type {Attributes} from './attributes.ts'
import type {Change} from './campaignEffects.ts'
import {DAYS} from './days.ts'
import {atRival,isForum,printed,type Card,type Hand,type Keep,type Pick3} from './hand.ts'
import type {Receipt} from './newRules.ts'
import type {Note} from './planNotes.ts'
import {enter,item,type Office,type Tomorrow} from './office.ts'
import {bookings} from './officeStock.ts'
import type {Sites} from './places.ts'
import {shuffled} from './trail.ts'

export const office={support:5,press:5,riser:2,volunteers:3,fallback:2,brand:-2,underdog:6,chest:2,chestMost:6,debater:8,loan:3,interest:5,empire:-10,team:2,trade:[20,-10]} as const
/** An Advantage played today. Some act on one card. */
export type Use={id:string,uid:number,row?:1|2,card?:string}
export type HQ={office:Office,/** Good Local Diaries since the last reserved Volunteers. */grass:number,/** Last campaign week with a free Crew, and with a look ahead. */crewWeek:number,peekWeek:number,
 /** Cards promised to today's hand. */booked?:string,reserve?:boolean,/** Started the day behind. */behind:boolean,use?:Use,borrow?:number,peek?:boolean}
export const newHQ=(s:Office):HQ=>({office:s,grass:0,crewWeek:-1,peekWeek:-1,behind:false})
export const weekOf=(turn:number)=>Math.floor((turn-1)/7)
export const has=(h:HQ,id:string)=>h.office.perks.some(p=>p.id===id)
/** These change what you can see or draw, so they are spent on the spot. */
export const instant=(id:string)=>id==='lateChange'||id==='internalPolling'||id==='extraShift'

const flag=(row:Card[],f:(c:Card)=>Card)=>row.map(f)
/** A pinned card goes to tomorrow as it was printed. */
export const plainCard=({also,endorsed,booked,temp,...c}:Card):Card=>c
/** Cards a day can still draw: not in the hand, and not resting after yesterday. */
function pool(row:1|2,hand:Card[],previous:Card[],final:boolean){
 return printed[row].filter(c=>!hand.some(x=>(x.original??x.id)===c.id)&&!(final&&c.next>0)&&!(c.next!==0&&previous.some(p=>p.id===c.id)))
}
const nextCard=(row:1|2,hand:Card[],previous:Card[],seed:number,turn:number)=>shuffled(seed,'office-draw-'+turn+'-'+row,pool(row,hand,previous,turn===DAYS))[0]
type Day={seed:number,turn:number,previous:Card[],/** A hearing or forum is due today. */due:boolean,/** Low Support guarantees a Listening Session. */low:boolean,redraw:boolean}
const keepsItsPlace=(c:Card,d:Day)=>!!c.carried||!!c.booked||!!c.swap||d.due&&isForum(c)||d.low&&c.id==='listen'
export function officeHand(drawn:Hand,h:HQ,d:Day):Hand{
 const hand=drawn.map(r=>r.slice()) as Hand
 // A redraw gives the booking up. The screen says so first.
 if(!d.redraw)for(const id of [h.booked,h.reserve?'volunteers':undefined]){
  if(!id)continue
  const k=printed[1].some(c=>c.id===id)?1:2,at=hand[k].findIndex(c=>c.id===id)
  if(at>=0){hand[k][at]={...hand[k][at],booked:true};continue}
  let j=hand[k].length-1;while(j>=0&&keepsItsPlace(hand[k][j],d))j--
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
 if(has(h,'mediaEmpire'))hand[1]=flag(hand[1],c=>c.tag==='media'?{...c,also:'local'}:c)
 if(u?.id==='endorsement')hand[2]=flag(hand[2],c=>({...c,endorsed:true}))
 return hand
}
/** Why an Advantage can't be played now. Empty when it can. */
export function useBlock(h:HQ,id:string,x:{turn:number,hand:Hand,tracks:Attributes,card?:Card,due:boolean,low:boolean}){
 if(h.use)return 'One Advantage a day'
 if(id==='extraShift'&&x.hand[2].length>=3)return 'Your Crew row is already full'
 if(id==='internalPolling'&&x.turn>=DAYS)return 'No hand tomorrow'
 if(id==='intervention'&&x.tracks.support<=10)return 'Needs at least 11% Support'
 if(id==='lateChange'){if(!x.card)return 'Choose a Diary or Crew card first';if(keepsItsPlace(x.card,{due:x.due,low:x.low} as Day))return x.card.name+' is protected'}
 return ''
}
/** The most you can borrow today with Whatever It Takes. */
export const loanLimit=(h:HQ,tracks:Attributes,turn:number)=>has(h,'whateverItTakes')&&turn<DAYS?Math.min(office.loan,Math.max(0,Math.floor((tracks.unity-1)/office.interest))):0
export const canPeek=(h:HQ,turn:number)=>has(h,'campaignManager')&&turn<DAYS&&h.peekWeek!==weekOf(turn)

export type OfficeTerms={odds:number,discount:number,freeTravel:boolean,shield:boolean,next:number,crew:boolean,notes:Note[]}
/** Prices and chances for one plan. */
export function officeTerms(h:HQ,[,d,c]:Pick3,turn:number,/** What a leader already takes off this Crew card. */off:number):OfficeTerms{
 const crew=has(h,'volunteerNetwork')&&h.crewWeek!==weekOf(turn)&&!c.meeting&&(c.cost===1||c.cost===2),discount=crew?c.cost-off:0
 const wakes=h.office.perks.some(p=>p.id==='earlyRiser'&&(turn+1-p.day)%3===0)&&turn<DAYS
 return {odds:has(h,'friendlyPress')&&d.tag==='media'?office.press:0,discount,crew,freeTravel:h.use?.id==='bus',shield:h.use?.id==='crisis',
  next:(wakes?office.riser:0)-(h.borrow??0),notes:discount?[['Volunteer Network',-discount]]:[]}
}
type Ctx={sites?:Sites,visited:readonly string[],turn:number,/** Met the rival at their stop. */met:boolean,/** A promised hearing is kept today. */kept:boolean}
/** Unity and Support changes on each branch. */
export function officeChanges(h:HQ,cards:Pick3,x:Ctx){
 const [v,d]=cards,both:Change[]=[],good:Change[]=[],bad:Change[]=[]
 const add=(list:Change[],source:string,unity:number,support:number,spend=false)=>{list.push({source,name:item(source).name,unity,support,...(spend?{spend:true}:{})})}
 const here=areaOf(x.sites?.seat,v.name)?.name
 if(has(h,'localHero')&&here&&!x.visited.some(n=>areaOf(x.sites?.seat,n)?.name===here))add(good,'localHero',0,office.support)
 if(has(h,'personalBrand')&&x.kept)add(both,'personalBrand',office.brand,office.support)
 if(has(h,'underdog')&&h.behind&&x.met&&atRival(v))add(good,'underdog',office.underdog,0)
 if(has(h,'masterDebater')&&d.id==='night')add(good,'masterDebater',office.debater,0)
 if(has(h,'mediaEmpire')&&d.tag==='media'&&h.use?.id!=='crisis')add(bad,'mediaEmpire',0,office.empire)
 if(h.use?.id==='intervention')add(both,'intervention',...office.trade)
 if(h.borrow)add(both,'whateverItTakes',-office.interest*h.borrow,0,true)
 return {success:[...both,...good],backfire:[...both,...bad]}
}
const words=(c:Change)=>[c.unity&&(c.unity>0?'+':'−')+Math.abs(c.unity)+' Unity',c.support&&(c.support>0?'+':'−')+Math.abs(c.support)+' Support'].filter(Boolean).join(', ')
/** One line for each purchase that changed the day, for the forecast and the report. */
export function officeReceipts(h:HQ,cards:Pick3,x:Ctx,t:OfficeTerms,ok:boolean,spare:number,/** Votes a shield saved. */saved:boolean):Receipt[]{
 const out:Receipt[]=[],say=(mark:Receipt['mark'],id:string,text:string)=>{out.push({mark,source:item(id).name,text})},[,d]=cards
 for(const c of officeChanges(h,cards,x)[ok?'success':'backfire'])say(c.unity<0&&!c.support||c.support<0&&!(c.unity>0)?'loss':'gain',c.source,words(c))
 if(t.odds)say('note','friendlyPress',office.press+' points less risk on air')
 if(t.discount)say('gain','volunteerNetwork','Free Crew card, used for this week')
 if(has(h,'grassroots')&&ok&&d.tag==='local'&&x.turn<DAYS)say(h.grass===2?'gain':'note','grassroots',h.grass===2?'Volunteers reserved for tomorrow, or +'+office.fallback+' Unity with no place':h.grass+1+' of 3 Local Diaries')
 if(has(h,'warChest')&&spare>0&&x.turn<DAYS)say('gain','warChest','+'+Math.min(office.chestMost,spare*office.chest)+' PP from '+spare+' spare stamina')
 if(has(h,'masterDebater')&&d.id==='night'&&ok&&x.turn<DAYS)say('gain','masterDebater','Story banked for tomorrow. The perk is finished')
 if(h.use?.id==='emergencyTeam')say('gain','emergencyTeam','+'+office.team+' stamina today')
 if(h.use?.id==='bus')say('gain','bus','Free travel today')
 if(h.use?.id==='crisis'&&!ok)say('held','crisis',saved?'The backfire cost no votes':'Nothing to protect')
 return out
}

/** What tomorrow's hand can hold, once today is settled. The office checks every Booking against it. */
export function tomorrowFor(tracks:Attributes,slots:readonly [number,number],stamina:number,keep:Keep|undefined,played:Pick3,h:{reserve?:boolean},x:{due:boolean,low:boolean}):Tomorrow{
 const held:Tomorrow['held']=[]
 for(const [row,k] of (keep??[]).entries())if(k)held.push({row,id:k.id,name:k.name||printed[row].find(c=>c.id===k.id)!.name,cost:0,why:'Pinned'})
 const has=(row:number,f:(id:string)=>boolean)=>held.some(z=>z.row===row&&f(z.id)),room=(row:number)=>[3,...slots][row]-held.filter(z=>z.row===row).length
 if(x.due&&!has(1,id=>id==='forum'||id==='listen')&&room(1)>0)held.push({row:1,id:'forum',name:'A hearing',cost:0,why:'Due tomorrow'})
 if(x.low&&!has(1,id=>id==='listen')&&room(1)>0)held.push({row:1,id:'listen',name:'Listening Session',cost:0,why:'Low Support'})
 if(h.reserve)held.push({row:2,id:'volunteers',name:'Volunteers',cost:0,why:'Reserved'})
 // Cards that change stamina rest for a day, so they can't be booked the day after.
 return {rows:[3,...slots],held,stamina,resting:bookings.filter(b=>played.some(c=>c.id===b.id&&c.next!==0)).map(b=>b.id)}
}
export const openOffice=(h:HQ,day:number,pp:number,t:Tomorrow)=>enter(h.office,day,pp,t)
/** The first natural cards of tomorrow's rows if this plan is played. Pins, hearings and bookings can still change them. */
export function lookAhead(seed:number,turn:number,played:Pick3,keep:Keep,n:number){
 const rest=(row:1|2)=>shuffled(seed,[turn,0,row===1?'diary':'crew',0].join('/'),printed[row].filter(c=>!(turn===DAYS-1&&c.next>0)&&!(c.next!==0&&played.some(p=>p.id===c.id))&&c.id!==keep[row]?.id)).slice(0,n).map(c=>c.name)
 return {diary:rest(1),crew:rest(2)}
}
