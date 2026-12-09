const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const engine=require('./engine');
function load(split=true){
  const context={window:{},document:{createElement:()=>({}),head:{appendChild(){}}}};
  vm.createContext(context);vm.runInContext(fs.readFileSync(require.resolve('./sim-data'),'utf8'),context);
  if(split)vm.runInContext(fs.readFileSync(require.resolve('./labor-split'),'utf8'),context);
  const d=JSON.parse(JSON.stringify(context.window.SIM.DATA));
  if(split)context.window.LABOR_SPLIT.install(d);
  engine.prepare(d);engine.calibrate(d);
  const source=fs.readFileSync(require.resolve('./app'),'utf8');
  const fac=JSON.parse(source.match(/const FAC=(\{[^\n]+\});/)[1]);
  return {d,api:context.window.LABOR_SPLIT,fac};
}
const settings={trials:8,days:180,seed:17,errScale:1,bigP:0,onBias:0,flowScale:1,coaON:0.75,d:[0,0,0,0,0]};
test('the dormant Labor split leaves ordinary seeded House and Senate forecasts unchanged',()=>{
  const ordinary=engine.simulate(load(false).d,settings),dormant=engine.simulate(load().d,settings);
  assert.deepEqual(dormant.central,ordinary.central);
  assert.deepEqual(dormant.margin,ordinary.margin);
  assert.deepEqual(dormant.prob.map(a=>a.slice(0,-1)),ordinary.prob);
  assert.deepEqual(dormant.senTot.map(a=>a.slice(0,-1)),ordinary.senTot);
});
test('Labor splits preserve each seat vote, record both tickets and retain one consistent final count',()=>{
  const {d,api,fac}=load(),laborSplit=api.options(d,fac);
  const ordinary=engine.simulate(d,settings),result=engine.simulate(d,{...settings,laborSplit});
  assert.ok(laborSplit.seats.some(v=>v===0));assert.ok(laborSplit.seats.some(v=>v===1));
  assert.ok(laborSplit.seats.some(v=>v>0&&v<1));
  result.base.forEach((p,i)=>{
    assert.ok(Math.abs(p[0]+p[api.column]-ordinary.base[i][0])<1e-8);
    assert.ok(Math.abs(p.reduce((a,b)=>a+b,0)-100)<1e-8);
    const {rounds,groups,winner,runner}=result.seatCounts[i],end=rounds.at(-1).t;
    assert.equal(groups[6],api.group);
    assert.equal(groups[winner],result.likely[i]);assert.equal(groups[runner],result.margin[i].r);
    assert.ok(Math.abs(end[winner]-(50+result.margin[i].m))<1e-7);
    for(const round of rounds.slice(1))assert.ok(Math.abs(round.gain.reduce((a,b)=>a+b,0)-round.pile)<1e-7);
  });
  assert.equal(result.likeCount.reduce((a,b)=>a+b,0),150);
  assert.equal(result.senCentral.tot.reduce((a,b)=>a+b,0),76);
});
test('Greens prefer Labor, Coalition prefers Democratic Labor, and reciprocal flows lean accordingly',()=>{
  const {d,api,fac}=load(),laborSplit=api.options(d,fac),model=engine.adjustFlows(d,{laborSplit});
  function count(entries){const p=new Array(d.nat.length).fill(0);for(const [col,v] of entries)p[col]=v;const trace=[];const c=engine.count(p,1,0,model,{coaON:0.75,dCoa:0,dLG:0},false,8,trace);return {c,trace};}
  const greens=count([[0,35],[api.column,35],[3,30]]);assert.equal(greens.c.share<0.5?greens.c.lo:greens.c.hi,0);
  const liberals=count([[0,35],[api.column,35],[1,30]]);assert.equal(liberals.c.share<0.5?liberals.c.lo:liberals.c.hi,6);
  const left=count([[0,10],[1,45],[3,45]]);assert.equal(left.c.share<0.5?left.c.lo:left.c.hi,2);
  const right=count([[api.column,10],[1,45],[3,45]]);assert.equal(right.c.share<0.5?right.c.lo:right.c.hi,1);
  const exchange=count([[0,15],[api.column,40],[1,45]]);const transfer=exchange.trace.find(x=>x.ex===0);assert.ok(transfer.gain[6]>transfer.gain[1]);
});
test('sitting MPs and continuing senators follow affiliations and are restored outside the scenario',()=>{
  const {d,api,fac}=load(),original=d.current.slice(),senators=[{n:'Tony Sheldon',k:'ALP',term:2031},{n:'Penny Wong',k:'ALP',term:2028}];
  api.apply(true,d,fac,senators);
  assert.equal(senators[0].k,'DLP');assert.equal(senators[1].k,'ALP');
  assert.equal(d.sen2.cont[api.senate],1);assert.equal(d.sen2.cont[0],13);
  const marles=d.seats.find(s=>s.mem==='Richard Marles'),albo=d.seats.find(s=>s.mem==='Anthony Albanese');
  assert.equal(fac[marles.mem],'LR');assert.equal(fac[albo.mem],'LL');
  assert.equal(d.current[0]+d.current[api.group],original[0]);
  assert.ok(d.current[api.group]>0);assert.equal(d.current.reduce((a,b)=>a+b,0),150);
  // The app restores the original House count before applying each scenario.
  d.current=original.slice();api.apply(false,d,fac,senators);
  assert.equal(d.groups[0].n,'Labor');assert.equal(senators[0].k,'ALP');
  assert.equal(d.sen2.cont[0],14);assert.equal(d.sen2.cont[api.senate],0);
});
test('a Democratic Labor swing changes its own vote without inventing tickets in unopposed seats',()=>{
  const {d,api,fac}=load(),laborSplit=api.options(d,fac);
  const base=engine.simulate(d,{...settings,laborSplit}),boost=engine.simulate(d,{...settings,laborSplit:{...laborSplit,rightShift:5}});
  const national=result=>result.base.reduce((t,p,i)=>t+p[api.column]*d.seats[i].fv,0)/d.seats.reduce((t,s)=>t+s.fv,0);
  assert.ok(Math.abs(national(boost)-national(base)-5)<0.02);
  laborSplit.seats.forEach((share,i)=>{if(share===0)assert.equal(boost.base[i][api.column],0);if(share===1)assert.equal(boost.base[i][0],0);});
});
test('the split report has dedicated majority, hung-parliament and leadership-loss copy',()=>{
  const context={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('./labor-split-news'),'utf8'),context);
  const {d,api,fac}=load(),g=api.group,render=context.window.LABOR_SPLIT_NEWS.render;
  const scenarios=[
    {left:20,right:30,coalition:85,greens:5,expect:/wins majority/},
    {left:80,right:25,coalition:30,greens:5,expect:/Albanese wins majority/},
    {left:25,right:80,coalition:30,greens:5,expect:/Marles wins majority/},
    {left:60,right:25,coalition:40,greens:10,expect:/Marles holds the votes/},
    {left:60,right:10,coalition:50,greens:20,expect:/Albanese looks to Greens/},
    {left:24,right:55,coalition:50,greens:10,expect:/Marles overtakes Albanese/},
    {left:35,right:30,coalition:55,greens:15,expect:/Coalition finishes first/}
  ];
  for(const scenario of scenarios){
    const counts=new Array(d.groups.length).fill(0);counts[0]=scenario.left;counts[g]=scenario.right;counts[1]=scenario.coalition;counts[2]=scenario.greens;counts[3]=150-counts.reduce((a,b)=>a+b,0);
    const results=counts.flatMap((n,j)=>new Array(n).fill(j));
    const national=counts.map(n=>n/150);
    const html=render({counts,parties:d.groups,right:g,seats:d.seats,results,national,col:()=> '#123',portrait:()=> 'portrait.jpg',cabinet:[],incumbent:s=>fac[s.mem]==='LR'?g:0,seatName:s=>s,sub:s=>`<h4>${s}</h4>`,hero:'',closest:'',swings:'',date:'Sunday',form:null,leader:()=> 'Angus Taylor',contests:90,states:d.sen2.states,senate:{tot:new Array(d.sen2.groups.length).fill(2)},rightSenate:api.senate});
    assert.match(html,scenario.expect);assert.match(html,/Where the preferences went/);assert.match(html,/The Senate has split too/);assert.match(html,/fictional split scenario/);
    assert.doesNotMatch(html,/NaN|undefined|How the factions fared|second stint/);
    const albo=d.seats.findIndex(s=>s.mem==='Anthony Albanese');if(results[albo]!==0)assert.match(html,/Albanese loses Grayndler/);
    const marles=d.seats.findIndex(s=>s.mem==='Richard Marles');if(results[marles]!==g)assert.match(html,/Marles loses Corio/);
  }
});
test('existing shared scenario codes keep their party shifts when the dormant DLP slot is added',()=>{
  const source=fs.readFileSync(require.resolve('./app'),'utf8'),{d}=load(),NG=d.groups.length,NATI=d.groups.findIndex(g=>g.ab==='NAT');
  const declaration=source.split('\n').find(line=>line.startsWith('const dec=c=>'));
  const current=Array.from({length:NG-1},(_,i)=>i/10),old=current.filter((_,i)=>i!==NATI);
  const BASE={d:new Array(NG).fill(0),ev:{},dfac:[],laborSplit:0};
  const context={BASE,NG,NATI,DATA:{dfac:[]},EV:[],atob,escape,decodeURIComponent};
  for(const [values,expected] of [[current,current],[old,current.map((v,i)=>i===NATI?0:v)]]){
    const code=Buffer.from(JSON.stringify({d:values})).toString('base64');
    const state=vm.runInNewContext(declaration+'\ndec('+JSON.stringify(code)+')',{...context});
    assert.deepEqual(Array.from(state.d),expected.concat(0));
  }
});
test('a Democratic Labor majority is counted as a majority rather than a hung parliament',()=>{
  const {d,api,fac}=load(),laborSplit={...api.options(d,fac),seats:d.seats.map(()=>1)};
  const result=engine.simulate(d,{...settings,laborSplit,seatAdj:d.seats.map((_,i)=>({i,g:api.group,amt:100}))});
  assert.equal(result.likeCount[api.group],150);assert.equal(result.pD,1);assert.equal(result.pH,0);assert.equal(result.gov.dr,1);
});
test('all six split preference controls produce their requested pairwise transfer ratios',()=>{
  const {d,api,fac}=load();
  const preferences={plpGreens:0.67,plpDlp:0.38,dlpCoalition:0.72,dlpPlp:0.61,greensPlp:0.24,coalitionDlp:0.31};
  const laborSplit={...api.options(d,fac),preferences},model=engine.adjustFlows(d,{laborSplit});
  const cases=[
    ['plpGreens',[[0,10],[1,45],[3,45]],0,2,1],
    ['plpDlp',[[0,10],[1,45],[api.column,45]],0,6,1],
    ['dlpCoalition',[[api.column,10],[1,45],[3,45]],6,1,2],
    ['dlpPlp',[[api.column,10],[1,45],[0,45]],6,0,1],
    ['greensPlp',[[3,10],[0,45],[api.column,45]],2,0,6],
    ['coalitionDlp',[[1,10],[0,45],[api.column,45]],1,6,0]
  ];
  for(const [key,votes,excluded,a,b] of cases){
    const p=new Array(d.nat.length).fill(0);votes.forEach(([j,v])=>p[j]=v);const trace=[];
    engine.count(p,1,0,model,{coaON:0.75,dCoa:0,dLG:0},false,8,trace);
    const transfer=trace.find(t=>t.ex===excluded);
    assert.ok(Math.abs(transfer.gain[a]/(transfer.gain[a]+transfer.gain[b])-preferences[key])<1e-10,key);
  }
  const senate=model.sen2,sg=api.senate,coal=senate.groups.findIndex(g=>g.k==='COA'),greens=senate.groups.findIndex(g=>g.k==='GRN');
  const ratio=(e,a,b)=>senate.flows[e][a]/(senate.flows[e][a]+senate.flows[e][b]);
  for(const [key,e,a,b] of [['plpGreens',0,greens,coal],['plpDlp',0,sg,coal],['dlpCoalition',sg,coal,greens],['dlpPlp',sg,0,coal],['greensPlp',greens,0,sg],['coalitionDlp',coal,sg,0]])assert.ok(Math.abs(ratio(e,a,b)-preferences[key])<1e-10,'Senate '+key);
});

