// Scripted players for the party room. They see only what a person sees. Used by the tests and the balance tool, not by the game.
import {act,blocked,canHold,suits,worth,capacity,contested,estimate,freeJobs,gainOf,jobsGiven,open,pledges,PLEDGES,postOf,preview,tally,target,yearOf,type Act,type Line,type Offer,type Pitch,type Room,type RoomSave} from './partyRoom.ts'
import type {Colleague,Post} from './partyRoster.ts'
import {roll} from './trail.ts'
import type {Scenario} from './house.ts'

export const players=['random','factions','cabinet','marginal','leaks','consensus','adaptive'] as const
export type Player=typeof players[number]
export const pitches:Record<Player,Pitch>={
 random:{message:'economy',policies:['housing','health'],style:'pragmatist'},
 factions:{message:'strength',policies:['economy','climate'],style:'pragmatist'},
 cabinet:{message:'renewal',policies:['economy','defence'],style:'pragmatist'},
 marginal:{message:'marginals',policies:['health','housing'],style:'conviction'},
 leaks:{message:'marginals',policies:['health','housing'],style:'operator'},
 consensus:{message:'unity',policies:['health','housing'],style:'consensus'},
 adaptive:{message:'marginals',policies:['health','housing'],style:'pragmatist'}
}
const talk:Line[]=['seats','case','personal','momentum','pressure']
const theirs=(r:Room,p:Post)=>!p.holder?0:r.minds[p.holder]?.said?2:1
/** The cheapest free job that meets what they want. */
function job(r:Room,m:Colleague,taken:Set<string>=new Set(),min=m.wants){
 return capacity(r).filter(p=>!taken.has(p.id)&&canHold(p,m)&&p.holder!==m.id&&worth(p,m)>=min&&p.value>m.post).sort((a,b)=>Number(suits(b,m))-Number(suits(a,m))||theirs(r,a)-theirs(r,b)||a.value-b.value)[0]
}
function deal(r:Room,m:Colleague,extra=0):Offer[]|undefined{
 const taken=new Set<string>(),own=((r.era??0)>=3||m.holds)&&capacity(r).find(p=>(r.era??0)>=3?p.holder===m.id:p.id===m.holds),p=own||job(r,m,taken)||job(r,m,taken,m.wants-1);if(!p)return
 const out:Offer[]=[{kind:'post',post:p.id,for:m.id}];taken.add(p.id)
 for(const a of r.cast.members.filter(c=>c.network===m.network&&c.link==='ally').slice(0,extra)){const q=job(r,a,taken);if(q){out.push({kind:'post',post:q.id,for:a.id});taken.add(q.id)}}
 return out
}
export function turn(r:Room,who:Player,k:number):Act{
 const dice=(key:string)=>roll(r.seed,who+key,k),wise=who!=='random'
 if(r.over){
  if(!r.ministry)return {type:'ministry',keep:wise,focus:['treasury','health','director'],give:Object.fromEntries(contested(r).map(c=>[c.post.id,c.to[0]]))}
  const y=yearOf(r)[r.year.length].choices;return {type:'year',pick:wise?y.map((c,k)=>({k,n:(c.fx.unity??0)+(c.fx.support??0)+(c.fx.power??0)*.6+(c.fx.swing??0)*8})).sort((a,b)=>b.n-a.n)[0].k:Math.floor(dice('year')*y.length)}
 }
 if(r.event){
  const list=r.event.event.choices;if(!wise)return {type:'event',pick:Math.floor(dice('event')*list.length)}
  const worth=(i:number)=>{const f=list[i][1];return (f.join?14:0)+(f.w??0)*.7+(f.by??0)*2+(f.cred??0)*.8+(f.push??0)*2+(f.unity??0)*.5-(f.exp??0)*(who==='leaks'?0:.4)+(f.cap??0)*.3+(f.time??0)*3-(f.lose?20:0)-(f.rival??0)*.3}
  return {type:'event',pick:list.map((_,i)=>i).sort((a,b)=>worth(b)-worth(a))[0]}
 }
 if(r.talk){
  const d=r.talk.demand,ok=(how:'agree'|'half')=>!blocked(r,{type:'reply',how})
  if(!wise)return {type:'reply',how:(['agree','half','later','refuse'] as const).filter(h=>!blocked(r,{type:'reply',how:h}))[Math.floor(dice('reply')*2)]??'refuse'}
  if(d.kind==='post'&&(who==='marginal'||who==='consensus'||jobsGiven(r)>=freeJobs(r)))return ok('half')?{type:'reply',how:'half'}:{type:'reply',how:'later'}
  return ok('agree')?{type:'reply',how:'agree'}:{type:'reply',how:ok('half')?'half':'refuse'}
 }
 const free=(a:Act)=>!blocked(r,a),members=r.cast.members,left=members.filter(m=>!r.minds[m.id].said)
 const calls=(list:Colleague[],say:Line[]=talk)=>list.flatMap(m=>say.map(s=>({type:'call' as const,to:m.id,say:s}))).filter(free).map(a=>({a,p:preview(r,a)})).sort((x,y)=>y.p.chance-x.p.chance)
 const end:Act={type:'round'},met=(f:string)=>r.news.some(n=>n.text.startsWith('You put your case to')&&n.text.includes(f==='Unaligned'?'unaligned':f))
 if(who==='random'){
  const all:Act[]=[...left.flatMap(m=>(['sound',...talk] as Line[]).map(s=>({type:'call' as const,to:m.id,say:s}))),{type:'poll'},{type:'count'},{type:'leak',kind:'dissent'},...r.cast.factions.map(faction=>({type:'meeting' as const,faction}))]
  const some=all.filter(free);return some.length?some[Math.floor(dice('any')*some.length)]:end
 }
 if(who==='factions'){
  for(const f of r.cast.factions.slice(0,1))if(!met(f)&&free({type:'meeting',faction:f}))return {type:'meeting',faction:f}
  const bosses=members.filter(m=>m.link==='organiser'&&!r.minds[m.id].said&&!r.against.includes(m.id)).sort((a,b)=>r.minds[b.id].est-r.minds[a.id].est)
  for(const m of bosses)for(const s of ['case','personal','seats'] as Line[]){const a:Act={type:'call',to:m.id,say:s};if(!free(a))continue;const o=jobsGiven(r)<freeJobs(r)+3&&deal(r,m,r.cast.id==='test'?2:1);if(o&&s!=='personal'){const b:Act={...a,offer:o};if(free(b))return b}return a}
  for(const n of r.cast.networks)if(free({type:'mobilise',network:n.id}))return {type:'mobilise',network:n.id}
  const c=calls(left.filter(m=>m.network&&r.endorsed.includes(r.cast.networks.find(n=>n.id===m.network)!.organiser)),['personal','case']);return c[0]&&c[0].p.chance>-25?c[0].a:calls(left,['personal','case'])[0]?.a??end
 }
 if(who==='cabinet'){
  const list=left.map(m=>({m,o:deal(r,m,m.link==='organiser'?1:0)})).filter(x=>x.o).map(({m,o})=>({type:'call' as const,to:m.id,say:'case' as Line,offer:o})).filter(free).map(a=>({a,p:preview(r,a)})).sort((x,y)=>y.p.chance+y.p.gain.length*2-x.p.chance-x.p.gain.length*2)
  if(list[0]&&list[0].p.chance>-12&&jobsGiven(r)<freeJobs(r)+2)return list[0].a
  const c=calls(left,['case','personal']);return c[0]?c[0].a:end
 }
 if(who==='marginal'||who==='leaks'){
  if(free({type:'poll'}))return {type:'poll'}
  if(who==='leaks'){for(const kind of ['polling','dissent','numbers'] as const)if((kind!=='numbers'||tally(r).yours>=r.cast.majority*.8)&&free({type:'leak',kind}))return {type:'leak',kind}}
  const c=calls(left.filter(m=>(m.margin??20)<6),who==='leaks'?['seats','case','pressure']:['seats','case','personal']);if(c[0]&&c[0].p.chance>-25)return c[0].a
  const d=calls(left);return d[0]?d[0].a:end
 }
 if(who==='consensus'){
  const f=r.cast.factions[(r.round*2)%r.cast.factions.length];if(r.round<=3&&free({type:'meeting',faction:f})&&!met(f))return {type:'meeting',faction:f}
  for(const n of r.cast.networks)if(r.round<=2&&free({type:'reconcile',network:n.id}))return {type:'reconcile',network:n.id}
  const c=calls(left,['case','personal','seats']);return c[0]?c[0].a:end
 }
 // Adaptive: takes the best expected gain for its time, offers what is needed, protects waverers and checks the count.
 if(r.round===1&&free({type:'poll'}))return {type:'poll'}
 for(const n of r.cast.networks)if(r.capital>=20&&free({type:'mobilise',network:n.id})&&left.filter(m=>m.network===n.id&&r.minds[m.id].est>-25).length>=3)return {type:'mobilise',network:n.id}
 const waver=new Set(left.filter(m=>r.minds[m.id].wavered).map(m=>m.id))
 const near=[...left].sort((a,b)=>Number(b.link==='organiser')-Number(a.link==='organiser')||r.minds[b.id].est-r.minds[a.id].est).slice(0,45)
 const best=near.flatMap(m=>talk.filter(s=>s!=='momentum'||tally(r).yours>=tally(r).rival).flatMap(s=>{
  const list:Act[]=[{type:'call',to:m.id,say:s}]
  const o=deal(r,m,m.link==='organiser'?1:0);if(o)list.push({type:'call',to:m.id,say:s,offer:o})
  if(pledges(r)<PLEDGES&&((m.margin??20)<6))list.push({type:'call',to:m.id,say:s,offer:[{kind:'campaign'}]})
  if(pledges(r)<PLEDGES&&(m.traits.includes('Specialist')||m.traits.includes('Ideologue')))list.push({type:'call',to:m.id,say:s,offer:[{kind:'policy'}]})
  return list
 })).filter(free).map(a=>{
  const c=a as Extract<Act,{type:'call'}>,p=preview(r,c),odds=1/(1+Math.exp(-(p.chance+5)/6)),price=(c.offer??[]).reduce((n,o)=>n+(o.kind==='post'?(jobsGiven(r)>=freeJobs(r)?.3:.05)+postOf(r,o.post).value*.012:.12),0)
  return {a,p,score:odds*(p.gain.length*(waver.has(c.to)?1.4:1)-price*2)/(r.cast.byId.get(c.to)!.link==='organiser'?2:1)}
 }).sort((x,y)=>y.score-x.score)
 if(best[0]&&best[0].score>.18)return best[0].a
 if(free({type:'count'})&&r.round>=r.rounds-2)return {type:'count'}
 return best[0]&&best[0].score>.1?best[0].a:end
}
export function play(seed:number,scenario:Scenario,who:Player,more:Partial<RoomSave>={},through=false){
 const save:RoomSave={era:4,seed,scenario,pitch:pitches[who],...more,acts:[]},r=open(save)
 for(let k=0;k<400;k++){
  if(r.over&&(!through||r.over.kind!=='won'||r.ministry&&(r.timing!=='early'||r.year.length>=4)))break
  // Careful players go early once they're clearly ahead.
  const t=target(r),go=who==='adaptive'&&!r.over&&!r.event&&!r.talk&&tally(r).confirmed>=t.votes*1.06&&estimate(r)>=t.votes*1.08
  const a:Act=go?{type:'ballot'}:turn(r,who,k);act(r,a);save.acts.push(a)
 }
 return {save,room:r}
}
export {gainOf}
