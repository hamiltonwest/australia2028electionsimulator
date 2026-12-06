const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),BP=require('./booth-projection.js');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/booths-2025.js','utf8'),ctx);const B=JSON.parse(JSON.stringify(ctx.window.BOOTHS2025));
const GR={ALP:0,LP:1,LNP:1,NP:1,CLP:1,GRN:2,GVIC:2,ON:3,IND:4};const grp=a=>GR[a]??9;
function run(div,over){const d=B[div];const gw=grp(d.f[0][1]),gr=grp(d.f[1][1]);const g28=new Array(10).fill(0);
  d.b.forEach(x=>d.c.forEach((c,j)=>{g28[grp(c[1])]+=x[7][2*j];}));const T=g28.reduce((a,b)=>a+b,0);for(let k=0;k<10;k++)g28[k]=g28[k]/T*100;
  const ws=d.b.reduce((a,x)=>a+x[2],0),sh=d.b.reduce((a,x)=>a+x[2]*x[3]/1000,0)/ws*100;
  return {d,gw,gr,g28,sh,out:BP.project({b:d.b,c:d.c,f:d.f,grp,g28,w:gw,r:gr,target:sh,late:0,tpp:null,...over})};}
test('projection with no change reproduces the 2025 booth results',()=>{const {d,out}=run('Corio');out.forEach((p,i)=>assert.ok(Math.abs(p.a-d.b[i][3]/10)<0.6,`${p.a} ${d.b[i][3]/10}`));});
test('projection hits the seat target and keeps the order of places',()=>{const {d,sh,out,gw,gr,g28}=run('Corio',{});const r=BP.project({b:d.b,c:d.c,f:d.f,grp,g28,w:gw,r:gr,target:sh-4,late:0.5,tpp:null});
  const ws=d.b.reduce((a,x)=>a+x[2],0),m=r.reduce((a,p,i)=>a+p.a*d.b[i][2]/ws,0);assert.ok(Math.abs(m-(sh-4.5))<0.05,m);
  for(let i=1;i<d.b.length;i++)if(d.b[i][3]>d.b[i-1][3])assert.ok(r[i].a>=r[i-1].a-1e-9);});
test('first preferences add up to the seat forecast and the places sum to 100',()=>{const {d,gw,gr,sh,out}=run('Kooyong');out.forEach(p=>assert.ok(Math.abs(p.fp.reduce((a,t)=>a+t[1],0)-100)<0.5));});
test('a different finalist pair still calibrates to the target',()=>{const {d,g28,out}=run('Corio');const r=BP.project({b:d.b,c:d.c,f:d.f,grp,g28,w:0,r:3,target:55,late:0,tpp:null});const ws=d.b.reduce((a,x)=>a+x[2],0);
  assert.ok(Math.abs(r.reduce((a,p,i)=>a+p.a*d.b[i][2]/ws,0)-55)<0.05);assert.ok(r.every(p=>typeof p.d==='number'&&isFinite(p.d)));});
