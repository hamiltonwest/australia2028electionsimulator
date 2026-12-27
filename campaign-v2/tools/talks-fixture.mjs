// Remakes talks.fixture.json, a finished campaign that ends in a contested hung House, for talks-browser.py.
// Run it after any change to cards or rules: node --experimental-strip-types tools/talks-fixture.mjs
const D=new URL('../',import.meta.url).pathname
await import(D+'beta-env.mjs');const {createRequire}=await import('node:module'),require=createRequire(D);global.window={};require('../assets/js/sim-data.js');const engine=require('../assets/js/engine.js'),data=engine.prepare(window.SIM.DATA),defaults=engine.htvDefault(data)
const Q=await import(D+'nationalEvents.ts'),{leadership}=await import(D+'leadership.ts'),{itinerary}=await import(D+'tour.ts'),{combinations,dealtId}=await import(D+'hand.ts'),{act}=await import(D+'office.ts'),{honour}=await import(D+'preferences.ts')
let found;for(let seed=0;seed<200&&!found;seed++){let save={rules:'new',office:[],deck:true,events:true,experiment:true,party:'ALP',scenario:'blues',seed,orders:[],answers:[]}
for(let g=0;g<200;g++){const s=leadership(save,data,engine.count,defaults)
 if(s.asking){const k=Q.eventAt(s.asking.turn),a=Array.from({length:k+1},(_,j)=>save.answers[j]??[]);a[k]=[...a[k],s.asking.kind==='debate'?0:s.asking.question.options.findIndex(o=>!Q.answerBlock(o,s.asking.power))];save={...save,answers:a};continue}
 if(s.officeDue){const o=s.officeDue,k=(o.day-1)/2,v=save.office.slice();v[k]=[...(v[k]??[]),act(o,o.exchange?{type:'exchange',pick:-1}:{type:'next'})];save={...save,office:v};continue}
 if(save.orders.length===8&&!save.ticket){save={...save,ticket:{deal:'open',o:honour('open',defaults[0])}};continue}
 if(!s.tour)break
 const t=combinations(s.tour.hand).map(p=>itinerary(s.tour,s.result,s.desk,p)).filter(t=>t.spent<=s.tour.stamina).sort((a,b)=>b.pitch-a.pitch)[0];save={...save,orders:[...save.orders,{seat:t.cards[0].name,action:t.action,play:{ids:t.cards.map(dealtId)}}]}}
const end=leadership(save,data,engine.count,defaults).talks;if(end&&end.you<74&&end.next&&end.groups.some(g=>g.half))found=save}
require('node:fs').writeFileSync(D+'talks.fixture.json',JSON.stringify(found));console.log(found.seed)
