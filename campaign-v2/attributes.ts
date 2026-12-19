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
export const band=(value:number)=>value<=30?'Low':value<75?'Steady':'High'
