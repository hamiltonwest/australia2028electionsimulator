// C3: a deck the player can learn. Twenty cards a row, drawn in order, and every card is always in exactly one place.
// Polling places come from the calendar, not the deck. Places and the rival are put on the cards after they are drawn.
import {everyday,fresh,type DeckWork} from './everyday.ts'
import {DAYS} from './days.ts'
import {combinations,dayPolls,earlyPolls,isForum,placeStops,printed,type Card,type Carry,type Hand} from './hand.ts'
import {RARES,rarityOf,tiers} from './rarity.ts'
import {shuffled} from './trail.ts'
import type {Vote} from './voting.ts'

export type Row=0|1|2
export type Pile={draw:string[],discard:string[],/** Times this pile has been reshuffled. */cycle:number}
export type Deck={piles:[Pile,Pile,Pile],/** Today's cards, pins included. */hand:[string[],string[],string[]],pins:[string?,string?,string?]}
export const SIZE=20,rowNames=['Venue','Diary','Crew'] as const
/** A copy's name is its own number and its type, such as "1-07.forum". */
export const typeOf=(copy:string)=>copy.slice(copy.indexOf('.')+1)
/** The every-card review: cards the scripts took too often, or too rarely, have new reach in decks. The other rules keep the old numbers. */
const review:Record<string,number>={doors:-5,forum:-2,phones:-2,union:-5,rally:-3,blitz:-2,guest:-6,youth:-1,hq:5,post:3,market:2,office:3,lunch:4,doorstop:3,podcast:2}
const tuned=(c:Card):Card=>review[c.id]?{...c,reach:c.reach+review[c.id]}:c
const base:[Card[],Card[],Card[]]=[printed[0].filter(c=>!c.poll&&c.id!=='rival'),printed[1],printed[2]].map(r=>r.map(tuned)) as [Card[],Card[],Card[]]
export const types=base.map((row,k)=>[...row,...fresh[k].map(tuned)]) as [Card[],Card[],Card[]]
/** Simulations only: play an earlier deck, by how many batches of new cards it had. Never set in the game. */
export const trialDeck:{batches?:number,/** The highest rarity a deck may hold. */top?:'common'|'uncommon'|'rare'|'legendary'}={}
export const cardOf=(row:Row,copy:string):Card=>({...types[row].find(c=>c.id===typeOf(copy))!,copy})
/** In every deck: the hearings, both halves of each special pair, a rest and the cards promises and Bookings call on. */
export const core:[string[],string[],string[]]=[
 ['hq','platform','hall','tv','office','home','studio'],
 ['forum','listen','prep','commute','night','letters','photo','walk'],
 ['off','volunteers','camera','phones','leaflet','research','drivers']
]
/** Second copies every deck starts with. */
export const doubles:[string[],string[],string[]]=[['studio'],['forum','listen'],['volunteers']]
/** Each campaign leans to one special pair, with a second copy of both halves. */
const signatures:[string,string][]=[['platform','commute'],['hall','listen'],['tv','night'],['office','letters']]
export const signature=(seed:number)=>shuffled(seed,'signature',signatures)[0]
/** What a row must hold whatever is dealt into it. */
const sound=(row:Row,ids:string[])=>{const c=ids.map(id=>types[row].find(z=>z.id===id)!);return c.filter(z=>z.cost<=2).length>=10&&['local','media'].every(t=>c.filter(z=>z.tag===t).length>=5)}
/** The campaign's one Legendary, and the row it is in. */
export const relic=(seed:number):{row:Row,id:string}=>shuffled(seed,'relic',tiers.legendary.flatMap((ids,row)=>ids.map(id=>({row:row as Row,id}))))[0]
const rank=['common','uncommon','rare','legendary'] as const
/** The designs a new deck starts with. There are more than twenty a row, so the rest of the deck is the campaign's own. */
export function recipe(seed:number,row:Row,/** Cards your people's traits name. They are always in the deck. */own:readonly string[]=[]):string[]{
 const have=trialDeck.batches??99,top=rank.indexOf(trialDeck.top??'legendary'),open=types[row].map(c=>c.id).filter(id=>!core[row].includes(id)&&!own.includes(id)&&(everyday.get(id)?.batch??0)<=have&&rarityOf(id)!=='legendary'&&rank.indexOf(rarityOf(id))<=top),star=relic(seed),fixed=[...core[row],...(top===3&&have>10&&star.row===row?[star.id]:[]),...doubles[row],...(row===2?[]:[signature(seed)[row]]),...own.filter((id,k)=>types[row].some(c=>c.id===id)&&(!core[row].includes(id)||own.indexOf(id)!==k))].filter((id,k,all)=>all.slice(0,k).filter(x=>x===id).length<Math.min(3,Math.max(2,own.filter(x=>x===id).length)))
 for(let k=0;;k++){let rares=0;const ids=[...fixed,...shuffled(seed,'recipe-'+row+'-'+k,open).filter(id=>rarityOf(id)!=='rare'||rares++<RARES).slice(0,SIZE-fixed.length)];if(k>40||sound(row,ids))return ids}
}
export function newDeck(seed:number,own:readonly string[]=[]):Deck{
 const pile=(row:Row):Pile=>({draw:shuffled(seed,'deck-'+row,recipe(seed,row,own).map((id,n)=>row+'-'+String(n).padStart(2,'0')+'.'+id)),discard:[],cycle:0})
 return {piles:[pile(0),pile(1),pile(2)],hand:[[],[],[]],pins:[]}
}
export const copiesOf=(d:Deck,row:Row)=>[...d.piles[row].draw,...d.piles[row].discard,...d.hand[row],...(d.pins[row]?[d.pins[row]!]:[])]

