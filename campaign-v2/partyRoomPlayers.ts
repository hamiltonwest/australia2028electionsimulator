// Scripted players for the party room. They see only what a person sees. Used by the tests and the balance tool, not by the game.
import {colleagues,networks,posts,type Colleague} from './partyRoomFixture.ts'
import {act,blocked,FREE_JOBS,jobsGiven,byId,capacity,estimate,MAJORITY,open,pledges,PLEDGES,preview,tally,type Act,type Line,type Pitch,type Promise_,type Room,type RoomSave} from './partyRoom.ts'
import {roll} from './trail.ts'
import type {Scenario} from './house.ts'

export const players=['random','factions','cabinet','marginal','leaks','consensus','adaptive'] as const
export type Player=typeof players[number]
const pitches:Record<Player,Pitch>={
 random:{message:'economy',policies:['housing','health'],style:'pragmatist'},
 factions:{message:'economy',policies:['economy','climate'],style:'pragmatist'},
 cabinet:{message:'renewal',policies:['economy','defence'],style:'pragmatist'},
 marginal:{message:'marginals',policies:['health','housing'],style:'pragmatist'},
 leaks:{message:'marginals',policies:['health','housing'],style:'operator'},
 consensus:{message:'unity',policies:['health','housing'],style:'consensus'},
 adaptive:{message:'marginals',policies:['health','housing'],style:'pragmatist'}
}
const talk:Line[]=['seats','case','personal','momentum','pressure']
/** The cheapest free job that meets what they want. */
function job(r:Room,m:Colleague,taken:Set<string>=new Set(),min=m.wants){
 return capacity(r).filter(p=>!taken.has(p.id)&&p.value>=min&&p.value>m.post).sort((a,b)=>a.value-b.value)[0]
}
function deal(r:Room,m:Colleague,extra=0):Promise_[]|undefined{
 const taken=new Set<string>(),p=job(r,m,taken)??job(r,m,taken,m.wants-1);if(!p)return
 const out:Promise_[]=[{kind:'post',post:p.id,for:m.id}];taken.add(p.id)
 for(const a of colleagues.filter(c=>c.network===m.network&&c.link==='ally').slice(0,extra)){const q=job(r,a,taken);if(q){out.push({kind:'post',post:q.id,for:a.id});taken.add(q.id)}}
 return out
}
export function turn(r:Room,who:Player,k:number):Act{
 const free=(a:Act)=>!blocked(r,a),dice=(key:string)=>roll(r.seed,who+key,k)
 const left=colleagues.filter(m=>!r.minds[m.id].said)
 const calls=(list:Colleague[],say:Line[]=talk)=>list.flatMap(m=>say.map(s=>({type:'call' as const,to:m.id,say:s}))).filter(free).map(a=>({a,p:preview(r,a)})).sort((x,y)=>y.p.chance-x.p.chance)
 const end:Act={type:'round'}
 if(who==='random'){
  const all:Act[]=[...left.flatMap(m=>(['sound',...talk] as Line[]).map(s=>({type:'call' as const,to:m.id,say:s}))),{type:'poll'},{type:'count'},{type:'leak',kind:'dissent'},{type:'meeting',faction:'Unaligned'}]
  const some=all.filter(free);return some.length?some[Math.floor(dice('any')*some.length)]:end
 }
 if(who==='factions'){
  for(const f of ['Right','Unaligned'] as const)if(r.round<=2&&free({type:'meeting',faction:f})&&!r.news.some(n=>n.text.includes(f==='Right'?'Right faction':'Unaligned members')))return {type:'meeting',faction:f}
  for(const n of networks){const m=byId.get(n.organiser)!;if(r.minds[m.id].said||r.against.includes(m.id))continue
   for(const s of ['case','personal','seats'] as Line[]){const a:Act={type:'call',to:m.id,say:s};if(!free(a))continue;const o=deal(r,m,2);if(o&&s!=='personal'){const b:Act={...a,offer:o};if(free(b))return b}return a}}
  const c=calls(left.filter(m=>m.network),['personal','case']);return c[0]&&c[0].p.chance>-15?c[0].a:end
 }
 if(who==='cabinet'){
  const list=left.filter(m=>m.link!=='organiser').map(m=>({m,o:deal(r,m)})).filter(x=>x.o).map(({m,o})=>({type:'call' as const,to:m.id,say:'case' as Line,offer:o})).filter(free).map(a=>({a,p:preview(r,a)})).sort((x,y)=>y.p.chance-x.p.chance)
  if(list[0]&&list[0].p.chance>-10&&jobsGiven(r)<FREE_JOBS+2)return list[0].a
  const c=calls(left,['case','personal']);return c[0]?c[0].a:end
 }
 if(who==='marginal'||who==='leaks'){
  if(free({type:'poll'}))return {type:'poll'}
  if(who==='leaks'){for(const kind of ['polling','dissent','numbers'] as const)if((kind!=='numbers'||tally(r).yours>=MAJORITY-4)&&free({type:'leak',kind}))return {type:'leak',kind}}
  const c=calls(left.filter(m=>(m.margin??20)<6),who==='leaks'?['seats','case','pressure']:['seats','case','personal']);if(c[0]&&c[0].p.chance>-25)return c[0].a
  const d=calls(left);return d[0]?d[0].a:end
 }
 if(who==='consensus'){
  for(const f of ['Unaligned','Left','Right'] as const)if(r.round===(f==='Unaligned'?1:f==='Left'?2:3)&&free({type:'meeting',faction:f})&&!r.news.some(n=>n.round===r.round&&n.text.includes('put your case')))return {type:'meeting',faction:f}
  const c=calls(left,['case','personal','seats']);return c[0]?c[0].a:end
 }
 // Adaptive: takes the best expected gain for its time, offers what is needed, protects waverers and checks the count.
 if(r.round===1&&free({type:'poll'}))return {type:'poll'}
 const waver=left.find(m=>r.minds[m.id].wavered)
 const best=left.flatMap(m=>talk.filter(s=>s!=='momentum'||tally(r).yours>=tally(r).rival).flatMap(s=>{
  const list:Act[]=[{type:'call',to:m.id,say:s}]
  const o=deal(r,m,m.link==='organiser'?1:0);if(o)list.push({type:'call',to:m.id,say:s,offer:o})
  if(pledges(r)<PLEDGES&&((m.margin??20)<6))list.push({type:'call',to:m.id,say:s,offer:[{kind:'campaign'}]})
  if(pledges(r)<PLEDGES&&(m.traits.includes('Specialist')||m.traits.includes('Ideologue')))list.push({type:'call',to:m.id,say:s,offer:[{kind:'policy'}]})
  return list
 })).filter(free).map(a=>{
  const c=a as Extract<Act,{type:'call'}>,p=preview(r,c),odds=1/(1+Math.exp(-p.chance/6)),price=(c.offer??[]).reduce((n,o)=>n+(o.kind==='post'?(jobsGiven(r)>=FREE_JOBS?.3:.05)+posts.find(q=>q.id===o.post)!.value*.012:.12),0)
  return {a,p,score:odds*(p.gain.length*(waver?.id===c.to?1.4:1)-price*2)/(byId.get(c.to)!.link==='organiser'?2:1)}
 }).sort((x,y)=>y.score-x.score)
 if(best[0]&&best[0].score>.18)return best[0].a
 if(free({type:'count'})&&r.round>=4)return {type:'count'}
 if(r.round===ROUNDS_&&estimate(r)>=MAJORITY)return {type:'round'}
 return best[0]&&best[0].score>.12?best[0].a:end
}
const ROUNDS_=6
export function play(seed:number,scenario:Scenario,who:Player,pitch=pitches[who]){
 const save:RoomSave={seed,scenario,pitch,acts:[]},r=open(save)
 for(let k=0;!r.over&&k<200;k++){const a=turn(r,who,k);act(r,a);save.acts.push(a)}
 return {save,room:r}
}