test('split leader choices remain on their own side of the party split',()=>{
  const {d,api,fac}=load(),left=api.leaderPool(d,fac,false),right=api.leaderPool(d,fac,true);
  assert.ok(left.some(l=>l.name==='Tanya Plibersek'));assert.ok(right.some(l=>l.name==='Jim Chalmers'));
  assert.ok(!left.some(l=>right.some(r=>r.name===l.name)));
  assert.ok(right.every(l=>fac[l.name]==='LR'));
});
test('split reporting uses selected leaders without renaming sitting members in result cards',()=>{
  const context={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('./labor-split-news'),'utf8'),context);
  const {d,api,fac}=load(),g=api.group,counts=new Array(d.groups.length).fill(0);counts[0]=30;counts[g]=30;counts[1]=80;counts[3]=10;
  const result=d.seats.map(s=>s.mem==='Tanya Plibersek'?0:s.mem==='Jim Chalmers'?g:1);
  const html=context.window.LABOR_SPLIT_NEWS.render({counts,parties:d.groups,right:g,seats:d.seats,results:result,national:counts.map(v=>v/150),col:()=> '#123',portrait:()=> 'portrait.jpg',cabinet:[],incumbent:s=>fac[s.mem]==='LR'?g:0,seatName:s=>s,sub:s=>`<h4>${s}</h4>`,hero:'',closest:'<p>Anthony Albanese in Grayndler; Richard Marles in Corio.</p>',swings:'',date:'Sunday',form:null,leader:()=> 'Angus Taylor',contests:90,states:d.sen2.states,senate:{tot:new Array(d.sen2.groups.length).fill(2)},rightSenate:api.senate,leftLeader:'Tanya Plibersek',rightLeader:'Jim Chalmers',preferences:api.preferenceDefaults});
  assert.match(html,/Tanya Plibersek’s Labor Party/);assert.match(html,/Jim Chalmers’s Democratic Labor Party/);
  assert.match(html,/Plibersek and Chalmers face different tests/);
  assert.match(html,/Anthony Albanese in Grayndler; Richard Marles in Corio/);
  assert.match(html,/90 per cent/);assert.doesNotMatch(html,/NaN|undefined/);
});
test('PLP succeeds Labor for historical primary swings while DLP starts from zero',()=>{
  const {d,api}=load();
  for(const seat of d.seats){
    const reference=api.referencePrimaries(seat);
    assert.equal(reference[0],seat.b[0]);assert.equal(reference[api.column],0);
    assert.deepEqual(reference,seat.b);assert.notEqual(reference,seat.b);
  }
});
test('split presentation keeps DLP immediately after PLP without dropping other parties',()=>{
  const {api}=load();
  for(const ids of [[1,api.group,2,0,3],[0,1,api.group,3],[api.group,3,1]]){
    const arranged=Array.from(api.adjacent(ids));assert.deepEqual(arranged.slice().sort((a,b)=>a-b),ids.slice().sort((a,b)=>a-b));
    if(ids.includes(0))assert.equal(arranged.indexOf(api.group),arranged.indexOf(0)+1);
    else assert.deepEqual(arranged,ids);
  }
});

