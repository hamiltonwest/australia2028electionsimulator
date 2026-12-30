// HQ1: scripted shoppers over full campaigns, to check prices and stock before anything has an effect. These are scripts, not people.
// Usage: node --experimental-strip-types office-sim.mjs <seeds>
import './beta-env.mjs'
import {act,begin,buyBlock,officeOpen,refreshBlock,step} from './office.ts'
const seeds=Number(process.argv[2]??500)
const can=s=>s.stock.map((o,k)=>({o,k})).filter(x=>'id' in x.o&&!buyBlock(s,x.o))
const shoppers={
 'Buys all it can':s=>can(s).sort((a,b)=>b.o.price-a.o.price)[0],
 'Perks first':s=>can(s).sort((a,b)=>Number(b.o.kind==='perk')-Number(a.o.kind==='perk')||a.o.price-b.o.price)[0],
 'Cheapest one a visit':s=>s.visitBuys.length?undefined:can(s).sort((a,b)=>a.o.price-b.o.price)[0],
 'Saves for rare perks':s=>can(s).filter(x=>x.o.kind==='perk'&&x.o.price>=25||x.o.kind!=='perk'&&s.pp>=80).sort((a,b)=>b.o.price-a.o.price)[0]
}
const variant='lifetime' // These shoppers never sell, so both versions of the limit play the same.
for(const [name,want] of Object.entries(shoppers)){
 let five=0,perks=0,adv=0,book=0,lost=0,low=0,dead=0,none=0,deal=0,afford=0
 for(let seed=0;seed<seeds;seed++){
  let s=begin({seed,role:'candidate',variant});const go=m=>{s=step(s,act(s,m))}
  while(!s.over){
   if(officeOpen(s.day)){
    none+=s.stock.filter(o=>'none' in o).length;const open=can(s).length;afford+=open;dead+=Number(!open)
    for(let n=0;n<8;n++){const x=want(s);if(!x)break;if(x.o.kind==='perk')perks++;else if(x.o.kind==='advantage')adv++;else book++;go({type:'buy',slot:x.k})}
   }else if(s.reserves.length&&s.usedDay!==s.day)go({type:'use',uid:s.reserves[0].uid})
   low+=Number(s.pp<10);const pay=s.day===8&&s.pp>=20;deal+=Number(pay);go({type:'next',...(pay?{deal:20}:{})})
  }
  five+=Number(s.bought.length>=5);lost+=s.posts.reduce((n,p)=>n+p.overflow,0)
 }
 const a=x=>(x/seeds).toFixed(1)
 console.log(variant.padEnd(8),name.padEnd(22),'perks',a(perks),'advantages',a(adv),'bookings',a(book),'| five perks',(100*five/seeds).toFixed(0)+'%','| visits with nothing to buy',a(dead),'| offers affordable a visit',(afford/seeds/10).toFixed(1),'| days under 10 PP',a(low),'| PP lost to cap',a(lost),'| took the deal',(100*deal/seeds).toFixed(0)+'%','| empty places',a(none))
}
