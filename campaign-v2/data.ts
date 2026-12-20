export type Seat={n:string,st:string,rg:string,inc:string,mem:string,b:number[]}
type Place=[number|null,number|null,number,number,number,string]
type Result={b:Place[],f:[string,string][],t:Record<string,[number,number]>}
declare global {
  interface Window { SIM:{DATA:{seats:Seat[]}},BOOTHS2025:Record<string,Result> }
}
export const seats=window.SIM.DATA.seats
export const historical=(name:string)=>name==="O'Donoghue"?'Grey':name
export const results=(name:string)=>window.BOOTHS2025[historical(name)]
export const colours:Record<string,string>={ALP:'#b03445',LNP:'#245789',GRN:'#347852',IND:'#887043',ONP:'#ad5123'}
export const candidates=[
  ['Ali France','Dickson','Local campaigner','ALP'],
  ['Jim Chalmers','Rankin','Treasury brief','ALP'],
  ['Elizabeth Watson-Brown','Ryan','Community organiser','GRN'],
  ['Angus Taylor','Hume','Economic policy','LNP'],
  ['Anthony Albanese','Grayndler','Incumbency','ALP'],
  ['Pauline Hanson','Queensland','National profile','ONP']
]
export const imageOf=(n:string)=>'../assets/img/members/'+(n==='Pauline Hanson'?'sen-':'')+n.toLowerCase().replaceAll(' ','-')+'.jpg'