test('the dated split timeline ends with reunion under a different surviving leader from the larger party',()=>{
  const context={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('./labor-split-news'),'utf8'),context);
  const api=context.window.LABOR_SPLIT_NEWS,{d,api:split}=load(),g=split.group;
  const base={right:g,counts:new Array(d.groups.length).fill(0),national:new Array(d.groups.length).fill(0),parties:d.groups,seats:d.seats,results:d.seats.map(()=>1),incumbent:()=>0,cabinet:[['Richard Marles'],['Jim Chalmers'],['Mark Butler'],['Tony Burke']],leftLeader:'Anthony Albanese',rightLeader:'Richard Marles',leader:()=> 'Angus Taylor',electionDate:Date.UTC(2028,4,20),senate:{tot:[]},rightSenate:split.senate,
    reunionCandidates:[{name:'Anthony Albanese',party:0,survives:true,house:true},{name:'Richard Marles',party:g,survives:true,house:true},{name:'Mark Butler',party:0,survives:true,house:true},{name:'Jim Chalmers',party:g,survives:true,house:true},{name:'Tony Burke',party:g,survives:true,house:true},{name:'Chris Bowen',party:g,survives:false,house:true}]};
  for(const [left,right,expected,party] of [[45,30,'Mark Butler',0],[20,40,'Jim Chalmers',g]]){
    const o={...base,counts:base.counts.slice()};o.counts[0]=left;o.counts[g]=right;o.counts[1]=150-left-right;
    const reunion=api.reunion(o),events=api.timeline({...o,reunion});
    assert.equal(reunion.name,expected);assert.equal(reunion.party,party);assert.ok(reunion.survives);
    assert.equal(events[0].date,'Election night');assert.ok(events.slice(1).every(event=>/\d/.test(event.date)));
    assert.ok(events.every((event,i)=>!i||event.day>=events[i-1].day));
    assert.match(events.at(-1).text,/formally reunite as the Australian Labor Party/);assert.ok(events.at(-1).text.includes(expected));
    assert.ok(events.some(event=>event.text.includes('Yarralumla')));assert.ok(events.some(event=>event.text.includes('1 July')&&/1 July?$/.test(event.date.replace(',', ''))));
  }
  const changed={...base,counts:base.counts.slice(),rightLeader:'Jim Chalmers'};changed.counts[g]=45;changed.counts[0]=30;changed.counts[1]=75;
  assert.notEqual(api.reunion(changed).name,'Jim Chalmers');
});

