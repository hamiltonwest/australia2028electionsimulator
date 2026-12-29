exec(open('gough.py').read().replace("__name__=='__main__'",'False'));D='#231c14'
import json,random
from PIL import Image as PI,ImageFilter
import numpy as np
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}/index.css">' for x in ('shrikhand','anton','rozha-one','cinzel'))+'<link rel=stylesheet href="node_modules/@fontsource/cinzel/700.css"><style>.layer{position:relative;width:400px;height:560px;overflow:hidden;border-radius:17px}.layer>*,.pl>*,.layer>*>*{position:absolute}</style>'
# press photo: fine dots over a softened grey
g=PI.open('gough.png');a=np.array(g).astype(float);L_=a[...,:3]@[.3,.59,.11]/255;H_,W_=L_.shape;yy,xx=np.mgrid[0:H_,0:W_];p=8.2;u=(xx+yy)/2**.5/p;v=(xx-yy)/2**.5/p
scr=(np.cos(2*np.pi*u)+np.cos(2*np.pi*v))/4+.5;Lc=np.clip((L_-.06)*1.28,0,1)**.86;dot=np.clip((Lc-scr*.86)*7+.5,0,1);m=.62*dot+.38*Lc
PI.fromarray(np.dstack([26+(244-26)*m,22+(235-22)*m,20+(214-20)*m,a[...,3]]).astype('uint8')).save('gough-press.png')
WX,WY,WW,WH=28,268,344,178
# name, x, y in the letter, scale, tilt, how many of the 75
P9=[('seal','The Governor-General’s seal',288,54,1.15,-1,7),('date','The date',556,82,1.2,1,7),('dear','Dear Mr Whitlam',160,300,1,-1,9),('appoint','“Determine your appointment”',424,352,1,.8,10),('dismiss','“My dismissal of you”',432,535,1,-.8,9),('regret','“A great deal of regret”',430,768,1,1,11),('caretaker','“Caretaker Government”',172,834,1,-1,12),('sign','Sir John Kerr’s signature',512,930,.88,1,5),('note','The handwritten note',6,1162,.735,-.8,5)]
order=[i for i,q in enumerate(P9) for _ in range(q[6])];assert len(order)==75;random.Random(1975).shuffle(order)
def fix(n,i):
 j=next(k for k,q in enumerate(order) if q==i and k not in (10,74));order[n-1],order[j]=order[j],order[n-1]
if order[10]!=1:fix(11,1)
if order[74]!=7:fix(75,7)
hole=f"path(evenodd,'M0 0H400V560H0ZM{WX} {WY}H{WX+WW}V{WY+WH}H{WX}Z')"
goldring=f'''<div style="left:{WX-9}px;top:{WY-9}px;width:{WW+18}px;height:{WH+18}px;border-radius:7px;background:linear-gradient(125deg,#c79a45,#fbeebf 18%,#b98d3c 38%,#f8e6ad 60%,#b0832f 80%,#fbeebf);clip-path:path(evenodd,'M7 0H{WW+11}Q{WW+18} 0 {WW+18} 7V{WH+11}Q{WW+18} {WH+18} {WW+11} {WH+18}H7Q0 {WH+18} 0 {WH+11}V7Q0 0 7 0ZM9 9H{WW+9}V{WH+9}H9Z')"></div><div style="left:{WX-6.5}px;top:{WY-6.5}px;width:{WW+13}px;height:{WH+13}px;border:1px solid #6b450866;border-radius:5px"></div>'''
under=f'<div style="left:{WX-9}px;top:{WY-9}px;width:{WW+18}px;height:{WH+18}px;border-radius:7px;box-shadow:0 3px 8px 2px #000a"></div>'
def bust(src,w,top,cx=200):return f'<div style="left:0;top:0;width:400px;height:{WY-4}px;overflow:hidden"><img src="{src}" style="width:{w}px;left:{cx-w*.485:.1f}px;top:{top}px"></div>'
def soft(src,w,top,cx=200):return f'<div style="left:0;top:0;width:400px;height:{WY-4}px;overflow:hidden"><img src="{src}" style="width:{w}px;left:{cx-w*.485+3:.1f}px;top:{top+5}px;filter:brightness(0) blur(5px);opacity:.5"></div>'
T=lambda x,y,w,s,size,font,col,al='center',ex='':f'<div style="left:{x}px;top:{y}px;width:{w}px;text-align:{al};font:{size}px/1.1 {font};color:{col};white-space:nowrap;{ex}">{s}</div>'
S3="'Source Sans 3'"
ST={}
# A: the front page
news=''.join(f'<rect x="{x}" y="{y}" width="{w}" height="1.5" fill="#3a332a" opacity=".2"/>' for x in (20,300) for y in range(108,250,6) for w in [80 if (y*7+x)%5 else 52])
rays=''
ST['press']=dict(plate=f'''<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><rect width="400" height="560" fill="#efe6d0"/>{news}<pattern id="hd" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="2.7" fill="#b3131f"/></pattern><circle cx="200" cy="172" r="112" fill="url(#hd)"/><circle cx="200" cy="172" r="88" fill="#b3131f"/><rect y="256" width="400" height="304" fill="#1a1715"/><rect y="254" width="400" height="3" fill="#b98d3c"/></svg>{tex('fibre',.3)}
{T(18,82,84,'11 Nov',25,'Anton','#1a1715','left')}{T(298,82,84,'1975',25,'Anton','#1a1715','right')}{soft('gough-press.png',186,62)}{under}{T(0,462,400,'Gough Whitlam',31,"'Rozha One'",'#f4ead2')}{T(0,499,400,'21st Prime Minister, Labor',16,S3,'#e7cf94','center','font-weight:600')}''',
 bust=f'''<div style="inset:0;clip-path:path('M0 0H400V172H312A112 112 0 0 1 88 172H0Z')">{bust("gough-press.png",186,62)}</div>''',
 head=f'''<div style="left:14px;top:14px;width:372px;height:56px;background:#1a1715;border-radius:3px;box-shadow:inset 0 0 0 1.5px #c79a45"></div>{T(0,16,400,'The Dismissal',44,"'Rozha One'",'#f6edd8')}''',bg='#1a1715',edge='#efe6d0')
