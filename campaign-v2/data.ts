export type Seat={n:string,st:string,rg:string,inc:string,mem:string,b:number[]}
type Place=[number|null,number|null,number,number,number,string]
type Result={b:Place[],f:[string,string][],t:Record<string,[number,number]>}
declare global {
  interface Window { SIM:{DATA:{seats:Seat[]}},BOOTHS2025:Record<string,Result> }
}
export const seats=window.SIM.DATA.seats
export const historical=(name:string)=>name==="O'Donoghue"?'Grey':name
export const results=(name:string)=>window.BOOTHS2025[historical(name)]
const trimmed=(name:string)=>name.replace(/ \(.*\)$/,'')
/** A real early voting centre in any seat, or a booth on election day, for a national polling stop. */
export function pollPlace(seat:string,turn:number,day:boolean){
 const rows=results(seat).b.filter(b=>b[4]===(day?1:5)&&b[0]!=null&&(day||b[2]>=500)&&!b[5].startsWith('EAV'))
 const name=trimmed(rows[(turn*7+seat.length)%rows.length]?.[5]??seat)
 return day?name+' Booth':name.replace(/ ([A-Z'’ -]+ )?PPVC$/,'')+' Pre-Poll'
}
export const colours:Record<string,string>={ALP:'#b03445',LNP:'#245789',GRN:'#347852',IND:'#887043',ONP:'#ad5123'}
export const candidates=[
  ['Ali France','Dickson','Local campaigner','ALP'],
  ['Jim Chalmers','Rankin','Treasury brief','ALP'],
  ['Elizabeth Watson-Brown','Ryan','Community organiser','GRN'],
  ['Angus Taylor','Hume','Economic policy','LNP'],
  ['Anthony Albanese','Grayndler','Incumbency','ALP'],
  ['Pauline Hanson','Queensland','National profile','ONP']
]
const senators=new Set(['Pauline Hanson','Penny Wong','Katy Gallagher','Murray Watt','David Shoebridge','Matt Canavan','Larissa Waters','Sarah Hanson-Young','Nick McKim','Mehreen Faruqi','Penny Allman-Payne','Steph Hodgins-May','Malcolm Roberts','Michaelia Cash','Bridget McKenzie','Jane Hume','James Paterson','Jacinta Nampijinpa Price','Jenny McAllister','Anne Ruston','Claire Chandler','Sarah Henderson','Andrew Bragg','James McGrath','Dave Sharma'])
const portraitNames:Record<string,string>={'Anne Maree Stanley':'Anne Stanley','Luke John Gosling':'Luke Gosling','Matt Canavan':'Matthew Canavan'}
export const imageOf=(n:string)=>'../assets/img/members/'+(senators.has(n)?'sen-':'')+(portraitNames[n]??n).toLowerCase().replaceAll('à','a').replaceAll(/['’]/g,'').replaceAll(' ','-')+'.jpg'
/** Senators whose parliamentary portrait is in the game. */
export const isSenator=(name:string)=>senators.has(name)
/** The official parliamentary portrait, framed on the face for the small picture in the top bar. */
export const portraitOf=(name:string)=>({src:imageOf(name).slice(3),pos:'50% 12%'})