/** Cards that recover stamina for tomorrow have no use on election day. */
const useful=(row:Row,copy:string,turn:number)=>turn<DAYS||cardOf(row,copy).next<=0
const eligible=(row:Row,copy:string,turn:number,held:readonly string[])=>useful(row,copy,turn)&&!held.includes(typeOf(copy))
/** The next copies off the top, skipping a type already in the row. A skipped card keeps its place. */
export const nextUp=(d:Deck,row:Row,n:number,turn:number,held:readonly string[]=[])=>{
 const out:string[]=[]
 for(const c of d.piles[row].draw){if(out.length===n)break;if(eligible(row,c,turn,[...held,...out.map(typeOf)]))out.push(c)}
 return out
}
function reshuffle(d:Deck,row:Row,seed:number){
 const p=d.piles[row];if(!p.discard.length)return false
 p.cycle++;p.draw.push(...shuffled(seed,'reshuffle-'+row+'-'+p.cycle,p.discard));p.discard=[];return true
}
/** Take the first copy that suits. The discard is shuffled in under the pile only when nothing left in it will do. */
function take(d:Deck,row:Row,seed:number,suits:(copy:string)=>boolean):string|undefined{
 const p=d.piles[row]
 for(let again=0;again<2;again++){
  const at=p.draw.findIndex(suits);if(at>=0)return p.draw.splice(at,1)[0]
  if(!again&&(!p.discard.some(suits)||!reshuffle(d,row,seed)))return
 }
}
/** Fetch one named card for a promise: from the pile first, then from the discard. */
function fetch(d:Deck,row:Row,id:string){
 for(const list of [d.piles[row].draw,d.piles[row].discard]){const at=list.findIndex(c=>typeOf(c)===id);if(at>=0)return list.splice(at,1)[0]}
}
export const inPile=(d:Deck,row:Row,id:string)=>d.piles[row].draw.some(c=>typeOf(c)===id)

export type DeckDay={seed:number,/** One-based. */turn:number,stamina:number,slots:readonly [number,number],vote:Vote,rival:string,names:readonly string[],carry:Carry,
 /** A hearing is owed today. */due:boolean,/** Low Support guarantees a Listening Session. */low:boolean,booked?:string,reserve?:boolean,redraw:boolean,
 /** Late Schedule Change and Extra Shift. */change?:{row:1|2,card:string},extra?:boolean}
