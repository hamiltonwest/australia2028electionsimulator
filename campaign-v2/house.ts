// The simulator stores primary votes by column and preference rounds by contender.
type Division={n:string,st:string,rg:string,b:number[],lead:number,k:number,lc:number,fv:number}
export type Prepared={seats:Division[],groups:{ab:string,n:string}[],colG:number[],coaON:number}
export type Round={ex:number,t:number[]}
export type Count={t:number[],lo:number,hi:number,share:number,mm:number}
export type Swing={national:number,states:Record<string,number>,regions:Record<string,number>}
export const neutral=():Swing=>({national:0,states:{},regions:{}})
export type Counter=(p:number[],lead:number,k:number,d:unknown,flow:unknown,split:boolean,lc:number,trace?:Round[])=>Count

export function house(data:Prepared,count:Counter,home:string,localPoints:number,swing=neutral(),scenario:Scenario='tight'){
 const tally:Record<string,number>={}
 const names:Record<string,string>={}
 const votes:Record<string,number>={}
 let formal=0
 const flow={coaON:data.coaON,dCoa:0,dLG:0}
 const rows=data.seats.map(s=>{
  // Fictional tight 2028 contest, with a smaller adverse swing in Dickson.
  const base=s.n==='Dickson'?-3.4:-5.6
  const shift=base+scenarios[scenario].shift+swing.national+(swing.states[s.st]??0)+(swing.regions[s.rg]??0)+(s.n===home?localPoints:0)
  const sum=s.b.reduce((a,b)=>a+b,0)
  const p=s.b.map(v=>100*v/sum)
  const coalition=p[1]+p[2]
  const delta=Math.max(-p[0],Math.min(coalition,shift))
  p[0]+=delta
  if(coalition>0){
   p[1]*=1-delta/coalition
   p[2]*=1-delta/coalition
  }
  const trace:Round[]=[]
  const c=count(p,s.lead,s.k,data,flow,false,s.lc,s.n===home?trace:undefined)
  const codes=[0,1,2,3,data.colG[s.lc],data.colG[c.mm]].map(i=>data.groups[i]?.ab??'OTH')
  const winner=c.share>.5?codes[c.hi]:codes[c.lo]
  const runner=c.share>.5?codes[c.lo]:codes[c.hi]
  const margin=Math.abs(c.share-.5)*100
  tally[winner]=(tally[winner]??0)+1
  const primary:Record<string,number>={}
  formal+=s.fv
  p.forEach((v,i)=>{
   if(!v)return
   const party=data.groups[data.colG[i]]
   names[party.ab]=party.n
   primary[party.ab]=(primary[party.ab]??0)+v
   votes[party.ab]=(votes[party.ab]??0)+v*s.fv
  })
  return {name:s.n,state:s.st,winner,runner,margin,primary,codes,trace}
 })
 const local=rows.find(s=>s.name===home)
 if(!local)throw Error('Missing home electorate')
 for(const key in votes)votes[key]/=formal
 const majority=Math.floor(rows.length/2)+1
 const government=Object.keys(tally).find(id=>tally[id]>=majority)
 return {rows,local,tally,names,votes,majority,government}
}
export type House=ReturnType<typeof house>

export const scenarios={
 tight:{title:'On a knife edge',shift:0},
 tailwind:{title:'Labor recovery',shift:1},
 backlash:{title:'Coalition surge',shift:-2.5}
}
export type Scenario=keyof typeof scenarios