# B: the seventies
arcs=''.join(f'<path d="M{200-r} 300V{200}A{r} {r} 0 0 1 {200+r} {200}V300Z" fill="{c}"/>' for r,c in ((196,'#e9a820'),(172,'#e2711d'),(148,'#b8401c'),(124,'#f3e2bd'),(106,'#3a1d10')))
ST['seventies']=dict(plate=f'''<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><rect width="400" height="560" fill="#5b2c14"/>{arcs}<path d="M0 256H400V560H0Z" fill="#f3e2bd"/><path d="M0 256H400V264H0Z" fill="#e2711d"/><path d="M0 532H400V540H0Z" fill="#e9a820"/><path d="M0 540H400V550H0Z" fill="#e2711d"/><path d="M0 550H400V560H0Z" fill="#b8401c"/></svg>{tex('linen',.3)}
{soft('gough.png',186,62)}{under}{T(0,461,400,'Gough Whitlam',28,'Shrikhand','#5b2c14')}{T(0,493,400,'21st Prime Minister, Labor',16,S3,'#5b2c14','center','font-weight:700')}''',
 bust=bust('gough.png',186,62),
 head=f'''<div style="left:26px;top:16px;width:348px;height:54px;background:#f3e2bd;border-radius:27px;box-shadow:inset 0 0 0 3px #f3e2bd,inset 0 0 0 5px #e2711d"></div>{T(0,21,400,'The Dismissal',37,'Shrikhand','#b8401c')}''',bg='#5b2c14',edge='#e9d3a4')
