// Phase E: choose national questions from the classic bank and put them on the beta's scale. Writes nationalQuestions.json.
// Only questions with a public domain or Creative Commons photo, and only plain options that any leader can give. node tools/national-questions.mjs
import fs from 'node:fs'
const root=new URL('../../',import.meta.url),read=f=>fs.readFileSync(new URL(f,root),'utf8')
globalThis.window=globalThis;for(const n of ['','2','3','4','5'])(0,eval)(read('assets/js/campaign-data'+n+'.js'));(0,eval)(read('assets/js/campaign-photos.js'))
const any='ECON_01 ECON_02 HOUS_01 HOUS_02 ENER_02 HLTH_01 IR_01 B2_20 B2_21 B2_22 B2_23 B2_24 B2_27 B3_10 B3_13 B3_19 B3_33 B4_11 B4_13 B4_14 B4_15 B4_17 B4_18 B4_22 B4_27 B4_36 B4_37 B4_58 B4_61'.split(' '),own={ALP:'ALP_01 B3_45 B4_71 B4_72 B4_73'.split(' '),COA:'LNP_01 B3_48 B4_76 B4_77 B2_42'.split(' ')}
const region={IN:'Inner Metro',OUT:'Outer Metro',PROV:'Provincial',RUR:'Rural'},share={'Inner Metro':.29,'Outer Metro':.3,Provincial:.16,Rural:.25,NSW:.31,VIC:.25,QLD:.2,WA:.11,SA:.07,TAS:.03,ACT:.02,NT:.01}
const num=x=>typeof x==='object'?Object.values(x)[0]:x,step=x=>Math.round(x*7)/20,cap=(x,n)=>Math.max(-n,Math.min(n,x))
const make=(id,party)=>{
 const c=window.CAMPAIGN_DATA.cards.find(c=>c.id==='CAMP_'+id),p=window.CAMPAIGN_PHOTOS.cards[c.id]
 if(!/CC BY|CC0|Public domain/i.test(p.credit))throw Error(id+' photo')
 const options=c.opts.filter(o=>!o.only&&o.e).slice(0,3).map(o=>{const e=o.e,swing={}
  for(const [k,v] of Object.entries(e.r??{}))swing[region[k]]=step(num(v));for(const [k,v] of Object.entries(e.s??{}))swing[k]=step(num(v));for(const k in swing)if(!swing[k])delete swing[k]
  return {text:o.x,swing,national:step(e.o??0),unity:cap(Math.round((e.u??0)/5)*5||Math.sign(Math.round((e.u??0)/3))*5,10),power:cap(e.pp??0,15),value:Object.entries(swing).reduce((n,[k,v])=>n+v*share[k],0)+step(e.o??0)}})
 if(options.length!==3)throw Error(id+' options')
 // A crowd-pleaser gets questions about the bill. A careful answer earns some trust. So no answer is best on everything.
 const mid=options.reduce((n,o)=>n+o.value,0)/3
 for(const o of options){const gap=o.value-mid-(o.power<0?.1:0);o.confidence=gap>.08?-5:gap<-.08?10:0}
 // An answer another one beats on every count earns trust, then goodwill in the party.
 const beats=(a,b)=>a.value>=b.value&&a.unity>=b.unity&&a.confidence>=b.confidence&&a.power>=b.power
 for(let n=0;n<12;n++){const o=options.find(o=>options.some(x=>x!==o&&beats(x,o)));if(!o)break;const k=o.confidence<=o.unity?'confidence':'unity';o[k]=Math.min(10,o[k]+5)}
 if(options.some(o=>options.some(x=>x!==o&&beats(x,o))))throw Error(id+' has a beaten answer')
 for(const o of options){delete o.value;for(const k of ['national','unity','power','confidence'])if(!o[k])delete o[k]}
 return {id,...(party?{party}:{}),title:c.t,question:c.q,photo:{src:p.src,alt:p.alt,pos:p.pos,credit:p.credit},options}
}
const out=[...any.map(id=>make(id)),...Object.entries(own).flatMap(([p,ids])=>ids.map(id=>make(id,p)))]
fs.writeFileSync(new URL('campaign-v2/nationalQuestions.json',root),JSON.stringify(out,null,1)+'\n')
for(const q of out)console.log(q.title,'|',q.options.map(o=>Object.entries({...o.swing,All:o.national,U:o.unity,C:o.confidence,PP:o.power}).filter(([,v])=>v).map(x=>x.join(' ')).join(', ')).join('  ||  '))
