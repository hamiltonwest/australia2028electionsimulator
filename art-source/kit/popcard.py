import base64,json
U=lambda f:'data:image/'+('png' if f.endswith('png') else 'jpeg')+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
LG='/home/claude/australia2028electionsimulator/assets/img/logos/'
PE=dict(code='PE',set='Please Explain',of=4,c='#ec7519',l='#ff9b43',d='#b5480a',t='#ffb574',x='#5a2203',k='#240c00',logo=LG+'onp.png',lw=36,lh=17.2,ly=.3)
GW=dict(code='GW',set='Green Wave',of=12,c='#148a43',l='#2fb365',d='#0b602d',t='#8ce8ae',x='#04371a',k='#011a0b',logo=LG+'grn.png',lw=31.3,lh=27,ly=-1.6)
_c=dict(code='CB',set='The Crossbench',of=6)
CS=dict(_c,c='#0fa3b1',l='#45cbd7',d='#0a737e',t='#a4f1f7',x='#064249',k='#011f24',logo=LG+'csa.png',lw=25,lh=25,ly=0)
IN=dict(_c,c='#868d94',l='#b9c0c6',d='#565d64',t='#e3e8ec',x='#2b3035',k='#0e1113',logo=None,ly=0)
R=[ # name, file, place, in parliament, role, before, line, print number
(PE,'Pauline Hanson','Senate, Qld','1996–98, 2016 on','One Nation Leader','Fish and chip shop owner','Two words made her famous.','007'),
(PE,'Barnaby Joyce','New England, NSW','Since 2005','Former Deputy PM','Accountant','Deputy PM twice. One Nation next.','112'),
(PE,'Malcolm Roberts','Senate, Qld','2016–17, 2019 on','One Nation Senator','Mining engineer','First elected on 77 personal votes.','077'),
(PE,'Cory Bernardi','Senate, SA','2006–20','One Nation Leader in SA','Rower and businessman','Started a party. Closed it in 2019.','201'),
(GW,'Christine Milne','Senate, Tas','2005–15','Greens Leader 2012–15','Teacher','Took over when Bob Brown left.','034'),
(GW,'Richard Di Natale','Senate, Vic','2011–20','Greens Leader 2015–20','GP','The doctor will hear you now.','165'),
(GW,'Adam Bandt','Melbourne, Vic','2010–25','Greens Leader 2020–25','Industrial lawyer','Held Melbourne for 15 years.','050'),
(GW,'Larissa Waters','Senate, Qld','2011–17, 2018 on','Greens Leader','Environmental lawyer','Breastfed her baby in the Senate.','018'),
(GW,'Sarah Hanson-Young','Senate, SA','Since 2008','Manager of Business','Campaigner','Won her Senate seat at 25.','125'),
(GW,'Nick McKim','Senate, Tas','Since 2015','Economic Spokesperson','Wilderness guide','Took on Coles and Woolworths.','210'),
(GW,'Mehreen Faruqi','Senate, NSW','Since 2018','Deputy Greens Leader','Environmental engineer','First Muslim woman in the Senate.','088'),
(GW,'David Shoebridge','Senate, NSW','Since 2022','Justice Spokesperson','Barrister','Twelve years in NSW Parliament first.','143'),
(GW,'Penny Allman-Payne','Senate, Qld','Since 2022','Education Spokesperson','Teacher','Queensland’s third Greens senator.','096'),
(GW,'Elizabeth Watson-Brown','Ryan, Qld','Since 2022','Member for Ryan','Architect','Took Ryan off the Liberals.','179'),
(GW,'Steph Hodgins-May','Senate, Vic','Since 2024','Senator for Victoria','Lawyer','Took over from Janet Rice.','222'),
(GW,'Max Chandler-Mather','Griffith, Qld','2022–25','Housing Spokesperson','Union organiser','Beat Labor. Then Labor beat him.','061'),
(IN,'Cathy McGowan','Indi, Vic','2013–19','Independent','Rural consultant','Passed Indi to another independent.','013'),
(IN,'Kerryn Phelps','Wentworth, NSW','2018–19','Independent','GP','Won Turnbull’s old seat. For seven months.','154'),
(CS,'Zali Steggall','Warringah, NSW','Since 2019','Community Strong Founder','Olympic skier, barrister','Took Warringah off Tony Abbott.','098'),
(IN,'Monique Ryan','Kooyong, Vic','Since 2022','Independent','Children’s neurologist','Took Kooyong off Josh Frydenberg.','022'),
(CS,'Allegra Spender','Wentworth, NSW','Since 2022','Community Strong Founder','Business executive','Third Spender to sit in Parliament.','187'),
(IN,'Simon Holmes à Court','None','Never','Climate 200 Convenor','Energy investor','Never ran. Backed plenty who did.','200')]
DK='#14181b'
WIN='M62 64H338L368 96V196L340 270V376L366 436V458L354 472H46L34 458V436L60 376V270L32 196V96Z'
TX=lambda x,y,s,t,c='#fff',a='middle',f='Saira Condensed',w=700,e='':f'<text x="{x}" y="{y}" font-family="{f}" font-weight="{w}" font-size="{s}" fill="{c}" text-anchor="{a}" {e}>{t}</text>'
import math
from stamp import *
def wave(y,amp,ph,k=1.0,x0=20,x1=380):return 'M'+' L'.join(f'{x} {y+amp*math.sin((x*k+ph)/52)+amp*.45*math.sin((x*k+ph)/23+1.3):.1f}' for x in range(x0,x1+1,6))
def scene(p,u,n):
 # the picture behind them: one drawn set per series, a little different on each card
 import random
 q=random.Random(n*31+len(p['code']));o=f'<rect x="20" y="50" width="360" height="430" fill="url(#z{u})"/>'
 if p['code']=='GW':
  for i,(y,a,op) in enumerate(((150,15,.30),(192,17,.42),(238,18,.55),(288,18,.70),(342,16,.85))):
   w=wave(y,a,n*37+i*83);o+=f'<path d="{w}L380 480L20 480Z" fill="url(#y{u}{i})"/><path d="{w}" fill="none" stroke="{p["t"]}" stroke-opacity="{.75-.1*i}" stroke-width="{1.8-.15*i}"/>'
   o+=''.join(f'<path d="{wave(y+d,a,n*37+i*83)}" fill="none" stroke="{p["t"]}" stroke-opacity="{.22-.05*j}" stroke-width=".9"/>' for j,d in enumerate((7,14,21)))
 elif p['code']=='CB':
  # the chamber from above, with a few crossbench seats lit
  seats=[]
  for ri,r in enumerate(range(104,330,25)):
   m=int(r*2.55/19)
   for j in range(m+1):
    a=math.radians(180+18+(144*j/m));x,y=200+r*math.cos(a),352+r*math.sin(a)
    if 30<x<370 and 60<y<345 and abs(x-200)>8:seats.append((x,y,math.degrees(a)+90))
  side=[z for z in seats if abs(z[0]-200)>88 and 95<z[1]<300];lit=set(q.sample(range(len(side)),6));litp={side[i][:2] for i in lit}
  for x,y,a in seats:
   L=(x,y) in litp;o+=f'<rect x="{x-6.5:.1f}" y="{y-5:.1f}" width="13" height="10" rx="3" transform="rotate({a:.1f} {x:.1f} {y:.1f})" fill="{p["t"] if L else p["l"]}" fill-opacity="{.95 if L else .26}"'+(f' style="filter:drop-shadow(0 0 5px {p["t"]})"' if L else '')+'/>'
 else:
  # a voice going out over the airwaves
  o+=''.join(f'<circle cx="200" cy="150" r="{r}" fill="none" stroke="{p["t"]}" stroke-opacity="{max(.05,.5-r/520):.2f}" stroke-width="{2.4 if i%2==0 else 1}"/>' for i,r in enumerate(range(96,330,18)))
  for i in range(46):
   x=26+i*7.7;h=10+58*abs(math.sin(i*.61+n*1.7)*math.sin(i*.23+n))+q.uniform(0,14);o+=f'<rect x="{x:.1f}" y="{318-h:.1f}" width="4.2" height="{2*h:.1f}" rx="2.1" fill="{p["l"]}" fill-opacity=".55"/>'
 o+=''.join(f'<circle cx="{q.uniform(34,366):.0f}" cy="{q.uniform(70,330):.0f}" r="{q.uniform(1.2,4.6):.1f}" fill="#fff" opacity="{q.uniform(.10,.42):.2f}"/>' for _ in range(22))
 return o+f'<circle cx="200" cy="150" r="190" fill="url(#o_{u})"/><rect x="20" y="50" width="360" height="430" fill="url(#e{u})"/><rect x="20" y="318" width="360" height="160" fill="url(#f{u})"/>'
