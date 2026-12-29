// Opening a pack, in 3D. The game hands it a pack and what is inside. Nothing here touches the wallet.
import * as T from 'three'
import {Pack,CUT} from './pack.js'
import {Card,print,CW,CH} from './cards.js'
import * as S from './sound.js'
const $=q=>document.querySelector(q),PI=Math.PI;let calm=matchMedia('(prefers-reduced-motion:reduce)').matches,job
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.random()*a.length|0],buzz=p=>{try{navigator.vibrate?.(p)}catch{}}
/** The wall behind each pack. */
const walls={VIC:'#17246e',NSW:'#0d4f86',QLD:'#5a0f2a',WA:'#2a2a2e',SA:'#701218',TAS:'#0a4433',ACT:'#1a3a80',NT:'#83340f'}
const tiers={every:'#fff0cf',fifth:'#86ccff',rare:'#ffb637',legend:'#ffd98a'}

// ——— The studio ———
const canvas=$('#view'),R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
const sharp=Math.min(devicePixelRatio||1,3);let dpr=sharp;R.setPixelRatio(dpr);R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.02
const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60),max=Math.min(8,R.capabilities.getMaxAnisotropy())
{ // Soft boxes in a dark room: long clean highlights are what make foil look like foil.
 const room=new T.Scene(),box=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);room.add(m)}
 room.background=new T.Color('#3a3f49')
 box(9,3,0,8,3,'#fff6e8',7);box(1.3,9,-7,1,3.5,'#ffffff',8);box(.7,8,-5,0,7,'#dfeaff',5);box(1.6,8,7.5,2,1.5,'#fff1dc',6);box(.5,7,4.6,-1,7.5,'#ffffff',5);box(9,2,0,-7,4,'#c6d4ec',2.6);box(7,2.6,-1,3.4,9,'#fff8ee',2.4);box(9,3,1,-3.500,9,'#dfe8f7',1.1);box(10,5,0,0,-9,'#5b6472',1)
 const g=new T.PMREMGenerator(R);scene.environment=g.fromScene(room,.018).texture;g.dispose()
}
const key=new T.DirectionalLight('#fff4e2',1.7);key.position.set(-2.5,4,6);const fill=new T.AmbientLight('#ffffff',.75);scene.add(key,fill)
const add=(frag,uniforms,extra={})=>new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;'+frag,transparent:true,depthWrite:false,...extra})
const wallU={c:{value:new T.Color(walls.VIC)},l:{value:1}},wall=new T.Mesh(new T.PlaneGeometry(60,40),add('uniform vec3 c;uniform float l;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}void main(){vec2 p=(u-vec2(.5,.52))*vec2(6.,4.);float d=length(p);vec3 k=mix(c*2.1+.03,c*.22+.008,smoothstep(0.,1.,d));gl_FragColor=vec4(k*l+(h(gl_FragCoord.xy)-.5)*.009,1.);}',wallU,{transparent:false}))
wall.position.z=-7;wall.renderOrder=-5;scene.add(wall)
const shadeU={a:{value:.55}},shade=new T.Mesh(new T.PlaneGeometry(1,1),add('uniform float a;void main(){vec2 q=abs(u-.5)*2.;q=max(q-vec2(.42,.5),0.)/vec2(.58,.5);float d=length(q);gl_FragColor=vec4(0.,0.,0.,a*pow(max(0.,1.-d),2.2));}',shadeU));shade.renderOrder=-3;scene.add(shade)
// Light from inside the pack, and the halo behind a special card.
const beamU={c:{value:new T.Color()},f:{value:-1},d:{value:1},a:{value:0},t:{value:0}},beam=new T.Mesh(new T.PlaneGeometry(2,2.6),add('uniform vec3 c;uniform float f,d,a,t;void main(){float x=u.x*2.-1.,s=smoothstep(0.,.35,f-x*d)*(1.-pow(abs(x),6.)),y=u.y;float r=.78+.13*sin(x*9.+t*1.1)+.09*sin(x*23.-t*1.6);gl_FragColor=vec4(c*r,1.)*a*s*pow(1.-y,2.3)*smoothstep(0.,.02,y);}',beamU,{blending:T.AdditiveBlending,side:T.DoubleSide}));beam.renderOrder=4
const haloU={c:{value:new T.Color()},a:{value:0},t:{value:0},r:{value:0},w:{value:9}},halo=new T.Mesh(new T.PlaneGeometry(9,9),add('uniform vec3 c;uniform float a,t,r,w;void main(){vec2 p=u*2.-1.;float d=length(p),g=atan(p.y,p.x);float y=.5+.5*sin(g*11.+t*.35);y*=.5+.5*sin(g*7.-t*.22);float v=exp(-d*d*5.5)*.8+y*r*exp(-d*3.2)*.95+exp(-pow((d-w)*13.,2.))*max(0.,1.-w)*.55;gl_FragColor=vec4(c,1.)*a*v*smoothstep(1.,.72,d);}',haloU,{blending:T.AdditiveBlending}));halo.renderOrder=-2;scene.add(halo)
// Dust in the light, and scraps of foil.
const dustN=70,dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(Array.from({length:dustN*3},(_,i)=>rnd(-1,1)*[5,5,2.5][i%3]),3)),new T.PointsMaterial({color:'#ffe9c4',size:.022,transparent:true,opacity:.38,depthWrite:false,blending:T.AdditiveBlending}));scene.add(dust)
const FN=110,scraps=new T.InstancedMesh(new T.PlaneGeometry(.05,.034),new T.MeshStandardMaterial({metalness:.75,roughness:.3,side:T.DoubleSide,envMapIntensity:3}),FN),bits=Array.from({length:FN},()=>({life:0,g:3.2,p:new T.Vector3(),v:new T.Vector3(),r:new T.Euler(),w:new T.Vector3(),s:1})),dummy=new T.Object3D();scraps.frustumCulled=false;scene.add(scraps);let nextBit=0
for(let i=0;i<FN;i++)scraps.setColorAt(i,new T.Color('#fff'))
function scatter(n,at,col,power,up=1){if(calm)return;const c=new T.Color(col);while(n--){const i=nextBit++%FN,b=bits[i];b.life=rnd(1.1,2.3);b.g=3.2;b.p.copy(at).add(new T.Vector3(rnd(-.06,.06),rnd(-.05,.05),rnd(-.03,.1)));b.v.set(rnd(-1,1)*power,rnd(.2,1.2)*power*up,rnd(-.2,1)*power);b.w.set(rnd(-14,14),rnd(-14,14),rnd(-9,9));b.r.set(rnd(0,6),rnd(0,6),0);b.s=rnd(.5,1.5);scraps.setColorAt(i,c.clone().multiplyScalar(rnd(.8,1.3)))}scraps.instanceColor.needsUpdate=true}

