import base64,json
U=lambda f:'data:image/'+('png' if f.endswith('png') else 'jpeg')+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
POP=json.load(open('pop/pop.json'));LG='/home/claude/australia2028electionsimulator/assets/img/logos/'
PE=dict(code='PE',set='Please Explain',of=4,c='#ec7519',l='#ff9b43',d='#b24a0c',t='#ffb574',x='#6e2a05',logo=LG+'onp.png',lw=34,lh=16.2)
GW=dict(code='GW',set='Green Wave',of=12,c='#148a43',l='#2fb365',d='#0b602d',t='#8ce8ae',x='#053b1b',logo=LG+'grn.png',lw=34,lh=34)
R=[ # name, file, place, in parliament, role, before, line, print number
(PE,'Pauline Hanson','Senate, Qld','1996–98, 2016 on','One Nation Leader','Fish and chip shop owner','Two words made her famous.','007'),
(PE,'Barnaby Joyce','New England, NSW','Since 2005','Former Deputy PM','Accountant','Deputy PM twice. One Nation next.','112'),
(PE,'Malcolm Roberts','Senate, Qld','2016–17, 2019 on','One Nation Senator','Mining engineer','First elected on 77 personal votes.','077'),
(PE,'Cory Bernardi','Senate, SA','2006–20','Former Liberal Senator','Rower and businessman','Started a party. Closed it in 2019.','201'),
(GW,'Christine Milne','Senate, Tas','2005–15','Greens Leader 2012–15','Teacher','Took over when Bob Brown left.','034'),
(GW,'Richard Di Natale','Senate, Vic','2011–20','Greens Leader 2015–20','GP','The doctor will hear you now.','165'),
(GW,'Adam Bandt','Melbourne, Vic','2010–25','Greens Leader 2020–25','Industrial lawyer','Held Melbourne for 15 years.','050'),
(GW,'Larissa Waters','Senate, Qld','2011–17, 2018 on','Greens Leader','Environmental lawyer','Breastfed her baby in the Senate.','018'),
(GW,'Sarah Hanson-Young','Senate, SA','Since 2008','Manager of Business','Campaigner','Won her Senate seat at 25.','125'),
(GW,'Nick McKim','Senate, Tas','Since 2015','Economic Spokesperson','Wilderness guide','Took on Coles and Woolworths.','210'),
(GW,'Mehreen Faruqi','Senate, NSW','Since 2018','Deputy Greens Leader','Environmental engineer','First Muslim woman in the Senate.','088'),
(GW,'David Shoebridge','Senate, NSW','Since 2022','Justice Spokesperson','Barrister','Twelve years in NSW Parliament first.','143'),
(GW,'Penny Allman-Payne','Senate, Qld','Since 2022','Education Spokesperson','Teacher','Queensland’s second Greens senator.','096'),
(GW,'Elizabeth Watson-Brown','Ryan, Qld','Since 2022','Member for Ryan','Architect','Took Ryan off the Liberals.','179'),
(GW,'Steph Hodgins-May','Senate, Vic','Since 2024','Senator for Victoria','Lawyer','Took over from Janet Rice.','222'),
(GW,'Max Chandler-Mather','Griffith, Qld','2022–25','Housing Spokesperson','Union organiser','Beat Labor. Then Labor beat him.','061')]
DK='#14181b'
WIN='M70 84H330L356 112V196L326 268V372L352 432V454L340 466H60L48 454V432L74 372V268L44 196V112Z'
TX=lambda x,y,s,t,c='#fff',a='middle',f='Saira Condensed',w=700,e='':f'<text x="{x}" y="{y}" font-family="{f}" font-weight="{w}" font-size="{s}" fill="{c}" text-anchor="{a}" {e}>{t}</text>'
def body(p,u):
 w1,w2=p['set'].upper().split()
 emb=''.join(f'<g transform="translate({x} {y})" font-family="Saira Condensed" font-weight="800" font-size="{14.5 if p["code"]=="PE" else 17}" text-anchor="{a}" opacity=".38"><text y="1.2" fill="{p["l"]}">{w1}</text><text fill="{p["x"]}">{w1}</text><text y="17.2" fill="{p["l"]}">{w2}</text><text y="16" fill="{p["x"]}">{w2}</text></g>' for x,y,a in ((9,302,'start'),(391,302,'end')))
 return f'''<defs><linearGradient id="g{u}" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="{p['l']}"/><stop offset=".45" stop-color="{p['c']}"/><stop offset="1" stop-color="{p['d']}"/></linearGradient>
<linearGradient id="v{u}" gradientUnits="userSpaceOnUse" x1="40" y1="80" x2="360" y2="470"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#c3c9cd"/><stop offset=".45" stop-color="#fff"/><stop offset=".68" stop-color="#9aa3a9"/><stop offset="1" stop-color="#f4f6f7"/></linearGradient>
<linearGradient id="h{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9c0c5"/></linearGradient>
<linearGradient id="f{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p['d']}" stop-opacity="0"/><stop offset=".8" stop-color="{p['d']}"/></linearGradient>
<filter id="n{u}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.36"/></filter>
<clipPath id="w{u}"><path d="{WIN}"/></clipPath><clipPath id="k{u}"><rect width="400" height="560" rx="16"/></clipPath></defs>
<g clip-path="url(#k{u})"><rect width="400" height="560" fill="url(#g{u})"/>
<path d="M112 0H288L268 62H132Z" fill="{p['d']}" opacity=".75"/><path d="M0 0H112L132 62L70 84L44 112V160L0 128Z" fill="{p['l']}" opacity=".25"/><path d="M400 128L356 160V112L330 84L268 62L288 0H400Z" fill="{p['x']}" opacity=".22"/>
<path d="M0 214L44 196L74 268V280L0 252Z" fill="{p['x']}" opacity=".30"/><path d="M400 214L356 196L326 268V280L400 252Z" fill="{p['x']}" opacity=".30"/><path d="M0 252L74 280V360L0 388Z" fill="{p['l']}" opacity=".20"/><path d="M400 252L326 280V360L400 388Z" fill="{p['l']}" opacity=".12"/>
<path d="M0 388L74 360V372L48 432V454L60 466L0 500Z" fill="{p['x']}" opacity=".34"/><path d="M400 388L326 360V372L352 432V454L340 466L400 500Z" fill="{p['x']}" opacity=".34"/>
<path d="M0 224L40 208M0 234L42 218M400 224L360 208M400 234L358 218M0 404L66 378M0 414L62 389M400 404L334 378M400 414L338 389" stroke="{p['l']}" stroke-opacity=".55" stroke-width="1.6"/>{emb}
<rect width="400" height="560" filter="url(#n{u})" opacity=".32"/></g>'''
def frame(p,u):
 return f'''<path d="{WIN}" fill="none" stroke="{p['x']}" stroke-width="20" stroke-linejoin="miter" opacity=".55"/><path d="{WIN}" fill="none" stroke="{p['c']}" stroke-width="15"/><path d="{WIN}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="16.5" style="mix-blend-mode:soft-light"/><path d="{WIN}" fill="none" stroke="{DK}" stroke-width="9.5"/><path d="{WIN}" fill="none" stroke="url(#v{u})" stroke-width="7"/><path d="{WIN}" fill="none" stroke="{DK}" stroke-opacity=".7" stroke-width="1" transform="translate(200 275) scale(.976 .981) translate(-200 -275)"/>'''