def body(p,u):
 w1,w2=p['set'].upper().split()
 defs=f"""<defs><linearGradient id="g{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p['c']}"/><stop offset=".5" stop-color="{p['d']}"/><stop offset="1" stop-color="{p['x']}"/></linearGradient>
<linearGradient id="s1{u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{p['l']}"/><stop offset="1" stop-color="{p['c']}"/></linearGradient><linearGradient id="s2{u}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p['c']}"/><stop offset="1" stop-color="{p['d']}"/></linearGradient>
<linearGradient id="v{u}" gradientUnits="userSpaceOnUse" x1="30" y1="60" x2="370" y2="475"><stop offset="0" stop-color="#fff"/><stop offset=".16" stop-color="#aab3b9"/><stop offset=".32" stop-color="#fdfefe"/><stop offset=".5" stop-color="#8b959c"/><stop offset=".66" stop-color="#f3f5f6"/><stop offset=".84" stop-color="#98a2a9"/><stop offset="1" stop-color="#fff"/></linearGradient>
<linearGradient id="h{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#dfe3e6"/><stop offset=".52" stop-color="#b4bcc2"/><stop offset="1" stop-color="#eef1f2"/></linearGradient>
<linearGradient id="b{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p['c']}"/><stop offset=".5" stop-color="{p['d']}"/><stop offset="1" stop-color="{p['x']}"/></linearGradient>
<linearGradient id="x{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p['c']}"/><stop offset="1" stop-color="{p['d']}"/></linearGradient>
<linearGradient id="f{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p['x']}" stop-opacity="0"/><stop offset=".62" stop-color="{p['x']}"/></linearGradient>
<linearGradient id="z{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p['d']}"/><stop offset="1" stop-color="{p['x']}"/></linearGradient>
<radialGradient id="o_{u}"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="{p['l']}" stop-opacity=".34"/><stop offset="1" stop-color="{p['l']}" stop-opacity="0"/></radialGradient>
<radialGradient id="e{u}" cx=".5" cy=".4" r=".68"><stop offset=".5" stop-color="{p['k']}" stop-opacity="0"/><stop offset="1" stop-color="{p['k']}" stop-opacity=".85"/></radialGradient>
{''.join(f'<linearGradient id="y{u}{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p["l"] if i%2==0 else p["c"]}" stop-opacity="{op}"/><stop offset=".55" stop-color="{p["d"]}" stop-opacity="{op}"/><stop offset="1" stop-color="{p["x"]}" stop-opacity="{op}"/></linearGradient>' for i,op in enumerate((.35,.45,.55,.7,.85)))}
<pattern id="p{u}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1.1" height="5" fill="#fff" fill-opacity=".13"/></pattern>
<clipPath id="w{u}"><path d="{WIN}"/></clipPath><clipPath id="k{u}"><rect width="400" height="560" rx="16"/></clipPath></defs>"""
 L,D_,S1,S2,P_=p['l'],p['x'],f'url(#s1{u})',f'url(#s2{u})',f'url(#p{u})'
 half=lambda m:f"""<g {'transform="translate(400 0) scale(-1 1)"' if m else ''}><path d="M0 0H150L128 40H58L12 88V150L0 156Z" fill="{S2 if m else S1}"/><path d="M0 168L18 158V196L46 272V300L0 330Z" fill="{D_}" opacity=".5"/><path d="M0 168L18 158V196L46 272V300L0 330Z" fill="{P_}"/>
<path d="M0 338L46 308V372L20 432V462L0 474Z" fill="{S1 if m else S2}" opacity=".9"/><path d="M0 482L20 470L44 488V560H0Z" fill="{D_}" opacity=".45"/><path d="M0 156L12 150V88L58 40H128L150 0M0 168L18 158V196L46 272V300L0 330M0 338L46 308V372L20 432V462L0 474" fill="none" stroke="{L}" stroke-opacity=".75" stroke-width="1"/></g>"""
 em=lambda x,r:f'<g transform="translate({x} 236) rotate({r})" font-family="Saira Condensed" font-weight="800" font-size="13" letter-spacing="1.6" text-anchor="middle"><text y="1" fill="#000" opacity=".45">{w1} {w2}</text><text fill="{p["t"]}" opacity=".85">{w1} {w2}</text></g>'
 return f"""{defs}<g clip-path="url(#k{u})"><rect width="400" height="560" fill="url(#g{u})"/><path d="M150 0H250L272 40H128Z" fill="{D_}" opacity=".55"/><path d="M150 0H250L272 40H128Z" fill="{P_}"/>{half(0)}{half(1)}<rect x="6" y="6" width="388" height="548" rx="11" fill="none" stroke="url(#v{u})" stroke-width="1.4" opacity=".85"/></g>"""