test('split-only controls and model settings require the Labor splits preset and remain disabled in campaign',()=>{
  const source=fs.readFileSync(require.resolve('./app'),'utf8'),line=source.split('\n').find(line=>line.startsWith('const isLaborSplit='));
  const check=state=>vm.runInNewContext(line+'\nisLaborSplit(state)',{state});
  assert.equal(check({preset:'Labor splits',laborSplit:1}),true);
  assert.equal(check({preset:'Greens breakthrough',laborSplit:1}),false);
  assert.equal(check({preset:'Current polls (baseline)',laborSplit:0}),false);
  assert.equal(check({preset:'Labor splits',laborSplit:1,campaign:true}),false);
});

test('selecting Labor splits independently randomises both leaders from their current lower-house faction frontbenches',()=>{
  const {d,fac}=load(),source=fs.readFileSync(require.resolve('./app'),'utf8');
  const CABINET=vm.runInNewContext(source.match(/const CABINET=(\[[\s\S]*?\]);/)[1]);
  const body=source.split("  'Labor splits':s=>{")[1].split("\n  'Coalition splits':")[0].replace(/\},\s*$/,'');
  const pool=faction=>d.leaders.filter(l=>l.party==='Labor'&&fac[l.name]===faction&&!l.vaultOnly&&!l.scenarioOnly&&CABINET.some(([name,,seat])=>name===l.name&&!seat.startsWith('S:')));
  const left=pool('LL'),right=pool('LR');assert.ok(left.length>1);assert.ok(right.length>1);
  assert.ok(!left.some(l=>['Penny Wong','Katy Gallagher','Murray Watt'].includes(l.name)));
  const selectedLeft=new Set(),selectedRight=new Set();
  for(let l=0;l<left.length;l++)for(let r=0;r<right.length;r++){
    let calls=0;const math=Object.create(Math);math.random=()=>calls++===0?(l+.5)/left.length:(r+.5)/right.length;
    const state={laborSplit:0,ldr:{Labor:'Anthony Albanese',DemocraticLabor:'Richard Marles',Coalition:'Angus Taylor'},d:[0,0,0,0,0]};
    vm.runInNewContext('((s)=>{'+body+'})(state)',{state,DATA:d,FAC:fac,CABINET,Math:math});
    assert.equal(state.ldr.Labor,left[l].name);assert.equal(state.ldr.DemocraticLabor,right[r].name);
    assert.equal(state.laborSplit,1);assert.equal(state.ev['Election timing'],'Snap election (March 2027)');assert.equal(state.ldr.Coalition,'Angus Taylor');assert.deepEqual(state.d,[0,0,0,0,0]);
    selectedLeft.add(state.ldr.Labor);selectedRight.add(state.ldr.DemocraticLabor);
  }
  assert.equal(selectedLeft.size,left.length);assert.equal(selectedRight.size,right.length);
});
