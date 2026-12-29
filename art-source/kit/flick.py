import base64,re
s=open('conc2.py').read();exec(s[:s.index("open('c2f.html'")])
A='/home/claude/australia2028electionsimulator/assets/img/logos/onp.png';F=lambda p:'data:font/woff2;base64,'+base64.b64encode(open('node_modules/@fontsource/'+p,'rb').read()).decode()
ST=U('pop/stamp018.png')
def side(h):
 h=h[h.index('<svg'):h.index('</svg>')+6].replace(RED['c'],'var(--pc)')
 logo=lambda c,w,hh,col,u:f'<div class="lg {c}"><i style="width:{w}px;height:{hh}px;background:{col};-webkit-mask:url({u}) center/contain no-repeat;mask:url({u}) center/contain no-repeat"></i></div>'
 return h+logo('alp',52,15.6,RED['d'],U('m-alp.png'))+logo('onp',60,28.6,'#b3602c',U(A))+f'<img src="{ST}" alt="" style="position:absolute;left:264px;top:514px;width:130px;height:40px;pointer-events:none"><div class="sheen"></div>'
html=f'''<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Latham flicker card</title><meta name="claude:search" content="A draft trading card that can be tilted by dragging. Its party logo and frame colours change from Labor red to One Nation orange as it moves, like an old flicker card. Tap to turn it over.">
<style>@font-face{{font-family:Michroma;src:url({F('michroma/files/michroma-latin-400-normal.woff2')})}}@font-face{{font-family:"Special Elite";src:url({F('special-elite/files/special-elite-latin-400-normal.woff2')})}}
@property --m{{syntax:"<number>";inherits:true;initial-value:0}}
*{{box-sizing:border-box}}html,body{{height:100%}}body{{margin:0;color-scheme:dark;background:radial-gradient(circle at 50% 42%,#5d6266,#1b1d1f 78%);color:#e9e7e1;font:16px/1.4 Michroma,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;min-height:100dvh;padding:16px;overflow:hidden}}
#card{{--k:min(1,calc((100vw - 40px)/400px));width:min(400px,calc(100vw - 40px),calc((100dvh - 130px)*.714));aspect-ratio:400/560;perspective:1100px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;border:0;background:none;padding:0;color:inherit;flex:none}}
#card:focus-visible{{outline:2px solid #e9e7e1;outline-offset:8px;border-radius:8px}}
#t{{width:100%;height:100%;transform-style:preserve-3d;transform:rotateX(var(--rx,0deg)) rotateY(calc(var(--ry,0deg) + var(--f,0deg)))}}
.face{{position:absolute;left:0;top:0;width:400px;height:560px;transform-origin:0 0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:7px;overflow:hidden;--pc:color-mix(in srgb,#a4474c,#cf7a2c calc(var(--m)*100%))}}
.wrapf{{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;filter:drop-shadow(0 18px 22px #000a)}}.wrapf.b{{transform:rotateY(180deg)}}
.face svg{{display:block;width:400px;height:560px;pointer-events:none}}
.lg{{position:absolute;left:30px;top:434px;width:72px;height:72px;border-radius:50%;display:grid;place-items:center}}.lg i{{display:block}}
.lg{{--p:calc(-30% + var(--m)*160%)}}
.alp{{-webkit-mask:linear-gradient(100deg,transparent calc(var(--p) - 26%),#000 calc(var(--p) + 26%));mask:linear-gradient(100deg,transparent calc(var(--p) - 26%),#000 calc(var(--p) + 26%))}}
.onp{{-webkit-mask:linear-gradient(100deg,#000 calc(var(--p) - 26%),transparent calc(var(--p) + 26%));mask:linear-gradient(100deg,#000 calc(var(--p) - 26%),transparent calc(var(--p) + 26%))}}
.sheen{{position:absolute;inset:0;pointer-events:none;background:linear-gradient(112deg,transparent 32%,#ffffff30 48%,transparent 62%) calc(var(--mx,50)*1%) 0/260% 100%;opacity:calc(var(--s,0)*.9)}}
button.turn{{font:14px Michroma,sans-serif;color:#1b1c1e;background:#e9e7e1;border:0;border-radius:6px;padding:0 22px;min-height:44px;cursor:pointer}}button.turn:focus-visible{{outline:2px solid #fff;outline-offset:3px}}</style></head><body>
<div id="card" role="img" aria-label="Mark Latham card. Drag to tilt it: Labor turns into One Nation."><div id="t"><div class="wrapf"><div class="face">{side(front('latham'))}</div></div><div class="wrapf b"><div class="face">{side(back('latham'))}</div></div></div></div>
<button class="turn" id="turn">Turn Over</button>
<script>{{
const c=document.getElementById('card'),t=document.getElementById('t'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const fit=()=>document.querySelectorAll('.face').forEach(f=>f.style.transform='scale('+c.clientWidth/400+')');fit();const ro=new ResizeObserver(fit);ro.observe(c)
const set=(k,v)=>t.style.setProperty(k,v),now={{x:.5,y:.5,s:0,f:0}},to={{x:.5,y:.5,s:0,f:0}};let down=null,moved=false,touched=false,last=0,run=0
// Straight on is Labor. Tilt it either way and One Nation sweeps through.
const draw=()=>{{const a=Math.min(1,Math.max(0,(Math.abs(now.x-.5)*2-.06)/.8)),m=a*a*a*(a*(6*a-15)+10);set('--ry',(calm?0:(now.x-.5)*34).toFixed(2)+'deg');set('--rx',(calm?0:(.5-now.y)*20).toFixed(2)+'deg');set('--f',now.f.toFixed(2)+'deg');set('--m',m.toFixed(4));set('--mx',(now.x*100).toFixed(2));set('--s',now.s.toFixed(3))}}
// Everything glides towards where the finger is, so nothing jumps.
const step=n=>{{const dt=Math.min(.05,(n-last)/1000||.016);last=n;let far=0;for(const k in to){{const d=to[k]-now[k];now[k]+=d*(1-Math.exp(-dt/(calm&&k==='f'?.001:to.s?.14:.26)));if(Math.abs(d)>(k==='f'?.05:.0006))far=1;else now[k]=to[k]}}draw();run=far?requestAnimationFrame(step):0}}
const go=()=>{{if(!run){{last=performance.now();run=requestAnimationFrame(step)}}}}
const tilt=(x,y)=>{{to.x=x;to.y=y;to.s=1;go()}},rest=()=>{{to.x=to.y=.5;to.s=0;go()}}
const at=e=>{{const o=c.getBoundingClientRect(),k=v=>Math.max(0,Math.min(1,v));touched=true
 // a finger moves the card from rest, a mouse looks across it
 if(down&&e.pointerType!=='mouse')tilt(k(.5+(e.clientX-down.x)/(o.width*.9)),k(.5+(e.clientY-down.y)/(o.height*.9)));else tilt(k((e.clientX-o.left)/o.width),k((e.clientY-o.top)/o.height))}}
const turn=()=>{{to.f+=180;go()}}
c.onpointerdown=e=>{{down={{x:e.clientX,y:e.clientY}};moved=false;c.setPointerCapture(e.pointerId)}}
c.onpointermove=e=>{{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)moved=true;if(down||e.pointerType==='mouse')at(e)}}
c.onpointerup=e=>{{if(!moved)turn();down=null;if(e.pointerType!=='mouse')rest()}};c.onpointercancel=()=>{{down=null;rest()}};c.onpointerleave=()=>{{if(!down)rest()}}
document.getElementById('turn').onclick=turn
if(!calm){{let s;const sway=n=>{{s??=n;const p=(n-s)/1000;if(touched)return;if(p>9){{rest();return}}if(p>.7)tilt(.5+.48*Math.sin((p-.7)/8.3*Math.PI*4),.5-.08*Math.sin((p-.7)*1.6));requestAnimationFrame(sway)}};requestAnimationFrame(sway)}}
}}</script></body></html>'''
open('/home/claude/drafts/source/latham-flicker.html','w').write(html)