/** One flake of gold leaf, drifting down from above. */
function leaf(){const i=nextBit++%FN,b=bits[i];b.life=rnd(3.2,4.6);b.g=.75;b.p.set(rnd(-.55,.55)*Math.max(W,2.4),H*rnd(.42,.56),rnd(-.7,1));b.v.set(rnd(-.25,.25),rnd(-.3,-.1),0);b.w.set(rnd(-3,3),rnd(-4,4),rnd(-3,3));b.r.set(rnd(0,6),rnd(0,6),0);b.s=rnd(.5,1.25);scraps.setColorAt(i,new T.Color(tiers.legend).multiplyScalar(rnd(.8,1.3)));scraps.instanceColor.needsUpdate=true}

// ——— Loading ———
const files=new Map(),loader=new T.TextureLoader(),beat=()=>new Promise(ok=>requestAnimationFrame(ok))
const tex=(name,srgb)=>{if(!files.has(name)){const p=loader.loadAsync('../foil/'+name+'.webp').then(async t=>{await t.image.decode?.().catch(()=>{});if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=max;return t});p.catch(()=>files.delete(name));files.set(name,p)}return files.get(name)}
const pic=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>i.decode().then(()=>ok(i),()=>ok(i));i.onerror=()=>no(Error('Could not load a card'));i.src=src})
const backMat=new T.MeshPhysicalMaterial({roughness:.45,metalness:.9,clearcoat:.35,clearcoatRoughness:.28,envMapIntensity:.65})
const common=Promise.all([tex('back',1).then(t=>backMat.map=t),tex('backm').then(t=>backMat.metalnessMap=t),document.fonts.load('40px Stamp'),document.fonts.load('40px Plaque')]).then(()=>{backMat.needsUpdate=true})
common.catch(()=>{})
const worn=[]
async function skin(k){
 const [front,frontMask,frontBump,back,backMask,backBump]=await Promise.all([tex(k+'-f',1),tex(k+'-fm'),tex(k+'-fn'),tex(k+'-b',1),tex('bm'),tex('bn')])
 for(const t of [front,frontMask,frontBump,back,backBump])R.initTexture(t)
 pack.skin({front,frontMask,frontBump,back,backMask,backBump})
 // Only the last two packs stay in memory.
 if(!worn.includes(k))worn.push(k)
 if(worn.length>2){const old=worn.shift();for(const e of ['f','fm','fn','b']){const n=old+'-'+e;files.get(n)?.then(t=>t.dispose());files.delete(n)}}
}

// ——— What the screen says ———
const say=$('#say'),main=$('#main'),second=$('#second');let saying='',talk
function tell(h,p='',a='',b=''){
 const now=h+p;main.textContent=a;main.hidden=!a;second.textContent=b;second.hidden=!b
 if(now===saying)return;saying=now;clearTimeout(talk);say.classList.add('out');talk=setTimeout(()=>{say.children[0].textContent=h;say.classList.toggle('long',h.length>30);say.children[1].innerHTML='';for(const [i,t] of p.split('*').entries()){const e=document.createElement(i%2?'b':'span');e.textContent=t;say.children[1].append(e)}say.classList.remove('out')},180)
}

// ——— State ———
let mode='load',pack,cards=[],top=0,W=1,H=1,D=8,time=0,shake=0,push=0,pushT=0,bg=new T.Color(walls.VIC)
const pose={rx:0,ry:0,rz:0,y:0,x:0,z:0,vx:0,vy:0,trx:0,try:0,s:1},spring=(v=0,k=170,c=16)=>({v,d:0,t:v,k,c,step(dt){this.d+=((this.t-this.v)*this.k-this.d*this.c)*dt;this.v+=this.d*dt}})
const open=spring(0,190,11),peek=spring(0,150,12),halo_=spring(0,40,11),press=spring(0,320,14),tear={on:false,target:-1.3,F:-1.3,next:0,speed:0,auto:false},pull={q:0,held:false,from:0}
const slip={t:0,r:0,from:0,y:0},pointer={x:0,y:0,down:false,id:-1,sx:0,sy:0,lx:0,ly:0,vx:0,vy:0,at:0,moved:false,job:''},hover={x:0,y:0}
let inside_=false,fly,leaving,held,inspect=-1
/** A Vault Legend gets the room to itself: `wait` with the lights down, `lift` to its edge, then `out` as they come back up. */
let grand,dim=1,flare=0

function fit(){
 const w=innerWidth,h=innerHeight;R.setPixelRatio(dpr);R.setSize(w,h,false);cam.aspect=w/h
 const k=2*Math.tan(14*PI/180);D=Math.max(3/(.55*k),2/(.72*k*cam.aspect));H=D*k;W=H*cam.aspect;cam.position.set(0,-H*.055,D);cam.updateProjectionMatrix()
 if(mode==='spread')spread()
}
addEventListener('resize',fit)
const big=()=>Math.min(H*.55/CH,W*.75/CW)

