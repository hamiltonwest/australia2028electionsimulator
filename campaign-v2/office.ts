// HQ1: the campaign office between turns. Calendar, stock, trades and ledger, with no effect on any campaign.
// A run is a setup and a list of actions. Replaying them gives the same office, so a reload can never charge or pay twice.
import {roll} from './trail.ts'
import type {Swap} from './deck.ts'
import {advantages,bookings,catalogue,categoryName,perks,shopPrice,upgradePrice,type Category,type Item,type Kind,type Tier} from './officeStock.ts'

export const LAST=21,CAP=100,OPENING=40,INCOME=10,PERK_LIMIT=5,RESERVES=2,refreshPrices=[shopPrice(10),shopPrice(15)] as const
export const officeOpen=(day:number)=>day%2===1&&day<LAST
export const visitOf=(day:number)=>(day+1)/2
const tierWeights=(day:number):Record<Tier,number>=>day<=7?{common:55,uncommon:28,rare:13,legendary:4}:day<=14?{common:42,uncommon:32,rare:18,legendary:8}:{common:30,uncommon:32,rare:24,legendary:14}
const lower:Record<Kind,number>={booking:40,advantage:40,perk:20}

/** `lifetime` counts every purchase towards five. `active` counts only perks you still hold. The brief tests both. */
export type Variant='lifetime'|'active'
export type Role='candidate'|'leader'
export type Tomorrow={/** Cards tomorrow's rows can hold. */rows:[number,number,number],/** Pinned or promised cards already taking a place. */held:{row:number,id:string,name:string,cost:number,why:string}[],stamina:number,/** Bookings that must rest tomorrow. */resting?:string[],/** Bookings with no copy left in the draw pile. */gone?:string[]}
export type Offer={id:string,kind:Kind,price:number}
export type Slot=Offer|{sold:string}|{none:string}
export type Owned={uid:number,id:string,paid:number,day:number,level?:1|2|3}
export const levelOf=(o:Owned):1|2|3=>o.level??1
export const effectiveLevel=(perks:Owned[],o:Owned):1|2|3=>o.id!=='kingmaker'&&perks.some(p=>p.id==='kingmaker'&&levelOf(p)>=3)?Math.min(3,levelOf(o)+1) as 1|2|3:levelOf(o)
export const perkLevel=(perks:Owned[],id:string):0|1|2|3=>{const p=perks.find(x=>x.id===id);return p?effectiveLevel(perks,p):0}
export type Post={id:string,day:number,source:string,change:number,balance:number,overflow:number}
export type Setup={seed:number,role:Role,variant:Variant,day?:number,pp?:number,owned?:{id:string,paid:number,level?:1|2|3}[],bought?:string[],stock?:Offer[],tomorrow?:Tomorrow}
type Core={pp:number,stock:Slot[],refreshes:number,bought:string[],perks:Owned[],reserves:Owned[],booking?:Owned,booking2?:Owned,visitBuys:string[],posts:Post[],uid:number}
export type Office=Core&{setup:Setup,/** Inside a campaign: perks work, and the campaign keeps the calendar and the power. */live?:true,closed?:boolean,tomorrow?:Tomorrow,/** C3: three swaps to choose from before tonight's offers are drawn. */exchange?:Swap[],/** The swap taken tonight. */swapped?:Swap,revision:number,day:number,seen:string[],usedDay:number,debt:number,/** Week when Double-Booked Lv3 free booking was used. */freeBookWeek?:number,/** The state before the latest trade. */before?:Core&{label:string},delivered?:{id:string,day:number},delivered2?:{id:string,day:number},over:boolean}
export type Action={at:number}&({type:'buy',slot:number}|{type:'sell',uid:number,discard?:true}|{type:'upgrade',uid:number}|{type:'undo'}|{type:'refresh'}|{type:'exchange',/** −1 keeps the deck. */pick:number}|{type:'next',deal?:number}|{type:'use',uid:number})
type Move=Action extends infer A?A extends Action?Omit<A,'at'>:never:never

