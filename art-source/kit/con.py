import json
s=open('textured.py').read();exec(s[:s.index("open('tex.html'")])
src2=open('acting2.py').read();exec(src2[src2.index("from PIL import Image as I_"):src2.index("def logo(")].replace("'logos","'/logos").replace("A+","'/home/claude/australia2028electionsimulator/assets/img'+"))
mk('/home/claude/australia2028electionsimulator/assets/img/logos/lnp.png',0,'m-lnp.png')
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in ('bowlby-one/index.css','lobster/index.css','oswald/500.css','oswald/600.css'))
CSS+='<style>body{background:#2a2620;padding:16px;gap:0;width:1790px}.wrap{padding:8px 14px 20px}.cc{position:relative;width:400px;height:560px;filter:drop-shadow(1px 1.5px 0 #cfd6dd) drop-shadow(1px 1px 0 #8f9aa5) drop-shadow(3px 12px 12px #000b)}.cc>*{position:absolute}.cc>svg{left:0;top:0;width:400px;height:560px;overflow:visible}.cc .a{position:absolute}</style>'
DK='#141a22'
RED=dict(c='#d42a37',l='#ef5a5e',d='#8e1220',t='#ffe08a',a='#ffb3ae',m='m-alp.png',lw=62,lh=18.6)
BLU=dict(c='#1f62c4',l='#4f93ee',d='#123a80',t='#ffe08a',a='#b5d3ff',m='m-lnp.png',lw=40,lh=32)
import random
def confetti(seed,p,n,box):
 q=random.Random(seed);o=''
 for _ in range(n):
  x,y=q.uniform(*box[0]),q.uniform(*box[1]);o+=f'<rect x="{x:.0f}" y="{y:.0f}" width="{q.uniform(6,10):.0f}" height="4.5" rx="1" transform="rotate({q.uniform(0,180):.0f} {x:.0f} {y:.0f})" fill="{q.choice(["#ffe08a","#fff8e6",p["a"]])}"/>'
 return o
TOP='M0 17Q0 0 17 0H383Q400 0 400 17V392Q200 446 0 392Z';BOT='M0 470Q200 424 400 470V543Q400 560 383 560H17Q0 560 0 543Z'
BAND='M0 392Q200 446 400 392V470Q200 424 0 470Z'
def base(p,u,seed):
 return f'''<svg viewBox="0 0 400 560"><defs><radialGradient id="g{u}" cx=".5" cy=".34" r=".62"><stop offset="0" stop-color="{p['l']}"/><stop offset="1" stop-color="{p['c']}"/></radialGradient><clipPath id="u{u}"><path d="{TOP}"/></clipPath><clipPath id="v{u}"><path d="{BOT}"/></clipPath></defs>
<path d="{BAND}" fill="#dfeaf2" opacity=".20"/><g clip-path="url(#u{u})"><rect width="400" height="440" fill="url(#g{u})"/><path d="M200 -60L88 440H312Z" fill="#fff" opacity=".10"/><path d="M200 -60L140 440H260Z" fill="#fff" opacity=".08"/>
<path d="M0 205Q34 372 200 402Q366 372 400 205V450H0Z" fill="{p['d']}"/><path d="M0 205Q34 372 200 402Q366 372 400 205" fill="none" stroke="#e2c06a" stroke-width="2.2"/>{confetti(seed,p,11,((12,74),(318,396)))}{confetti(seed+1,p,11,((322,384),(318,396)))}{confetti(seed+2,p,8,((80,316),(394,412)))}</g>
<g clip-path="url(#v{u})"><rect y="420" width="400" height="140" fill="{p['c']}"/><path d="M0 560V516Q34 512 78 560ZM400 560V516Q366 512 322 560Z" fill="{p['d']}"/></g>'''
def edges():return f'<path d="M0 392Q200 446 400 392M0 470Q200 424 400 470" fill="none" stroke="#e2c06a" stroke-width="3"/><path d="M0 398Q200 452 400 398M0 464Q200 418 400 464" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/><path d="M40 404L70 411L44 459L16 465ZM318 414L332 411L306 452L292 449Z" fill="#fff" opacity=".20"/><rect x="7" y="7" width="386" height="546" rx="11" fill="none" stroke="url(#gold)" stroke-width="1.6" clip-path="none" opacity="0"/>'
def title(t,sz,u):
 return f'''<path id="b{u}" d="M22 446Q200 462 378 446" fill="none"/><g font-family="Bowlby One" font-size="{sz}" text-anchor="middle"><text stroke="{DK}" stroke-width="10" stroke-linejoin="round" fill="{DK}"><textPath href="#b{u}" startOffset="50%">{t}</textPath></text><text fill="url(#sil)"><textPath href="#b{u}" startOffset="50%">{t}</textPath></text></g>'''
