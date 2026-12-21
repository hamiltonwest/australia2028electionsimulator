import {daily,DAYS} from './days.ts'
import {voteScale} from './voting.ts'
import {atRival,combo,type Card,type Pick3} from './hand.ts'
import {actions} from './leadership.ts'
import {visitAction} from './tour.ts'
import type {Desk} from './federalAI.ts'

/** Every rule reads the same way: a trigger from the list below, then a signed number and its unit.
 *  Gains come first, then costs, then the best partner. */
export type Rule={kind:'gain'|'cost'|'pair',when:string,text:string}
export const triggers=['If it works','If it backfires','At this stop','At the rival’s stop','Away from the rival','Keeps a hearing','Support 33% or less','Confidence 33% or less','Repeat visit',
 'After Full mobilisation','Between states','Pressure','Risk','If it fails','Always','Funds','Travel','Repeat','Tomorrow','Discount','Team meeting','Pairs with','Polling place','Early votes','Today’s issue','Large area','Small area','Far areas','Standing'] as const
type When=typeof triggers[number]

// One scene-setting sentence each. Rules never appear here.
export const flavour:Record<string,string>={
 rival:'Same street, same cameras.',market:'A chat between errands.',home:'Plenty of familiar faces.',swing:'Every door could go either way.',hostile:'Expect to be heckled.',hq:'Phones, whiteboards, instant coffee.',
 studio:'Two chairs and a red light.',platform:'The 7:14 is running late.',hall:'Stackable chairs, strong tea.',tv:'Make-up at five, live at six.',road:'Windows down, flyers on the dash.',office:'The kettle is always on.',
 forum:'Bring questions. Stay for a cuppa.',radio:'Every car on the motorway is listening.',rally:'Placards up. Voices gone by dusk.',walk:'A handshake on every corner.',post:'Posted. Now read the replies.',policy:'Forty pages and one good line.',
 prep:'Notes, a pen and no visitors.',doors:'One gate at a time.',listen:'Say little. Write it all down.',commute:'Good morning, mind the gap.',callin:'Line four has an opinion.',night:'Two lecterns and no script.',letters:'Every envelope gets an answer.',photo:'Hard hat, big scissors, smile.',
 prepoll:'Doors at half past eight.',queue:'How-to-vote cards at ten paces.',prepollshop:'Between the bakery and the bank.',mobile:'Ballot box in the back seat.',
 schoolbooth:'Mind the hopscotch.',church:'Pews pushed to the wall.',sausage:'Onions first. Always onions.',showground:'Best in show, seats to spare.',
 leaflet:'Mind the dog at number nine.',volunteers:'Matching shirts, sore feet.',media:'Three answers for every question.',blitz:'Everyone out. Nobody home.',off:'Phones off until Monday.',research:'It is all in the footnotes.',phones:'Sorry to interrupt your dinner.',
 press:'Follow that bus.',union:'Clipboards at the gate by six.',camera:'One more take, from the left.',drivers:'Back seat full of corflutes.',digital:'Clips cut before breakfast.',mentors:'Everyone was new once.'
}
/** Printed card names. Venue types also name the kind of stop on a live card. */
export const names:[string,string][][]=[
 [...(daily?[]:[['rival','Rival stop']] as [string,string][]),['market','Shopping strip'],['home','Friendly crowd'],['swing','Marginal area'],['hostile','Hostile turf'],['hq','Headquarters'],['studio','Local studio'],['platform','Station'],['hall','Town hall'],['tv','TV studio'],['road','Road trip'],['office','Office'],
  ...(daily?[['prepoll','Early voting centre'],['queue','Pre-poll queue'],['prepollshop','Shopping centre pre-poll'],['mobile','Mobile polling team'],['schoolbooth','School polling place'],['church','Church hall booth'],['sausage','Democracy sausage stall'],['showground','Showground booth']] as [string,string][]:[])],
 [['forum','Community forum'],['radio','Morning radio'],['rally','Marathon rally'],['walk','Street walk'],['post','Social post'],['policy','Policy launch'],['prep','Quiet preparation'],['doors','Door knocking'],['listen','Listening session'],['commute','Station greetings'],['callin','Talkback calls'],['night','Late debate'],['letters','Reply to residents'],['photo','Photo opportunity']],
 [['leaflet','Letterbox run'],['volunteers','Volunteers'],['media','Media advisers'],['blitz','Full mobilisation'],['off','Stand down'],['research','Research desk'],['phones','Phone bank'],['press','Press delegation'],['union','Union organisers'],['camera','Camera operator'],['drivers','Volunteer drivers'],['digital','Digital team'],['mentors','Branch mentors']]]
const order=names.flat().map(([id])=>id)
export const cardTotal=order.length
export const cardNumber=(id:string)=>order.indexOf(id)+1
export const site=(id:string)=>names[0].find(([x])=>x===id)?.[1]??''

// The partner worth printing: a named pair first, otherwise two more cards of the same kind.
export const partners:Record<string,[string,string[]]>={
 rival:['Community forum and Volunteers',['forum','volunteers']],platform:['Station greetings',['commute']],commute:['Station',['platform']],hall:['Community forum or Listening session',['forum']],forum:['Town hall',['hall']],listen:['Town hall',['hall']],
 tv:['Late debate',['night']],night:['TV studio',['tv']],office:['Reply to residents',['letters']],letters:['Office',['office']],photo:['Camera operator',['camera']],camera:['Photo opportunity',['photo']]}
