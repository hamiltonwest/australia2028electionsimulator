// The table on the back of a card: what happened, when, and by how much. No screens here, so tests can read it.
import type {Career} from './Career'
const place=(n:number)=>n+(['','st','nd','rd'][n]??'th')
export type Side='Govt'|'Opp'|'Crossbench'
/** Who formed government after a win that year. Nobody here has a by-election early in a year that government changed. */
const labor=(y:number,state?:string)=>state?(states[state]??[]).some(([a,b])=>y>=a&&y<b):y>=1929&&y<1931||y>=1942&&y<1949||y>=1972&&y<1975||y>=1983&&y<1996||y>=2007&&y<2013||y>=2022
/** The same for each state, by election year. */
const states:Record<string,[from:number,to:number][]>={NSW:[[1995,2011],[2023,9999]],VIC:[[1982,1992],[1999,2010],[2014,9999]],QLD:[[1932,1957],[1989,1996],[1998,2012],[2015,2024]],WA:[[2001,2008],[2017,9999]],SA:[[2002,2018],[2022,9999]]}
/** People who won seats for a party other than the one on their card. */
const earlier:Record<string,[party:'ALP'|'LIB',until:number]>={malcolm_turnbull:['LIB',9999],mark_latham:['ALP',9999],don_chipp:['LIB',9999],barnaby_joyce:['LIB',2025],andrew_gee:['LIB',2022],bob_katter:['LIB',1998]}
export function sideAt(id:string,party:string|undefined,year:number,state?:string):Side{
 const old=earlier[id],p=old&&year<=old[1]?old[0]:party
 return p==='ALP'?labor(year,state)?'Govt':'Opp':['LIB','LNP','NAT','CLP'].includes(p??'')?labor(year,state)?'Opp':'Govt':'Crossbench'
}
/** The usual bands, in points over 50. */
const safety=(m:number)=>m>=20?'Very safe':m>=10?'Safe':m>=6?'Fairly safe':'Marginal'
type Row={year:number,text:string,/** A job, not just another win. */job:boolean,result?:string,change?:number,under?:string,best?:boolean}
const short:Record<string,string>={'New South Wales':'NSW',Victoria:'VIC',Queensland:'QLD','Western Australia':'WA','South Australia':'SA',Tasmania:'TAS'}
/** The card already wears its state, so the rows don't spell it out. */
const brief=(text:string)=>text.replace(/, (NSW|WA|Victoria|Queensland|South Australia)$/,'').replace(/South Australian? |Western Australian? |Queensland |Victorian /,m=>({S:'SA ',W:'WA ',Q:'QLD ',V:'VIC '} as Record<string,string>)[m[0]]).replace(/South Australia$/,'SA').replace(/Western Australia$/,'WA')
/** Elections and jobs in one list, in the order they happened. */
export function careerLog(c:Pick<Career,'state'|'margins'|'unopposed'|'senate'|'career'|'spans'>,side:(year:number)=>Side):Row[]{
 // The second line only fits on a shorter career.
 const roomy=new Set([...(c.margins??[]).map(x=>x[0]),...c.career.map(x=>x[0])]).size<=8
 const wins=c.senate?c.senate.map(([y,p,v,n])=>({y,v:v as number|null,under:place(p)+' on ticket · '+n+(n===1?' seat won':' seats won')})):(c.margins??[]).map(([y,v])=>({y,v,under:roomy?(v===null?'Margin not recorded':safety(v)+' seat')+' · '+side(y):undefined}))
 const found=wins.flatMap(w=>w.v===null?[]:[w.v]),hi=Math.max(...found),rows:Row[]=[]
 let last:number|undefined,before:number|undefined
 const won=new Map(wins.map(w=>{
  const change=w.v===null||last===undefined?undefined:Math.round((w.v-last)*10)/10,again=c.unopposed?.includes(w.y)?'Elected Unopposed':before===undefined?'Elected':w.y-before>(c.senate?7:c.state?5:4)?'Elected Again':'Re-elected'
  if(w.v!==null)last=w.v
  before=w.y
  return [w.y,{result:w.v===null?'–':w.v.toFixed(1)+(c.senate?'%':''),change,under:w.under,best:found.length>1&&w.v===hi,again}] as const
 }))
 for(const year of [...new Set([...won.keys(),...c.career.map(x=>x[0])])].sort((a,b)=>a-b)){
  const w=won.get(year),jobs=c.career.filter(x=>x[0]===year).map(x=>c.state?brief(x[1]):x[1]),at=Math.max(0,jobs.findIndex(t=>/^(Elected|Senator)/.test(t)))
  if(!w){rows.push(...jobs.map(text=>({year,text,job:true})));continue}
  const {again,...paid}=w
  if(!jobs.length)rows.push({year,text:again,job:false,...paid})
  jobs.forEach((t,k)=>rows.push({year,text:k===at?t.replace(/^Senator for (.+)$/,(_,s:string)=>'Senator for '+(short[s]??s)):t,job:true,...(k===at?paid:{})}))
 }
 const ends=(c.spans??[]).flatMap(([,s])=>s.map(x=>x[1])),end=Math.max(0,...ends)
 if(end&&end<2027&&!c.career.some(x=>x[0]===end))rows.push({year:end,text:c.spans!.some(([n])=>n==='Senate')?'Left the Senate':'Left Parliament',job:true})
 return rows
}