SIL='<linearGradient id="sil" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="412" y2="456"><stop offset="0" stop-color="#fff"/><stop offset=".48" stop-color="#cfd8e0"/><stop offset=".52" stop-color="#8e9ba8"/><stop offset="1" stop-color="#f2f6f9"/></linearGradient>'
O=lambda d,f,w=3.2:f'<path d="{d}" fill="{f}" stroke="{DK}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'
def limb(d,w,f):return f'<path d="{d}" fill="none" stroke="{DK}" stroke-width="{w+6}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="{f}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def hand(x,y,r,sk,fl=1):
 f=[(-9,-17),(-3,-21),(4,-20),(10,-15)];ds=[f'M{a*.55:.1f} 0L{a} {b}' for a,b in f]+['M7 5L17 -1' if fl>0 else 'M-7 5L-17 -1']
 return f'<g transform="translate({x} {y}) rotate({r})">'+''.join(f'<path d="{d}" stroke="{DK}" stroke-width="12.5" stroke-linecap="round"/>' for d in ds)+f'<circle cy="5" r="12.6" fill="{DK}"/>'+''.join(f'<path d="{d}" stroke="{sk}" stroke-width="7.2" stroke-linecap="round"/>' for d in ds)+f'<circle cy="5" r="9.7" fill="{sk}"/></g>'
def body(o,year,p,woman=False):
 su,sd,sh,ti,sk=o['suit'],o['shade'],o['shirt'],o['tie'],o['skin']
 b=limb('M146 300Q104 296 82 246',25,su)+limb('M82 250L79 241',22,sh)+hand(74,218,-14,sk)
 b+=limb('M254 300Q288 312 284 346',25,su)
 b+=O('M200 262Q160 266 142 288Q134 330 138 392H262Q266 330 258 288Q240 266 200 262Z',su)+f'<path d="M258 290Q266 330 262 390H238Q246 330 236 276Z" fill="{sd}"/>'
 if woman:b+=O('M176 262L200 330L224 262Z',sh,2.6)+O('M172 262Q160 292 200 338L188 300L178 296L184 286Z',sd,2.4)+O('M228 262Q240 292 200 338L212 300L222 296L216 286Z',sd,2.4)
 else:b+=O('M174 262L200 336L226 262Z',sh,2.6)+O('M200 280L191 290L195 330L200 338L205 330L209 290Z',ti,2.4)+O('M191 274H209L205 290H195Z',ti,2.4)+O('M172 262L166 300L180 304L200 340L178 262Z',sd,2.4)+O('M228 262L234 300L220 304L200 340L222 262Z',sd,2.4)
 # lectern, with the year on it
 b+=O('M130 344H270L262 420H138Z','#8a5a2f')+'<path d="M137 352H263L261 366H138.500Z" fill="#6c431f"/>'.replace('.500','.5')+O('M122 332H278Q282 332 281 337L278 347H122L119 337Q118 332 122 332Z','#a8733f')
 b+=O('M150 364H250L246 404H154Z',p['c'],2.6)+f'<text x="200" y="395" font-family="Bowlby One" font-size="28" text-anchor="middle" fill="#fff8e6">{year}</text>'
 b+=limb('M176 332Q172 314 184 304',2.6,'#58626d')+limb('M224 332Q228 314 216 304',2.6,'#58626d')+f'<ellipse cx="186" cy="301" rx="6" ry="8" transform="rotate(30 186 301)" fill="{DK}"/><ellipse cx="214" cy="301" rx="6" ry="8" transform="rotate(-30 214 301)" fill="{DK}"/>'
 # the speech, and the hand on it
 b+=O('M236 324L276 318L282 334L240 338Z','#fffdf4',2.4)+f'<path d="M244 327L270 323M246 332L272 328" stroke="#9aa3ab" stroke-width="1.4"/>'+f'<g transform="translate(284 334)"><path d="M-3 0H-15M-3 5H-14M-3 -5H-13" stroke="{DK}" stroke-width="11" stroke-linecap="round"/><circle r="12" fill="{DK}"/><path d="M-3 0H-15M-3 5H-14M-3 -5H-13" stroke="{sk}" stroke-width="6" stroke-linecap="round"/><circle r="9" fill="{sk}"/></g>'
 return b