/** Deal one day. Promises take their places first, then the rest come off the top in order. Pure: the deck passed in is not changed. */
export function dealDay(old:Deck,x:DeckDay):{hand:Hand,deck:Deck}{
 const d=structuredClone(old),day=(redraw:number):Hand=>{
  const booked=redraw?undefined:x.booked,reserve=!redraw&&x.reserve
  const line=(row:1|2):Card[]=>{
   const size=x.slots[row-1],fixed=x.carry[row],out:(Card|undefined)[]=new Array(size).fill(undefined)
   if(fixed)out[Math.min(fixed.slot,size-1)]={...fixed.card,carried:true}
   const has=(f:(c:Card)=>boolean)=>out.some(c=>c&&f(c)),last=()=>{for(let j=size-1;j>=0;j--)if(!out[j])return j;return -1}
   const promise=(id:string,mark:Partial<Card>)=>{
    if(has(c=>c.id===id)){const j=out.findIndex(c=>c?.id===id);out[j]={...out[j]!,...mark};return}
    const j=last();if(j<0)return
    const copy=fetch(d,row,id)
    // Every copy is somewhere else. A temporary one keeps the promise and never joins the deck.
    out[j]={...(copy?cardOf(row,copy):types[row].find(c=>c.id===id)!),...mark,...(copy?{}:{temp:true as const})}
   }
   if(row===1){
    if(x.low)promise('listen',{kept:'Low Support'})
    if(x.due&&!has(isForum))promise(x.stamina<7?'listen':'forum',{kept:'Hearing due'})
    if(booked&&types[1].some(c=>c.id===booked))promise(booked,{booked:true})
   }else{
    if(booked&&types[2].some(c=>c.id===booked))promise(booked,{booked:true})
    if(reserve)promise('volunteers',{booked:true})
   }
   for(let j=0;j<size;j++)if(!out[j]){
    const copy=take(d,row,x.seed,c=>eligible(row,c,x.turn,out.flatMap(c=>c?[c.id]:[])))
    if(copy)out[j]=cardOf(row,copy)
   }
   return out.filter(c=>!!c) as Card[]
  }
  const diary=line(1),crew=line(2),fixed=x.carry[0]??undefined,used:string[]=fixed?[fixed.card.id]:[]
  const venue=placeStops({seed:x.seed,turn:x.turn-1,redraw,vote:x.vote,rival:x.rival,names:shuffled(x.seed,'sites'+(x.turn-1)+'-'+redraw,x.names.filter(n=>n!==x.rival&&n!==fixed?.card.name)),fixed,
   polling:shuffled(x.seed,[x.turn-1,redraw,'polling',0].join('/'),(x.turn===DAYS?dayPolls:earlyPolls).filter(c=>c.id!==fixed?.card.id)),
   ordinary:met=>{const copy=take(d,0,x.seed,c=>eligible(0,c,x.turn,used)&&(!met||cardOf(0,c).tag!=='rest'))!;used.push(typeOf(copy));return cardOf(0,copy)}})
  return [venue,diary,crew]
 }
 // Two plans you can afford, where the hand allows more than one. A dear card makes way for the next cheaper one and goes back on top.
 const settle=(hand:Hand)=>{
  const [,b,c]=hand,wanted=Math.min(2,b.length*c.length),fits=()=>combinations(hand).filter(p=>p.reduce((n,z)=>n+z.cost,0)<=x.stamina).length
  for(let n=0;n<8&&fits()<wanted;n++){
   const open=hand.flatMap((r,row)=>r.map((z,j)=>({z,row:row as Row,j}))).filter(({z,row})=>!z.carried&&!z.poll&&!z.kept&&!z.booked&&z.copy&&!(row===0&&z.contested)).sort((p,q)=>q.z.cost-p.z.cost)
   const swap=open.map(o=>({...o,copy:d.piles[o.row].draw.find(k=>eligible(o.row,k,x.turn,hand[o.row].map(z=>z.id))&&cardOf(o.row,k).cost<o.z.cost)})).find(o=>o.copy)
   if(!swap)break
   const pile=d.piles[swap.row];pile.draw.splice(pile.draw.indexOf(swap.copy!),1);pile.draw.unshift(swap.z.copy!)
   const fresh=cardOf(swap.row,swap.copy!);hand[swap.row][swap.j]={...fresh,...(swap.row===0?{name:swap.z.name}:{}),kept:'Swapped in to fit your stamina'}
  }
 }
 const lay=(hand:Hand)=>{for(const row of [0,1,2] as const)d.hand[row]=hand[row].flatMap(c=>c.copy?[c.copy]:[])}
 d.pins=[];d.hand=[[],[],[]]
 let hand=day(0);settle(hand);lay(hand)
 if(x.redraw){
  const pins=x.carry.map(c=>c?.card.copy)
  for(const row of [0,1,2] as const)d.piles[row].discard.push(...d.hand[row].filter(c=>c!==pins[row]))
  hand=day(1);settle(hand);lay(hand)
 }
 if(x.change){
  const {row,card}=x.change,j=hand[row].findIndex(c=>c.id===card),was=hand[row][j],copy=take(d,row,x.seed,c=>eligible(row,c,x.turn,hand[row].map(z=>z.id)))
  if(copy){if(was.copy)d.piles[row].discard.push(was.copy);hand[row][j]=cardOf(row,copy);lay(hand)}
 }
 if(x.extra){const copy=take(d,2,x.seed,c=>eligible(2,c,x.turn,hand[2].map(z=>z.id)));if(copy){hand[2].push({...cardOf(2,copy),temp:true});lay(hand)}}
 return {hand,deck:d}
}
/** End of the day: pins wait aside, and everything else in the hand is discarded, played or not. */
export function endDay(old:Deck,keep:Carry,turn:number,{flip,again,fresh,work=[]}:{/** Morning Rush: tomorrow's second Diary card comes first. */flip?:boolean,/** Encore: this played copy goes back on top. */again?:string,/** Fresh Pack: shuffle everything back in, with this seed. */fresh?:number,/** N4: what tonight's cards do. */work?:readonly DeckWork[]}={}):Deck{
 const d=structuredClone(old)
 // Cards used before today, so nothing can bring itself back.
 const used=[0,1,2].map(row=>d.piles[row as Row].discard.slice())
 for(const row of [0,1,2] as const){
  const pin=keep[row]?.card.copy
  d.piles[row].discard.push(...d.hand[row].filter(c=>c!==pin));d.hand[row]=[];d.pins[row]=pin
 }
 if(fresh!==undefined)for(const row of [0,1,2] as const){const p=d.piles[row];p.draw=shuffled(fresh,'fresh-pack-'+turn+'-'+row,[...p.draw,...p.discard]);p.discard=[]}
 const top=(row:Row,copy?:string)=>{if(!copy)return;const p=d.piles[row];for(const list of [p.discard,p.draw]){const at=list.indexOf(copy);if(at>=0){list.splice(at,1);p.draw.unshift(copy);return}}}
 for(const w of work){
  if(w==='post'){const letters=used[1].find(c=>typeOf(c)==='letters'),phones=used[2].find(c=>typeOf(c)==='phones');if(letters)top(1,letters);else top(2,phones)}
  if(w==='crew')top(2,used[2].slice().sort((a,b)=>cardOf(2,b).reach-cardOf(2,a).reach)[0])
  if(w==='cheap')top(1,d.piles[1].draw.find(c=>cardOf(1,c).cost<=2))
  if(w==='order'){const [a,b]=d.piles[2].draw;if(b&&cardOf(2,b).reach>cardOf(2,a).reach)top(2,b)}
 }
 if(again){const p=d.piles[2],at=p.discard.lastIndexOf(again);if(at>=0)p.draw.unshift(...p.discard.splice(at,1))}
 if(flip){
  const [a,b]=nextUp(d,1,2,turn+1,keep[1]?[keep[1].card.id]:[]),p=d.piles[1].draw
  if(a&&b){const i=p.indexOf(a),j=p.indexOf(b);p[i]=b;p[j]=a}
 }
 return d
}

