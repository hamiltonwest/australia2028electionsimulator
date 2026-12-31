// N1.4: the new card rules in the national campaign. The cards are the same. What they build belongs to a state, not an area.
// Both leaders play these rules. Only the rival's announced move against you is one-sided, as it is in a seat.
import type {Attributes} from './attributes.ts'
import type {Rule} from './cardRules.ts'
import type {Pick3} from './hand.ts'
import type {House} from './house.ts'
import type {Party} from './federalAI.ts'
import type {Note} from './planNotes.ts'
import {numbers,pay,type Intent,type Receipt} from './newRules.ts'
import {roll} from './trail.ts'

/** `step`: hundredths of a point a standing adds to a visit. `ease`: reach the pitch and the visit are measured from, below today's 39. */
/** `deckEase` replaces `ease` for a leader with a deck, whose hands carry a little more reach (BALANCE-B2, C3). */
export const national={step:8,attack:6,teamShare:.5,audienceShare:1/3,ease:2,deckEase:0}
export type Ground={teams:Record<string,true>,planted:Record<string,true>,lostIn:Record<string,true>,story:number,kept:number,intents:Intent['kind'][]}
export const newGround=():Ground=>({teams:{},planted:{},lostIn:{},story:0,kept:0,intents:[]})
export type StateIntent={kind:Intent['kind'],state:string,seat:string}
/** Known before the hand is dealt. It follows the rival leader's own stop. */
export function stateIntent(seed:number,turn:number,g:Ground,standing:Readonly<Record<string,number>>,rival:{seat:string,state:string}):StateIntent{
 const last=g.intents.slice(-2);let kind:Intent['kind']=roll(seed,'national-intent',turn)<.62?'canvass':'attack'
 if(last.length===2&&last[0]===kind&&last[1]===kind)kind=kind==='canvass'?'attack':'canvass'
 if(kind==='canvass'&&!standing[rival.state])kind='attack'
 return {kind,...rival}
}
export type Fresh={/** Deep Canvass. */deep?:boolean,decks?:true,ground:Ground,turn:number,tracks?:Attributes,intent?:StateIntent}
/** Reach, risk, loss and travel the cards add to a trip. */
export function tripTerms(f:Fresh,p:Pick3){
 const [v,d,c]=p,g=f.ground,crew=c.meeting?'':c.id,media=d.tag==='media',spends=media&&g.story>=f.turn&&g.story>0,paid=pay(p),notes:Note[]=[]
 if(spends)notes.push(['Banked story',numbers.story])
 if(spends&&crew==='digital')notes.push(['Digital Team, on the story',numbers.amplify])
 if(crew==='press'&&media)notes.push(['Press Delegation, with a Media Diary',numbers.delegation])
 if(crew==='union'&&d.tag!=='local')notes.push(['Union Organisers, without a Local Diary',-6])
 if(v.id==='sausage'&&g.kept>0)notes.push(['A hearing you kept',numbers.booth])
 if(paid.name==='Briefing Room')notes.push(['Briefing Room',numbers.briefing])
 if(paid.name==='Airwaves Blitz')notes.push(['Airwaves Blitz',numbers.airwavesReach])
 if(paid.name==='Booth Captain')notes.push(['Booth Captain',numbers.boothReach])
 const staffed=v.id==='church'&&(f.tracks?.unity??0)>=44
 if(staffed)notes.push(['Branch staffs the booth',numbers.booth])
 const covered=!!v.contested&&d.tag!=='rest'
 return {ease:f.decks?national.deckEase:national.ease,paid,notes,spends,staffed,covered,briefing:paid.name==='Briefing Room',extra:notes.reduce((n,x)=>n+x[1],0),
  risk:media&&f.intent?.kind==='attack'&&!covered&&d.id!=='callin'?national.attack:0,shielded:v.id==='queue'&&d.cost<=2,calm:v.id==='studio',steady:!c.meeting&&(crew==='media'||crew==='camera'),
  lossScale:(crew==='research'&&media?.5:1)*(v.id==='showground'&&v.contested?1.25:1),travels:v.id!=='road'&&v.id!=='mobile'&&paid.name!=='Highway Blitz',next:(paid.name==='Morning Rush'&&!f.decks?1:0)+(paid.name==='Highway Blitz'?1:0)}
}
export type TripTerms=ReturnType<typeof tripTerms>
/** The closest other seat in this state that the party is in the running for. */
export const secondSeat=(poll:House,party:Party,seat:string,state:string)=>poll.rows.filter(r=>r.state===state&&r.name!==seat&&(r.winner===party||r.runner===party)).sort((a,b)=>a.margin-b.margin)[0]?.name
/** The extra seats a visit reaches: a team's work, and a debate's second audience. Shown before confirming. */
export function reaches(f:Fresh,p:Pick3,poll:House,party:Party,seat:string,state:string,gain:number,cash:boolean){
 const out:{seat:string,effect:number,why:string}[]=[],second=secondSeat(poll,party,seat,state)
 if(!second)return out
 if(cash&&f.ground.teams[state])out.push({seat:second,effect:Math.round(gain*national.teamShare),why:'Your '+state+' team'})
 if(pay(p).name==='National Audience')out.push({seat:second,effect:Math.round(gain*national.audienceShare),why:'National Audience'})
 return out
}
/** What the day leaves behind in the states. The forecast and the result both come from here. */
export function settleStates(f:Fresh,p:Pick3,t:TripTerms,standing:Readonly<Record<string,number>>,state:string,success:boolean,cash:boolean){
 const [v,d,c]=p,crew=c.meeting?'':c.id,g=f.ground,name=t.paid.name,next:Record<string,number>={...standing},teams={...g.teams},planted={...g.planted},lostIn={...g.lostIn},receipts:Receipt[]=[]
 const say=(mark:Receipt['mark'],source:string,text:string)=>{receipts.push({mark,source,text})}
 let unity=0,story=g.story
 if(cash&&teams[state]){delete teams[state];say('note',state+' team','Spent on a second seat')}
 const there=f.intent?.state??''
 if(f.intent?.kind==='canvass'&&next[there]){
  if(t.covered)say('held',there,'You met the rival. No Standing lost')
  else if(crew==='phones')say('held',there,'Phone Bank held the state')
  else if(name==='Inbox Cleared')say('held',there,'Inbox Cleared held the state')
  else if(teams[there]){delete teams[there];say('held',there,'Your team stopped the loss and is spent')}
  else{next[there]--;lostIn[there]=true;say('loss',there,'Rival unanswered. Standing '+(next[there]+1)+' → '+next[there])}
 }
 if(success){
  const was=next[state]??0,friendly=v.id==='home',plus=(name==='Packed Hall'||name==='Taking the Fight to Them'?1:0)+(v.id==='swing'&&lostIn[state]?1:0)+Number(!!f.deep)
  next[state]=Math.min(3,was+(friendly?0:1)+plus)
  if(next[state]>was)say('gain',state,'Standing '+was+' → '+next[state])
  if(plus&&next[state]-was<(friendly?0:1)+plus)say('note',name||'Marginal Area','Standing is full, so nothing extra lands')
  if(friendly){unity=numbers.unity;say('gain','Friendly Crowd','+'+numbers.unity+' Unity, in place of a Standing')}
  if(d.id==='doors'){
   if(planted[state])say('note','Doorknocking',state+' has already had its team')
   else if(Object.keys(teams).length>=numbers.teams)say('note','Doorknocking','Three teams is the most you can have')
   else{teams[state]=planted[state]=true;say('gain','Doorknocking','Team placed in '+state)}
  }
 }else{
  if(t.paid.named&&name!=='Inbox Cleared'&&name!=='Morning Rush')say('note',name,'No reward on a backfire')
  if(d.id==='doors')say('note','Doorknocking','No team placed on a backfire')
 }
 if(t.staffed){unity-=10;say('loss','Church Hall Booth','−10 Unity to staff the booth')}
 if(t.spends){story=0;say('gain','Banked Story','Used today')}
 else if(story&&story<=f.turn){story=0;say('loss','Banked Story','Expired unused')}
 if(success&&name==='Front Page'&&f.turn<21){story=f.turn+1;say('gain','Front Page','Story banked. Tomorrow’s Media Diary gains '+numbers.story+' reach')}
 for(const k of Object.keys(next))if(!next[k])delete next[k]
 return {standing:next,ground:{...g,teams,planted,lostIn,story,kept:g.kept-(v.id==='sausage'&&g.kept>0?1:0)} as Ground,unity,receipts}
}
/** The Messiah: half the visit's gain again, in the closest seat of each state that echoes it. */
export const echoSeats=(poll:House,party:Party,states:readonly string[],gain:number)=>states.flatMap(state=>{const seat=secondSeat(poll,party,'',state);return seat?[{seat,effect:Math.round(gain*.5),why:'The Messiah, in '+state}]:[]})
export const stateIntentWords=(i:StateIntent)=>i.kind==='canvass'?'Rival canvass. '+i.state+' loses 1 Standing tonight':'Rival attack. Media Diary +'+national.attack+' risk today'
/** Cards whose national job reads differently. An empty list means the job has no national version. */
export const nationalJobs:Record<string,Rule[]>={
 prepollshop:[],research:[{kind:'gain',when:'If it backfires',text:'Halves a Media loss'}],showground:[{kind:'cost',when:'If it backfires',text:'25% more lost if met'}]
}
export const nationalRewards:Record<string,string>={
 'Packed Hall':'+1 Standing in this state','Taking the Fight to Them':'+1 Standing in this state','National Audience':'A third of the gain in a second seat',
 'Highway Blitz':'Free travel, +1 stamina tomorrow','Briefing Room':'+4 reach, halves risk','Airwaves Blitz':'+4 reach, +2 Confidence','Booth Captain':'+5 reach, +3 Unity'
}
export const teamJob='Half today’s gain in a second seat'