const blank=(id:string,tag='rest')=>({id,tag}) as Card
/** Ask the game for the bonus so the printed number cannot drift from the real one. */
export function partner(c:Card,row:number):Rule|undefined{
 const id=atRival(c)&&(!daily||!partners[c.id])?'rival':c.id,named=partners[id]
 const trio=[0,1,2].map(k=>{
  if(k===row)return {...c,id}
  if(!named)return blank('any',c.tag)
  return blank(named[1].find(x=>names[k].some(([n])=>n===x))??'any')
 }) as Pick3
 if(!named&&c.tag!=='local'&&c.tag!=='media')return
 const {boost,discount}=combo(trio)
 const who=named?named[0]:'two '+(c.tag==='local'?'Local':'Media')+' cards'
 return boost?{kind:'pair',when:'Pairs with',text:who+', +'+boost+' reach'+(discount?', −1 stamina':'')}:undefined
}

// On a small card the icon names the modifier, so only the number and its condition are printed.
const brief:Partial<Record<When,string>>={'If it works':'if it works','If it backfires':'on backfire','At the rival’s stop':'at rival','Away from the rival':'no rival','Keeps a hearing':'hearing','Support 33% or less':'if low','Confidence 33% or less':'if low','Repeat visit':'on repeat',
 'After Full mobilisation':'if tired',Risk:'risk','If it fails':'if it fails',Funds:'funds',Travel:'travel','Large area':'big area','Small area':'small area','Far areas':'far areas',Standing:'standing',Repeat:'repeat',Tomorrow:'tomorrow',Discount:'included','Early votes':'swing','Today’s issue':'today'}
const phrases:Record<string,string>={'Clears rival pressure':'Calms rival','Stops it growing':'Holds rival','Counts in full':'Counts in full','Free travel':'Free travel','No crew effects or pairs':'No crew effects'}
export const shortRule=(r:Rule)=>phrases[r.text]??(r.text.match(/^[+−][\d.]+%?/)?.[0]??'')+' '+(brief[r.when as When]??r.text.replace(/^[+−][\d.]+%? /,''))
type Context={card:Card,row:number,national:boolean,price?:number,last?:boolean,desk?:Desk,travel?:boolean,previous?:Card[],turn?:number,area?:{name:string,size:string,held?:number}}
export function cardRules({card:c,row,national,price=c.cost,last=false,desk,travel,previous=[],turn=1,area}:Context):Rule[]{
 const gains:Rule[]=[],costs:Rule[]=[]
 const gain=(when:When,text:string)=>gains.push({kind:'gain',when,text}),cost=(when:When,text:string)=>costs.push({kind:'cost',when,text})
 const track=national?'Confidence':'Support'
 if(c.meeting)return [{kind:'gain',when:'Team meeting',text:'+15 Unity'},{kind:'cost',when:'Always',text:'No crew effects or pairs'}]
 if(row===0){
  if(atRival(c))gain('At this stop',national?'+0.5 pitch':'Clears rival pressure')
  if(atRival(c)||c.tag==='contest')cost('Risk',national?'+12 points':'+29 points')
  if(c.poll)gain('Polling place','Counts in full')
  const lost=daily&&!c.poll&&c.name&&c.tag!=='rest'?Math.round((1-voteScale(turn))*100):0
  if(lost)cost('Early votes','−'+lost+'% swing')
  if(travel)cost('Travel','+1 stamina')
 }
 if(row===1){
  if(c.id==='rally')gain('If it works','+10 '+track)
  if(c.id==='forum')gain('Keeps a hearing','+10 '+track+(turn<=DAYS-2?', or promise one':''))
  if(c.id==='listen'){
   gain('Keeps a hearing','+10 '+track)
   gain(national?'Confidence 33% or less':'Support 33% or less','+10 '+track)
   if(national)gain('Repeat visit','+10 '+track)
  }
  if(c.id==='prep')gain('After Full mobilisation','+10 Unity')
  if(c.tag==='media')cost('Risk',national?'+6 points':'+21 points')
  if(c.tag==='media'&&national)cost('If it fails','−10 '+track)
  if(c.id==='rally')cost('Always','−10 Unity')
  if(desk)cost('Funds','−'+actions[visitAction(c,desk)].cost)
  if(!national&&previous[1]?.id===c.id)cost('Repeat','−9 reach')
 }
 if(row===2){
  if(c.tag==='media')gain('Risk',national?'−8 points':'−15 points')
  if(c.id==='mentors'&&previous[2]?.id!=='mentors')gain(national?'If it backfires':'At the rival’s stop','+10 Unity')
  if(c.id==='drivers'&&national)gain('Between states','Free travel')
  if(c.id==='drivers'&&!national&&area)gain('Far areas','Free travel')
  if(c.id==='blitz'){
   if(national)gain('Away from the rival','+0.5 pitch')
   else gain('Pressure','Stops it growing')
   cost('Always','−10 Unity')
  }
 }
 if(price<c.cost)gain('Discount','−'+(c.cost-price)+' stamina, included')
 // Area size is printed only while the card has room. It always shows in the report and on the map.
 if(c.relief)gain('Discount','−'+c.relief+' stamina, included')
 if(c.next&&!last)(c.next>0?gain:cost)('Tomorrow',(c.next>0?'+':'−')+Math.abs(c.next)+' stamina')
 const pair=partner(c,row)
 if(row===0&&area?.held&&gains.length+costs.length+Number(!!pair)<4)gain('Standing','+'+area.held*(c.poll?3:2)+' reach')
 if(row===0&&area&&area.size!=='medium'&&gains.length+costs.length+Number(!!pair)<4)(area.size==='large'?gain:cost)(area.size==='large'?'Large area':'Small area',area.size==='large'?'+3 reach':'−2 reach')
 return [...gains,...costs,...(pair?[pair]:[])]
}
export const tagName=(c:Card)=>atRival(c)&&!daily?'Rival':c.tag==='contest'?'Contest':c.tag[0].toUpperCase()+c.tag.slice(1)