// ——— What's inside ———
let ready_
/** Makes the four cards. They are drawn before the pack is touched, so tearing it never has to wait. */
function prepare(list){
 const id=list.map(c=>c.id+(c.no??'')).join();if(ready_?.id===id)return ready_.p
 const p=(async()=>{
  const imgs=await Promise.all(list.map(c=>pic(c.src)));await common
  const made=[];for(const [i,c] of list.entries()){const t=print(imgs[i],{...c,piece:undefined,stars:undefined}),k=new Card(c,t,backMat);R.initTexture(t);scene.add(k.g);k.jig=rnd(-.01,.01);made.push(k);await beat()}
  return made
 })()
 ready_={id,p};p.catch(()=>{if(ready_?.p===p)ready_=undefined});return p
}
/** Puts them in the pack in hand. */
async function load(list){
 const mine=job;inside_=false
 try{
  const made=await prepare(list);if(job!==mine)return
  for(const c of cards)if(!made.includes(c))c.free()
  cards=made;ready_=undefined;made.forEach((c,i)=>c.info=list[i]);inside_=true;if(spent)backs();beamU.c.value.set(tiers[list[3].tier]);haloU.c.value.copy(beamU.c.value)
 }catch{if(job===mine)tell('Couldn’t Load the Cards','They’re safe. Check your connection and open the pack again','Close')}
}