def bottom(p,u,n,name,sub,num):
 L=len(name);fs=27 if L<17 else 24 if L<19 else 21.5
 return f'''<path d="M24 447L40 440V490L24 482ZM376 447L360 440V490L376 482Z" fill="url(#h{u})" stroke="{DK}" stroke-width="1.6"/>
<path d="M78 484H322L306 514H94Z" fill="url(#h{u})" stroke="{DK}" stroke-width="2"/><path d="M36 446H364L350 488H50Z" fill="{p['x']}" stroke="{DK}" stroke-width="2.4"/><path d="M41.5 449.5H358.5L346.5 484.5H53.5Z" fill="{p['d']}" stroke="url(#h{u})" stroke-width="1.6"/>
{TX(200,467+fs*.35,fs,name,e='letter-spacing=".4"')}{TX(200,505.5,16.5,sub,p['x'])}
<path d="M200 398L224 411V437L200 450L176 437V411Z" fill="url(#h{u})" stroke="{DK}" stroke-width="2"/><path d="M200 403.5L219.5 414V434L200 444.5L180.5 434V414Z" fill="{p['d']}"/>
{TX(24,542,17,f"{n} of {p['of']}",a='start')}{TX(376,542,17,num+'/250',a='end')}'''
def tag(p,u,n):
 return f'''<path d="M38 44L46 32H104L112 44L104 56H46Z" fill="{DK}"/><path d="M41 44L48 34.5H102L109 44L102 53.5H48Z" fill="url(#h{u})"/><path d="M45 44L50 37H100L105 44L100 51H50Z" fill="{p['x']}"/>{TX(75,49.2,14.5,f"{p['code']}–{n:02d}",e='letter-spacing=".5"')}'''
