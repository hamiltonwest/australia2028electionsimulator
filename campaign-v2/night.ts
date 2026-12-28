// Election night (beta): booth-by-booth count, campaign rating and achievements.
// The seat total is the real count. Booth figures are spread around it from area
// standing, a seat-wide lean and seeded noise, then pinned so they add back to the total.
import {seatFile} from './seatFiles.ts'
import {areaOf} from './areas.ts'

export type BoothKind='booth'|'centre'|'postal'
export type Booth={name:string,kind:BoothKind,at?:[number,number],w:number,v:number,area?:number}
export type Tick={tpp:number,pct:number}

function rng(seed:number){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
const hash=(s:string)=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261)
const gauss=(r:()=>number)=>Math.sqrt(-2*Math.log(r()||1e-9))*Math.cos(2*Math.PI*r())
const suffix=/ (North|South|East|West|Central|Upper|Lower|CBD|Lake|Heights|Park|Hill|Hills)$/

function areaFor(seat:string,booth:string){
 let base=booth.replace(/ (Booth|Pre-Poll)$/,'')
 for(let k=0;k<2;k++){const a=areaOf(seat,base);if(a)return a.index;if(!suffix.test(base))break;base=base.replace(suffix,'')}
 return undefined
}

/** Every polling place in the seat, in the order they report, with the player's share in each. */
export function nightBooths(seat:string,seed:number,share:number,standing:readonly number[]=[]):Booth[]{
 const p=seatFile(seat)?.places
 const r=rng(seed^hash(seat))
 if(!p)return [{name:'Ordinary Votes',kind:'booth',w:1,v:share},{name:'Postal Votes',kind:'postal',w:.15,v:share}]
 const pts=[...p.booths.map(b=>[b[1],b[2]]),...p.centres.map(c=>[c[1],c[2]])]
 const cLat=pts.reduce((s,q)=>s+q[0],0)/pts.length,cLng=pts.reduce((s,q)=>s+q[1],0)/pts.length
 const span=Math.max(...pts.map(q=>Math.hypot(q[0]-cLat,q[1]-cLng)))||1
 const angle=r()*Math.PI*2,tilt=3.5+r()*3
 const lean=(lat:number,lng:number,area?:number)=>{
  const z=((lat-cLat)*Math.cos(angle)+(lng-cLng)*Math.sin(angle))/span
  return 50+z*tilt*2+(area!==undefined?(standing[area]??0)*1.5:0)+gauss(r)*5
 }
 const booths:Booth[]=p.booths.map(([name,lat,lng])=>{const area=areaFor(seat,name);return {name,kind:'booth',at:[lat,lng],w:1,v:lean(lat,lng,area),area}})
 const centres:Booth[]=p.centres.map(([name,lat,lng,votes,shared])=>({name,kind:'centre',at:[lat,lng],w:Math.max(.6,votes/1600)*(shared?.5:1),v:lean(lat,lng)+1,area:areaFor(seat,name)}))
 const total=[...booths,...centres].reduce((s,b)=>s+b.w,0)
 const postal:Booth={name:'Postal Votes',kind:'postal',w:total*.15,v:46}
 const all=[...booths,...centres,postal]
 // Pin the spread to the real total.
 const W=all.reduce((s,b)=>s+b.w,0),m=all.reduce((s,b)=>s+b.w*b.v,0)/W
 all.forEach(b=>b.v=Math.max(18,Math.min(86,b.v+share-m)))
 const m2=all.reduce((s,b)=>s+b.w*b.v,0)/W
 postal.v+=(share-m2)*W/postal.w
 // Outlying booths report first, pre-poll centres from about halfway, postals last.
 const far=(b:Booth)=>b.at?Math.hypot(b.at[0]-cLat,b.at[1]-cLng)/span:0
 const order=booths.map(b=>({b,k:-far(b)*1.6+r()})).sort((x,y)=>x.k-y.k).map(x=>x.b)
 centres.forEach((c,i)=>order.splice(Math.round(order.length*(.5+.35*(i+1)/(centres.length+1)))+i,0,c))
 return [...order,postal]
}

/** The count after the first k polling places. */
export function ticks(booths:readonly Booth[]):Tick[]{
 const W=booths.reduce((s,b)=>s+b.w,0)
 let w=0,s=0
 return booths.map(b=>{w+=b.w;s+=b.w*b.v;return {tpp:s/w,pct:w/W*100}})
}

/** The moment the night's media would call the seat: well into the count and the lead never changes back. */
export function callAt(t:readonly Tick[]){
 const last=t.length-1,win=t[last].tpp>=50
 for(let i=0;i<last;i++){
  if(t[i].pct<45||Math.abs(t[i].tpp-50)<1.2)continue
  if(t.slice(i).every(x=>(x.tpp>=50)===win))return i
 }
 return last
}