// ——— Moving through it ———
/** Fetches each card's own back once the pack is torn. It goes on after the card is turned, so the stack gives nothing away. */
function backs(){for(const c of cards)if(!c.asked){c.asked=true;const i=c.info;pic(i.back).then(img=>{const t=print(img,{code:i.code,no:i.no,run:i.run,stamp:i.backStamp,stars:i.stars,piece:i.piece});R.initTexture(t);if(c.turned&&c.up)c.own(t);else c.spare=t},()=>{})}}
function clean(){
 pack.reset();held=undefined;halo_.t=halo_.v=0;pushT=0;tear.on=tear.auto=false;tear.F=tear.target=-1.3;open.v=open.t=open.d=0;peek.v=peek.t=peek.d=0;pull.q=0;inspect=-1;spent=false;grand=undefined;dim=1;flare=0;haloU.w.value=9;for(const b of bits)b.life=0
 Object.assign(pose,{rx:0,ry:0,rz:0,x:0,y:-H*.95,z:0,trx:0,try:0,vx:0,vy:0});fly=leaving=undefined;inside_=false;for(const c of cards)c.g.visible=false
}
const seal=()=>tell('Tear Across the Top','Drag along the dotted line, or spin it first','Tear It For Me')
/** The token is spent on the first fibre. From here the cards are the player's, whatever happens. */
let spent=false
async function spend(){
 if(spent)return;spent=true;const mine=job
 try{const list=await job.commit();if(job!==mine)return;if(!inside_||list.some((c,i)=>c.id!==cards[i]?.info.id||c.no!==cards[i]?.info.no))load(list);else{cards.forEach((c,i)=>c.info=list[i]);backs()}}
 catch(e){if(job!==mine)return;spent=false;tear.on=tear.auto=false;tear.F=tear.target=-1.3;pointer.job='';tell('That Didn’t Work',e?.message||'Could not open the pack','Close')}
}
function startTear(dir){tear.on=true;spend();if(tear.F<-1.2){tear.F=tear.target=-1.06;tear.next=-1.02;pack.U.uDir.value=dir;beamU.d.value=dir}pose.try=Math.round(pose.ry/(2*PI))*2*PI;pose.trx=0;pose.vx=pose.vy=0}
function finishTear(){tear.auto=true;tear.on=false}
function torn(){
 mode='pull';tear.auto=false;const U=pack.U,d=U.uDir.value;S.pop();buzz([18,30,10]);shake=1
 pack.inner.position.set(-d*.55,-1.36,-.15);pack.strip.position.set(d*.55,1.36,.15);fly={v:new T.Vector3(d*rnd(2.2,3),rnd(2.6,3.4),rnd(1.2,2)),w:new T.Vector3(rnd(-3,3),rnd(-5,5)*d,-d*rnd(3,5)),t:0}
 scatter(26,world(0,CUT,.05),packTint(),1.5);open.t=1;setTimeout(()=>{if(mode==='pull')peek.t=.4},130);pull.q=0
 tell('Pull Them Out','Drag the cards up','Pull Them Out')
}
const packTint=()=>new T.Color(walls[job.key]).lerp(new T.Color('#fff'),.45).getStyle()
const world=(x,y,z)=>pack.g.localToWorld(new T.Vector3(x,y,z))
/** The cards slide straight up the inside of the pack. Only once they are clear does it fall away, behind them. */
function out(){if(mode!=='pull')return;mode='slip';S.draw();buzz(12);slip.t=0;slip.from=peek.v+pull.q*1.35;slip.y=pose.y;tell('')}
function clear(){
 mode='reveal';top=0;leaving={t:0,v:-4.2};const s=big()
 cards.forEach((c,i)=>{const w=c.g.position;Object.assign(c.p,{x:w.x,y:w.y,z:w.z,rx:pose.rx,ry:PI+pose.ry,rz:pose.rz,s:1});Object.assign(c.v,{x:0,y:0,z:0,rx:0,ry:0,rz:0,s:0});Object.assign(c.t,{x:0,y:H*.02,z:(3-i)*.035,rx:0,ry:PI,rz:(i%2?1:-1)*.012*i,s});c.k=95-i*6;c.c=14.5})
 beamU.a.value*=.5;held=cards[0];setTimeout(()=>{if(mode==='reveal'&&top===0&&!cards[0].up)ready()},430)
}
function ready(){
 const c=cards[top];held=c;if(!c)return
 if(top===3){const t=c.info.tier;halo_.t=t==='every'?.5:t==='fifth'?.85:1.15;haloU.r.value=t==='every'?0:t==='fifth'?.35:t==='rare'?.7:1;pushT=t==='every'?.03:.07;bg.set(t==='legend'?'#171208':walls[job.key]);if(t==='legend'&&!calm){grand={s:'wait',t:0,beat:.35};halo_.t=.55;haloU.r.value=.15}else if(t!=='every')S.rise(1.1)
  tell('Your Leader',{every:'Turn it over',fifth:'There’s a glow to this one',rare:'Something rare is under here',legend:'Something from the Vault'}[t],'Turn It Over')}
 else tell(top?['','Next One','One More Candidate'][top]:'Turn It Over','Swipe the card or tap it','Turn It Over')
}
/** Turns the top card over. `way` keeps the spin going the way the finger went. */
function turn(way=1){
 const c=held;if(!c||mode!=='reveal')return
 if(c.turned===1){c.t.ry+=way*PI;c.k=92;c.c=12.5;S.flip();buzz(7);return}
 if(c.up)return
 if(grand)return grand.s==='wait'?lift(c,way):grand.s==='lift'&&over(c)
 const lead=top===3,t=c.info.tier,slow=lead&&t!=='every';c.t.ry=(Math.floor(c.p.ry/PI+ (way>0?1:0)))*PI;if(Math.cos(c.t.ry)<0)c.t.ry+=way>0?PI:-PI
 c.k=slow?46:92;c.c=slow?9.5:12.5;c.v.z+=slow?3.4:2.2;c.t.z=.75;c.turned=0;S.flip(slow);buzz(slow?[10,60,22]:9)
}
/** Up toward the light, and round to its thinnest edge. */
function lift(c,way){
 let end=Math.floor(c.p.ry/PI+(way>0?1:0))*PI;if(Math.cos(end)<0)end+=way>0?PI:-PI
 Object.assign(grand,{s:'lift',t:0,end,way});c.t.ry=end-way*PI*.545;c.t.rx=0;c.t.z=.6;c.t.y=H*.02;c.k=13;c.c=6.4;halo_.t=1.25;pushT=.1;S.rise(1.25);buzz([8,90,10,70,12,50,16]);tell('')
}
/** And over it goes. */
function over(c){grand.s='over';c.k=120;c.c=13;c.t.ry=grand.end;c.t.z=.6;c.t.y=H*.02;c.v.ry+=grand.way*5;S.flip()}
function unveil(c){
 grand.s='out';grand.t=0;grand.leaf=0;flare=1;shake=1.4;haloU.w.value=.12;haloU.r.value=1;halo_.t=1.15;halo_.d+=1.5;pushT=.06;wallU.l.value=2.6;S.reveal('legend');buzz([45,50,90]);scatter(46,new T.Vector3(0,H*.02,.6),tiers.legend,3.2)
}
/** Under the name: what it is and how often it turns up, then its number, or what a double was worth. */
const about=i=>i.line+(i.odds?' · '+i.odds:'')+'\n'+(i.dust?'You already have this one · *+'+i.dust+' Dust*':i.no?'Number '+i.no.toLocaleString()+' of '+i.run.toLocaleString()+(i.tier==='legend'?' · *New*':''):'*New to your binder*')
function shown(c){
 const i=c.info,lead=top===3;c.sweep=-.35;if(c.spare){c.own(c.spare);c.spare=undefined}job.seen?.(top)
 c.told=time;if(lead&&grand)unveil(c);else if(lead&&i.dust){S.double?.();buzz([6,40,6]);halo_.t=.12}else if(lead){S.reveal(i.tier);buzz(i.tier==='every'?20:[30,40,60]);shake=i.tier==='every'?.5:1.5;halo_.d+=i.tier==='every'?1.5:5;const at=new T.Vector3(0,H*.02,.6);if(i.tier!=='every')scatter(i.tier==='legend'?80:44,at,tiers[i.tier],i.tier==='legend'?3.4:2.6);if(i.tier==='legend')wallU.l.value=2.4}
 else if(i.dust){S.double?.();buzz([6,40,6])}else if('AP'.includes(i.grade))S.nice()
  const name=()=>tell(i.name,about(i),lead?'See All Four':'Next Card')
 // The card has the room to itself for a second before anything is said about it.
 if(lead&&grand){const mine=job;setTimeout(()=>{if(job===mine&&held===c&&mode==='reveal')name()},950)}else name()
}
function next(way=-1,vy=0){
 const c=held;if(!c||mode!=='reveal'||c.turned!==1)return
 S.slide(way*.5);buzz(6)
 if(top===3)return spread()
 c.k=70;c.c=14;Object.assign(c.t,{x:way*(W*.5+CW*c.t.s*.62),y:H*.02+clamp(vy,-1,1)*.6,z:-.6-top*.02,rz:-way*(.16+top*.03),ry:Math.round(c.p.ry/(2*PI))*2*PI,rx:0});top++;ready()
}
const slots=()=>{const tall=W/H<.85,w=tall?Math.min(W*.43,H*.61/2/(CH/CW)):Math.min(W*.215,H*.6/(CH/CW)),h=w*CH/CW,g=w*.075;return cards.map((_,i)=>tall?{x:(i%2-.5)*(w+g),y:(.5-(i>>1))*(h+g)+H*.03,s:w/CW}:{x:(i-1.5)*(w+g),y:H*.03,s:w/CW})}
function spread(){
 const first=mode!=='spread';mode='spread';grand=undefined;held=undefined;inspect=-1;pushT=0;halo_.t=.34
 slots().forEach((s,i)=>{const c=cards[i];c.k=88;c.c=13.5;const go=()=>{if(mode!=='spread'||inspect===i)return;Object.assign(c.t,{...s,z:.1+i*.01,rx:0,ry:Math.round(c.p.ry/(2*PI))*2*PI,rz:0});if(first&&i<3)S.slide((i-1.5)*.4)};first?setTimeout(go,i===3?0:120+i*95):go()})

 const n=cards.filter(c=>!c.info.dust).length;tell(n===4?'All New':n?n+' New '+(n===1?'Card':'Cards'):'All Doubles',job.total(),job.left?'Next Pack, '+job.left+' Left':'See in Binder','Done')
 if(first)job.done()
}
function look(i){
 if(inspect===i||i<0){const j=inspect;inspect=-1;S.slide();spread();if(j>=0)cards[j].k=100;return}
 if(inspect>=0){const o=inspect;inspect=-1;Object.assign(cards[o].t,{...slots()[o],z:.1,rx:0,rz:0,ry:Math.round(cards[o].p.ry/(2*PI))*2*PI})}
 inspect=i;const c=cards[i];S.slide();buzz(6);c.k=105;c.c=14;Object.assign(c.t,{x:0,y:H*.03,z:1.5,s:big()*.86,rx:0,rz:0});c.sweep=-.35;const n=c.info;tell(n.name,about(n),'Put It Back',n.build?'Play '+n.build:'')
}
const leave=how=>job.leave(how)
main.onclick=()=>{S.wake();if(main.textContent==='Close')return leave('later');if(mode==='hold'){startTear(1);finishTear()}else if(mode==='pull')out();else if(mode==='reveal')held?.turned===1?next():turn();else if(mode==='spread'){if(inspect>=0)look(inspect);else leave(job.left?'next':'binder')}}
second.onclick=()=>{S.tick();if(mode==='spread')leave(inspect>=0?{build:cards[inspect].info.id}:'done')}
$('#mute').onclick=e=>{const b=e.currentTarget,off=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',off);S.wake();S.mute(off);job.sound(!off)}
$('#shut').onclick=()=>{S.tick();leave(mode==='spread'?'done':'later')}
addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();$('#shut').click()}})

