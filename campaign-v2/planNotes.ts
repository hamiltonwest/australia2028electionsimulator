// N1.1: where a plan's reach and price come from. Every line has a source, and the lines add up to the total.
import type {Pick3} from './hand.ts'
import type {assess} from './cardRun.ts'
import type {itinerary} from './tour.ts'
export type Note=[name:string,amount:number]
type Local=Omit<ReturnType<typeof assess>,'swing'>
const kept=(notes:Note[])=>notes.filter(([,n])=>n)
export function reachNotes(a:Local,cards:Pick3,who:{candidate:string,leader:string}):Note[]{
 const area=a.area?.name??'this area'
 return [['Three cards',cards.reduce((n,c)=>n+c.reach,0)],...kept([[a.pair.name,a.pair.boost],['Today’s Issue',a.matched?9:0],...(a.now?.notes??[]),...(a.hq?.reachNotes??[]),['Repeated Diary card',a.repeat?-9:0],['Doorknock Blitz',a.knock],
  [area+(a.size>0?', a large area':', a small area'),a.size],['Standing in '+area,a.standing],[a.local.on?.length?who.candidate+', '+a.local.on.join(' and '):who.candidate,a.local.reach],[a.trait.on?.length?who.leader+', '+a.trait.on.join(' and '):who.leader,a.trait.reach],['Rival’s '+(a.tacticName??'tactic').toLowerCase(),a.adjustment]])]
}
const printed=(cards:Pick3)=>cards.reduce((n,c)=>n+c.cost,0)
export const costNotes=(a:Local,cards:Pick3,leader:string):Note[]=>[['Three cards',printed(cards)],...kept([[a.now?'Both links lit':a.pair.name,-a.pair.discount],[a.trait.on?.length?leader+', '+a.trait.on.join(' and '):leader+', Volunteers',-a.trait.discount],[a.local.on?.length?'Candidate, '+a.local.on.join(' and '):'Candidate',-(a.local.discount??0)],['Travel',a.travel],...(a.hq?.notes??[])])]
export const tripCostNotes=(t:ReturnType<typeof itinerary>):Note[]=>[['Three cards',printed(t.cards)],...kept([[t.pair.name,-t.pair.discount],['Interstate travel',t.travel],['Hearing assistance',-t.relief],...(t.office?.notes??[])])]
export const signedNote=([name,n]:Note,i:number):[string,string]=>[name,i===0?String(n):(n>0?'+':'−')+Math.abs(n)]
