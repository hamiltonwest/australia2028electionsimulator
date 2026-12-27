import {daily,DAYS} from './days.ts'
import {voteScale} from './voting.ts'
import {atRival,combo,type Card,type Pick3} from './hand.ts'
import {actions} from './leadership.ts'
import {everyday,nameOf,type State} from './everyday.ts'
import {faces,jobs,pairRule} from './newRules.ts'
import {nationalJobs,nationalRewards} from './newRulesNational.ts'
import {visitAction} from './tour.ts'
import type {Desk} from './federalAI.ts'

/** Every rule reads the same way: a trigger from the list below, then a signed number and its unit.
 *  Gains come first, then costs, then the best partner. */
export type Rule={kind:'gain'|'cost'|'pair',when:string,text:string,/** Only in the reader: the small card has no room for it today. */quiet?:true,/** N3: the campaign has already done what this waits for. */ready?:true}
export const triggers=['With a spare cheap Diary','Off today’s issue','Support 50% or less','Confidence 50% or less','Unity 50% or less','Otherwise','At a polling place','Last week','Each good day in the last 3','With a Diary of 8 reach or less','Pinned','The day after a Crew','With cards costing 10 or more in all','With 3 different stamina costs','After a day with links','Last week, each place visited','If it works','If it backfires','Tonight','Unity above 33%','After 2 cheap stops in 3 days','After 2 days off air','After 2 good days running','After 3 good days running','After a backfire','After a bigger Diary','After a good Local Diary','After a good Media Diary','After a good day','After losing Standing','At the rival’s stop, after missing them','Beside any Local stop','Each Media Diary in 3 days','Each earlier visit here','Each other place in 3 days','Each pinned card you play','Media Diary tomorrow','Repeating yesterday’s Diary','Same place as yesterday','Somewhere new this campaign','The day after a Local Crew','The day after a Media Crew','The day after a Media Diary','Third place in 4 days','Unity 67% or more','With 3 kinds of card','With a hearing Diary','Within 3 days of Doorknocking','Within 3 days of a hearing','Ready','Waiting','With cards costing 6 or less in all','With a Local Diary','With a Media Crew','With all Local cards','With under 15 PP','With 10 PP or more','At a stop costing 4 or more','If a Media Diary backfires','With a Local Crew costing 3 or more','With no Media cards','Support 67% or more','Support under 67%','Confidence 67% or more','Confidence under 67%','At a rival or Contest stop','Unity 33% or less','At this stop','At the rival’s stop','Away from the rival','Keeps a hearing','Support 33% or less','Confidence 33% or less','Repeat visit',
 'After Full Mobilisation','Between states','Home base','Pressure','Risk','If it fails','Always','Funds','Travel','Repeat','Tomorrow','Discount','Team Meeting','Pairs with','Polling place','Early votes','Today’s Issue','Large area','Small area','Far areas','Standing'] as const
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
 [...(daily?[]:[['rival','Rival Stop']] as [string,string][]),['market','Shopping Strip'],['home','Friendly Crowd'],['swing','Marginal Area'],['hostile','Hostile Turf'],['hq','Headquarters'],['studio','Local Studio'],['platform','Station'],['hall','Town Hall'],['tv','TV Studio'],['road','Road Trip'],['office','Office'],
  ...(daily?[['prepoll','Early Voting Centre'],['queue','Pre-Poll Queue'],['prepollshop','Shopping Centre Pre-Poll'],['mobile','Mobile Polling Team'],['schoolbooth','School Polling Place'],['church','Church Hall Booth'],['sausage','Democracy Sausage Stall'],['showground','Showground Booth']] as [string,string][]:[])],
 [['forum','Community Forum'],['radio','Morning Radio'],['rally','Marathon Rally'],['walk','Street Walk'],['post','Social Post'],['policy','Policy Launch'],['prep','Quiet Preparation'],['doors','Doorknocking'],['listen','Listening Session'],['commute','Station Greetings'],['callin','Talkback Calls'],['night','TV Debate'],['letters','Reply to Residents'],['photo','Photo Opportunity']],
 [['leaflet','Letterbox Run'],['volunteers','Volunteers'],['media','Media Advisers'],['blitz','Full Mobilisation'],['off','Stand Down'],['research','Research Desk'],['phones','Phone Bank'],['press','Press Delegation'],['union','Union Organisers'],['camera','Camera Operator'],['drivers','Volunteer Drivers'],['digital','Digital Team'],['mentors','Branch Mentors']]]