// ——— Hands ———
const ray=new T.Raycaster(),inv=new T.Matrix4(),v2=new T.Vector2()
const aim=(x,y)=>ray.setFromCamera(v2.set(x/innerWidth*2-1,1-y/innerHeight*2),cam)
/** Where a finger lands on something flat, in its own measurements. */
function on(obj,x,y,z=0){aim(x,y);inv.copy(obj.matrixWorld).invert();const o=ray.ray.clone().applyMatrix4(inv),k=(z-o.origin.z)/o.direction.z;return o.origin.addScaledVector(o.direction,k)}
const inside=(c,x,y)=>{const p=on(c.g,x,y);return Math.abs(p.x)<CW/2&&Math.abs(p.y)<CH/2}
const unit=()=>H/innerHeight
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return;S.wake();canvas.setPointerCapture(e.pointerId);canvas.classList.add('held')
 Object.assign(pointer,{down:true,sx:e.clientX,sy:e.clientY,lx:e.clientX,ly:e.clientY,x:e.clientX,y:e.clientY,vx:0,vy:0,at:e.timeStamp,t0:e.timeStamp,moved:false,job:''})
 if(mode==='hold'){
  const p=on(pack.g,e.clientX,e.clientY,.1),front=Math.cos(pose.ry)>.5
  if(front&&p.y>.93&&p.y<1.85&&Math.abs(p.x)<1.35){pointer.job='tear';pointer.px=p.x}
  else{pointer.job='spin';if(Math.abs(p.x)<1&&Math.abs(p.y)<1.5){pack.U.uPp.value.set(clamp(p.x,-.7,.7),clamp(p.y,-1,.9));press.t=1;S.crinkle(.6,p.x*.4);buzz(5)}}
 }else if(mode==='pull'){pointer.job='pull';pull.held=true;pull.from=pull.q}
 else if(mode==='reveal'&&held&&grand?.s==='lift')over(held)
 else if(mode==='reveal'&&held){pointer.job='card';pointer.r0=held.p.ry;pointer.up=held.turned===1;pointer.hit=inside(held,e.clientX,e.clientY)}
 else if(mode==='spread'){pointer.hit=inspect>=0?(inside(cards[inspect],e.clientX,e.clientY)?inspect:-1):cards.findIndex(c=>inside(c,e.clientX,e.clientY));pointer.job='desk';if(inspect>=0)pointer.r0=cards[inspect].t.ry}
}
canvas.onpointermove=e=>{
 hover.x=e.clientX/innerWidth*2-1;hover.y=e.clientY/innerHeight*2-1
 if(!pointer.down||!e.isPrimary)return
 const dt=Math.max(1,e.timeStamp-pointer.at),dx=e.clientX-pointer.lx,dy=e.clientY-pointer.ly,X=e.clientX-pointer.sx,Y=e.clientY-pointer.sy
 pointer.vx=mix(pointer.vx,dx/dt,.45);pointer.vy=mix(pointer.vy,dy/dt,.45);pointer.lx=pointer.x=e.clientX;pointer.ly=pointer.y=e.clientY;pointer.at=e.timeStamp
 if(!pointer.moved&&Math.hypot(X,Y)>7){pointer.moved=true;if(pointer.job==='tear'&&!tear.on)startTear(tear.F>-1.2?pack.U.uDir.value:Math.abs(pointer.px)>.3?-Math.sign(pointer.px)||1:Math.sign(X)||1)}
 if(!pointer.moved)return
 if(pointer.job==='tear'&&tear.on){const p=on(pack.g,e.clientX,e.clientY,.1);tear.target=Math.max(tear.target,clamp(p.x*pack.U.uDir.value,-1.06,1.12))}
 else if(pointer.job==='spin'){pose.try+=dx*unit()*.95;pose.trx=clamp(pose.trx+dy*unit()*.6,-.75,.75)}
 else if(pointer.job==='pull')pull.q=clamp(pull.from-Y*unit()/1.7,0,1)
 else if(pointer.job==='card'){const c=held;if(!pointer.up){let by=X*unit()/(CW*c.t.s)*PI*.8;if(grand)by=1.15*Math.tanh(by/1.9);c.t.ry=c.p.ry=pointer.r0+by;c.v.ry=0;c.t.rx=clamp(Y*unit()*.12,-.3,.3)}else{c.t.x=X*unit();c.t.y=H*.02-Y*unit()*.5;c.t.rz=-X*unit()*.07;c.t.ry=Math.round(pointer.r0/PI)*PI+clamp(X*unit()*.22,-.5,.5);c.k=260;c.c=26}}
 else if(pointer.job==='desk'&&inspect>=0){const c=cards[inspect];c.t.ry=pointer.r0+X*unit()*.9;c.t.rx=clamp(Y*unit()*.35,-.8,.8)}
}
const drop=e=>{
 if(!pointer.down)return;pointer.down=false;canvas.classList.remove('held');press.t=0
 const tap=!pointer.moved&&e.type!=='pointercancel',X=pointer.x-pointer.sx,fast=Math.abs(pointer.vx)>.45
 if(pointer.job==='tear'){tear.on=false;if(tear.target>.2||fast&&tear.F>-.75&&Math.sign(pointer.vx)===pack.U.uDir.value)finishTear();else if(tear.F>-1.2)tell('Keep Going','Drag the rest of the way across','Tear It For Me')}
 else if(pointer.job==='spin'){const end=pose.try+pointer.vx*unit()*260;pose.try=Math.round(end/PI)*PI;pose.trx=0;if(Math.cos(pose.try)<0)tell('The Odds','Everything that can turn up in the leader slot','Tear It For Me');else if(tear.F<-1.2)tell('Tear Across the Top','Drag along the dotted line, or spin it first','Tear It For Me')}
 else if(pointer.job==='pull'){pull.held=false;if(tap||pull.q>.34||pointer.vy<-.4)out()}
 else if(pointer.job==='card'){const c=held;c.t.rx=0;if(!pointer.up){const by=c.p.ry-pointer.r0;if(tap){if(pointer.hit)turn(1)}else if(Math.abs(by)>(grand?.62:1.05)||fast&&Math.abs(by)>.25){c.t.ry=pointer.r0;turn(Math.sign(by))}else{c.t.ry=pointer.r0;c.k=120;c.c=13}}
  else{if(tap){Object.assign(c.t,{x:0,y:H*.02,rz:0});pointer.hit?turn(1):next()}else if(Math.abs(X)*unit()>W*.16||fast)next(Math.sign(X)||-1,-pointer.vy);else{Object.assign(c.t,{x:0,y:H*.02,rz:0,ry:Math.round(pointer.r0/PI)*PI});c.k=110;c.c=13}}}
 else if(pointer.job==='desk'){if(tap){if(inspect>=0)pointer.hit>=0?(cards[inspect].t.ry+=PI,S.flip()):look(inspect);else if(pointer.hit>=0)look(pointer.hit)}else if(inspect>=0){const c=cards[inspect];c.t.ry=Math.round((c.t.ry+pointer.vx*unit()*200)/PI)*PI;c.t.rx=0}}
 pointer.job=''
}
canvas.onpointerup=canvas.onpointercancel=drop