// Par is an average campaign (the adaptive policy); the spread covers every policy that campaigns. It is in the seat's file.
const erf=(x:number)=>{const t=1/(1+.3275911*Math.abs(x)),y=1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y}
export type Rating={grade:'S'|'A'|'B'|'C'|'D'|'F',stars:number,title:string,par:number,diff:number,better:number,bins:{at:number,h:number}[],you:number,spread:[number,number]}
export function rating(seat:string,share:number,won:boolean,scenario='blues'):Rating{
 const [par,mean,sd]=seatFile(seat)?.par?.[scenario]??seatFile(seat)?.par?.blues??[52,51,4],diff=share-par
 const steps:[number,Rating['grade'],string][]=[[4,'S','Landmark Campaign'],[1.5,'A','Strong Campaign'],[-1,'B','Solid Campaign'],[-3,'C','Below Par'],[-5,'D','Tough Night'],[-99,'F','Campaign to Forget']]
 const [,grade,title]=steps.find(s=>diff>=s[0])!
 const better=Math.round(50*(1+erf((share-mean)/sd/Math.SQRT2)))
 const lo=mean-3*sd,hi=mean+3*sd,n=22
 const bins=Array.from({length:n},(_,i)=>{const at=lo+(i+.5)*(hi-lo)/n;return {at,h:Math.exp(-Math.pow((at-mean)/sd,2)/2)}})
 const you=Math.max(0,Math.min(n-1,Math.floor((share-lo)/(hi-lo)*n)))
 return {grade,stars:{S:5,A:4,B:3,C:2,D:1,F:0}[grade],title:won?title:title==='Strong Campaign'||title==='Landmark Campaign'?'Unlucky Night':title,par,diff,better:Math.max(1,Math.min(99,better)),bins,you,spread:[lo,hi]}
}

/** Safe seats play for the margin. Where an average campaign finishes on 55% or more, the goal is a strong one: par plus 1.5, to the nearest half point. */
export function marginGoal(seat:string,scenario='blues'){
 const par=seatFile(seat)?.par?.[scenario]?.[0]
 return par!==undefined&&par>=55?Math.round((par+1.5)*2)/2:undefined
}

export type Achievement={id:string,icon:string,name:string,detail:string}
export const achievements:Achievement[]=[
 {id:'held',icon:'🏛️',name:'Held the Line',detail:'Retain your seat'},
 {id:'comeback',icon:'↩️',name:'Comeback',detail:'Trail during the count, then win'},
 {id:'sweep',icon:'🏘️',name:'Clean Sweep',detail:'Win every booth in an area'},
 {id:'par',icon:'⭐',name:'Over Par',detail:'Beat an average campaign here'},
 {id:'prefs',icon:'🤝',name:'Preference Whisperer',detail:'Win after trailing on first preferences'},
 {id:'photo',icon:'📸',name:'Photo Finish',detail:'Win by less than half a point'},
 {id:'landslide',icon:'🌊',name:'Landslide',detail:'Win 60% or more'},
 {id:'mandate',icon:'🎯',name:'Bigger Mandate',detail:'Reach the margin goal in a safe seat'},
 {id:'every',icon:'🗺️',name:'Every Booth',detail:'Win every polling place'},
]
export function earnedTonight({share,won,booths,t,primary,rival,diff,goal,me='ALP'}:{goal?:number,share:number,won:boolean,booths:readonly Booth[],t:readonly Tick[],primary:Record<string,number>,rival?:string,diff:number,me?:string}){
 const ids=new Set<string>()
 if(!won)return ids
 ids.add('held')
 if(t.some(x=>x.tpp<50))ids.add('comeback')
 const areas=new Map<number,boolean[]>()
 booths.forEach(b=>{if(b.kind==='booth'&&b.area!==undefined)areas.set(b.area,[...(areas.get(b.area)??[]),b.v>=50])})
 if([...areas.values()].some(v=>v.length>=2&&v.every(Boolean)))ids.add('sweep')
 if(diff>0)ids.add('par')
 if(rival&&(primary[me]??0)<(primary[rival]??0))ids.add('prefs')
 if(goal!==undefined&&share>=goal)ids.add('mandate')
 if(share<50.5)ids.add('photo')
 if(share>=60)ids.add('landslide')
 if(booths.every(b=>b.v>=50))ids.add('every')
 return ids
}

const KEY='campaign_v2_achievements'
type Store=Record<string,{seed:number,seat:string,when:string}>
export function achievementLog(storage:Storage|undefined,seed:number,seat:string,ids:Set<string>){
 let store:Store={}
 try{store=JSON.parse(storage?.getItem(KEY)||'{}')}catch{}
 const fresh=new Set<string>()
 ids.forEach(id=>{const had=store[id];if(!had||(had.seed===seed&&had.seat===seat)){fresh.add(id);if(!had)store[id]={seed,seat,when:new Date().toISOString().slice(0,10)}}})
 try{storage?.setItem(KEY,JSON.stringify(store))}catch{}
 return {fresh,owned:new Set(Object.keys(store).filter(k=>!k.startsWith('room:')))}
}

/** "6:00 pm" to about "11:40 pm" across the count. */
export function clock(i:number,n:number){
 const m=18*60+Math.round((i+1)/n*340)
 const h=Math.floor(m/60),mm=m%60
 return (h>12?h-12:h)+':'+String(mm).padStart(2,'0')+' pm'
}