def logo(p):return f'<i style="left:{200-p["lw"]/2}px;top:{424-p["lh"]/2}px;width:{p["lw"]}px;height:{p["lh"]}px;background:#fff;-webkit-mask:url({U(p["logo"])}) center/contain no-repeat"></i>'
def idx():
 c={};o=[]
 for r in R:c[r[0]['code']]=c.get(r[0]['code'],0)+1;o.append((c[r[0]['code']],)+r)
 return o
def front(n,p,name,*r):
 k=name.lower().replace(' ','-');u='f'+p['code']+str(n);pop=POP[k];fg=U(f'pop/{k}-fg.png');im=f'<image href="{fg}" width="400" height="560"/>'
 over='' if pop else 'clip-path="url(#o%s)"'%u
 return f'''<div class="cc"><svg viewBox="0 0 400 560">{body(p,u)}<defs><linearGradient id="q{u}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{312 if name[:4]=='Chri' else 344}" y2="{384 if name[:4]=='Chri' else 402}"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#8c8c8c"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m{u}" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="560"><rect width="400" height="560" fill="url(#q{u})"/></mask><clipPath id="o{u}"><path d="M0 0H400V214H349L326 268V372L352 432V454H48V432L74 372V268L51 214H0Z"/></clipPath></defs>
<g clip-path="url(#w{u})"><image href="{U(f'pop/{k}-bg.jpg')}" x="40" y="80" width="320" height="390" preserveAspectRatio="xMidYMid slice"/><rect x="40" y="80" width="320" height="390" fill="{p['x']}" opacity=".20"/><rect x="40" y="330" width="320" height="140" fill="url(#f{u})"/></g>{frame(p,u)}
<g clip-path="url(#k{u})" mask="url(#m{u})"><g {over}><g style="filter:drop-shadow(0 0 1.1px #fff) drop-shadow(0 0 1.1px #fff) drop-shadow(0 3px 5px #0009)">{im}</g></g></g>{tag(p,u,n)}{bottom(p,u,n,name,p['set'],r[-1])}</svg>{logo(p)}</div>'''
def back(n,p,name,place,yrs,role,was,line,num):
 k=name.lower().replace(' ','-');u='b'+p['code']+str(n);rows=''
 for i,(a,b) in enumerate((('Seat',place),('In Parliament',yrs),('Role',role),('Before Politics',was))):
  y=176+i*37;rows+=TX(88,y-6,14,a,p['t'],'start',w=600)+TX(88,y+11,19,b,a='start',w=600)
 w=line.split('. ');
 if len(w)==2:ls=[w[0]+'.',w[1]]
 else:
  z=line.split();h=min(range(1,len(z)),key=lambda i:abs(len(' '.join(z[:i]))-len(' '.join(z[i:]))));ls=[' '.join(z[:h]),' '.join(z[h:])]
 return f'''<div class="cc"><svg viewBox="0 0 400 560">{body(p,u)}<g clip-path="url(#w{u})"><image href="{U(f'pop/{k}-bg.jpg')}" x="40" y="80" width="320" height="390" preserveAspectRatio="xMidYMid slice"/><rect x="40" y="80" width="320" height="390" fill="{p['x']}" opacity=".84"/><rect x="40" y="330" width="320" height="140" fill="url(#f{u})"/></g>{frame(p,u)}
{TX(200,122,25,p['set'],e='letter-spacing=".5"')}<path d="M88 134H312" stroke="{p['l']}" stroke-width="2"/>{rows}{TX(200,342,19,ls[0],p['t'],e='font-style="italic"')}{TX(200,364,19,ls[1],p['t'],e='font-style="italic"')}
{tag(p,u,n)}{bottom(p,u,n,name,'Leader Unlocked',num)}</svg>{logo(p)}</div>'''
F=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/saira-condensed/{w}.css">' for w in(600,700,800))
def page(L,cols,f):
 open(f,'w').write('<!doctype html><meta charset=utf-8>'+F+f'<style>body{{margin:0;background:linear-gradient(#4b5257,#23272a);padding:28px;display:grid;grid-template-columns:repeat({cols},400px);gap:30px;width:max-content}}.cc{{position:relative;width:400px;height:560px;filter:drop-shadow(0 8px 12px #000a)}}.cc>*{{position:absolute}}.cc svg{{left:0;top:0;width:400px;height:560px}}</style>'+''.join(L))
X=idx();pe=[r for r in X if r[1] is PE];gw=[r for r in X if r[1] is GW]
page([front(*r) for r in pe]+[back(*r) for r in pe],4,'pe.html');page([front(*r) for r in gw],4,'gwf.html');page([back(*r) for r in gw],4,'gwb.html')
