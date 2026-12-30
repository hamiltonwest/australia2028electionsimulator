import type {NationalPolicy} from './nationalPreferences.ts'
import openings from './openings.json' with {type:'json'}
import {columnsOf,type Side} from './sides.ts'
// The simulator stores primary votes by column and preference rounds by contender.
type Division={n:string,st:string,rg:string,b:number[],lead:number,k:number,lc:number,fv:number}
export type Prepared={
 seats:Division[],groups:{ab:string,n:string}[],colG:number[],coaON:number,
 MC?:number[][],colRow?:Record<number,number[][]>,MMR?:number[][],colT?:number[]
}
export type Round={ex:number,t:number[]}
export type Count={t:number[],lo:number,hi:number,share:number,mm:number}
export type Swing={national:number,seats?:Record<string,number>,states:Record<string,number>,regions:Record<string,number>}
export const neutral=():Swing=>({national:0,states:{},regions:{}})
export type Counter=(p:number[],lead:number,k:number,d:unknown,flow:unknown,split:boolean,lc:number,trace?:Round[])=>Count

function seatLaborTpp(p:number[],c:Count,k:number,data:Prepared):number{
 if((c.lo===0&&c.hi===1)||(c.lo===1&&c.hi===0)){
  const sum=c.t[0]+c.t[1]
  if(sum>0)return 100*c.t[0]/sum
 }
 const {MC,MMR,colT}=data
 if(MC&&MMR&&colT){
  const natIdx=data.groups.findIndex(g=>g.ab==='NAT')
  let alp=0,tot=0
  p.forEach((v,j)=>{
   if(!v)return
   tot+=v
   const g=data.colG[j]
   if(g===0){alp+=v;return}
   if(g===1||g===natIdx)return
   const row=j<5?MC[[0,1,1,2,3][j]]:(data.colRow?.[j]?.[k]??MMR[k*5+colT[j]])
   const a=row?.[0]??0,b=row?.[1]??0
   alp+=v*(a+b>0?a/(a+b):.5)
  })
  return tot>0?100*alp/tot:50
 }
 const coa=p[1]+p[2]
 return p[0]+Math.max(0,100-p[0]-coa)*.5
}