def balloon(x,y,r,c,h):return f'<g transform="translate({x} {y}) rotate({r})"><path d="M0 24Q8 40 -3 54" fill="none" stroke="#fff8e6" stroke-width="1.6"/>{O("M0 -22C16 -22 20 -8 17 3C14 15 6 22 0 23C-6 22 -14 15 -17 3C-20 -8 -16 -22 0 -22Z",c,2.8)}{O("M-4 23H4L6 29H-6Z",c,2.2)}<path d="M-9 -12Q-6 -17 0 -17" fill="none" stroke="{h}" stroke-width="3" stroke-linecap="round"/></g>'
def logo2(p,cx,cy,k=1,col='#fff8e6'):
 w,h=p['lw']*k,p['lh']*k;return f'<div style="left:{cx-w/2}px;top:{cy-h/2}px;width:{w}px;height:{h}px;background:{col};-webkit-mask:url({uri(p["m"])}) center/contain no-repeat"></div>'
tx=lambda x,y,sz,t_,c,f='Oswald',w=500,an='middle':f'<text x="{x}" y="{y}" font-family="{f}" font-weight="{w}" font-size="{sz}" fill="{c}" text-anchor="{an}">{t_}</text>'
P=dict(
 latham=dict(p=RED,name='Mark Latham',year='2004',line='Labor, lost to John Howard',n=1,hh=222,dx=0,dy=0,sn='018',o=dict(suit='#2f3a4c',shade='#222b3a',shirt='#fdfdfb',tie='#d42a37',skin='#dfa283')),
 shorten=dict(p=RED,name='Bill Shorten',year='2019',line='Labor, lost in 2016 and 2019',n=2,hh=224,dx=0,dy=0,sn='144',o=dict(suit='#2c3570',shade='#1f2756',shirt='#fdfdfb',tie='#b01c2c',skin='#cf9a86')),
 dutton=dict(p=BLU,name='Peter Dutton',year='2025',line='Liberal, lost to Anthony Albanese',n=3,hh=222,dx=0,dy=0,sn='076',o=dict(suit='#2b4a78',shade='#1f385e',shirt='#fdfdfb',tie='#6ba0dd',skin='#d9a286')),
 ley=dict(p=BLU,name='Sussan Ley',year='2026',line='Liberal, lost to Angus Taylor',n=4,hh=222,dx=4,dy=0,sn='203',o=dict(suit='#c4213a',shade='#8f1427',shirt='#211d22',tie='',skin='#d7a08e')))
dims=json.load(open('cn.json'))
def small(d,p):
 return f'''{tx(24,34,17,f'CN–{d['n']:02d}',p['t'],'Bebas Neue',400,'start').replace('font-size="17"','font-size="20" letter-spacing=".8"')}'''
