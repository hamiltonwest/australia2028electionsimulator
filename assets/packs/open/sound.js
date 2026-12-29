// Every sound is made here, from filtered noise and soft bells. Nothing is downloaded.
let ac,out,room,muted=false,tearing
const rnd=(a,b)=>a+Math.random()*(b-a)
export function wake(){
 if(!ac){
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return
  ac=new A();out=ac.createGain();const squeeze=ac.createDynamicsCompressor();squeeze.threshold.value=-14;squeeze.ratio.value=4;out.connect(squeeze);squeeze.connect(ac.destination);out.gain.value=muted?0:.9
  // A small quiet room, so nothing sounds pasted on.
  const n=ac.sampleRate*1.5|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.4)}
  room=ac.createConvolver();room.buffer=b;const wet=ac.createGain();wet.gain.value=.2;room.connect(wet);wet.connect(out)
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
export const mute=v=>{muted=v;if(out)out.gain.setTargetAtTime(v?0:.9,ac.currentTime,.03)}
let bank;const noise=()=>{if(!bank){const n=ac.sampleRate*2;bank=ac.createBuffer(1,n,ac.sampleRate);const d=bank.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}return bank}
function burst(at,len,vol,type,f0,f1=f0,q=.8,pan=0,attack=.004){
 if(!ac)return;const t=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?.()??ac.createGain()
 s.buffer=noise();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len);if(p.pan)p.pan.value=pan
 s.connect(f);f.connect(g);g.connect(p);p.connect(out);p.connect(room);s.start(t,rnd(0,1.6));s.stop(t+len+.02)
}
function bell(freq,at,len,vol,pan=0){
 if(!ac)return;const t=ac.currentTime+at
 for(const [m,v,l] of [[1,1,1],[2.01,.34,.6],[3.98,.12,.28]]){const o=ac.createOscillator(),g=ac.createGain(),p=ac.createStereoPanner?.()??ac.createGain();o.frequency.value=freq*m;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol*v,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+len*l);if(p.pan)p.pan.value=pan;o.connect(g);g.connect(p);p.connect(out);p.connect(room);o.start(t);o.stop(t+len*l+.03)}
}
function thump(freq,len,vol,at=0){if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(freq*1.9,t);o.frequency.exponentialRampToValueAtTime(freq,t+.05);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02)}
/** Foil under a thumb: a handful of tiny sharp clicks. */
export function crinkle(amount=1,pan=0){if(!ac)return;const n=3+amount*9|0;for(let i=0;i<n;i++)burst(rnd(0,.05+.16*amount),rnd(.008,.03),rnd(.02,.09)*amount,'bandpass',rnd(2600,8200),undefined,rnd(1.5,5),pan)}
/** One fibre of the tear giving way. */
export function rip(speed,pan){if(!ac)return;const v=Math.min(1,.25+speed);burst(0,rnd(.03,.07),.26*v,'bandpass',rnd(2300,4200),rnd(1500,2600),1.1,pan,.002);burst(0,.028,.12*v,'highpass',5600,undefined,.7,pan,.001)
 if(!tearing){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise();s.loop=true;f.type='bandpass';f.frequency.value=3000;f.Q.value=.7;g.gain.value=.0001;s.connect(f);f.connect(g);g.connect(out);g.connect(room);s.start();tearing={g,f}}
 const t=ac.currentTime;tearing.g.gain.cancelScheduledValues(t);tearing.g.gain.setTargetAtTime(.11*v,t,.012);tearing.g.gain.setTargetAtTime(.0001,t+.05,.035);tearing.f.frequency.setTargetAtTime(2400+2600*v,t,.03)}
export function pop(){thump(74,.24,.5);burst(0,.1,.26,'lowpass',1500,300,.7);crinkle(1);burst(.03,.34,.1,'bandpass',2600,5200,.6)}
export function draw(){burst(0,.42,.13,'bandpass',1500,4300,.7,0,.09);burst(.05,.3,.05,'highpass',6200,undefined,.7,0,.08)}
export function flip(soft){burst(0,.13,.15,'bandpass',soft?1100:1500,3600,.8,0,.03);burst(.13,.045,.17,'lowpass',2100,900);thump(150,.06,.12,.13)}
export function slide(pan=0){burst(0,.2,.1,'bandpass',3400,1700,.8,pan,.03);burst(.19,.03,.13,'lowpass',1500,700,.7,pan);thump(120,.06,.12,.19)}
export const tick=()=>burst(0,.018,.09,'bandpass',2600,1800,2)
export const nice=()=>{bell(784,.02,.7,.05,-.2);bell(1175,.09,.9,.045,.2)}
/** The leader turns over. More notes for a rarer card. */
export function reveal(tier){
 const sets={every:[523,784,1047],fifth:[440,659,880,1109],rare:[392,587,784,988,1175],legend:[294,440,587,740,880,1175,1480]}[tier]
 thump(tier==='every'?86:58,tier==='every'?.3:.7,tier==='every'?.32:.6);burst(0,tier==='every'?.35:.9,.09,'highpass',3200,7600,.6,0,.02)
 sets.forEach((f,i)=>bell(f,i*.065,1.3+i*.22,.085,(i%2?1:-1)*.12*i/2))
 if(tier==='legend'){thump(41,1.4,.55,.02);[587,880,1175,1760].forEach((f,i)=>bell(f,.72+i*.05,2.4,.05,(i-1.5)*.4))}
}
/** One you already have: a flat card on the table, then a pinch of Dust. */
export function double(){thump(118,.12,.2);burst(0,.05,.16,'lowpass',1200,600);for(let i=0;i<5;i++)burst(.12+i*.045,.09,.035,'bandpass',4200+i*500,undefined,3,(i-2)*.12)}
/** The room goes quiet and there is only this. */
export function heart(){thump(46,.26,.42);thump(40,.32,.3,.21)}
/** The held breath before a rare one. */
export function rise(len){if(!ac)return;burst(0,len,.075,'bandpass',260,2600,1.6,0,len*.9);const t=ac.currentTime;for(const f of [110,164.8,220]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.5,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+len*.95);g.gain.exponentialRampToValueAtTime(.0001,t+len+.12);o.connect(g);g.connect(out);g.connect(room);o.start(t);o.stop(t+len+.15)}}