// `homeHtv`: how-to-vote cards changed by preference deals, for the home seat only (H3). The engine reads them from data.htv, as in the sandbox.
// `homeMix`: primary points added in the home seat to [Labor, Coalition, Greens, One Nation, independent], as the sandbox's demographic step does (H2).
export function house(data:Prepared,count:Counter,home:string,localPoints:number,swing=neutral(),scenario:Scenario='tight',homeHtv?:Record<number,unknown>,homeMix?:number[],side:Side='ALP',policy?:NationalPolicy){
 const country=policy?{...data,htv:policy.htv}:data
 const homeData=homeHtv?{...data,htv:{...policy?.htv,...homeHtv}}:country
 const tally:Record<string,number>={}
 const names:Record<string,string>={}
 const votes:Record<string,number>={}
 let formal=0,tppWeighted=0
 const flow={coaON:data.coaON,dCoa:policy?.dCoa??0,dLG:policy?.dLG??0}
 const rows=data.seats.map(s=>{
  // Fictional tight 2028 contest, with a smaller adverse swing in Dickson.
  const opening=(openings.seats as unknown as Record<string,Record<string,Record<string,number>>>)[s.n]?.[scenario]
  const base=opening?0:s.n==='Dickson'?-3.4:-5.6
  const shift=base+scenarios[scenario].shift+swing.national+(policy?.shift??0)+(swing.states[s.st]??0)+(swing.regions[s.rg]??0)+(swing.seats?.[s.n]??0)+(s.n===home&&side==='ALP'?localPoints:0)
  const sum=s.b.reduce((a,b)=>a+b,0)
  const p=opening?s.b.map((_,j)=>opening[j]??0):s.b.map(v=>100*v/sum)
  const coalition=p[1]+p[2]
  // With One Nation this strong, votes Labor wins come from both parties on the right, in proportion.
  const right=opening&&shift>0?p[4]:0
  const delta=Math.max(-p[0],Math.min(coalition+right,shift))
  p[0]+=delta
  if(right>0){
   const keep=1-delta/(coalition+right)
   p[1]*=keep;p[2]*=keep;p[4]*=keep
  }else if(coalition>0){
   p[1]*=1-delta/coalition
   p[2]*=1-delta/coalition
  }
  if(localPoints&&side!=='ALP'&&s.n===home){
   // Another party's campaign wins votes from every serious rival, in proportion.
   const mine=columnsOf(side,s.lc),have=mine.reduce((n,j)=>n+p[j],0),from=p.map((_,j)=>j).filter(j=>!mine.includes(j)&&p[j]>=5),pool=from.reduce((n,j)=>n+p[j],0)
   const won=pool>0?Math.max(-have,Math.min(pool,localPoints)):0
   if(won){for(const j of from)p[j]*=1-won/pool;if(have>0)for(const j of mine)p[j]*=1+won/have;else p[mine[0]]=won}
  }
  if(homeMix&&s.n===home){
   p[0]=Math.max(0,p[0]+homeMix[0])
   const coa=p[1]+p[2];if(coa>0){p[1]=Math.max(0,p[1]+homeMix[1]*p[1]/coa);p[2]=Math.max(0,p[2]+homeMix[1]*p[2]/coa)}
   if(p[3]>0)p[3]=Math.max(0,p[3]+homeMix[2])
   if(p[4]>0)p[4]=Math.max(0,p[4]+homeMix[3])
   const ic=side!=='ALP'&&side!=='COA'&&side!=='GRN'&&side!=='ON'||data.colG[s.lc]===4?s.lc:8;if(p[ic]>0)p[ic]=Math.max(0,p[ic]+homeMix[4])
   const t=p.reduce((a,b)=>a+b,0);for(let j=0;j<p.length;j++)p[j]*=100/t
  }
  const trace:Round[]=[]
  const c=count(p,s.lead,s.k,s.n===home?homeData:country,flow,false,s.lc,s.n===home?trace:undefined)
  const codes=[0,1,2,3,data.colG[s.lc],data.colG[c.mm]].map(i=>data.groups[i]?.ab??'OTH')
  const winner=c.share>.5?codes[c.hi]:codes[c.lo]
  const runner=c.share>.5?codes[c.lo]:codes[c.hi]
  const margin=Math.abs(c.share-.5)*100
  tally[winner]=(tally[winner]??0)+1
  const primary:Record<string,number>={}
  formal+=s.fv
  const laborTpp=seatLaborTpp(p,c,s.k,data)
  tppWeighted+=laborTpp*s.fv
  p.forEach((v,i)=>{
   if(!v)return
   const party=data.groups[data.colG[i]]
   names[party.ab]=party.n
   primary[party.ab]=(primary[party.ab]??0)+v
   votes[party.ab]=(votes[party.ab]??0)+v*s.fv
  })
  return {name:s.n,state:s.st,region:s.rg,winner,runner,margin,primary,codes,trace,/** Labor's two-party-preferred vote here, whoever the final two are, and the formal votes behind it. */tpp:laborTpp,formal:s.fv}
 })
 const local=rows.find(s=>s.name===home)
 if(!local)throw Error('Missing home electorate')
 for(const key in votes)votes[key]/=formal
 const tpp=formal>0?tppWeighted/formal:50
 const majority=Math.floor(rows.length/2)+1
 const government=Object.keys(tally).find(id=>tally[id]>=majority)
 return {rows,local,tally,names,votes,tpp,majority,government}
}
export type House=ReturnType<typeof house>
const alone=new WeakMap<Prepared,Map<string,Prepared>>()
/** The seat list cut down to one seat, for working out that seat's own result many times over. Seats never affect each other's count. */
export const onlySeat=(data:Prepared,seat:string):Prepared=>{
 const have=alone.get(data)??new Map<string,Prepared>();alone.set(data,have)
 if(!have.has(seat))have.set(seat,{...data,seats:data.seats.filter(s=>s.n===seat)})
 return have.get(seat)!
}
type Final={winner:string,runner:string,margin:number,primary:Record<string,number>}
export const inFinal=(l:Final,side:Side='ALP')=>l.winner===side||l.runner===side
/** The player's share after preferences. When their party misses the final two, its first preferences against the winner's stand in, always short of 45. */
export const shareOf=(l:Final,side:Side='ALP')=>{
 if(inFinal(l,side))return l.winner===side?50+l.margin:50-l.margin
 const a=l.primary[side]??0
 return Math.min(45,100*a/(a+(l.primary[l.winner]??0)||1))
}
/** The player's share for each local primary point. It must rise all the way, even where they fall out of the final two, or a point lost could read as a point won. */
export const shareTable=(list:readonly Final[],side:Side='ALP')=>{
 const t=list.map(l=>shareOf(l,side))
 if(side!=='ALP'){
  // Their opponent can change along the way. Keep the seat's real starting share and climb or fall from there.
  const at=(t.length-1)/2
  for(let k=at+1;k<t.length;k++)t[k]=Math.max(t[k],t[k-1]+.05)
  for(let k=at-1;k>=0;k--)t[k]=Math.min(t[k],t[k+1]-(inFinal(list[k],side)?.05:.4))
  return t
 }
 for(let k=t.length-2;k>=0;k--)if(!inFinal(list[k]))t[k]=Math.min(t[k],t[k+1]-.4)
 return t
}