const order=names.flat().map(([id])=>id)
export const cardTotal=order.length
/** New cards carry on from the last printed number. */
const later=[...everyday.keys()]
export const cardNumber=(id:string)=>order.indexOf(id)+1||(later.includes(id)?order.length+later.indexOf(id)+1:0)
export const totalFor=(id:string)=>later.includes(id)?order.length+later.length:order.length
export const site=(id:string)=>names[0].find(([x])=>x===id)?.[1]??nameOf(id)??''

// The partner worth printing: a named pair first, otherwise two more cards of the same kind.
export const partners:Record<string,[string,string[]]>={
 rival:['Community Forum and Volunteers',['forum','volunteers']],platform:['Station Greetings',['commute']],commute:['Station',['platform']],hall:['Community Forum or Listening Session',['forum']],forum:['Town Hall',['hall']],listen:['Town Hall',['hall']],
 tv:['TV Debate',['night']],night:['TV Studio',['tv']],office:['Reply to Residents',['letters']],letters:['Office',['office']],photo:['Camera Operator',['camera']],camera:['Photo Opportunity',['photo']]}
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
const brief:Partial<Record<When,string>>={'With a spare cheap Diary':'spare Diary','Off today’s issue':'off issue','Support 50% or less':'if low','Confidence 50% or less':'if low','Unity 50% or less':'if low','Otherwise':'if not','At a polling place':'at a booth','Last week':'last week','Each good day in the last 3':'per win','With a Diary of 8 reach or less':'small Diary','Pinned':'if pinned','The day after a Crew':'half','With cards costing 10 or more in all':'big day','With 3 different stamina costs':'mixed costs','After a day with links':'half','Last week, each place visited':'per place','If it works':'if it works','If it backfires':'on backfire',Tonight:'tonight','After 2 cheap stops in 3 days':'2 cheap','After 2 days off air':'off air','After 2 good days running':'2 good','After 3 good days running':'3 good','After a backfire':'after loss','After a bigger Diary':'replay','After a good Local Diary':'Local win','After a good Media Diary':'Media win','After a good day':'after win','After losing Standing':'if robbed','At the rival’s stop, after missing them':'at rival','Beside any Local stop':'any stop','Each Media Diary in 3 days':'per Media','Each earlier visit here':'per visit','Each other place in 3 days':'per place','Each pinned card you play':'per pin','Media Diary tomorrow':'if on air','Repeating yesterday’s Diary':'on repeat','Same place as yesterday':'same place','Somewhere new this campaign':'new place','The day after a Local Crew':'Local Crew','The day after a Media Crew':'Media Crew','The day after a Media Diary':'after Media','Third place in 4 days':'3rd place','Unity 67% or more':'Unity 67','With 3 kinds of card':'3 kinds','With a hearing Diary':'hearing','Within 3 days of Doorknocking':'after doors','Within 3 days of a hearing':'hearing','With cards costing 6 or less in all':'cheap day','With under 15 PP':'if broke','With 10 PP or more':'for 10 PP','At a stop costing 4 or more':'big stop','If a Media Diary backfires':'on backfire','With a Local Diary':'on Local','With a Media Crew':'on Media','Unity above 33%':'Unity','With a Local Crew costing 3 or more':'big Crew','With no Media cards':'no Media','Unity 33% or less':'if tired','At the rival’s stop':'at rival','Away from the rival':'no rival','Keeps a hearing':'hearing','Support 33% or less':'if low','Confidence 33% or less':'if low','Repeat visit':'on repeat',
 'After Full Mobilisation':'if tired','Home base':'base',Risk:'risk','If it fails':'if it fails',Funds:'funds',Travel:'travel','Large area':'big area','Small area':'small area','Far areas':'far areas',Standing:'standing',Repeat:'repeat',Tomorrow:'tomorrow',Discount:'included','Early votes':'swing','Today’s Issue':'today'}
