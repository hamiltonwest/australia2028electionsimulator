// What a leadership contest leaves behind for the election: benefits, liabilities and three portfolios. The rules read `fx`.
import type {Effects,Profile} from './nationalLeaders.ts'
export type Mod={name:string,about:string,bad?:true,/** Last day it applies. */until?:number,/** Only in the state named with it. */local?:true,/** Only in seats within two points. */close?:true,/** Only outside New South Wales and Victoria. */outer?:true,/** Political Power each morning. */power?:number,fx?:Effects}
export const mods:Record<string,Mod>={
 fresh:{name:'Fresh Face',about:'Successful visits gain 15% more until day 5.',until:5,fx:{gain:1.15}},
 mandate:{name:'Strong Mandate',about:'Successful visits add half a point to your national pitch until day 7.',until:7,fx:{pitch:.5}},
 state:{name:'Home-State Momentum',about:'Successful visits there gain 20% more.',local:true,fx:{gain:1.2}},
 machine:{name:'Factional Machine',about:'Successful volunteer drives gain 25% more.',fx:{gainAt:{1:1.25}}},
 saviour:{name:'Electoral Saviour',about:'Successful visits to seats within two points gain 15% more.',close:true,fx:{gain:1.15}},
 united:{name:'United Behind You',about:'Backfires cost 20% less support.',fx:{loss:.8}},
 divided:{name:'Divided Caucus',about:'Backfires cost 20% more support.',bad:true,fx:{loss:1.2}},
 chaos:{name:'Leadership Chaos',about:'Every visit carries 4 more risk points until day 7.',bad:true,until:7,fx:{risk:4}},
 leaky:{name:'Leaky Office',about:'Every visit carries 2 more risk points.',bad:true,fx:{risk:2}},
 bitter:{name:'Bitter Rival',about:'Successful visits take a quarter point off your national pitch.',bad:true,fx:{pitch:-.25}},
 debts:{name:'Unpaid Debts',about:'You receive 2 less Political Power each morning.',bad:true,power:-2},
 treasury:{name:'Treasury up Front',about:'Ad blitzes carry 4 fewer risk points.',fx:{riskAt:{4:-4}}},
 health:{name:'Health up Front',about:'Successful town halls gain 10% more.',fx:{gainAt:{2:1.1}}},
 education:{name:'Education up Front',about:'Successful volunteer drives gain 15% more.',fx:{gainAt:{1:1.15}}},
 defence:{name:'Defence up Front',about:'Backfires cost 15% less support.',fx:{loss:.85}},
 foreign:{name:'Foreign Affairs up Front',about:'Successful visits add a quarter point to your national pitch.',fx:{pitch:.25}},
 infrastructure:{name:'Infrastructure up Front',about:'Successful visits outside New South Wales and Victoria gain 8% more.',outer:true,fx:{gain:1.08}},
 director:{name:'Campaign Director',about:'You receive 2 more Political Power each morning.',power:2}
}
export type Held={id:string,state?:string}
export const live=(h:Held,turn:number,row?:{state:string,margin:number})=>{const m=mods[h.id];return !(m.until&&turn>m.until)&&(!row||(!m.local||row.state===h.state)&&(!m.close||row.margin<2)&&(!m.outer||!['NSW','VIC'].includes(row.state)))}
const by=(a:Effects['gainAt'],b:Effects['gainAt'],join:(x:number,y:number)=>number,none:number)=>{const out={...a};for(const [k,v] of Object.entries(b??{}))out[Number(k)]=join(out[Number(k)]??none,v!);return out}
/** The leader's own traits plus everything that applies to this visit. */
export function withMods(who:Profile,list:readonly Held[]|undefined,turn:number,row?:{state:string,margin:number}):Profile{
 const on=(list??[]).filter(h=>live(h,turn,row)&&mods[h.id].fx);if(!on.length)return who
 const fx={...who.fx}
 for(const h of on){const f=mods[h.id].fx!
  if(f.gain)fx.gain=(fx.gain??1)*f.gain;if(f.gainAt)fx.gainAt=by(fx.gainAt,f.gainAt,(x,y)=>x*y,1);if(f.pitch)fx.pitch=(fx.pitch??0)+f.pitch
  if(f.risk)fx.risk=(fx.risk??0)+f.risk;if(f.riskAt)fx.riskAt=by(fx.riskAt,f.riskAt,(x,y)=>x+y,0);if(f.loss)fx.loss=(fx.loss??1)*f.loss}
 return {...who,fx}
}
export const dailyPower=(list?:readonly Held[])=>(list??[]).reduce((n,h)=>n+(mods[h.id].power??0),0)
export const nameOf=(h:Held)=>h.id==='state'&&h.state?h.state+' Momentum':mods[h.id].name
export const aboutOf=(h:Held)=>h.id==='state'&&h.state?'Successful visits in '+h.state+' gain 20% more.':mods[h.id].about

export type Task={id:string,kind:'state'|'seat'|'policy',name:string,about:string,state?:string,seat?:string,policy?:string,need:number,by:number}
export type Promised=Task&{count:number,done?:number,missed?:number}
/** How far each promise has come, from the visits so far. */
export function progress(tasks:readonly Task[]|undefined,visits:readonly {seat:string,state:string,action:number,backfire:boolean}[]):Promised[]{
 return (tasks??[]).map(t=>{
  const seats=new Set<string>();let count=0,here=0,done:number|undefined
  visits.forEach((v,i)=>{
   if(done||i+1>t.by)return
   if(t.kind==='state'){if(v.state===t.state)seats.add(v.seat);count=seats.size}
   else if(t.kind==='seat'){if(v.state===t.state)here++;count=v.seat===t.seat||here>=2?1:count}
   else if(v.action>=1&&!v.backfire)count++
   if(count>=t.need)done=i+1
  })
  return {...t,count:Math.min(count,t.need),...(done?{done}:visits.length>=t.by?{missed:t.by}:{})}
 })
}
export const taskPay=(t:Task,kept:boolean)=>t.kind==='policy'?{unity:kept?0:-2,support:kept?6:-5}:{unity:kept?5:-7,support:0}
