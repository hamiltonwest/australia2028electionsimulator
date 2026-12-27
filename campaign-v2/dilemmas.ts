import {roll} from './trail.ts'
import type {Attributes} from './attributes.ts'
import type {Treasury} from './politicalPower.ts'

export const responses={
 restTeam:{name:'Shorten the Shift',unity:15,support:-8},
 extend:{name:'Keep the Doors Open',unity:-12,support:10},
 consult:{name:'Consult the Team First',unity:10,support:-12},
 explain:{name:'Take Questions Live',unity:-8,support:15}
}
export type ResponseId=keyof typeof responses

// One opportunity per four-turn window, separated by at least three turns.
// The same timing applies to both national campaigns, independent of draw or risk rolls.
export function dilemmas(book:Treasury,tracks:Attributes,turn:number){
 const block=Math.floor((turn-3)/4)
 if(book.seed===undefined||block<0||block>=4||
   turn!==3+4*block+Number(roll(book.seed,'dilemma-date',block)<.5))return []
 const crowded=roll(book.seed,'dilemma-story',block)<.5
 const prompt=crowded?'The hall is still packed, but volunteers are exhausted.':
  'A leaked proposal has split the team. Reporters want an answer tonight.'
 const ids:ResponseId[]=crowded?['restTeam','extend']:['consult','explain']
 const label=tracks.scope==='national'?'Confidence':'Support'
 const signed=(n:number)=>(n>0?'+':'')+n
 return ids.map(id=>{
  const {name,unity,support}=responses[id]
  const reason=tracks.unity+unity<1||tracks.support+support<1?'Insufficient points':
   (unity>0?tracks.unity:tracks.support)===100?'Already at 100%':''
  return {id,name,prompt,reason,cost:0,gap:1,max:20,left:20,
   detail:signed(unity)+' Unity · '+signed(support)+' '+label}
 }).filter(option=>!option.reason)
}
/** With a campaign office, only the free choices of the old Decisions tab remain. */
export const officeDecision=(id:string)=>id==='meeting'||Object.hasOwn(responses,id)
