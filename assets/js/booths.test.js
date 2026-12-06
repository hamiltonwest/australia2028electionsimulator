const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/booths-2025.js','utf8'),ctx);
const B=JSON.parse(JSON.stringify(ctx.window.BOOTHS2025));
test('booths: 150 divisions, two finalists each',()=>{assert.equal(Object.keys(B).length,150);for(const d of Object.values(B))assert.equal(d.f.length,2);});
test('booths: shares and positions are sane',()=>{let n=0,g=0,bad=0;for(const d of Object.values(B))for(const [la,lo,v,s,ty,nm,sw] of d.b){n++;assert.ok(v>0&&s>=0&&s<=1000&&nm);if(la!=null){g++;if(!(la<-8&&la>-45&&lo>110&&lo<155))bad++;}}assert.ok(n>8500&&g/n>0.9&&bad/g<0.01,'bad coordinates '+bad);});
test('booths: booth + special votes reproduce the real two-candidate margin for Bean',()=>{const d=B.Bean,t=d.t;const w=Object.values(t).reduce((a,x)=>a+x[0],0),l=Object.values(t).reduce((a,x)=>a+x[1],0);assert.ok(w>l);assert.equal(d.f[0][0],'SMITH');});
test('local spread scale: bounded and variance-neutral',()=>{const m=fs.readFileSync(__dirname+'/engine.js','utf8').match(/const LOCAL_SD = (\{.*?\});/);const L=JSON.parse(m[1]),v=Object.values(L);
  assert.ok(v.length>=145&&Math.min(...v)>=0.6&&Math.max(...v)<=1.5);assert.ok(Math.abs(Math.sqrt(v.reduce((a,x)=>a+x*x,0)/v.length)-1)<0.02);});
test('facts: 150 divisions with turnout, informal and candidate counts',()=>{const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/facts-2025.js','utf8'),c);const F=c.window.FACTS2025;
  assert.equal(Object.keys(F).length,150);for(const v of Object.values(F)){assert.ok(v.e>50000&&v.t>50&&v.t<100&&v.i>0&&v.i<25&&v.n>=3);}
  assert.equal(F.Werriwa.i,17.26);assert.equal(F.Corio.h[0],'MARLES');});
test('late-vote model beats no adjustment on the real two-candidate counts',()=>{const CN=require('./count-night.js'),c2={window:{}};vm.createContext(c2);vm.runInContext(fs.readFileSync(__dirname+'/votetype-2025.js','utf8'),c2);
  const VT=c2.window.VT2025,PG=a=>CN.partyGroup(a);let e0=0,e1=0,n=0;
  for(const [k,d] of Object.entries(B)){const t=d.t,sh=a=>a[0]/(a[0]+a[1])*100,tot=[0,0];for(const x of Object.values(t)){tot[0]+=x[0];tot[1]+=x[1];}
    const act=tot[0]/(tot[0]+tot[1])*100-sh(t.o),pred=CN.late(VT,k,PG(d.f[0][1]),PG(d.f[1][1]));e0+=act*act;e1+=(act-pred)**2;n++;}
  assert.ok(Math.sqrt(e1/n)<0.8*Math.sqrt(e0/n),`${Math.sqrt(e1/n)} vs ${Math.sqrt(e0/n)}`);});

test('sandbox sliders: defaults are neutral, extremes change the forecast',()=>{
  const engine=require('./engine'),c={window:{},document:{createElement:()=>({}),head:{appendChild(){}}}};vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/sim-data.js','utf8'),c);
  const d=JSON.parse(JSON.stringify(c.window.SIM.DATA));engine.prepare(d);engine.calibrate(d);
  const st={trials:60,days:180,seed:5,errScale:1,bigP:0,onBias:0,flowScale:1,coaON:0.75,d:[0,0,0,0,0]};
  const run=o=>JSON.stringify(engine.simulate(d,{...st,...o}));
  assert.equal(run({}),run({localSd:1,senGamma:1}),'defaults must not change results');
  assert.notEqual(run({}),run({localSd:0}));
  assert.notEqual(run({}),run({senGamma:2}));
});

test('roster: every seat lists its candidates and matches the nomination count',()=>{const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/facts-2025.js','utf8'),c);const F=c.window.FACTS2025;
  let cya=0;for(const v of Object.values(F)){assert.equal(v.r.length,v.n);assert.equal(v.r.filter(x=>x[3]).length,1);if(v.r.some(x=>x[2]==='CYA'))cya++;}
  assert.equal(cya,100);assert.deepEqual(F.Mayo.r.find(x=>x[0]==='Sharkie').slice(0,3),['Sharkie','Rebekha','XEN']);assert.ok(F.Hindmarsh.r.some(x=>x[0]==='DeAngelis'));});
test('Federation Party strength: 1 leaves the forecast alone, lower values change it',()=>{
  const engine=require('./engine'),c={window:{},document:{createElement:()=>({}),head:{appendChild(){}}}};vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/sim-data.js','utf8'),c);
  const d=JSON.parse(JSON.stringify(c.window.SIM.DATA));engine.prepare(d);engine.calibrate(d);
  const st={trials:60,days:180,seed:5,errScale:1,bigP:0,onBias:0,flowScale:1,coaON:0.75,d:[0,0,0,0,0]};
  const run=o=>JSON.stringify(engine.simulate(d,{...st,...o}));
  assert.equal(run({}),run({afpK:1}));assert.notEqual(run({}),run({afpK:0}));});