// ——— Every frame ———
const floor=Math.min(2,sharp);let last=0,slowFor=0,running=false
const damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt))
function sim(dt){
 time+=dt;open.step(dt);peek.step(dt);halo_.step(dt);press.step(dt);shake=Math.max(0,shake-dt*3.2)
 // The tear follows the finger, catching on one fibre at a time.
 if(pack&&(mode==='hold')){
  if(tear.auto)tear.target=Math.min(1.3,tear.target+dt*(calm?9:tear.F<-.9?2.2:3.4))
  const was=tear.F;if(tear.target>-1.2){tear.F=damp(tear.F,tear.target,24,dt)}tear.speed=(tear.F-was)/dt
  let n=0;while(tear.F>tear.next&&tear.next<1.05&&n++<4){tear.next+=rnd(.028,.06);S.rip(clamp(tear.speed*.16,0,1),tear.F*pack.U.uDir.value*.6);if(n===1){buzz(5);shake=Math.max(shake,.24);scatter(1,world(tear.F*pack.U.uDir.value,CUT,.05),packTint(),.7)}}
  if(!inside_)tear.F=Math.min(tear.F,1.02)
  else if(tear.F>1.05){tear.target=tear.F=1.35;torn()}
 }
 if(!pointer.down||pointer.job!=='pull')pull.q=damp(pull.q,0,9,dt)
 // The pack in hand
 const wob=calm?0:1
 if(mode==='hold'||mode==='pull'){
  const ix=pointer.down?0:hover.x*.1,iy=pointer.down?0:hover.y*.07,t=tear.on||tear.auto?1:0,d=pack?.U.uDir.value??1
  pose.ry=damp(pose.ry,pose.try+ix+Math.sin(time*.8)*.035*wob,pointer.job==='spin'?26:8,dt);pose.rx=damp(pose.rx,pose.trx+iy+Math.sin(time*.63)*.025*wob-(mode==='pull'?.12:0),pointer.job==='spin'?26:8,dt)
  pose.rz=damp(pose.rz,t*d*-.035,9,dt);pose.y=damp(pose.y,(mode==='pull'?-H*.075-pull.q*.95:0)+Math.sin(time*1.1)*.018*wob,mode==='pull'&&pointer.down?30:8,dt)
 }
 if(fly&&pack){fly.t+=dt;fly.v.y-=7.5*dt;fly.v.multiplyScalar(1-.9*dt);const s=pack.strip;s.position.addScaledVector(fly.v,dt);s.rotation.x+=fly.w.x*dt;s.rotation.y+=fly.w.y*dt;s.rotation.z+=fly.w.z*dt;if(fly.t>1.7){s.visible=false;fly=undefined}}
 if(mode==='slip'){
  slip.t+=dt/(calm?.25:.5);const e=clamp(slip.t,0,1),k=e*e*(3-2*e);slip.r=mix(slip.from,2.74,k);pose.y=mix(slip.y+slip.from,H*.02,k)-slip.r
  pose.rx=damp(pose.rx,0,12,dt);pose.ry=damp(pose.ry,0,12,dt);pose.rz=damp(pose.rz,0,12,dt);if(e>=1)clear()
 }
 if(leaving&&pack){leaving.t+=dt;leaving.v-=16*dt;pose.y+=leaving.v*dt;pose.z=damp(pose.z,-2.2,5,dt);pose.rz+=dt*.7;pose.rx-=dt*.5;pack.U.uPuff.value=damp(pack.U.uPuff.value,.35,6,dt);if(pose.y<-H*1.3){pack.g.visible=false;leaving=undefined}}
 for(const [i,c] of cards.entries()){
  if(!c.g.visible||mode!=='reveal'&&mode!=='spread')continue
  c.step(dt)
  if(mode==='reveal'&&i===top&&c.turned===0&&Math.cos(c.p.ry)>.35){c.turned=1;c.t.z=.5;shown(c)}
  if(c.sweep!==undefined){c.sweep+=dt*1.75;c.U.uSweep.value=c.sweep;if(c.sweep>1.8){c.sweep=undefined;c.U.uSweep.value=-1}}
 }
 if(grand&&held){
  const g=grand;g.t+=dt
  if(g.s==='wait'&&g.t>g.beat){g.beat=g.t+1.25;S.heart?.();buzz([9,150,6]);halo_.d+=2.6}
  if(g.s==='lift'&&g.t>1.3)over(held)
  if(g.s==='out'){g.leaf+=dt*(g.t<2.4?15:g.t<4?5:0);while(g.leaf>1){g.leaf--;leaf()}}
 }
 haloU.w.value+=dt*(.35+1.1*Math.max(0,1-haloU.w.value));flare=Math.max(0,flare-dt*1.5)
 dim=damp(dim,!grand||grand.s==='out'?1:grand.s==='wait'?.34:.2,grand?.s==='out'?14:3.2,dt)
 for(const b of bits)if(b.life>0){b.life-=dt;b.v.y-=b.g*dt;b.v.multiplyScalar(1-1.5*dt);b.p.addScaledVector(b.v,dt);b.r.x+=b.w.x*dt;b.r.y+=b.w.y*dt;b.r.z+=b.w.z*dt}
}
function draw(){
 {
  const j=shake*.012,U=pack.U;pack.g.position.set(pose.x+rnd(-j,j),pose.y+rnd(-j,j),mode==='reveal'?pose.z:damp(pack.g.position.z,0,8,.016));pack.g.rotation.set(pose.rx,pose.ry,pose.rz+rnd(-j,j)*.5);pack.g.updateMatrixWorld()
  U.uF.value=tear.F;U.uT.value=time;U.uOpen.value=open.v;U.uPr.value=press.v;U.uAmp.value=clamp(tear.speed*.18,0,1)
  if(beam.parent!==pack.g)pack.g.add(beam);beam.position.set(0,CUT+1.28,0);beamU.f.value=tear.F;beamU.t.value=time
  const strong=cards[3]?{every:.75,fifth:1.1,rare:1.4,legend:1.9}[cards[3].info.tier]:.4;beamU.a.value=leaving?beamU.a.value*.9:clamp((tear.F+1)*.5,0,1)*strong*(.85+.15*Math.sin(time*7))*(mode==='pull'?1.1:mode==='slip'?clamp(1.1-slip.t*1.5,0,1):.9)
  // The cards ride in the pack until they are drawn.
  if(mode==='pull'||mode==='slip'||mode==='hold'&&inside_)cards.forEach((c,i)=>{c.g.visible=tear.F>-1.2;const y=-.02+(mode==='slip'?slip.r:mode==='hold'?0:peek.v+pull.q*1.35);c.g.position.copy(world(c.jig,y,(1.5-i)*.0145));c.g.quaternion.copy(pack.g.quaternion).multiply(half);c.g.rotateZ(c.jig);c.g.scale.setScalar(1);if(c.cut){c.front.visible=false;c.rim.visible=true}})
 }
 if(mode==='reveal'||mode==='spread')for(const [i,c] of cards.entries()){
  c.place();const live=!pointer.down&&!calm;if(live&&(mode==='spread'||i>=top)){const f=mode==='spread'?i*1.3:0;c.g.rotation.y+=hover.x*.16+Math.sin(time*.9+f)*.07;c.g.rotation.x+=hover.y*.12+Math.sin(time*.7+f)*.045;c.g.position.y+=Math.sin(time*1.05+f)*.014}
 }
 const f=held??(inspect>=0?cards[inspect]:cards[3]),show=mode==='reveal'||mode==='spread';halo.visible=show&&halo_.v>.01;if(show&&cards[3]){const l=cards[3];halo.position.set(l.p.x,l.p.y,-.9);halo.scale.setScalar(l.p.s*(mode==='spread'?1.05:.95));haloU.a.value=halo_.v*(.93+.07*Math.sin(time*2));haloU.t.value=time}
 const sh=mode==='reveal'?held??cards[top]:mode==='spread'?undefined:null;shade.visible=sh!==undefined||mode!=='spread'
 if(mode==='spread')shade.visible=false;else if(sh){shade.position.set(sh.p.x+.12,sh.p.y-.3,-1);shade.scale.set(CW*sh.p.s*(.5+1.25*Math.abs(Math.cos(sh.p.ry))),CH*sh.p.s*1.5,1);shadeU.a.value=.5}else{const p=pack.g;shade.position.set(p.position.x+.14,p.position.y-.34,-2.6);shade.scale.set(3.7,4.6,1);shadeU.a.value=.5}
 bits.forEach((b,i)=>{dummy.position.copy(b.p);dummy.rotation.copy(b.r);dummy.scale.setScalar(b.life>0?b.s*Math.min(1,b.life*2):0);dummy.updateMatrix();scraps.setMatrixAt(i,dummy.matrix)});scraps.instanceMatrix.needsUpdate=true
 dust.rotation.y=time*.02;dust.position.y=Math.sin(time*.2)*.2
 wallU.c.value.lerp(bg,.06);wallU.l.value=damp(wallU.l.value,.25+.75*dim,3,.016);key.intensity=1.7*dim;fill.intensity=.75*dim;scene.environmentIntensity=dim;R.toneMappingExposure=1.02+flare*flare*.42;push=damp(push,pushT,3.5,.016);const j=calm?0:shake*.008;cam.position.set(rnd(-j,j),-H*.055+rnd(-j,j),D*(1-push));R.render(scene,cam)
}
/** A tag on every turned card: gold for new, grey for a double, with the Dust it became. A double also fades to a print of itself. */
const tags=[0,1,2,3].map(()=>{const e=document.createElement('div');e.className='tag';e.hidden=true;document.body.append(e);return e}),spot=new T.Vector3(),plain=new T.Color('#fff'),worn_=new T.Color('#8f9299')
function label(dt){
 for(const [i,e] of tags.entries()){
  const c=cards[i],i_=c?.info,on=c&&c.g.visible&&c.told!==undefined&&(mode==='reveal'?i===top&&c.turned===1:mode==='spread')&&Math.cos(c.p.ry)>.2&&(inspect<0||inspect===i)&&!(i===3&&i_.tier==='legend'&&mode==='reveal')
  if(c?.f)c.f.color.lerp(i_.dust&&c.told!==undefined&&inspect!==i&&time-c.told>.25?worn_:plain,Math.min(1,dt*5))
  if(e.hidden===!!on)e.hidden=!on
  if(!on){e.dataset.id='';continue}
  if(e.dataset.id!==i_.id){e.dataset.id=i_.id;e.className='tag'+(i_.dust?' dbl':'');e.textContent='';const b=document.createElement('b');b.textContent=i_.dust?'Double':'New';e.append(b);if(i_.dust)e.append('+'+i_.dust+' Dust')}
  spot.set(0,CH/2,0).applyMatrix4(c.g.matrixWorld).project(cam)
  e.style.transform=`translate(${((spot.x+1)/2*innerWidth).toFixed(1)}px,${((1-spot.y)/2*innerHeight).toFixed(1)}px) translate(-50%,${mode==="spread"&&inspect<0?-78:-50}%)`
 }
}
const half=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),PI)
function frame(now){
 if(!running)return;requestAnimationFrame(frame);const gap=Math.min(.05,(now-last)/1000||.016);last=now
 let left=gap;while(left>.0001){const d=Math.min(left,1/120);sim(d);left-=d}
 draw();label(gap)
 // Phones saving power hold a page to 30 frames a second. That isn't struggling, so only a real crawl lowers the detail.
 if(mode!=='load'&&!document.hidden){slowFor=gap>.044?slowFor+1:Math.max(0,slowFor-1);if(slowFor>50&&dpr>floor){dpr=Math.max(floor,dpr-.5);slowFor=0;fit()}}
}
window.scene3d={get grand(){return grand?.s},get mode(){return mode},tear,pose,pull,turn:()=>turn(1),next,out,startTear,finishTear,cards:()=>cards,look,sim:t=>{for(let i=0;i<t*120;i++)sim(1/120);draw();label(t)}}