export const plainDay:Tomorrow={rows:[3,2,2],held:[],stamina:10}
export const tomorrowOf=(s:Office)=>s.tomorrow??s.setup.tomorrow??plainDay
export const item=(id:string)=>catalogue.get(id)!
const offer=(x:Item,price=x.price):Offer=>({id:x.id,kind:x.kind,price})
export const purchases=(s:Office)=>s.setup.variant==='lifetime'?s.bought.length:s.perks.length
export const ppCap=(s:Office)=>s.perks.some(p=>p.id==='blankCheque')?150:CAP
export const reserveCap=(s:Office)=>perkLevel(s.perks,'fixer')>=3?3:RESERVES
export const refund=(o:{id?:string,paid:number},s?:Office)=>s&&o.id&&item(o.id).kind==='perk'&&s.perks.some(p=>p.id==='kingmaker')?o.paid:Math.floor(o.paid/2)
export const bookingsOf=(s:Office)=>[s.booking,s.booking2].filter((b):b is Owned=>!!b)
const weekOf=(day:number)=>Math.floor((day-1)/7)

/** Why tomorrow cannot take this card. Empty when it can. */
export function bookingBlock(t:Tomorrow,id:string,bypass=false){
 const x=item(id),row=x.row!,name=['Venue','Diary','Crew'][row],held=t.held.filter(h=>h.row===row)
 if(t.held.some(h=>h.id===id))return x.name+' is already in tomorrow’s hand'
 if(!bypass&&t.resting?.includes(id))return x.name+' needs a rest tomorrow'
 if(t.gone?.includes(id))return 'None left in the draw pile'
 if(!bypass&&held.length>=t.rows[row])return 'Every '+name+' place tomorrow is taken'
 return ''
}
export const perkCap=(s:Office)=>perkLevel(s.perks,'factionalPact')>=2?PERK_LIMIT+1:PERK_LIMIT
export const categoryFull=(s:Office,cat?:Category)=>{
 if(!cat)return false
 const cap=s.perks.some(p=>p.id==='factionalPact')?2:1
 return s.perks.filter(p=>item(p.id).category===cat).length>=cap
}
/** Why this offer cannot be bought right now. Empty when it can. */
export function buyBlock(s:Office,o:Slot|undefined){
 if(!o||!('id' in o))return 'Nothing here to buy'
 const cap=perkCap(s)
 if(o.kind==='perk'&&purchases(s)>=cap)return s.setup.variant==='lifetime'?cap+' perks purchased. That is the limit for a campaign':cap+' perks held. Sell one first'
 if(o.kind==='perk'&&categoryFull(s,item(o.id).category))return 'Already holding a '+categoryName[item(o.id).category!]+' perk'
 if(o.kind==='advantage'&&s.reserves.length>=reserveCap(s))return reserveCap(s)+' reserve places are full'
 if(o.kind==='booking'){
  const dbl=s.perks.some(p=>p.id==='doubleBooked'),row=item(o.id).row
  if(!dbl&&s.booking)return 'You already have a booking for tomorrow'
  if(dbl&&bookingsOf(s).some(b=>item(b.id).row===row))return 'Already booked a '+['Venue','Diary','Crew'][row!]+' card for tomorrow'
  const why=bookingBlock(tomorrowOf(s),o.id,perkLevel(s.perks,'advanceTeam')>=3);if(why)return why
 }
 return s.pp<o.price?'Needs '+(o.price-s.pp)+' more PP':''
}
export function upgradeBlock(s:Office,uid:number){
 if(!officeOpen(s.day)||s.over)return 'The office is closed'
 const x=s.perks.find(p=>p.uid===uid)
 if(!x)return 'Not yours to upgrade'
 const lv=levelOf(x)
 if(lv>=3)return 'Already at Level 3'
 const cost=upgradePrice(item(x.id),lv)
 return s.pp<cost?'Needs '+(cost-s.pp)+' more PP':''
}
export function sellBlock(s:Office,uid:number){
 const x=[...s.perks,...s.reserves].find(p=>p.uid===uid)
 if(!x)return 'Not yours to sell'
 const over=s.pp+refund(x,s)-ppCap(s)
 return over>0?'Power is capped at '+ppCap(s)+'. Spend '+over+' PP first':''
}
/** Blank Cheque makes refreshes free; Penny Pincher Lv3 takes 5 off the first refresh. */
export const refreshPrice=(s:Office)=>s.perks.some(p=>p.id==='blankCheque')?0:refreshPrices[s.refreshes]-(!s.refreshes&&perkLevel(s.perks,'penny')>=3?5:0)
const canBookMore=(s:Office)=>{
 const dbl=s.perks.some(p=>p.id==='doubleBooked'),taken=bookingsOf(s).map(b=>item(b.id).row),bypass=perkLevel(s.perks,'advanceTeam')>=3
 if(!dbl&&s.booking)return false
 return bookings.some(b=>!taken.includes(b.row)&&!bookingBlock(tomorrowOf(s),b.id,bypass))
}
const kindsLeft=(s:Office):Kind[]=>[...(purchases(s)<perkCap(s)?['perk' as const]:[]),...(s.reserves.length<reserveCap(s)?['advantage' as const]:[]),...(canBookMore(s)?['booking' as const]:[])]
export function refreshBlock(s:Office){
 if(!officeOpen(s.day)||s.over)return 'The office is closed'
 if(s.refreshes>=refreshPrices.length)return 'No refreshes left tonight'
 if(!kindsLeft(s).length)return 'Nothing new could be bought'
 const need=refreshPrice(s)-s.pp
 return need>0?'Needs '+need+' more PP':''
}