const phrases:Record<string,string>={'Clears rival pressure':'Calms rival','Stops it growing':'Holds rival','Counts in full':'Counts in full','Free travel':'Free travel','No crew effects or pairs':'No crew effects'}
/** A card whose wait is over says so, and drops the condition. */
export const shortRule=(r:Rule):string=>r.ready?'✓ '+(r.text==='Free'?'Free now':(m=>m?m[0]+' now':words(r).replace(/ next$/,''))(r.text.match(/^[+−]\d+/))):words(r)
const words=(r:Rule)=>phrases[r.text]??faces[r.text]??(r.text.match(/^[+−][\d.]+%?/)?.[0]??'')+' '+(brief[r.when as When]??r.text.replace(/^[+−][\d.]+%? /,''))
type Context={/** N3: the campaign so far, for cards that remember. */so?:State,/** N1.4 preview rules. */fresh?:boolean,card:Card,row:number,national:boolean,price?:number,last?:boolean,desk?:Desk,travel?:boolean,baseFree?:boolean,stateStanding?:number,previous?:Card[],turn?:number,area?:{name:string,size:string,held?:number}}
export function cardRules({so,fresh,card:c,row,national,price=c.cost,last=false,desk,travel,baseFree,stateStanding,previous=[],turn=1,area}:Context):Rule[]{
 const gains:Rule[]=[],costs:Rule[]=[]
 const gain=(when:When,text:string)=>gains.push({kind:'gain',when,text}),cost=(when:When,text:string)=>costs.push({kind:'cost',when,text})
 const track=national?'Confidence':'Support'
 if(c.meeting)return [{kind:'gain',when:'Team Meeting',text:'+15 Unity'},{kind:'cost',when:'Always',text:'No crew effects or pairs'}]
 if(row===0){
  if(atRival(c))gain('At this stop',national?'+0.5 pitch':'Clears rival pressure')
  if(atRival(c)||c.tag==='contest')cost('Risk',national?'+12 points':'+29 points')
  if(c.poll)gain('Polling place','Counts in full')
  if(baseFree)gain('Home base','Free travel')
  const lost=daily&&!c.poll&&c.name&&c.tag!=='rest'?Math.round((1-voteScale(turn))*100):0
  if(lost)cost('Early votes','−'+lost+'% swing')
  if(travel&&!(fresh&&(c.id==='road'||c.id==='mobile')))cost('Travel','+1 stamina')
 }
 if(row===1){
  if(c.id==='rally')gain('If it works','+10 '+track)
  if(c.id==='forum')gain('Keeps a hearing','+10 '+track+(turn<=DAYS-2?', or promise one':''))
  if(c.id==='listen'){
   gain('Keeps a hearing','+10 '+track)
   gain(national?'Confidence 33% or less':'Support 33% or less','+10 '+track)
   if(national)gain('Repeat visit','+10 '+track)
  }
  if(c.id==='prep')gain('After Full Mobilisation','+10 Unity')
  if(c.tag==='media'&&!everyday.get(c.id)?.ownRisk)cost('Risk',national?'+6 points':'+21 points')
  if(c.tag==='media'&&national&&!everyday.get(c.id)?.ownRisk)cost('If it fails','−10 '+track)
  if(c.id==='rally')cost('Always','−10 Unity')
  if(desk)cost('Funds','−'+actions[visitAction(c,desk)].cost)
  if(!national&&previous[1]?.id===c.id)cost('Repeat','−9 reach')
 }
 if(row===2){
  if(c.tag==='media'&&(!fresh||c.id==='media'||c.id==='camera'))gain('Risk',national?'−8 points':'−15 points')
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
 // A crowded stop keeps its job for the reader. Free travel is only news when the trip would have cost something.
 if(fresh)for(const r of (national?nationalJobs[c.id]??everyday.get(c.id)?.national:undefined)??jobs[c.id]??everyday.get(c.id)?.rules??[])if(r.when!=='Travel'||travel)(r.kind==='cost'?costs:gains).push(row===0&&gains.length+costs.length>1?{...r,quiet:true}:r)
 const proof=fresh&&so&&!c.meeting?everyday.get(c.id)?.proof?.(so):undefined
 if(proof){const lists=[gains,costs];if(proof[0]){const at=gains.findIndex(r=>everyday.get(c.id)!.rules.some(x=>x.when===r.when));if(at>=0)gains[at]={...gains[at],ready:true}};lists[proof[0]?0:1].push({kind:proof[0]?'gain':'cost',when:proof[0]?'Ready':'Waiting',text:proof[1],quiet:true})}
 const pair=fresh?pairRule(c,row,partners,national?nationalRewards:undefined):partner(c,row)
 if(row===0&&national&&stateStanding&&gains.length+costs.length+Number(!!pair)<4)gain('Standing','+'+(stateStanding*(fresh?.08:.02)).toFixed(2)+' points')
 if(row===0&&area?.held&&gains.length+costs.length+Number(!!pair)<4)gain('Standing','+'+area.held*(c.poll?3:2)+' reach')
 if(row===0&&area&&area.size!=='medium'&&gains.length+costs.length+Number(!!pair)<4)(area.size==='large'?gain:cost)(area.size==='large'?'Large area':'Small area',area.size==='large'?'+3 reach':'−2 reach')
 return [...gains,...costs,...(pair?[pair]:[])]
}
export const tagName=(c:Card)=>atRival(c)&&!daily?'Rival':c.tag==='contest'?'Contest':c.tag[0].toUpperCase()+c.tag.slice(1)
