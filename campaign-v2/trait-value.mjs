// What each leader's pair is worth to a player who plans around it: extra reach a day over the best plan without it, in their own deck.
// Also how often the weakness fires on the same plan as the strength. node --experimental-strip-types trait-value.mjs 6 [names]
import './beta-env.mjs'
import './allSeats.mjs'
const {assess,begin,commit,play,reply}=await import('./cardRun.ts'),{combinations}=await import('./hand.ts'),T=await import('./leaderTraits.ts'),{act}=await import('./office.ts')
const {localSites}=await import('./places.ts'),{homes}=await import('./progress.ts')
const all=Object.keys(T.leaderTraits).filter(i=>i!=='katter_kennedy'&&!T.dud(i)),only=process.argv.slice(3),n=+(process.argv[2]??6),rows=[]
const worth=t=>t.reach+4*t.discount+.35*t.odds,at=a=>a.power*Math.min(1,a.odds/100+.25)-.4*Math.max(0,a.cost-9)
for(const id of only.length?only:all){
 let days=0,net=0,up=0,used=0,good=0,both=0
 for(let seed=0;seed<n;seed++){
  const seat=['Corio','Bradfield','Hunter'][seed%3],sites=localSites(seat);let save={...begin(seed+9000,id,homes[seat]),experiment:true,rules:'new',office:[],deck:true}
  for(let k=0;k<90;k++){const s=play(save,sites);if(s.pending){save=reply(save,sites,1);continue}
   if(s.officeDue){const o=s.officeDue,v=save.office.slice(),m=(o.day-1)/2;v[m]=[...(v[m]??[]),act(o,o.exchange?{type:'exchange',pick:-1}:{type:'next'})];save={...save,office:v};continue}
   if(!s.current)break
   const plans=combinations(s.current).map(p=>{const a=assess(s.g,p,s.previous),on=a.trait.on,score=at(a),mine=worth(a.trait),w=T.leaderTraits[id][1],bad=!T.legend(id)&&on.includes(w[0])?worth({reach:w[2].r??0,discount:w[2].s??0,odds:w[2].o??0}):0
    return {p,a,on,score,base:score-mine,plus:score-bad}}).filter(z=>z.a.cost<=s.stamina)
   const best=f=>Math.max(...plans.map(f)),b=best(z=>z.base),top=plans.reduce((x,y)=>y.score>x.score?y:x);days++;net+=top.score-b;up+=best(z=>z.plus)-b
   const [g,w]=T.leaderTraits[id].map(h=>h[0]);used+=Number(top.on.includes(g));for(const z of plans)if(z.on.includes(g)){good++;both+=Number(z.on.includes(w))}
   save=commit(save,top.p)
  }}
 rows.push([id,net/days,up/days,used/days,both/Math.max(1,good)])
}
for(const [id,a,u,h,c] of rows.sort((x,y)=>y[1]-x[1]))console.log((T.legend(id)?'* ':'  ')+id.padEnd(25)+a.toFixed(1).padStart(5)+' up '+u.toFixed(1)+' use '+Math.round(100*h)+'% clash '+Math.round(100*c)+'%')