export const scenarios={
 tight:{title:'On a knife edge',shift:0},
 tailwind:{title:'Labor recovery',shift:1},
 backlash:{title:'Coalition surge',shift:-2.5},
 // Beta: each opens on real 2026 polling, spread across the seats by the sandbox (openings.mjs).
 blues:{title:'Mid-Term Blues',shift:0},
 recovers:{title:'Labor Recovers',shift:0},
 rebirth:{title:'Coalition Rebirth',shift:0}
}
/** What each beta opening is about, and where its polls come from. */
export const moods:Partial<Record<Scenario,{line:string,polls:string,votes:number[]}>>={
 blues:{line:'Labor sits at a record low, One Nation leads on first preferences and nobody has a majority.',polls:'Poll average to '+openings.cutoff,votes:openings.national.blues},
 recovers:{line:'Labor is back to its January support and the One Nation surge has cooled.',polls:'Average of January 2026 polls',votes:openings.national.recovers},
 rebirth:{line:'Conservative voters come home. The Coalition takes four points back from One Nation.',polls:'Poll average to '+openings.cutoff+' + Coalition recovery',votes:openings.national.rebirth}
}
/** The House as slices for the top bar, with any seats not yet declared in the middle. */
export function houseSlices(tally:Record<string,number>,total:number,open=0){
 const [a,c,n]=[tally.ALP??0,tally.COA??0,tally.ON??0],named=n>=3?n:0
 return [{party:'ALP',value:a},...(named?[{party:'ON',value:named}]:[]),{party:'OTH',value:total-a-c-named-open},...(open?[{party:'OPEN',value:open}]:[]),{party:'COA',value:c}].filter(s=>s.value>0||s.party==='ALP'||s.party==='COA')
}
/** "Labor 68, Coalition 49, One Nation 22, others 11". One Nation is named once it holds enough seats to matter. */
export function houseLine(tally:Record<string,number>,total:number,sep=', '){
 const [a,c,n]=[tally.ALP??0,tally.COA??0,tally.ON??0],named=n>=3
 return ['Labor '+a,'Coalition '+c,...(named?['One Nation '+n]:[]),(sep===', '?'others ':'Others ')+(total-a-c-(named?n:0))].join(sep)
}
export type Scenario=keyof typeof scenarios
export const standardScenarios:Scenario[]=['tight','tailwind','backlash'],betaScenarios:Scenario[]=['blues','recovers','rebirth']
/** What each party is really playing for from each beta opening. How the campaign itself went is judged in `seatVerdict.ts`. */
export const seatTargets:Partial<Record<Scenario,Record<'ALP'|'COA',{seats:number,aim:string}>>>={
 blues:{ALP:{seats:76,aim:'Stay in Government'},COA:{seats:64,aim:'Get Within Reach of Government'}},
 recovers:{ALP:{seats:90,aim:'Win a Bigger Majority'},COA:{seats:57,aim:'Rebuild the Coalition'}},
 rebirth:{ALP:{seats:65,aim:'Stay in the Fight'},COA:{seats:88,aim:'Win a Clear Majority'}},
}
