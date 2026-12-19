export type Scope='local'|'national'
export const labels={
 local:{unity:'Campaign Unity',support:'Candidate Support'},
 national:{unity:'Party Unity',support:'Public Confidence'}
}
export type Attributes=Readonly<{scope:Scope,unity:number,support:number}>
function percentage(value:number){
 if(!Number.isFinite(value))throw Error('Invalid campaign percentage')
 return Math.max(1,Math.min(100,Math.round(value)))
}
// Rebuild from the order log on load. Never trust a saved running total.
export function attributes(scope:Scope,unity=50,support=50):Attributes{
 return {scope,unity:percentage(unity),support:percentage(support)}
}
// One capacity table for the deal, rival, forecasts and journal. Each track controls its own row.
export const slotsAt=(value:number)=>value<=33?1:value<=66?2:3
export type Slots=readonly [diary:number,crew:number]
export const handSlots=(tracks?:Attributes):Slots=>tracks?[slotsAt(tracks.support),slotsAt(tracks.unity)]:[3,3]
// Recovery opens whenever a track has reduced its row to one card.
export const depleted=(value:number)=>slotsAt(value)===1
export const nextSlotAt=(value:number)=>value<=33?34:value<=66?67:0
export const band=(value:number)=>value<=30?'Low':value<75?'Steady':'High'