# C: the dispatch box
arch=lambda k:f'M{116-k} 262V{160}A{84+k} {84+k} 0 0 1 {284+k} 160V262Z'
gp='stroke="url(#gold)" fill="none"'
corner=''.join(f'<g transform="translate({x} {y}) scale({a} {b})"><path d="M0 0H44Q40 12 26 14 16 16 14 26 12 40 0 44Z" fill="url(#gold)"/><circle cx="11" cy="11" r="3.4" fill="#5a3f12"/><circle cx="10.4" cy="10.4" r="1.6" fill="#fff3c4"/></g>' for x,y,a,b in ((0,0,1,1),(400,0,-1,1),(0,560,1,-1),(400,560,-1,-1)))
leather=f'''<filter id="lea" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="turbulence" baseFrequency=".19 .21" numOctaves="3" seed="31" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.4 0 0 0 0" result="h"/><feDiffuseLighting in="h" surfaceScale=".8" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="56"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.18"/></filter>'''
ST['box']=dict(plate=f'''<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{leather}<radialGradient id="gl" cy=".35" r=".75"><stop offset="0" stop-color="#1f5a44"/><stop offset="1" stop-color="#0c2a20"/></radialGradient><rect width="400" height="560" fill="url(#gl)" filter="url(#lea)"/><rect x="13" y="13" width="374" height="534" rx="9" {gp} stroke-width="2.4"/><rect x="19" y="19" width="362" height="522" rx="6" {gp} stroke-width=".9"/>{corner}
<radialGradient id="vel" cy=".4"><stop offset="0" stop-color="#8d2b2f"/><stop offset="1" stop-color="#2a0a0d"/></radialGradient><path d="{arch(9)}" fill="#0006"/><path d="{arch(0)}" fill="url(#vel)"/></svg>
{soft('gough.png',164,84)}{under}{T(0,458,400,'Gough Whitlam',28,"Cinzel",'#f6e3a6','center','font-weight:700')}{T(0,492,400,'21st Prime Minister, Labor',16,S3,'#f4ecd6','center','font-weight:600')}''',
 bust=f'<div style="inset:0;clip-path:path(\'{arch(0)}\')">{bust("gough.png",164,84)}</div>',
 head=f'''<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><path d="{arch(8)}{arch(-1)}" fill-rule="evenodd" fill="url(#gold)"/><path d="{arch(4)}" fill="none" stroke="#6b4508" stroke-opacity=".5"/></svg><div style="left:62px;top:28px;width:276px;height:46px;border-radius:5px;background:linear-gradient(120deg,#c79a45,#fbeebf 25%,#c99c43 50%,#f8e6ad 72%,#b0832f);box-shadow:inset 0 0 0 1px #fff3c4,inset 0 0 0 4px #0000,inset 0 0 0 5px #6b450877"></div>{T(0,35,400,'The Dismissal',26,'Cinzel','#33210a','center','font-weight:700;text-shadow:0 1px 0 #fff3c4')}''',bg='#0c2a20',edge='#d8cba6')
# D: on the steps, a pop-up of the press photo
sc=.84;sx,sy=204-417*sc,80-139*sc
scene=lambda src,ex='':f'<div style="left:0;top:0;width:400px;height:{WY-5}px;overflow:hidden"><img src="{src}" style="width:{862*sc:.1f}px;left:{sx:.1f}px;top:{sy:.1f}px;{ex}"></div>'
sil=lambda src,dx,dy,bl,o:f'<div style="left:0;top:0;width:400px;height:{WY-5}px;overflow:hidden"><img src="{src}" style="width:{862*sc:.1f}px;left:{sx+dx:.1f}px;top:{sy+dy:.1f}px;filter:brightness(0) blur({bl}px);opacity:{o}"></div>'
wax_=lambda x,y,a,b:f'<path d="M{x} {y+b*22}Q{x-a*.8} {y+b*8} {x} {y}Q{x+a*12} {y+b*1.2} {x+a*24} {y-b*.6}" fill="none" stroke="#d8202c" stroke-width="3.4" stroke-linecap="round" opacity=".92"/>'
ST['steps']=dict(plate=f'''<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><rect width="400" height="560" fill="#171412"/></svg>{scene('steps-bw.jpg','filter:brightness(.82) contrast(.95)')}{sil('steps-gough.png',4,5,5,.6)}<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><rect y="261" width="400" height="3" fill="#c79a45"/></svg>{tex('fibre',.2)}{under}{T(0,461,400,'Gough Whitlam',31,"'Rozha One'",'#f4ead2')}{T(0,498,400,'21st Prime Minister, Labor',16,S3,'#e7cf94','center','font-weight:600')}''',
 bust=scene('steps-gough.png')+f'<div style="inset:0;-webkit-mask:url(steps-gough.png) {sx:.1f}px {sy:.1f}px/{862*sc:.1f}px auto no-repeat;clip-path:inset(0 0 {560-WY+5}px 0)">{sil("steps-front.png",4,5,4,.55)}</div>',
 fore=scene('steps-front.png'),
 head=f'''<div style="left:44px;top:14px;width:312px;height:52px;background:#b3131f;border-radius:3px;box-shadow:inset 0 0 0 1.5px #f2d891"></div>{T(0,17,400,'The Dismissal',39,"'Rozha One'",'#fff6e2')}''',bg='#171412',edge='#efe6d0')
def front(k,parts=('plate','bust','fore','head','frame')):
 q=ST[k];o=''
 if 'plate' in parts:o+=f'<div class="pl" style="position:absolute;inset:0;clip-path:{hole}">{q["plate"]}</div>'
 if 'bust' in parts:o+=q['bust']
 if 'fore' in parts:o+=q.get('fore','')
 if 'head' in parts:o+=q['head']
 if 'frame' in parts:o+=goldring
 return o
