"""The card viewer for the game, from the drafts page: one card at a time, chosen in the address (#card/number), with the number as live text."""
import json,sys,re,base64
O=sys.argv[1]+'/';s=open('/home/claude/drafts/spills/page.html').read()
R=json.load(open('/home/claude/drafts/relic.json'));R['pre']='piece';R2=json.load(open('/home/claude/drafts/relic-palace.json'));R2['pre']='ppiece'
import importlib.util
sp=importlib.util.spec_from_file_location('pn','/home/claude/drafts/source/printnums.py');pn=importlib.util.module_from_spec(sp);sp.loader.exec_module(pn)
RUN={k:pn.RUN.get(k,100) for k in pn.P};RUN.update(hawke=50,rudd=50,abbott=25)
NUM={k+'-back':dict(al=a,x=x,y=y,z=z,c=c) for k,(a,x,y,z,c) in pn.P.items()}
for k,y in dict(hawke=433.5,rudd=223.6,abbott=535.8).items():NUM[k+'-front']=dict(al='c',x=201,y=y-15.6,z=27,c='')
def sub(a,b,n=1):
 global s
 assert s.count(a)>=1,a[:80];s=s.replace(a,b)
sub('/*MASKS*/{}',json.dumps(json.load(open(O+'masks.json'))));sub('/*RELIC*/{}',json.dumps({'steps':R,'palace':R2}))
s=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>','<style>@font-face{font-family:"Bebas Neue";src:url(bebas.woff2)}html,body{background:none!important}h1,.nums,.pick,#hint{display:none!important}.stage{padding:0!important}.lift{--w:min(400px,calc(100vw - 40px),calc((100dvh - 56px)/1.4))!important;width:var(--w)!important}.no{position:absolute;font:400 1px/1.16 "Bebas Neue";letter-spacing:.052em;white-space:nowrap;pointer-events:none}.no.foil{background:linear-gradient(100deg,#6d450a,#c4943a 32%,#8a5a12 58%,#c89a40 82%,#6d450a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 #fff9)}</style>',s,1)
s=re.sub(r'<meta name="claude:search"[^>]*>','',s)
sub('const HALF=3.4;','const RUN='+json.dumps(RUN)+',NUM='+json.dumps(NUM)+';let mine=1;\nconst printed=n=>{const p=NUM[n];if(!p)return "";const k=n.split("-")[0];return `<b class="no${p.c?"":" foil"}" style="${p.al==="r"?`left:auto;width:auto;right:${400-p.x-1.4}px`:`left:${p.x-60+.7}px;width:120px;text-align:center`};top:${p.y}px;font-size:${p.z}px;${p.c?"color:"+p.c:""}">${String(mine).padStart(2,"0")}/${RUN[k]}</b>`};\nconst HALF=3.4;')
sub('<img src="${n}.webp" alt="" draggable="false">','<img src="${n}.webp" alt="" draggable="false">${printed(n)}')
sub(':root{color-scheme:dark;',':root{')
# one card, no arrows. Escape closes the window it sits in.
sub("if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const d=e.key==='ArrowRight'?1:-1;show(at+d,d)}","if(e.key==='Escape')parent.postMessage('legend-close',location.origin)")
sub('show(0);requestAnimationFrame(frame);','''const [key,n]=location.hash.slice(1).split('/');mine=Math.max(1,+n||1);if(key in nos)nos[key]=mine;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#card'))parent.postMessage('legend-close',location.origin)});
show(Math.max(0,cards.findIndex(c=>c[0]===key)));card.focus({preventScroll:true});requestAnimationFrame(frame);''')
i=s.index(" for(const [k,b] of [...$('pick')");j=s.index('\n}',i);s=s[:i]+s[j+1:]
i=s.index("$('pick').innerHTML=");j=s.index('\n',i);s=s[:i]+s[j+1:]
open(O+'view.html','w').write(s)
