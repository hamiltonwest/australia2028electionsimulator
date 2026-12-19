import {initial,briefing} from './trail.ts'
import {fresh,replay,answer} from './events.ts'
import {primary,news} from './game.ts'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
global.window={}
require('../assets/js/sim-data.js')
const engine=require('../assets/js/engine.js')
const data=engine.prepare(window.SIM.DATA)
const venues=news.map(a=>a[1])
function play(seed,style){
 let save=fresh(seed),g=initial(seed),promise=''
 for(let i=0;i<10;i++){
  const {target,issue}=briefing(g)
  let action=0,team=1,venue=target
  if(style==='media')action=1
  if(style==='standing orders')venue=venues[0]
  if(style==='field')team=i%2?0:2
  if(style==='adaptive'||style==='old routine')action=promise?0:issue
  if(style==='adaptive'&&action===0&&g.volunteers<3)team=2
  if(style==='adaptive'&&action===1&&g.briefed&&g.power>1)team=0
  if(g.power<Number(team===0)+Number(action===0)){action=2;team=1}
  save.orders.push({action,team,venue})
  const r=replay(save,venues)
  if(r.pending){
    const option=style==='adaptive'&&r.g.power>0?0:style==='media'||style==='old routine'?1:2
    save=answer(save,venues,option)
  }
  ;({g,promise}=replay(save,venues))
 }
 return engine.count(primary(g),1,1,data,{coaON:data.coaON,dLG:0,dCoa:0},false,8).t[0]
}
for(const style of ['standing orders','media','field','old routine','adaptive']){
 const outcomes=Array.from({length:1000},(_,i)=>play(i,style))
 console.log(style,outcomes.filter(x=>x>50).length,'wins / 1000 · mean', (outcomes.reduce((a,b)=>a+b)/1000).toFixed(2))
}