function weighted<T extends string>(from:[T,number][],r:number):T{
 let at=r*from.reduce((n,[,w])=>n+w,0)
 for(const [x,w] of from){at-=w;if(at<0)return x}
 return from.at(-1)![0]
}
const offerPrice=(s:Office,x:Item)=>{
 if(x.kind==='booking'&&perkLevel(s.perks,'doubleBooked')>=3&&s.freeBookWeek!==weekOf(s.day))return 0
 let p=x.price
 if(x.kind==='booking'&&s.perks.some(k=>k.id==='penny'))p=Math.max(5,p-5)
 if(x.kind==='advantage'&&(perkLevel(s.perks,'fixer')>=2||perkLevel(s.perks,'memberDrive')>=3))p=Math.max(5,p-5)
 if(perkLevel(s.perks,'blankCheque')>=3)p=Math.max(5,5*Math.floor((p*.75)/5))
 return p
}
/** Four offers for this visit and refresh. Each place has its own stream, so nothing else in the game can shift it. */
export function stockFor(s:Office):{stock:Slot[],seen:string[]}{
 const seen=[...s.seen],out:Slot[]=[],here=new Set<string>(s.visitBuys),{seed}=s.setup,bypass=perkLevel(s.perks,'advanceTeam')>=3
 const draw=(k:number,part:string)=>roll(seed,'office-'+visitOf(s.day)+'-'+s.refreshes+'-'+k+'-'+part,0)
 const pickFrom=(pool:Item[],k:number)=>{
  const fresh=pool.filter(x=>!seen.includes(x.id)),from=fresh.length?fresh:pool
  return from[Math.floor(draw(k,'card')*from.length)]
 }
 // At the limit the upper places still show perks, so the limit is explained rather than hidden.
 const legal=(kind:Kind)=>(kind==='perk'?perks.filter(x=>!s.bought.includes(x.id)&&s.day<=(x.until??LAST)&&(s.perks.length>=perkCap(s)||!categoryFull(s,x.category))):
  kind==='advantage'?advantages.filter(x=>!s.reserves.some(r=>r.id===x.id)):bookings.filter(x=>!bookingBlock(tomorrowOf(s),x.id,bypass))).filter(x=>!here.has(x.id))
 const weights=tierWeights(s.day)
 const place=(kind:Kind,k:number,most=Infinity)=>{
  let pool=legal(kind).filter(x=>x.price<=most)
  if(!pool.length)return false
  if(kind==='perk'){
   const have=(Object.keys(weights) as Tier[]).filter(t=>pool.some(x=>x.tier===t)),tier=weighted(have.map(t=>[t,weights[t]]),draw(k,'tier'))
   pool=pool.filter(x=>x.tier===tier)
  }
  const x=pickFrom(pool,k);out[k]=offer(x,offerPrice(s,x));here.add(x.id);seen.push(x.id);return true
 }
 // On the first evening one of the two upper perks is always affordable.
 for(const k of [0,1])if(!place('perk',k,k===0&&s.day===1&&!s.refreshes?s.pp:Infinity))out[k]={none:'No perks left to offer'}
 // Saves replay purchases by slot. Keep the original lower-slot mix after five purchases.
 // The two upper slots always offer replacement perks.
 const open=kindsLeft(s).filter(kind=>kind!=="perk"||!s.live||s.bought.length<perkCap(s))
 for(const k of [2,3]){
  const can=(Object.keys(lower) as Kind[]).filter(kind=>open.includes(kind)&&legal(kind).length)
  if(!can.length||!place(weighted(can.map(c=>[c,lower[c]]),draw(k,'kind')),k))out[k]={none:'Nothing you could use tonight'}
 }
 return {stock:out,seen}
}