def frame(p,u):
 S=lambda c,w,e='':f'<path d="{WIN}" fill="none" stroke="{c}" stroke-width="{w}" {e}/>'
 return S('#000',19,'opacity=".28"')+S(DK,14)+S(f'url(#v{u})',11.5)+S(DK,5.2,'opacity=".9"')+S(p['l'],3.2)
HY=429
def hexa(r):
 h=r*.8660;return f'M{200-r} {HY}L{200-r/2} {HY-h:.2f}H{200+r/2}L{200+r} {HY}L{200+r/2} {HY+h:.2f}H{200-r/2}Z'
def bottom(p,u,n,name,sub,num):
 L=len(name);fs=28 if L<17 else 25 if L<19 else 22
 return f"""<path d="M14 460L34 452V506L14 494ZM386 460L366 452V506L386 494Z" fill="url(#h{u})" stroke="{DK}" stroke-width="1.6"/>
<path d="M82 494H318L304 524H96Z" fill="url(#h{u})" stroke="{DK}" stroke-width="2"/><path d="M26 456H374L360 501H40Z" fill="{DK}"/><path d="M29.5 458.5H370.5L358 498.5H42Z" fill="url(#h{u})"/><path d="M33.5 461.5H366.5L355.5 495.5H44.5Z" fill="url(#b{u})"/><path d="M33.5 461.5H366.5L363 473H37Z" fill="#fff" opacity=".13"/>
<g style="filter:drop-shadow(0 1.5px 0 #0009)">{TX(200,478.5+fs*.35,fs,name,e='letter-spacing=".5"')}</g>{TX(200,515.5,16.5,sub,p['x'])}
<path d="{hexa(31.5)}" fill="{DK}"/><path d="{hexa(29.6)}" fill="url(#h{u})"/><path d="{hexa(26.2)}" fill="{DK}"/><path d="{hexa(25.4)}" fill="url(#x{u})"/>
{TX(22,543,17,f"{n} of {p['of']}",a='start')}"""
def tag(p,u,n):
 return f'''<g transform="translate(-16 -9)"><path d="M34 41L43 27H105L114 41L105 55H43Z" fill="{DK}"/><path d="M37 41L45 29.5H103L111 41L103 52.5H45Z" fill="url(#h{u})"/><path d="M41.5 41L47.5 32.5H100.5L106.5 41L100.5 49.5H47.5Z" fill="url(#b{u})"/>{TX(74,46.6,15.5,f"{p['code']}–{n:02d}",e='letter-spacing=".5"')}</g>'''
