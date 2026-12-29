const soundKey='campaign_v2_dispatch_sound'

export function soundPref():boolean{
 if(typeof window==='undefined')return false
 try{
  const saved=localStorage.getItem(soundKey)
  if(saved==='on')return true
  if(saved==='off')return false
 }catch{}
 return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export function saveSoundPref(on:boolean):void{
 try{localStorage.setItem(soundKey,on?'on':'off')}catch{}
}

let ctx:AudioContext|null=null
function audio():AudioContext|null{
 if(typeof window==='undefined')return null
 const Ctor=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext
 if(!Ctor)return null
 if(!ctx)ctx=new Ctor()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 return ctx
}

function tone(freq:number,delay:number,duration:number,type:OscillatorType='triangle',gain=0.045){
 try{
  const ac=audio()
  if(!ac)return
  const t0=ac.currentTime+delay
  const osc=ac.createOscillator()
  const amp=ac.createGain()
  osc.type=type
  osc.frequency.setValueAtTime(freq,t0)
  amp.gain.setValueAtTime(0.0001,t0)
  amp.gain.exponentialRampToValueAtTime(gain,t0+0.012)
  amp.gain.exponentialRampToValueAtTime(0.0001,t0+duration)
  osc.connect(amp)
  amp.connect(ac.destination)
  osc.start(t0)
  osc.stop(t0+duration+0.02)
 }catch{}
}

export type Cue='dial'|'ring'|'magnet'|'stamp'|'pin'|'release'|'deal'|'card-0'|'card-1'|'card-2'|'combo'|'issue'|'repeat'|'candidate'|'leader'|'risk-ok'|'risk-bad'|'rival'|'poll-up'|'poll-down'|'milestone-good'|'milestone-bad'|'press'|'page'|'thud'|'slide'|'lid'|'cart'

/** A soft rush of air: paper turning, plastic sliding. */
function hiss(delay:number,length:number,gain:number,from:number,to=from){
 try{
  const ac=audio()
  if(!ac)return
  const n=ac.sampleRate*length|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0)
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n)
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain(),t=ac.currentTime+delay
  s.buffer=b;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+length);v.gain.value=gain
  s.connect(f);f.connect(v);v.connect(ac.destination);s.start(t)
 }catch{}
}

export function playCue(cue:Cue,enabled:boolean):void{
 if(!enabled)return
 switch(cue){
  case 'page':hiss(0,.34,.1,1500,3600);hiss(.3,.07,.12,900);break
  case 'thud':hiss(0,.09,.4,260);tone(88,0,.12,'sine',.07);break
  case 'slide':hiss(0,.24,.09,3800,2200);tone(1180,.22,.04,'sine',.014);break
  case 'lid':hiss(0,.2,.05,700,1400);tone(196,.34,.4,'sine',.02);tone(392,.44,.5,'sine',.018);break
  case 'cart':tone(620,0,.06,'triangle',.03);tone(930,.07,.1,'triangle',.034);break
  case 'dial':for(let i=0;i<7;i++)tone(1500-(i%2)*260,i*.045,.02,'square',.006);break
  case 'ring':for(let k=0;k<2;k++)for(let i=0;i<9;i++)tone(i%2?860:690,k*.55+i*.04,.045,'sine',.03);break
  case 'magnet':tone(210,0,.05,'square',.02);tone(1240,.012,.03,'sine',.018);break
  case 'stamp':tone(92,0,.12,'sine',.09);tone(180,.01,.05,'square',.014);break
  case 'pin':tone(980,0,.055,'sine',.026);tone(1310,.035,.065,'sine',.02);break
  case 'release':tone(494,0,.065,'sine',.024);break
  case 'deal':
   for(let i=0;i<3;i++)tone(270+i*45,i*.05,.06,'triangle',.025)
   break
  case 'card-0':tone(523.25,0,.09,'triangle',.04);break
  case 'card-1':tone(587.33,0,.09,'triangle',.042);break
  case 'card-2':tone(659.25,0,.1,'triangle',.045);break
  case 'combo':
   tone(659.25,0,.1,'triangle',.05)
   tone(830.61,.055,.14,'triangle',.05)
   break
  case 'issue':tone(739.99,0,.11,'sine',.04);break
  case 'repeat':tone(277.18,0,.11,'sawtooth',.025);break
  case 'candidate':
   tone(587.33,0,.09,'triangle',.045)
   tone(783.99,.06,.13,'triangle',.045)
   break
  case 'leader':
   tone(659.25,0,.09,'triangle',.048)
   tone(880,.06,.14,'triangle',.048)
   break
  case 'risk-ok':
   tone(698.46,0,.08,'sine',.045)
   tone(932.33,.05,.13,'sine',.045)
   break
  case 'risk-bad':
   tone(246.94,0,.13,'sawtooth',.035)
   tone(185,.08,.18,'sawtooth',.035)
   break
  case 'rival':tone(293.66,0,.1,'sine',.032);break
  case 'poll-up':
   tone(523.25,0,.08,'sine',.038)
   tone(659.25,.07,.12,'sine',.04)
   break
  case 'poll-down':
   tone(440,0,.09,'sine',.035)
   tone(349.23,.07,.13,'sine',.035)
   break
  case 'milestone-good':
   tone(523.25,0,.11,'triangle',.05)
   tone(659.25,.08,.11,'triangle',.052)
   tone(783.99,.16,.13,'triangle',.054)
   tone(1046.5,.25,.24,'triangle',.056)
   break
  case 'milestone-bad':
   tone(392,0,.12,'triangle',.042)
   tone(311.13,.1,.14,'triangle',.042)
   tone(261.63,.21,.22,'triangle',.044)
   break
  case 'press':
   tone(587.33,0,.07,'sine',.036)
   tone(783.99,.055,.11,'sine',.036)
   break
 }
}