const core=(s:Office):Core=>structuredClone({pp:s.pp,stock:s.stock,refreshes:s.refreshes,bought:s.bought,perks:s.perks,reserves:s.reserves,booking:s.booking,booking2:s.booking2,visitBuys:s.visitBuys,posts:s.posts,uid:s.uid})
function post(s:Office,source:string,amount:number){
 if(!Number.isInteger(amount)||s.pp+amount<0)throw Error('Invalid PP posting')
 const balance=Math.min(ppCap(s),s.pp+amount),change=balance-s.pp
 s.posts.push({id:s.day+'-'+s.posts.length,day:s.day,source,change,balance,overflow:amount-change});s.pp=balance
}
const openDesk=(s:Office)=>{s.refreshes=0;s.visitBuys=[];const next=stockFor(s);s.stock=next.stock;s.seen=next.seen}

const blank=(setup:Setup):Office=>({setup,revision:0,day:setup.day??1,pp:0,stock:[],refreshes:0,bought:[...(setup.bought??[])],perks:[],reserves:[],visitBuys:[],posts:[],uid:0,seen:[],usedDay:0,debt:0,over:false})
/** Simulations only: perks a campaign starts with, to measure what each is worth. Always empty in the game. */
export const trial={perks:[] as string[]}
/** An office with its doors still shut, for a campaign to open on each visit. */
export const campaignOffice=(seed:number,role:Role):Office=>({...blank({seed,role,variant:'active'}),live:true,closed:true,...(trial.perks.length?{perks:trial.perks.map((id,n)=>({uid:900+n,id,paid:0,day:0}))}:{})})
/** Open the doors for one evening of a campaign. */
export function enter(old:Office,day:number,pp:number,tomorrow:Tomorrow,exchange?:Swap[]):Office{
 const s=structuredClone(old);s.day=day;s.pp=pp;s.tomorrow=tomorrow;s.posts=[];s.closed=false;delete s.before;delete s.booking;delete s.booking2;delete s.exchange;delete s.swapped
 if(perkLevel(s.perks,'blankCheque')>=2)post(s,'Blank Cheque',8)
 // The exchange is settled first, so nobody can choose it with the shop in view.
 if(exchange?.length){s.exchange=exchange;s.stock=[];s.refreshes=0;s.visitBuys=[]}else openDesk(s)
 return s
}
export function begin(setup:Setup):Office{
 const s=blank(setup)
 for(const o of setup.owned??[]){
  const x=item(o.id),mine={uid:++s.uid,id:o.id,paid:o.paid,day:0,...(o.level?{level:o.level}:{})}
  if(x.kind==='perk'){s.perks.push(mine);if(!s.bought.includes(o.id))s.bought.push(o.id)}else s.reserves.push(mine)
 }
 post(s,'Opening balance',setup.pp??OPENING)
 if(!officeOpen(s.day))throw Error('A test starts on an office evening')
 if(setup.stock){s.stock=structuredClone(setup.stock);s.seen=setup.stock.map(o=>o.id)}else openDesk(s)
 return s
}