def front(k):
 d=P[k];p=d['p'];H,W=dims[k];hh=d['hh'];w=hh*W/H;x=200-w/2+d['dx'];y=276-hh+d['dy']
 return f'''<div class="wrap"><div class="cc">{base(p,k,d['n']*7)}{balloon(52,352,-16,p['l'],'#ffffffb0')}{balloon(350,340,14,'#ffe08a','#ffffffd0')}{balloon(338,374,34,p['l'],'#ffffffb0')}{SIL}{edges()}{body(d['o'],d['year'],p,k=='ley')}{title('CONCESSION',41,k)}
{tx(66,419,30,'The','#ffe08a','Lobster').replace('<text','<text stroke="'+DK+'" stroke-width="6" paint-order="stroke" stroke-linejoin="round" transform="rotate(-8 66 419)"')}
{tx(200,503,25 if len(d['name'])<13 else 23,d['name'],'#fff8e6','Bowlby One',400)}{tx(200,528,17,d['line'],p['t'])}{small(d,p)}</svg>
<img src="cn-{k}.png" style="left:{x:.1f}px;top:{y:.1f}px;width:{w:.1f}px;filter:drop-shadow(0 0 1.2px {DK}) drop-shadow(0 0 1.2px {DK}) drop-shadow(0 5px 6px #0007) contrast(1.05) saturate(1.06)">{logo2(p,350 if p is RED else 360,32)}
<div style="left:300px;top:528px;width:0;height:0"></div><div style="left:300px;top:46px;width:0"></div><svg viewBox="0 0 400 560">{tx(376,548,17,d['sn']+'/250',p['t'],'Bebas Neue',400,'end')}</svg></div></div>'''
H='<!doctype html><meta charset=utf-8>'+CSS+defs
open('con.html','w').write(H+''.join(front(k) for k in P))
B=dict(
 latham=dict(big='60',cap='Seats Won Out of 150',rows=[('Leader','Dec 2003 to Jan 2005'),('Seat','Werriwa, NSW'),('Lost To','John Howard')],say=['Shook hands with Howard','on election eve. Firmly.']),
 shorten=dict(big='68',cap='Seats Won in 2019, 69 in 2016',rows=[('Leader','Oct 2013 to May 2019'),('Seat','Maribyrnong, Vic'),('Lost To','Turnbull, then Morrison')],say=['Led nearly every poll.','Except the last one.']),
 dutton=dict(big='43',cap='Coalition Seats Won Out of 150',rows=[('Leader','May 2022 to May 2025'),('Seat','Dickson, Qld'),('Lost To','Anthony Albanese')],say=['First Opposition Leader','to lose his own seat.']),
 ley=dict(big='34–17',cap='Lost the Party Room Ballot',rows=[('Leader','May 2025 to Feb 2026'),('Seat','Farrer, NSW'),('Lost To','Angus Taylor')],say=['First woman to lead the','federal Liberal Party.']))
def back(k):
 d=P[k];p=d['p'];b=B[k];u='k'+k
 rows=''.join(tx(50,252+i*31,16,a,p['t'],an='start')+tx(350,252+i*31,17,v,'#fff8e6',an='end')+(f'<path d="M50 {262+i*31}H350" stroke="#fff8e6" stroke-opacity=".28"/>' if i<2 else '') for i,(a,v) in enumerate(b['rows']))
 g=title('CONCESSION',41,u).replace('url(#sil)','#aeb9c3')
 return f'''<div class="wrap"><div class="cc">{base(p,u,d['n']*7+3).replace('M0 205Q34 372 200 402Q366 372 400 205','M0 330Q60 398 200 408Q340 398 400 330')}{SIL}{edges()}
<g transform="translate(400 0) scale(-1 1)" opacity=".5">{g}</g>
<text x="200" y="{152 if len(b['big'])<4 else 146}" font-family="Bowlby One" font-size="{104 if len(b['big'])<4 else 78}" text-anchor="middle" fill="#fff8e6" stroke="{DK}" stroke-width="9" stroke-linejoin="round" paint-order="stroke" letter-spacing="{7 if len(b['big'])<4 else 5}" dx="3">{b['big']}</text>
{tx(200,190,19,b['cap'],p['t'],w=600)}<rect x="32" y="216" width="336" height="112" rx="12" fill="{p['d']}" fill-opacity=".82" stroke="#e2c06a" stroke-width="1.6"/>{rows}
{tx(200,354,17,b['say'][0],'#fff8e6')}{tx(200,376,17,b['say'][1],'#fff8e6')}
{tx(200,492,17,'Leader Unlocked',p['t'],w=600)}{tx(200,520,25 if len(d['name'])<13 else 23,d['name'],'#fff8e6','Bowlby One',400)}
{small(d,p)}{tx(24,548,17,f"{d['n']} of 4",p['t'],'Bebas Neue',400,'start')}{tx(376,548,17,d['sn']+'/250',p['t'],'Bebas Neue',400,'end')}</svg>{logo2(p,350 if p is RED else 360,32)}</div></div>'''
open('conb.html','w').write(H+''.join(back(k) for k in P))