def piece(i,pad=0):
 _,_,x,y,z,r,_=P9[i];w,h=WW+2*pad,WH+2*pad
 return f'''<div style="position:relative;width:{w}px;height:{h}px;overflow:hidden;background:#f4e8cc"><img src="letter2.jpg" style="position:absolute;width:{980*z:.0f}px;left:{-(x*z-pad):.1f}px;top:{-(y*z-pad):.1f}px;transform:rotate({r}deg);transform-origin:{x*z+WW/2:.0f}px {y*z+WH/2:.0f}px"><div style="position:absolute;inset:0;background:linear-gradient(120deg,#fbf0d6,#f7e8c8 60%,#efdcb4);mix-blend-mode:multiply"></div>{tex('fibre',.3,w,h,'position:absolute;')}<div style="position:absolute;inset:0;background:linear-gradient(92deg,#0000 61.6%,#5b3c1326 62%,#fff6 62.5%,#0000 63.2%)"></div></div>'''
def flat(k,i,n):return f'''<div class="card" style="background:{ST[k]["bg"]}"><div style="left:{WX}px;top:{WY}px">{piece(i)}</div><div style="left:{WX}px;top:{WY}px;width:{WW}px;height:{WH}px;box-shadow:inset 4px 7px 12px #000a,inset 0 0 0 1px #0006"></div>{front(k)}{numx(k,n)}</div>'''
def numx(k,n):
 c={'steps':'#e7c778','press':'#e7c778','seventies':'#5b2c14','box':'#f2d891'}[k];return T(0,{'steps':522,'press':523,'seventies':511,'box':513}[k],400,f'{n}/75',{'steps':25,'press':25,'seventies':22,'box':23}[k],"'Bebas Neue'",c,'center','letter-spacing:1.5px')
back_bg={'steps':'<rect width="400" height="560" fill="#171412"/>','press':'<rect width="400" height="560" fill="#1a1715"/>','seventies':'<rect width="400" height="560" fill="#5b2c14"/>'+''.join(f'<rect y="{y}" width="400" height="22" fill="{c}"/>' for y,c in ((60,'#e9a820'),(82,'#e2711d'),(104,'#b8401c'),(126,'#f3e2bd'))),'box':leather+'<radialGradient id="gl2" cy=".35" r=".75"><stop offset="0" stop-color="#1f5a44"/><stop offset="1" stop-color="#0c2a20"/></radialGradient><rect width="400" height="560" fill="url(#gl2)" filter="url(#lea)"/>'}
def back(k):
 b=(t(0,62,352,'The Dismissal',26,GL,D)+'<div style="left:126px;top:98px;width:100px;height:2px;background:#9c1220"></div>'+''.join(ln(108+56*i,*q)+hr(158+56*i) for i,q in enumerate(NX))
  +f'<div style="left:26px;top:284px;width:78px;height:112px;background:#fff;box-shadow:0 1px 4px #0006;overflow:hidden">{img("letter.jpg","width:78px;left:0;top:0")}<div class="a" style="inset:0;background:#f2e4c3;mix-blend-mode:multiply"></div></div>'+t(116,284,90,'Your Piece',18,GL,RD,'left')).replace('<div style="','<div class="a" style="')
 r0=(rec[:rec.index('<div class="a" style="left:0px;top:62px')]+b+sealx(270,347,57).replace('<svg ','<svg class="a" ',1)+'</div>').replace('Dual Signature','The Dismissal')
 h=f'''<div class="card" style="background:{ST[k]["bg"]}"><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{back_bg[k]}</svg>{frame(6,12,1.8)}{r0}{chip(94,458,212,img('gough.png','width:46px;left:-1px;top:0'),'Gough Whitlam',GL,18)}{t(22,524,170,'Replica letter',14.5,SS,Y,'left','font-weight:600')}{end}'''
 return tx_back(unl(h,[304],'Leader Unlocked'))
if __name__=='__main__':
 open('relic.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1500px;padding:20px}</style>'+''.join(f'<div class="wrap" id="r{k}">{flat(k,i,n)}</div>' for k,i,n in (('steps',order[10],11),('press',order[10],11),('seventies',2,34),('box',7,75)))+''.join(f'<div class="wrap" id="k{k}">{back(k)}</div>' for k in ST)+'<div style="display:flex;flex-wrap:wrap;gap:20px;padding:20px">'+''.join(piece(i) for i in range(9))+'</div>')
