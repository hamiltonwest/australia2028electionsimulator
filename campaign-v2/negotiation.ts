// Phase F: talks with the crossbench after a hung national result. No screens here, so tests can read it.
// It reuses the article's blocs and leans (wikiStory.js), so a member never leans two ways.
import {blocs,type Bloc,type Plan} from './wikiStory.js'
import {roll} from './trail.ts'
type Party='ALP'|'COA'
type Row={name:string,state:string,winner:string,primary?:Record<string,number>}
/** One night of talks: a bloc and whether you agree in full. An empty key stops talking. */
export type Talk=[key:string,full:boolean]
export type Group={key:string,code:string,seats:string[],state:string,/** What they want. */ask:string,/** Above nought leans to you. */lean:number,price:number,half?:{price:number,chance:number},/** Who they back, or that they walked out. */fate?:'you'|'rival'|'walked',willing:boolean}
export type TalkNight={you:string,offer:'full'|'half',won:boolean,rival?:string}
export type Talks={groups:Group[],budget:number,left:number,you:number,rival:number,/** Who your rival will see tonight. */next?:string,nights:TalkNight[],/** Set once it is settled. */plan?:Plan}

/** Below this they never sign: the Greens for the Coalition, One Nation for Labor. */
const NEVER=-50
/** What your party room will put up with. Power is left out: everyone ends the campaign with plenty. */
export const budgetOf=(unity:number)=>2+Math.floor(unity/15)
const local=['a local airport upgrade','a highway upgrade','better regional rail','more local GPs','flood protection','faster mobile coverage','a new community hospital wing','a new TAFE campus','cheaper child care','a housing fund']
const party:Record<string,string>={GRN:'dental care in Medicare',ON:'a cut to migration',KAP:'a better deal for cane and cattle country',CSA:'stronger integrity laws',XEN:'more money for aged care'}
const priceOf=(b:Bloc,lean:number)=>Math.min(6,1+Math.max(0,Math.round((10-lean)/10))+Math.floor(b.seats.length/6))
export function talks(rows:readonly Row[],seed:number,me:Party,unity:number,moves:readonly Talk[]=[]):Talks|undefined{
 const own=(p:string)=>rows.filter(r=>r.winner===p).length,other=me==='ALP'?'COA':'ALP',sign=me==='ALP'?1:-1
 let you=own(me),rival=own(other)
 if(you>=76||rival>=76||!you||!rival){if(moves.length)throw Error('No talks to hold');return}
 const all=blocs(rows,seed).sort((a,b)=>b.seats.length-a.seats.length||a.key.localeCompare(b.key)),used=new Set<string>()
 const groups:Group[]=all.map(b=>{
  const lean=sign*b.lean,price=priceOf(b,lean),pool=local.filter(x=>!used.has(x)),ask=party[b.code]??pool[Math.floor(roll(seed,'talk-ask'+b.key,0)*pool.length)]??local[0];used.add(ask)
  return {key:b.key,code:b.code,seats:b.seats,state:rows.find(r=>r.name===b.seats[0])!.state,ask,lean,price,willing:lean>NEVER,...(price>1&&lean>NEVER?{half:{price:Math.ceil(price/2),chance:Math.max(25,Math.min(85,Math.round(50+lean*1.5)))}}:{})}
 })
 const reach=(start:number,ok:(g:Group)=>boolean)=>start+groups.filter(ok).reduce((n,g)=>n+g.seats.length,0)
 // Out of range even with everyone who would listen: nothing to play for.
 if(reach(you,g=>g.willing)<75){if(moves.length)throw Error('No talks to hold');return}
 const budget=budgetOf(unity);let left=budget,purse=7+Math.floor(roll(seed,'talk-rival',0)*4)
 const theirs=(g:Group)=>priceOf(all.find(b=>b.key===g.key)!,-g.lean)
 /** Your rival goes for the most seats for each concession. */
 const choose=()=>rival>=76?undefined:groups.filter(g=>!g.fate||g.fate==='walked').filter(g=>-g.lean>NEVER&&theirs(g)<=purse).sort((a,b)=>b.seats.length/theirs(b)-a.seats.length/theirs(a)||a.key.localeCompare(b.key))[0]
 const visit=(key?:string)=>{const g=key&&groups.find(x=>x.key===key);if(!g||g.fate==='you')return;g.fate='rival';rival+=g.seats.length;purse-=theirs(g);return g.key}
 const nights:TalkNight[]=[];let stopped=false
 const can=()=>groups.some(g=>!g.fate&&g.willing&&(g.half?.price??g.price)<=left)
 for(const [k,m] of moves.entries()){
  if(!Array.isArray(m)||stopped||you>=76||rival>=76||!can())throw Error('Talks are over')
  if(!m[0]){stopped=true;continue}
  const g=groups.find(x=>x.key===m[0]),full=m[1]===true,cost=full?g?.price:g?.half?.price
  if(!g||g.fate||!g.willing||cost===undefined||cost>left)throw Error('Invalid offer')
  const target=choose()?.key,won=full||roll(seed,'talk-offer'+g.key,k)*100<g.half!.chance
  // An offer that fails costs nothing but the night and the member.
  if(won){left-=cost;g.fate='you';you+=g.seats.length}else g.fate='walked'
  nights.push({you:g.key,offer:full?'full':'half',won,rival:you>=76?undefined:visit(target)})
 }
 const over=stopped||you>=76||rival>=76||!can()
 if(over&&you<76)for(let g=choose();g;g=choose())visit(g.key)
 let plan:Plan|undefined
 if(over){
  // Nobody reached 76: the larger side governs, and Labor stays if it is level.
  const mine=!stopped&&(you>rival||you===rival&&me==='ALP'),total=mine?you:rival
  plan={g:(mine?me:other)==='ALP'?0:1,total,partners:groups.filter(g=>g.fate===(mine?'you':'rival')).map(g=>({code:g.code,seats:g.seats})),minority:true,...(total===75?{speaker:true}:{})}
 }
 return {groups,budget,left,you,rival,next:over?undefined:choose()?.key,nights,plan}
}
