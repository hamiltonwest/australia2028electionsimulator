import json,re
from PIL import Image
r=json.load(open('../relic.json'));s=open('page.html').read()
def R(a,b,cut=None):
 global s
 assert a in s,a[:70]
 if cut:
  i=s.index(a);j=s.index(cut,i);s=s[:i]+b+s[j:]
 else:s=s.replace(a,b,1)
R("const cards=[['steps'","const cards=[['steps','Gough Whitlam, The Dismissal',1],",cut="['hawke'")
R("const HALF=3.2;","const HALF=3.4;")
R("translateZ(${HALF+.3}px)","translateZ(${HALF+.2}px)")
R("const plies=Array","""// a solid wall standing on the line from (x1,y1) to (x2,y2), between two heights
const wall=(x1,y1,x2,y2,z0,z1,bg)=>`<i class="wall" style="width:${(Math.hypot(x2-x1,y2-y1)+.5).toFixed(2)}px;height:${(z1-z0).toFixed(2)}px;background:${bg};transform:translate3d(${x1.toFixed(2)}px,${y1.toFixed(2)}px,${z0}px) rotateZ(${(Math.atan2(y2-y1,x2-x1)*180/Math.PI).toFixed(2)}deg) rotateX(90deg)"></i>`;
function outline(x,y,w,h,r,n){
 const p=[];for(const [cx,cy,a] of [[x+w-r,y+r,-90],[x+w-r,y+h-r,0],[x+r,y+h-r,90],[x+r,y+r,180]])for(let i=0;i<=n;i++){const t=(a+90*i/n)*Math.PI/180;p.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}return p;
}
const ring=(p,z0,z1,bg)=>p.map((a,i)=>{const b=p[(i+1)%p.length];return Math.hypot(b[0]-a[0],b[1]-a[1])<.1?'':wall(...a,...b,z0,z1,typeof bg==='function'?bg(a,b):bg)}).join('');
const BOARD='repeating-linear-gradient(180deg,#e9dfc8 0 1.05px,#c6b999 1.05px 2.1px)';
const edge=half=>ring(outline(0,0,400,560,17,5),-half,half,BOARD);
""",cut="// ---- the relic")
R(".relic>*{position:absolute;left:0;top:0;width:400px;height:560px;pointer-events:none}",".wall{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;outline:1px solid transparent}\n.relic>:not(.wall){position:absolute;left:0;top:0;width:400px;height:560px;pointer-events:none}")
R("const INKS=","const at3=(z,back)=>`transform:${back?'rotateY(180deg) ':''}translateZ(${z}px)`;\n",cut="let no=11;")
R(" let h='';",""" const F=T+7,GOLD=(a,b)=>a[1]===b[1]?(a[0]<b[0]?'#e2ba5e':'#7a500d'):(a[1]<b[1]?'#8a5d13':'#c79a45'),FELT='#2d2721';
 let h=edge(T)
  // the window is a real well, lined with the cut board
  +ring([[28,268],[372,268],[372,446],[28,446]],T-DEEP,T,BOARD)
  +ring([[16,256],[384,256],[384,458],[16,458]],T,F,GOLD)+ring([[28,268],[372,268],[372,446],[28,446]],T,F,(a,b)=>GOLD(b,a))
  +ring([[74,467],[326,467],[326,523],[74,523]],T,T+3.4,GOLD)
  // fins inside the cut-outs, so they stay solid from the side
  +RELIC.bust.map(([x,a,b])=>wall(x,a,x,b,T,T+3.7,FELT)).join('')+RELIC.fore.map(([x,a,b])=>wall(x,a,x,b,T,T+6.4,FELT)).join('');
""",cut=" h+=`<div class=\"top letter\"")
R(" const c=INKS[k];h+=",""" h+=`<div class="top num" id="num" style="top:527px;color:#f2d891;--ns:22px;${at3(T+.5)}">${no}/75</div>`;
 const img=(n,z)=>`<div class="top" style="${at3((T+z).toFixed(2))};isolation:isolate"><img src="${n}.webp" alt="">${g(n)}</div>`;
 for(const z of [1,1.9,2.8])h+=img(k+'-bustdark',z);
 h+=img(k+'-bust',3.8);
 for(const z of [2.6,3.8,5])h+=img(k+'-foredark',z);
 h+=img(k+'-fore',6.5)+img('frame',7.1)+img(k+'-plaque',3.5);
 for(let z=.6;z<3.4;z+=.55)h+=img(k+'-headdark',z);
 h+=img(k+'-head',3.6);
""",cut=" const p=pieceOf(no),b=p.box;")
R("(cards[at][2]?relic(cards[at][0]):plies+face(cards[at][0],'front')+face(cards[at][0],'back'))","(cards[at][2]?relic(cards[at][0]):`<div class=\"relic\" id=\"relic\">${edge(HALF)}${face(cards[at][0],'front')}${face(cards[at][0],'back')}</div>`)")
R(" no=(n-1+75)%75+1;if(!$('relic'))return;"," no=(n-1+75)%75+1;if(!$('num'))return;")
R("filter:blur(9px);","");R("background:radial-gradient(closest-side,#000c,#0000)","background:radial-gradient(closest-side,#000b,#0006 55%,#0000)")
R("spin.style.transform=`translateZ(${z.toFixed(2)}px)","const away=Math.abs(Math.sin(ry*Math.PI/180))*170;\n spin.style.transform=`translateZ(${(z-away).toFixed(2)}px)")
s=re.sub(r"\.ply\{.*?\}\n\.ply:nth-child\(odd\)\{.*?\}\n","",s,count=1,flags=re.S)
open('page.html','w').write(s);m=json.load(open('../masks.json'));open('index.html','w').write(s.replace('/*MASKS*/{}',json.dumps(m)).replace('/*RELIC*/{}',json.dumps(r)))
Image.open('/tmp/dual/steps2-f.png').convert('RGB').crop((68,68,868,1188)).resize((240,336),1).save('steps-thumb.webp',quality=86)
