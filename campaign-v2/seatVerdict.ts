/** How a national campaign went, in seats against its opening poll. The bands come from real elections (BALANCE-B2). */
const bands:[number,string][]=[[15,'A brilliant campaign'],[6,'A strong campaign'],[-5,'An ordinary campaign'],[-14,'A poor campaign'],[-Infinity,'A disastrous campaign']]
export const seatVerdict=(from:number,to:number)=>{
 const d=to-from,n=Math.abs(d)
 return bands.find(([least])=>d>=least)![1]+(d?': you '+(d>0?'gained':'lost')+' '+n+' seat'+(n===1?'':'s')+' from where you started.':': you finished where you started.')
}
