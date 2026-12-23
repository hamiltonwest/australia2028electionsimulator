import {partyNames} from './partyColours'
// White marks from the main game's small party icons, to sit on each party's colour.
const marks=Object.fromEntries(Object.entries(import.meta.glob('./partyMarks/*.png',{eager:true,import:'default'}) as Record<string,string>).map(([k,v])=>[k.slice(13,-4),v]))
// Legalise Cannabis is still filed under its old name, Help End Marijuana Prohibition.
export function Mark({code}:{code:string}){return marks[code]?<img src={marks[code]} alt={partyNames[code]??code}/>:<>{code==='HMP'?'LCP':code.slice(0,3)}</>}