/** One settled step. A stale or repeated request, made against an older revision, changes nothing. */
export function step(old:Office,a:Action):Office{
 if(a.at!==old.revision||old.over||old.closed)return old
 const s=structuredClone(old);s.revision++
 const evening=officeOpen(s.day)
 if(a.type==='exchange'){
  const swap=s.exchange?.[a.pick];if(!s.exchange||!Number.isInteger(a.pick)||a.pick<-1||a.pick>=0&&!swap)throw Error('No such exchange')
  if(swap){s.swapped=swap;s.tomorrow={...s.tomorrow!,gone:swap.gone}}
  delete s.exchange;openDesk(s);return s
 }
 if(s.exchange&&a.type!=='next')throw Error('Choose an exchange or keep your deck')
 if(a.type==='buy'){
  const o=s.stock[a.slot],why=!evening?'The office is closed':buyBlock(s,o)
  if(why||!o||!('id' in o))throw Error(why)
  s.before={...core(s),label:'Buy '+item(o.id).name}
  const startLv=o.kind==='perk'&&perkLevel(s.perks,'kingmaker')>=2?2 as const:1 as const
  const mine={uid:++s.uid,id:o.id,paid:o.price,day:s.day,...(o.kind==='perk'?{level:startLv}:{})}
  if(o.kind==='perk'){s.perks.push(mine);s.bought.push(o.id)}
  else if(o.kind==='advantage')s.reserves.push(mine)
  else{
   if(!s.booking)s.booking=mine;else s.booking2=mine
   if(o.price===0&&perkLevel(s.perks,'doubleBooked')>=3)s.freeBookWeek=weekOf(s.day)
  }
  s.visitBuys.push(o.id);s.stock[a.slot]={sold:o.id};post(s,'Buy '+item(o.id).name,-o.price)
 }else if(a.type==='upgrade'){
  const why=upgradeBlock(s,a.uid),mine=s.perks.find(p=>p.uid===a.uid)
  if(why||!mine)throw Error(why)
  const x=item(mine.id),lv=levelOf(mine),cost=upgradePrice(x,lv)
  s.before={...core(s),label:'Upgrade '+x.name}
  mine.level=(lv+1) as 2|3;mine.paid+=cost;post(s,'Upgrade '+x.name+' to Lv '+mine.level,-cost)
 }else if(a.type==='sell'){
  const x=[...s.perks,...s.reserves].find(p=>p.uid===a.uid),why=!evening?'The office is closed':sellBlock(s,a.uid)
  if(why||!x)throw Error(why)
  const back=refund(x,s)
  if(!back&&!a.discard)throw Error('Confirm the discard')
  s.before={...core(s),label:'Sell '+item(x.id).name}
  s.perks=s.perks.filter(p=>p.uid!==x.uid);s.reserves=s.reserves.filter(p=>p.uid!==x.uid);post(s,'Sell '+item(x.id).name,back)
 }else if(a.type==='undo'){
  if(!s.before)throw Error('Nothing to undo')
  const {label,...was}=s.before;Object.assign(s,was);if(!was.booking)delete s.booking;if(!was.booking2)delete s.booking2;delete s.before
 }else if(a.type==='refresh'){
  const why=refreshBlock(s);if(why)throw Error(why)
  post(s,'Refresh',-refreshPrice(s));s.refreshes++;delete s.before
  const next=stockFor(s);s.stock=next.stock;s.seen=next.seen
 }else if(a.type==='use'){
  if(s.live||evening||s.day===LAST&&s.over)throw Error('Advantages are played during the day')
  if(s.usedDay===s.day)throw Error('One Advantage a day')
  if(!s.reserves.some(r=>r.uid===a.uid))throw Error('Not in reserve')
  s.reserves=s.reserves.filter(r=>r.uid!==a.uid);s.usedDay=s.day
 }else if(s.live){s.closed=true;delete s.before;delete s.exchange
 }else{
  if(a.deal){if(s.day!==8||!deals.some(x=>x.cost===a.deal)||a.deal>s.pp)throw Error('Invalid deal');s.debt=a.deal}
  delete s.before
  if(s.day===LAST){s.over=true;return s}
  s.day++;s.stock=[]
  if(s.booking){s.delivered={id:s.booking.id,day:s.day};delete s.booking}else delete s.delivered
  if(s.booking2){s.delivered2={id:s.booking2.id,day:s.day};delete s.booking2}else delete s.delivered2
  post(s,'Morning income',INCOME)
  if(s.debt){post(s,'Preference deal',-s.debt);s.debt=0}
  if(officeOpen(s.day))openDesk(s)
 }
 return s
}
export const run=(setup:Setup,actions:Action[])=>actions.reduce((s,a)=>{if(a.at!==s.revision)throw Error('Out of order');return step(s,a)},begin(setup))
export const act=(s:Office,m:Move):Action=>({...m,at:s.revision}) as Action

