// Decides whether a seat can open, and sets its par. Run after map-tools/build-seat.py.
// node --experimental-strip-types check-seat.mjs [--no-par] [--campaigns=1000] [Seat ...]   (no names: every playable seat)
// 1 structure: names, positions, areas and map  2 campaigns: a stop near the office and an affordable plan every day  3 par: 60 seeds of the balance script
import fs from 'node:fs'
import os from 'node:os'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {createRequire} from 'node:module'
import {files} from './allSeats.mjs'
globalThis.location={search:'?effects=1'}
const {begin,play,commit,reply,assess}=await import('./cardRun.ts'),{combinations,holdBlock,atRival}=await import('./hand.ts')
const {localSites}=await import('./places.ts'),{homes,leadersOf}=await import('./progress.ts'),{areaOf}=await import('./areas.ts'),{putSeat}=await import('./seatFiles.ts')
const require=createRequire(import.meta.url)
globalThis.window={};require('../assets/js/sim-data.js')
const members=new Map(window.SIM.DATA.seats.map(s=>[s.n,s])),{nominees}=await import('./nominees.ts')
const shapes=JSON.parse(fs.readFileSync('../campaign-geography/seats.geojson')).features
const at=(ring,lat,lon)=>{let c=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [x1,y1]=ring[i],[x2,y2]=ring[j];if((y1>lat)!==(y2>lat)&&lon<(x2-x1)*(lat-y1)/(y2-y1)+x1)c=!c}return c}
const within=(geo,lat,lon)=>(geo.type==='Polygon'?[geo.coordinates]:geo.coordinates).some(p=>at(p[0],lat,lon)&&!p.slice(1).some(h=>at(h,lat,lon)))
/** Everything wrong with a seat's files. An empty list passes. */
export function structure(seat,file=files[seat],map=undefined){
 const bad=[],say=(ok,text)=>{if(!ok)bad.push(text)}
 if(!file)return ['no seat file']
 const {places:p,areas:a}=file,geo=shapes.find(f=>f.properties.name===seat).geometry
 say(p.places.length>=9,'only '+p.places.length+' places');say(p.booths.length>=9,'only '+p.booths.length+' booths');say(p.centres.length>=1,'only '+p.centres.length+' early voting centres')
 for(const kind of ['places','centres','booths']){
  const names=p[kind].map(r=>r[0]);say(new Set(names).size===names.length,'same name twice in '+kind)
  for(const [name,lat,lon,,home] of p[kind]){
   say(a.of[name]!==undefined,name+' has no area')
   // Booths often sit on a street the boundary runs along: allow about 300 metres.
   if(!home)say([-.0025,0,.0025].flatMap(y=>[-.0025,0,.0025].map(x=>[y,x])).some(([y,x])=>within(geo,lat+y,lon+x)),name+' is outside the seat')
  }
 }
 say(a.areas.length>=5&&a.areas.length<=7,a.areas.length+' areas');say(new Set(a.areas.map(x=>x.name)).size===a.areas.length,'two areas share a name')
 say(Math.abs(a.areas.reduce((s,x)=>s+x.share,0)-1)<.01,'area shares do not add up')
 a.areas.forEach((x,i)=>{say(x.share>=.03&&x.share<=.42,x.name+' has '+Math.round(x.share*100)+'% of the votes');say(x.shape.length>0,x.name+' has no shape');say(p.places.some(r=>a.of[r[0]]===i),x.name+' has no stop')})
 say(a.areas[a.home]?.near,'the office area is not near');say(a.areas.some(x=>!x.near),'no area costs travel')
 say(p.places.filter(r=>a.areas[a.of[r[0]]].near).length>=3,'fewer than 3 stops near the office')
 const home=homes[seat],mem=members.get(seat)?.mem
 say(home&&(nominees[home].name===mem||mem.split(' ')[0]===nominees[home].name.split(' ')[0]&&mem.split(' ').at(-1)===nominees[home].name.split(' ').at(-1)),'the candidate is not the sitting member, '+mem)
 const mapFile='../campaign-geography/local/'+seat+'.json'
 if(!map&&fs.existsSync(mapFile))map=JSON.parse(fs.readFileSync(mapFile))
 if(!map)bad.push('no street map')
 else{
  const [[s,w],[n,e]]=map.bounds
  for(const k of ['seat','main','highway'])say(map.paths[k]?.length>50,'the map has no '+k)
  say([...p.places,...p.booths].every(r=>r[1]>s&&r[1]<n&&r[2]>w&&r[2]<e),'a stop is off the street map')
  say(map.region&&map.coverage,'the map has no wider bands')
 }
 return bad
}
/** Play campaigns with any affordable plan, keeping cards at random, and check every morning. */
export function campaigns(seat,count){
 const bad=[]
 for(let seed=0;seed<count&&bad.length<5;seed++){
  const sites=localSites(seat);let save={...begin(seed,leadersOf(seat)[0],homes[seat]),experiment:true}
  try{
   let state=play(save,sites)
   for(let i=0;i<21;i++){
    const stops=state.current[0]
    if(new Set(stops.map(c=>c.name)).size!==3)bad.push(seed+' day '+(i+1)+': the same stop twice')
    if(!stops.some(c=>areaOf(seat,c.name)?.near)&&!stops.every(c=>atRival(c)||c.carried))bad.push(seed+' day '+(i+1)+': no stop near the office')
    const legal=combinations(state.current).filter(p=>assess(state.g,p,state.previous).cost<=state.stamina)
    if(!legal.length){bad.push(seed+' day '+(i+1)+': nothing affordable');break}
    const cards=legal[(seed*7+i*3)%legal.length],slot=stops.findIndex((c,j)=>(seed+i+j)%2===0&&c!==cards[0]&&!holdBlock(c,i)),k=stops[slot]
    save=commit(save,cards,[k?{slot,id:k.id,name:k.name}:null,null,null]);state=play(save,sites)
    if(state.pending){save=reply(save,sites,0);state=play(save,sites)}
   }
  }catch(e){bad.push(seed+': '+e.message)}
 }
 return bad
}
const run=promisify(execFile),trails=os.tmpdir()+'/trails-'+process.pid+'.json'
/** Par is the average player's share. The mean and spread cover every kind of campaign. */
export async function par(seat,seeds=60){
 const csv=os.tmpdir()+'/par-'+seat.replace(/\W/g,'_')+'.csv'
 const {stdout}=await run('node',['--experimental-strip-types','b2-local.mjs',String(seeds),csv],{env:{...process.env,SEATS:seat,STAKES:'1',TRAILS:trails},maxBuffer:1e8})
 const lines=fs.readFileSync(csv,'utf8').trim().split('\n').map(l=>l.split(',')),head=lines.shift(),out={},wins={}
 for(const k of ['blues','recovers','rebirth']){
  const c=head.indexOf(k+'_share'),of=(...ps)=>lines.filter(l=>ps.includes(l[2])).map(l=>+l[c]),mean=x=>x.reduce((s,v)=>s+v,0)/x.length
  const all=of('random','adaptive','spender'),m=mean(all),sd=Math.sqrt(mean(all.map(v=>(v-m)**2)))
  out[k]=[mean(of('adaptive')),m,Math.max(1.2,sd)].map(v=>Math.round(v*10)/10)
  wins[k]=[mean(of('none')),...['adaptive','spender'].map(p=>Math.round(of(p).filter(v=>v>=50).length/seeds*100))]
 }
 return {par:out,wins,stdout}
}
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').at(-1))){
 const args=process.argv.slice(2),count=+(args.find(a=>a.startsWith('--campaigns='))?.split('=')[1]??1000),seats=args.filter(a=>!a.startsWith('--')),jobs=seats.length?seats:Object.keys(homes)
 let failed=0
 const one=async seat=>{
  let bad=structure(seat);if(!bad.length)bad=campaigns(seat,count)
  if(bad.length){failed++;console.log('FAIL '+seat+'\n   '+bad.slice(0,8).join('\n   '));return}
  let note=''
  if(!args.includes('--no-par')){
   const r=await par(seat).catch(e=>e);if(r instanceof Error){failed++;console.log('FAIL '+seat+'\n   '+(/Error: .*/.exec(r.stderr??'')?.[0]??r.message));return}
   const name='../campaign-geography/play/'+seat+'.json',file=JSON.parse(fs.readFileSync(name))
   note=Object.entries(r.wins).map(([k,[idle,avg,spend]])=>k+' '+idle.toFixed(1)+'→'+r.par[k][0]+' wins '+avg+'/'+spend+'%').join(' · ')
   if(!args.includes('--dry')){file.par=r.par;fs.writeFileSync(name,JSON.stringify(file))}else note+=' '+JSON.stringify([file.par,r.par])
  }
  console.log('ok   '+seat+'  '+note)
 }
 const queue=[...jobs]
 // The first seat alone fills the shared file of national campaigns.
 if(!args.includes('--no-par')&&queue.length>1)await one(queue.shift())
 await Promise.all(Array.from({length:+(process.env.JOBS??2)}).map(async()=>{while(queue.length)await one(queue.shift())}))
 process.exitCode=failed?1:0
}