def logo(p):
 if not p['logo']:return '<i style="left:170px;top:417px;width:60px;height:24px;text-align:center;font:800 19px/24px Saira Condensed;letter-spacing:.8px;text-indent:.8px;color:#fff">IND</i>'
 return f'<i style="left:{200-p["lw"]/2}px;top:{429+p["ly"]-p["lh"]/2}px;width:{p["lw"]}px;height:{p["lh"]}px;background:#fff;-webkit-mask:url({U(p["logo"])}) center/contain no-repeat"></i>'
def idx():
 c={};o=[]
 for r in R:c[r[0]['code']]=c.get(r[0]['code'],0)+1;o.append((c[r[0]['code']],)+r)
 return o
INN='M66 73H334L359 100V194L331 268V378L357 438V458H43V438L69 378V268L41 194V100Z'
OUT={'david-shoebridge':['M0 150V430H80V150Z'],'barnaby-joyce':['M0 150V320H48L60 325.5L64 325.5L72 329L82 336V150Z'],'malcolm-roberts':['M0 150V430H80V150Z','M400 150V430H320V150Z'],'adam-bandt':['M0 150V204L23 237.5L47.5 270L62 291.5L78 316L92 337V150Z','M400 150V388H318V150Z'],'max-chandler-mather':['M400 150V430H300V150Z']}
def front(n,p,name,*r):
 k=name.lower().replace(' ','-').replace('à','a');u='f'+p['code']+str(n);im=f'<image href="{U(f"pop/{k}-fg.png")}" width="400" height="560"/>';E=name[:4] in('Chri','Adam')
 G='style="filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 .8px #fff) drop-shadow(0 3px 6px #000a)"'
 return f'''<div class="cc"><svg viewBox="0 0 400 560">{body(p,u)}<defs><linearGradient id="q{u}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{388 if name[:4]=='Davi' else 338 if name[:4]=='Adam' else 318 if E else 350}" y2="{424 if name[:4]=='Davi' else 390 if name[:4]=='Adam' else 384 if E else 412}"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#8c8c8c"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m{u}" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="560"><rect width="400" height="560" fill="url(#q{u})"/></mask><clipPath id="o{u}">{''.join(f'<path d="{z}"/>' for z in ['M44 0H356V118H44Z',INN]+OUT.get(k,[]))}</clipPath></defs>
<g clip-path="url(#w{u})">{scene(p,u,n)}</g>{frame(p,u)}
<g clip-path="url(#k{u})"><g clip-path="url(#o{u})"><g mask="url(#m{u})"><g {G}>{im}</g></g></g></g>{tag(p,u,n)}{bottom(p,u,n,name,p['set'],r[-1])}</svg>{logo(p)}{stamp(r[-1]+'/250',384,537,True)}</div>'''
def back(n,p,name,place,yrs,role,was,line,num):
 k=name.lower().replace(' ','-').replace('à','a');u='b'+p['code']+str(n);rows=''
 for i,(a,b) in enumerate((('Seat',place),('In Parliament',yrs),('Role',role),('Before Politics',was))):
  y=170+i*42;rows+=TX(78,y-6,14.5,a,p['t'],'start',w=600)+TX(78,y+13,20,b,a='start',w=600)
 w=line.split('. ');
 if len(w)==2:ls=[w[0]+'.',w[1]]
 else:
  z=line.split();h=min(range(1,len(z)),key=lambda i:abs(len(' '.join(z[:i]))-len(' '.join(z[i:]))));ls=[' '.join(z[:h]),' '.join(z[h:])]
 return f'''<div class="cc"><svg viewBox="0 0 400 560">{body(p,u)}<g clip-path="url(#w{u})">{scene(p,u,n)}<rect x="20" y="50" width="360" height="430" fill="{p['k']}" opacity=".62"/></g>{frame(p,u)}
{TX(200,116,26,p['set'],e='letter-spacing=".5"')}<path d="M78 130H322" stroke="{p['l']}" stroke-width="2"/>{rows}{TX(200,354,20,ls[0],p['t'],e='font-style="italic"')}{TX(200,377,20,ls[1],p['t'],e='font-style="italic"')}
{tag(p,u,n)}{bottom(p,u,n,name,'Leader Unlocked',num)}</svg>{logo(p)}{stamp(num+'/250',384,537,True)}</div>'''
F=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/saira-condensed/{w}.css">' for w in(600,700,800))
def page(L,cols,f):
 open(f,'w').write('<!doctype html><meta charset=utf-8>'+F+STCSS+FOILF+f'<style>body{{margin:0;background:linear-gradient(#4b5257,#23272a);padding:28px;display:grid;grid-template-columns:repeat({cols},400px);gap:30px;width:max-content}}.cc{{position:relative;width:400px;height:560px;filter:drop-shadow(0 8px 12px #000a)}}.cc>*{{position:absolute}}.cc svg{{left:0;top:0;width:400px;height:560px}}</style>'+''.join(L))
X=idx();pe=[r for r in X if r[1] is PE];gw=[r for r in X if r[1] is GW];cb=[r for r in X if r[1]['code']=='CB']
page([front(*r) for r in pe]+[back(*r) for r in pe],4,'pe.html');page([front(*r) for r in gw],4,'gwf.html');page([back(*r) for r in gw],4,'gwb.html')

page([front(*r) for r in cb]+[back(*r) for r in cb],3,'cb.html')
