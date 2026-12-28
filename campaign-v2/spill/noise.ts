// Sounds in the spill room, all made in the browser. They follow the game's own sound setting.
import {soundPref} from '../sound'
let ac:AudioContext|undefined
const on=(f:(a:AudioContext)=>void)=>{if(!soundPref())return;try{ac??=new AudioContext();void ac.resume();f(ac)}catch{}}
const tone=(f:number,d=0,l=.08,g=.05,type:OscillatorType='sine')=>on(a=>{const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+d;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(g,t+.01);v.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(v).connect(a.destination);o.start(t);o.stop(t+l+.02)})
const hiss=(d:number,l:number,g:number,f:number)=>on(a=>{const n=a.sampleRate*l|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),q=a.createBiquadFilter(),v=a.createGain();q.type='bandpass';q.frequency.value=f;v.gain.value=g;s.buffer=b;s.connect(q).connect(v).connect(a.destination);s.start(a.currentTime+d)})
export const keys='123456789*0#'
export const noise={
 key(k:string){const i=keys.indexOf(k);tone([697,770,852,941][i/3|0],0,.13,.04);tone([1209,1336,1477][i%3],0,.13,.04)},
 rub(){hiss(0,.24,.16,900)},clunk(){hiss(0,.07,.5,420);tone(120,0,.07,.09,'triangle')},ring(){for(const d of [0,.55]){tone(400,d,.38,.035);tone(450,d,.38,.035)}},bell(){for(let i=0;i<14;i++)tone(i%2?1180:940,i*.045,.05,.03)},dead(){for(let i=0;i<3;i++)tone(425,i*.42,.22,.04)},
 paper(){hiss(0,.28,.22,2600)},magnet(){hiss(0,.03,.6,1900);tone(190,0,.05,.09,'triangle')},pen(){hiss(0,.13,.14,3600);hiss(.17,.2,.14,3300)},tap(){hiss(0,.03,.25,1500)},mail(){tone(1320,0,.12,.03);tone(990,.1,.2,.03)},sent(){hiss(0,.32,.12,1700);tone(740,.05,.12,.02);tone(1110,.14,.16,.02)},knock(){for(const d of [0,.2,.4])hiss(d,.06,.8,260)},
 good(){tone(392,0,.5,.03);tone(523,.12,.6,.025)},bad(){tone(196,0,.5,.03)}
}