// ——— The game's side ———
pack=new Pack();scene.add(pack.g)
/** Puts a pack on the desk. `torn` is one that was opened earlier and never finished. */
window.openPack=async j=>{
 job=j;calm=j.calm||matchMedia('(prefers-reduced-motion:reduce)').matches;$('#mute').setAttribute('aria-pressed',!j.loud);S.mute(!j.loud)
 fit();clean();bg.set(walls[j.key]);wallU.c.value.copy(bg);mode='load'
 const cover=$('#load');cover.classList.remove('gone')
 let first;try{first=j.torn??j.guess()}catch(e){cover.classList.add('gone');mode='wait';run();return tell('That Didn’t Work',e?.message||'Could not open the pack','Close')}
 try{await Promise.all([skin(j.key),common,j.torn?0:Promise.race([load(first),new Promise(ok=>setTimeout(ok,2500))])])}
 catch{if(job===j){cover.classList.add('gone');mode='wait';run();tell('Couldn’t Load the Pack','Check your connection and try again','Close')}return}
 if(job!==j)return
 run();S.wake()
 if(j.torn){
  spent=true;await load(j.torn);if(job!==j||!inside_)return cover.classList.add('gone')
  // Opened earlier: the cards are waiting in a pack that is already torn.
  tear.F=tear.target=1.35;pack.strip.visible=false;open.v=open.t=1;peek.v=peek.t=.4;mode='pull';tell('Pull Them Out','You’ve already torn this one','Pull Them Out')
 }else{mode='hold';S.crinkle(1);seal()}
 cover.classList.add('gone')
}
window.closePack=()=>{job=undefined;running=false;S.hush?.();for(const c of cards)c.free();cards=[];ready_=undefined}
function run(){if(!running){running=true;last=0;requestAnimationFrame(frame)}}
frameElement?.dispatchEvent(new CustomEvent('packready'))
