import random,math,sys
random.seed(28);N='../desk/node_modules/'
W,H=1120,800
def torn(y,amp,step,seed):
 r=random.Random(seed);x=-10;p=[]
 while x<=W+20:p.append((x,y+r.uniform(-amp,amp)+math.sin(x/170+seed)*amp*1.3));x+=r.uniform(step*.5,step*1.5)
 return p
top=torn(486,7,16,3);bot=torn(664,8,14,9)
P=lambda a:' '.join(f'{x:.0f},{y:.0f}' for x,y in a)
strip=P(top+bot[::-1]);lip=P([(x,y-9) for x,y in top]+[(x,y+9) for x,y in bot][::-1])
# benches: curved rows of green leather, and the two boxes on the table
bench=''.join(f'<path d="M-40 {y} Q560 {y-70-i*8} 1160 {y} V{y+60} Q560 {y-14-i*8} -40 {y+60}Z" fill="url(#lea)" opacity="{.5+i*.1}"/><path d="M-40 {y} Q560 {y-70-i*8} 1160 {y}" stroke="#d9c078" stroke-opacity=".45" stroke-width="3" fill="none"/>' for i,y in enumerate((200,275,350,425)))
heads=''.join(f'<g transform="translate({x} {y}) scale({s})"><circle cy="-34" r="15"/><path d="M-30 40Q-30 -14 0 -14T30 40Z"/>'+(f'<rect x="{14*d}" y="-74" width="30" height="40" transform="rotate({12*d})" fill="#e9e2cb" opacity=".8"/>' if random.random()<.3 else '')+'</g>' for y,s in((232,.8),(300,.95),(372,1.1)) for x in range(20,1120,int(76*s)) for d in [random.choice((-1,1))] for x in [x+random.randint(-9,9)])
rays=''.join(f'<path d="M560 330L{560+1200*math.cos(a):.0f} {330+1200*math.sin(a):.0f}L{560+1200*math.cos(a+.045):.0f} {330+1200*math.sin(a+.045):.0f}Z"/>' for a in [i*math.pi/18 for i in range(36)])
order=''.join(f'<rect x="{x}" y="{y}" width="{w}" height="3.500" rx="1"/>' for y in range(530,622,15) for x,w in ((70,random.randint(220,350)),(690,random.randint(220,350))))
bolt='M590 -10L528 178L584 196L500 392L562 404L520 520'
html=f'''<!doctype html><meta charset=utf-8><link rel=stylesheet href="{N}@fontsource/bebas-neue/index.css"><link rel=stylesheet href="{N}@fontsource-variable/inter/index.css"><link rel=stylesheet href="{N}@fontsource-variable/fraunces/index.css"><style>
*{{box-sizing:border-box;margin:0}}body{{background:#17181a;width:1240px;height:920px;display:grid;place-items:center}}
.c{{position:relative;width:{W}px;height:{H}px;border-radius:34px;overflow:hidden;background:#0d1613;box-shadow:0 2px 0 #fff6,0 30px 60px #000c}}.c>*{{position:absolute}}.c svg{{left:0;top:0;width:100%;height:100%}}
.half{{inset:0}}.red{{background:linear-gradient(115deg,#f0262fd0,#a70d1f80 42%,#0000 56%)}}.blu{{background:linear-gradient(245deg,#1569f0d0,#0b3a9b80 42%,#0000 56%)}}
.dot{{inset:0;background:radial-gradient(circle,#0009 1.300px,#0000 1.800px) 0 0/7px 7px;mix-blend-mode:overlay;opacity:.8}}
.foil{{inset:0;background:linear-gradient(105deg,#ff5fa200 8%,#ff9fd055 20%,#ffe98a66 32%,#8effc855 44%,#74d5ff66 58%,#b494ff55 72%,#ff8fc400 88%);mix-blend-mode:color-dodge;opacity:.5}}
.m{{filter:url(#ink) drop-shadow(0 0 1px #000) drop-shadow(0 12px 18px #000b)}}
.nm{{font:400 116px/1 "Anton";text-transform:uppercase;letter-spacing:.01em;top:657px;white-space:nowrap}}
.gold{{background:linear-gradient(#fff6c9,#f4cf63 34%,#b87c17 52%,#ffe796 64%,#a66a10);-webkit-background-clip:text;color:#0000;filter:drop-shadow(0 2px 0 #3c2504) drop-shadow(0 5px 6px #000c)}}
.vs{{font:italic 400 218px/1 "Anton";left:0;right:0;text-align:center;top:418px;letter-spacing:-.05em;padding-right:26px}}
.lab{{font:600 17px/1 "Inter Variable";color:#6b6250;letter-spacing:.02em}}
.logo{{left:0;right:0;top:27px;text-align:center;font:400 40px/1 "Anton";color:#fff3cf;text-transform:uppercase;letter-spacing:.045em;text-shadow:0 2px 0 #000,0 0 16px #000c}}.logo small{{display:block;font:600 17px/1 "Inter Variable";letter-spacing:.03em;text-transform:none;margin-top:9px}}
.rim{{inset:0;border-radius:34px;border:9px solid #0000;background:linear-gradient(120deg,#d21f33,#f7d271 38%,#fff3bf 50%,#f7d271 62%,#1d62c9) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0)}}
.no{{right:34px;bottom:22px;font:600 17px/1 "Inter Variable";color:#fbe9b4;text-shadow:0 1px 2px #000}}.ro{{font:600 21px/1 "Inter Variable";color:#fff;top:771px;text-shadow:0 1px 3px #000}}
</style><div class="c">
<svg viewBox="0 0 {W} {H}"><defs><linearGradient id="lea" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#2f7757"/><stop offset=".5" stop-color="#17462f"/><stop offset="1" stop-color="#0b2419"/></linearGradient><radialGradient id="bg" cx=".5" cy=".35"><stop stop-color="#fff2c4"/><stop offset=".25" stop-color="#d9b15c"/><stop offset=".7" stop-color="#233f35"/><stop offset="1" stop-color="#0a1512"/></radialGradient>
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#0b0a0a"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="pap"><feTurbulence type="fractalNoise" baseFrequency=".7 .5" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 .42 0 0 0 0 .36 0 0 0 0 .25 0 0 0 .55 -.18"/></filter><filter id="gl" x="-80%" y="-20%" width="260%" height="140%"><feGaussianBlur stdDeviation="11"/></filter><filter id="sm"><feTurbulence type="fractalNoise" baseFrequency=".006 .012" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 .93 0 0 0 0 .8 0 0 0 1.500 -.62"/></filter><clipPath id="sc"><polygon points="{strip}"/></clipPath></defs>
<rect width="{W}" height="{H}" fill="url(#bg)"/><g fill="#fff" opacity=".13">{rays}</g>{bench}<g fill="#071410" opacity=".9">{heads}</g></svg>
<div class="half red"></div><div class="half blu"></div><div class="dot"></div>
<svg viewBox="0 0 {W} {H}"><rect width="{W}" height="520" filter="url(#sm)" opacity=".2"/><path d="{bolt}" stroke="#ffd65a" stroke-width="30" fill="none" filter="url(#gl)"/><path d="{bolt}" stroke="#fff7d2" stroke-width="9" fill="none" stroke-linejoin="bevel"/></svg>
<div class="foil"></div>
ALB<img class="m" src="disp-tay.png" style="width:352px;right:92px;top:34px">
<svg viewBox="0 0 {W} {H}" style="filter:drop-shadow(0 -5px 8px #0007) drop-shadow(0 6px 8px #0009)"><polygon points="{lip}" fill="#fffaf0"/><polygon points="{strip}" fill="#ece3cc"/><g clip-path="url(#sc)"><rect y="440" width="{W}" height="260" filter="url(#pap)" opacity=".55"/><g fill="#5b523f" opacity=".13">{order}</g></g></svg>
<svg viewBox="0 0 {W} {H}"><defs><linearGradient id="ft" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#0b0c0e" stop-opacity="0"/><stop offset=".25" stop-color="#0b0c0e" stop-opacity=".86"/><stop offset="1" stop-color="#050506"/></linearGradient></defs><polygon points="{P(bot)} 1140,820 -10,820" fill="#0d0e11"/></svg>
<div class="lab" style="left:78px;top:633px">Prime Minister</div><div class="lab" style="right:78px;top:633px">Leader of the Opposition</div>
<div class="nm gold" style="left:44px;font-size:96px;top:672px">Albanese</div><div class="nm gold" style="right:44px;font-size:96px;top:672px">Taylor</div>
<div class="vs gold">VS</div>
<div class="logo">The Dispatch Box<small>2028 Series</small></div><div class="rim"></div></div>'''
A={'point':'<img class="m" src="disp-alb.png" style="width:905px;left:-118px;top:14px">','port':'<img class="m" src="disp-alb2.png" style="width:404px;left:56px;top:6px">'}
for k,v in A.items():open(f'disp-{k}.html','w').write(html.replace('ALB<img',v+'<img'))
