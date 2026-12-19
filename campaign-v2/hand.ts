import {shuffled} from './trail.ts'

export type Card={original?:string,relief?:number,meeting?:boolean,carried?:boolean,contested?:boolean,id:string,name:string,cost:number,next:number,text:string,tag:string,reach:number}
function card(id:string,name:string,cost:number,next:number,text:string,tag:string,reach:number):Card{
 return {id,name,cost,next,text,tag,reach}
}
const diary=[
 card('forum','Community forum',4,0,'Meet locals. Keeps hearing promises.','local',18),
 card('radio','Morning radio',3,0,'Reach commuters. Risk a gaffe.','media',16),
 card('rally','Marathon rally',6,-2,'Big crowd. Drains tomorrow’s energy.','local',28),
 card('walk','Street walk',2,0,'Personal contact, limited reach.','local',10),
 card('post','Social post',1,0,'Quick exposure. Risk a backlash.','media',7),
 card('policy','Policy launch',5,0,'Make headlines. Face scrutiny.','media',23),
 card('prep','Quiet preparation',0,3,'Skip a public appearance.','rest',0),
 card('doors','Door knocking',3,0,'Persuade a few streets at a time.','local',14),
 card('listen','Listening session',2,0,'Small hearing. Keeps promises.','local',9)
]
const crews=[
 card('leaflet','Letterbox run',1,0,'Cover a few streets cheaply.','local',5),
 card('volunteers','Volunteers',2,0,'Extra feet on the ground.','local',10),
 card('media','Media advisers',3,0,'Shield against a bad interview.','media',9),
 card('blitz','Full mobilisation',5,-2,'Every team out. Heavy fatigue.','local',22),
 card('off','Stand down',0,2,'Forgo field support.','rest',0),
 card('research','Research desk',2,0,'Prepare for tough questions.','media',7),
 card('phones','Phone bank',3,0,'Reach households across the seat.','local',13),
 card('press','Press delegation',4,0,'Amplify your national profile.','media',16)
]
const venues=[
 card('market','',1,0,'Shopping strip · modest reach','local',4),
 card('home','',2,0,'Friendly crowd · low risk','local',8),
 card('swing','',3,0,'Marginal area · persuade undecideds','local',13),
 card('hostile','',5,0,'Hostile turf · high risk','contest',22),
 card('hq','',0,2,'Headquarters · no public exposure','rest',0),
 card('studio','',2,0,'Local studio · media bonus','media',7)
]
const extraDiary=[
 card('commute','Station greetings',2,-1,'Catch the early train crowd.','local',13),
 card('callin','Talkback calls',4,0,'Take questions live on air.','media',19),
 card('night','Late debate',5,-2,'Go head to head on TV.','media',27),
 card('letters','Reply to residents',1,1,'A quiet hour on local mail.','local',4),
 card('photo','Photo opportunity',2,0,'Get into the local paper.','media',11)
]
const extraCrews=[
 card('union','Union organisers',4,-1,'Bring in a field team.','local',20),
 card('camera','Camera operator',2,0,'Film a campaign clip.','media',8),
 card('drivers','Volunteer drivers',1,1,'Share the driving.','local',3),
 card('digital','Digital team',3,-1,'Push out clips overnight.','media',14),
 card('mentors','Branch mentors',2,0,'Coach first-time callers.','local',9)
]
const extraVenues=[
 card('platform','',2,0,'Station · pairs with greetings','local',8),
 card('hall','',3,0,'Town hall · pairs with forums','local',12),
 card('tv','',4,0,'TV studio · pairs with debates','media',16),
 card('road','',3,-1,'Road trip · cover more ground','local',16),
 card('office','',1,1,'Office · pairs with letters','local',2)
]
export type Hand=[Card[],Card[],Card[]]
export type Pick3=[Card,Card,Card]
export const isForum=(c:Card)=>c.id==='forum'||c.id==='listen'
export const nextStamina=(cards:Card[])=>Math.max(7,Math.min(15,10+cards.reduce((n,c)=>n+c.next,0)))
export function combo([v,d,c]:Pick3){
 if(c.meeting)return {name:'',boost:0,discount:0}
 if(v.id==='rival'&&d.id==='forum'&&c.id==='volunteers')return {name:'Taking the fight to them',boost:12,discount:0}
 if(v.id==='platform'&&d.id==='commute')return {name:'Morning rush',boost:9,discount:1}
 if(v.id==='hall'&&isForum(d))return {name:'Packed hall',boost:9,discount:1}
 if(v.id==='tv'&&d.id==='night')return {name:'National audience',boost:11,discount:1}
 if(v.id==='office'&&d.id==='letters')return {name:'Inbox cleared',boost:10,discount:1}
 if(d.id==='photo'&&c.id==='camera')return {name:'Front page',boost:10,discount:1}
 if(v.tag==='media'&&d.tag==='media'&&c.tag==='media')return {name:'Prime time',boost:10,discount:1}
 if(v.tag==='local'&&d.tag==='local'&&c.tag==='local')return {name:'Retail politics',boost:8,discount:1}
 if(d.tag===c.tag&&d.tag!=='rest')return {name:d.tag==='media'?'On message':'Ground game',boost:5,discount:0}
 return {name:'',boost:0,discount:0}
}
export const cost=(p:Pick3)=>p.reduce((n,c)=>n+c.cost,0)-combo(p).discount
export function combinations([v,d,c]:Hand){
 return v.flatMap(a=>d.flatMap(b=>c.map(x=>[a,b,x] as Pick3)))
}
export type Carry=({slot:number,card:Card}|null)[]
export type Keep=({slot:number,id:string,name:string}|null)[]
export const atRival=(c:Card)=>c.id==='rival'||!!c.contested
export function holdBlock(c:Card,turn:number){
 if(turn>=19)return 'Final turn'
 if(c.carried)return 'Kept · use now'
 if(atRival(c))return 'Rival moves'
 if(turn===18&&c.next>0)return 'Recovery ends'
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
export const crewSlots=(unity:number)=>unity<=15?1:unity<=30?2:3
export function deal(seed:number,turn:number,locations:readonly string[],rival:string,stamina:number,previous:Card[]=[],due=false,redraw=0,length=10,carry:Carry=[],discountVolunteers=false,listen=false,unity=50):Hand{
 const capacity=crewSlots(unity)
 const extended=length===20
 const locationsPool=extended?venues.concat(extraVenues):venues
 const diaryPool=extended?diary.concat(extraDiary):diary
 const crewPool=extended?crews.concat(extraCrews):crews
 const final=turn===length-1
 const available=(c:Card)=>!(final&&c.next>0)&&!(c.next!==0&&previous.some(last=>last.id===c.id))
 const names=shuffled(seed,'sites'+turn+'-'+redraw,locations.filter(n=>n!==rival&&n!==carry[0]?.card.name))
 const contest=card('rival',rival,4,0,'Rival here · disrupt or backfire','contest',18)
 const held=carry.some(Boolean)
 function drawHand(attempt:number):Hand{
  function row(pool:Card[],k:number,tag:string){
   const fixed=carry[k]
   const options=pool.filter(c=>available(c)&&c.id!==fixed?.card.id)
   const draw=attempt<32?shuffled(seed,[turn,redraw,tag,attempt].join('/'),options):options.sort((a,b)=>a.cost-b.cost)
   const slots:Card[]=new Array(k===2?capacity:3)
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
   if(k===1&&listen&&!slots.some(c=>c.id==='listen')){
    slots[slots[2].carried?1:2]=diary.find(c=>c.id==='listen')!
   }
   if(k===1&&due&&!slots.some(isForum)){
    const replace=slots[2].carried?1:2
    slots[replace]=attempt<32?diary[0]:diary.find(c=>c.id==='listen')!
   }
   return slots
  }
  return [row(locationsPool,0,'venue'),row(diaryPool,1,'diary'),row(crewPool,2,'crew')]
 }
 function playable(h:Hand){
  // At low Unity, price every plan without combos or crew discounts so a
  // Team meeting cannot remove the only affordable hearing.
  const valid=combinations(h).filter(p=>capacity<3?
   p.reduce((total,c)=>total+c.cost,0)<=stamina:
   cost(p)-Number(held&&discountVolunteers&&p[2].id==='volunteers')<=stamina)
  return valid.length>=3&&(!listen||valid.some(p=>p[1].id==='listen'))&&(!due||valid.some(p=>isForum(p[1])))
 }
 for(let attempt=0;attempt<32;attempt++){
  const h=drawHand(attempt)
  if(playable(h))return h
 }
 if(capacity<3){
  const h=drawHand(32)
  // A carried crew can occupy the whole row. Apply the smallest price
  // reduction needed after trying the cheapest available fresh cards.
  const forced=h[2].find(c=>c.carried)
  while(!playable(h)&&forced&&forced.cost>0){
   forced.cost--
   forced.relief=(forced.relief??0)+1
  }
  return h
 }
 if(held||listen)return drawHand(32)
 return [[contest,...venues.slice(0,2).map((c,i)=>({...c,name:names[i]}))],
  [diary[0],diary[3],diary[4]],crews.slice(0,3)]
}

// A replacement is tied to the original deal. Changing the selected slot
// cannot fish for a different card. Save the original ID for replay.
export function replacement(hand:Hand,action:string,turn:number,seed:number,previous:Card[]){
 const pool=action==='relief'?crews.concat(extraCrews):diary
 const row=action==='relief'?2:1
 const options=pool.filter(c=>!hand[row].some(x=>x.id===c.id)&&
  (action==='relief'?!(turn===20&&c.next>0)&&!(c.next&&previous[2]?.id===c.id):c.id===(action==='host'?'listen':'forum')))
 return shuffled(seed,'reserve-'+turn,options)[0] as Card|undefined
}
export function replaceSelected(hand:Hand,row:number,index:number,card?:Card):Hand{
 const prior=hand[row][index]
 if(!card||!prior||prior.carried)return hand
 const result:Hand=[...hand]
 result[row]=hand[row].map((c,i)=>i===index?{...card,original:c.id}:c)
 return result
}
export const dealtId=(card:Card)=>card.original??card.id
