/** Party colours from the main simulator. The LNP and CLP keep the separate colours it gives them. */
export const official:Record<string,string>={ALP:'#E13940',COA:'#1C4F9C',LIB:'#1C4F9C',LNP:'#2E8FD9',CLP:'#B8732E',NAT:'#006946',GRN:'#10C25B',ON:'#F36C21',IND:'#8c9196',KAP:'#8b2635',CSA:'#0fa3b1',XEN:'#FFA24C',
 OTH:'#5c6065'} // Everyone else is a darker grey than the independents.
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
/** The same colour, washed towards the desk's paper. */
export const wash=(party:string,amount:number)=>'#'+rgb(official[party]??official.OTH).map((v,i)=>Math.round(v+(rgb('#e9e1cd')[i]-v)*amount).toString(16).padStart(2,'0')).join('')
/** Bars, pies and borders. Dark blue and dark green need a little more paper to show on the dark bar. */
export const solid=(party:string)=>wash(party,({COA:.24,LIB:.24,NAT:.24,IND:.22} as Record<string,number>)[party]??.12)
/** Text for a chip in a party's colour: whichever of ink and paper reads better. */
export const onChip=(party:string)=>{const [r,g,b]=rgb(solid(party)).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b>.25?'#1a1814':'#fffaf0'}
/** The map, where black names and pins sit on top. */
export const tint=(party:string)=>wash(party,party==='KAP'?.42:.5)
type Primary={n:string,b:number[]}
/** Which party room a Coalition seat belongs to, by the same rule as the main simulator. */
export function coalitionParty(state:string,b:number[]|undefined){
 if(state==='QLD')return 'LNP'
 if(state==='NT')return 'CLP'
 return (b?.[2]??0)>(b?.[1]??0)?'NAT':'LIB'
}
export function seatParty(code:string,seat:{name:string,state:string},seats:Primary[]){
 return code==='COA'?coalitionParty(seat.state,seats.find(s=>s.n===seat.name)?.b):code
}
export const partyNames:Record<string,string>={ALP:'Labor',COA:'Coalition',LIB:'Liberal',NAT:'Nationals',LNP:'LNP',CLP:'CLP',GRN:'Greens',ON:'One Nation',IND:'Independent',CSA:'Community Strong',KAP:'Katter’s Party',XEN:'Centre Alliance',OTH:'Others'}

// The electoral commission files a party under a different code in some states (GVIC is the Victorian Greens).
const filed:Record<string,string>={LP:'Liberal',NP:'Nationals',NAT:'Nationals',GVIC:'Greens',CA:'Centre Alliance',DEM:'Democrats',LCP:'Legalise Cannabis',HMP:'Legalise Cannabis',CYA:'Trumpet of Patriots',FFPA:'Family First',LTP:'Libertarian',AJP:'Animal Justice'}
/** A party's everyday name, whatever code a result files it under. */
export const partyWord=(code:string)=>filed[code]??partyNames[code]??code