/** Which cards bring out another's best, for the weekly exchange. */
const partners:Record<string,[string,string]>={platform:['commute','Morning Rush'],hall:['forum','Packed Hall'],tv:['night','National Audience'],office:['letters','Inbox Cleared'],commute:['platform','Morning Rush'],forum:['hall','Packed Hall'],night:['tv','National Audience'],letters:['office','Inbox Cleared'],photo:['camera','Front Page'],camera:['photo','Front Page']}
export const exchangeNights=[7,15] as const
export type Swap={/** The card that joins was not in the deck. */fresh?:true,/** The card that leaves is your only one. */only?:true,row:Row,/** The copy that leaves, and the type that joins. */out:string,into:string,why:string,/** Bookings with no copy left to draw after the swap. */gone:string[]}
/** Three swaps, one a row. Each brings in a card you left out, or a second copy, for one you haven't drawn. */
export function exchangeOffers(d:Deck,seed:number,day:number,bookable:readonly {id:string,row?:number}[]):Swap[]{
 return ([0,1,2] as const).flatMap(row=>{
  const have=copiesOf(d,row).map(typeOf),count=(id:string)=>have.filter(x=>x===id).length,p=d.piles[row]
  // Never fewer than four cheap cards, two hearings, or three cards of either type.
  const keeps=(copy:string)=>{const left=have.slice();left.splice(left.indexOf(typeOf(copy)),1);const cards=left.map(id=>types[row].find(c=>c.id===id)!)
   return cards.filter(c=>c.cost<=2).length>=4&&(row!==1||cards.filter(isForum).length>=2)&&['local','media'].every(t=>cards.filter(c=>c.tag===t).length>=3)}
  const pick=(fits:(copy:string)=>boolean)=>shuffled(seed,'exchange-out-'+day+'-'+row,p.draw.filter(fits))[0]??shuffled(seed,'exchange-out-'+day+'-'+row,p.discard.filter(fits))[0]
  // With no second copy to spare, a single card can go, but never a hearing, a rest or half of a special pair.
  const single=(copy:string)=>{const c=cardOf(row,copy);return keeps(copy)&&c.tag!=='rest'&&!isForum(c)&&!partners[c.id]}
  const spare=pick(c=>count(typeOf(c))>1&&keeps(c))??pick(single)
  const others=[0,1,2].flatMap(k=>k===row?[]:copiesOf(d,k as Row).map(typeOf))
  const wanted=shuffled(seed,'exchange-in-'+day+'-'+row,types[row].filter(c=>c.id!==typeOf(spare??'.')&&count(c.id)<=1&&c.tag!=='rest'&&rarityOf(c.id)!=='legendary'))
  const into=wanted.find(c=>partners[c.id]&&others.includes(partners[c.id][0]))??wanted[0]
  if(!spare||!into)return []
  const mate=partners[into.id],why=mate&&others.includes(mate[0])?mate[1]:(into.tag==='media'?'Media':'Local')+' links'
  const swap={row,out:spare,into:into.id,why,...(count(into.id)?{}:{fresh:true as const}),...(count(typeOf(spare))===1?{only:true as const}:{}),gone:[] as string[]},after=applySwap(d,swap,day)
  return [{...swap,gone:goneFrom(after,bookable)}]
 })
}
export const goneFrom=(d:Deck,bookable:readonly {id:string,row?:number}[])=>bookable.filter(b=>!inPile(d,b.row as Row,b.id)).map(b=>b.id)
/** The new card takes the old one's place in the pile, so nothing else moves. */
export function applySwap(old:Deck,s:Pick<Swap,'row'|'out'|'into'>,day:number):Deck{
 const d=structuredClone(old),p=d.piles[s.row],name=s.row+'-x'+day+'.'+s.into
 for(const list of [p.draw,p.discard]){const at=list.indexOf(s.out);if(at>=0)list[at]=name}
 return d
}