export const deals=[{cost:0,name:'Open Ticket'},{cost:20,name:'Preference Deal'}]
/** What the evening of an even day is for. */
export const evening=(day:number,role:Role)=>day===LAST?'Election Day':day===8?'Preference Deals':day===4&&role==='leader'?'Leaders’ Debate':'Evening Question'
/** One line about tomorrow, for the header. */
export const ahead=(day:number,role:Role,/** In a real campaign the debate is on day 15. */live=false)=>live&&role==='leader'&&(day===13||day===3)?day===13?'Leaders’ debate in 2 days':'Next visit in 2 days':day===9?'Early voting opens tomorrow':day===7?'Preference deals tomorrow':day===3&&role==='leader'?'Leaders’ debate tomorrow':day===19?'Last office visit':day===20?'Election Day tomorrow':'Next visit in 2 days'

const held=(row:number,id:string,name:string,cost:number,why:string)=>({row,id,name,cost,why})
const offers=(...ids:string[])=>ids.map(id=>offer(item(id)))
/** Fixed starts, so each reader and each input is tested on the same desk. H numbers are the brief's cases. */
export const samples:{id:string,name:string,about:string,setup:Omit<Setup,'seed'|'role'|'variant'>}[]=[
 {id:'full',name:'Full Campaign',about:'Day 1 to the count with 40 PP. Ten office visits (H01, H02, H07).',setup:{}},
 {id:'evening9',name:'Evening of Day 9',about:'15 PP, Spin Room in hand and Volunteers pinned (H03, H05).',setup:{day:9,pp:15,owned:[{id:'friendlyPress',paid:30}],stock:offers('walkingShoes','warChest','forum','emergencyTeam'),tomorrow:{rows:[3,2,2],held:[held(2,'volunteers','Volunteers',2,'Pinned')],stamina:10}}},
 {id:'fifth',name:'The Fifth Perk',about:'Four perks bought and 80 PP to spend (H04).',setup:{day:13,pp:80,owned:[{id:'walkingShoes',paid:30},{id:'friendlyPress',paid:30},{id:'rosterCaptain',paid:25},{id:'dayOff',paid:25}],stock:offers('penny','deepPockets','bus','listen')}},
 {id:'cap',name:'Near the Cap',about:'99 PP with a perk and an Advantage to sell (H08).',setup:{day:11,pp:99,owned:[{id:'friendlyPress',paid:30},{id:'emergencyTeam',paid:15}],stock:offers('penny','masterDebater','crisis','photo')}},
 {id:'protected',name:'A Protected Diary',about:'Both Diary places are promised, so a Diary booking must be refused (H05).',setup:{day:9,pp:50,stock:offers('walkingShoes','broadChurch','forum','phones'),tomorrow:{rows:[3,2,2],held:[held(1,'listen','Listening Session',2,'Hearing due'),held(1,'policy','Policy Launch',5,'Pinned')],stamina:10}}},
 {id:'discount',name:'A Discount and a Gift',about:'An Advantage at 5 instead of 10, and a free one that sells for nothing (H10).',setup:{day:15,pp:30,owned:[{id:'emergencyTeam',paid:0}],stock:[...offers('walkingShoes','rosterCaptain'),{id:'intervention',kind:'advantage',price:shopPrice(15)},...offers('volunteers')]}}
]
