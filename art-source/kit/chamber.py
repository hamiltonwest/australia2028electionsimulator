import base64,math,sys
from stamp import *
U=lambda f:'data:image/'+('png' if f.endswith('png') else 'jpeg')+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
TX=lambda x,y,s,t,c='#1b2230',a='middle',f='Saira Condensed',w=600,e='':f'<text x="{x}" y="{y}" font-family="{f}" font-weight="{w}" font-size="{s}" fill="{c}" text-anchor="{a}" {e}>{t}</text>'
def star(x,y,r,n=7,k=.46):return 'M'+'L'.join(f'{x+(r if i%2==0 else r*k)*math.sin(math.pi*i/n):.2f} {y-(r if i%2==0 else r*k)*math.cos(math.pi*i/n):.2f}' for i in range(2*n))+'Z'
LG='/home/claude/australia2028electionsimulator/assets/img/logos/'
PT=dict(Labor=('m-alp.png','#c8202f',46,13.7),Liberal=(LG+'lnp.png','#1b4fa0',38,30.8),Nationals=('m-nat.png','#00673f',48,6.65))
PT['Nationals']=('m-nat2.png','#00673f',52,19)
CH=dict(red=dict(code='UH',set='Upper House',house='Senate',of=9,c='#b5202c',d='#6d0f18',k='#1a0b0d',leather='red'),green=dict(code='LH',set='Lower House',house='House',of=21,c='#1f7046',d='#0d3f26',k='#08130d',leather='green'))
R={'red':[('Penny Wong','Senate, SA','Since 2002','Foreign Minister','Labor','First Asian-born member of cabinet.','026'),
('Michaelia Cash','Senate, WA','Since 2008','Senate Opposition Leader','Liberal','Once hid behind a whiteboard.','118'),
('Stephen Conroy','Senate, Vic','1996–2016','Communications Minister','Labor','Father of the NBN.','093'),
('Bridget McKenzie','Senate, Vic','Since 2011','Nationals Senate Leader','Nationals','Quit cabinet over sports rorts.','154'),
('Matt Canavan','Senate, Qld','Since 2014','Nationals Leader','Nationals','From economist to coal’s best mate.','071'),
('Jane Hume','Senate, Vic','Since 2016','Deputy Liberal Leader','Liberal','From banking to the front bench.','202'),
('James Paterson','Senate, Vic','Since 2016','Shadow Defence','Liberal','Became a senator at 28.','028'),
('Perin Davey','Senate, NSW','2019–25','Deputy Nationals Leader','Nationals','Knows the Murray-Darling backwards.','187'),
('Jacinta Nampijinpa Price','Senate, NT','Since 2022','Shadow Skills and Training','Liberal','Face of the No campaign.','060')],
'green':[('Peter Costello','Higgins, Vic','1990–2009','Treasurer 1996–2007','Liberal','Twelve budgets. Never got the top job.','012'),
('Julie Bishop','Curtin, WA','1998–2019','Foreign Minister 2013–18','Liberal','Her red shoes are in a museum.','111'),
('Josh Frydenberg','Kooyong, Vic','2010–22','Treasurer 2018–22','Liberal','Back in black. Almost.','035'),
('Christopher Pyne','Sturt, SA','1993–2019','Leader of the House','Liberal','Called himself a fixer.','176'),
('Stephen Smith','Perth, WA','1993–2013','Foreign Minister','Labor','Went on to London as High Commissioner.','084'),
('David Littleproud','Maranoa, Qld','Since 2016','Former Nationals Leader','Nationals','Split the Coalition. Then came back.','140'),
('Darren Chester','Gippsland, Vic','Since 2008','Deputy Nationals Leader','Nationals','Won his seat at a by-election.','058'),
('Ed Husic','Chifley, NSW','Since 2010','Former Industry Minister','Labor','First Muslim elected to Parliament.','199'),
('Ted O’Brien','Fairfax, Qld','Since 2016','Shadow Foreign Minister','Liberal','The man behind the nuclear plan.','077'),
('Kevin Hogan','Page, NSW','Since 2013','Shadow Assistant Treasurer','Nationals','Moved to the crossbench in 2018.','213'),
('Dan Tehan','Wannon, Vic','Since 2010','Opposition Business Manager','Liberal','Holds Malcolm Fraser’s old seat.','046'),
('Alex Hawke','Mitchell, NSW','Since 2007','Liberal Backbencher','Liberal','Scott Morrison’s numbers man.','131'),
('Keith Pitt','Hinkler, Qld','2013–25','Resources Minister','Nationals','Next stop, the Vatican.','165'),
('Andrew Leigh','Fenner, ACT','Since 2010','Assistant Treasury Minister','Labor','Economics professor who runs marathons.','122'),
('Andrew Hastie','Canning, WA','Since 2015','Shadow Home Affairs','Liberal','From SAS captain to MP.','090'),
('Julian Leeser','Berowra, NSW','Since 2016','Shadow Education','Liberal','Quit the front bench over the Voice.','231'),
('Tim Wilson','Goldstein, Vic','2016–22, 2025 on','Shadow Treasurer','Liberal','Lost to a teal. Won it back.','016'),
('Zoe McKenzie','Flinders, Vic','Since 2022','Shadow Cabinet Secretary','Liberal','Took over from Greg Hunt.','148'),
('Pat Conaghan','Cowper, NSW','Since 2019','Nationals Backbencher','Nationals','Former cop and lawyer.','067'),
('Anne Webster','Mallee, Vic','Since 2019','Shadow Regional Health','Nationals','Started a charity for young mums.','244'),
('Sam Birrell','Nicholls, Vic','Since 2022','Nationals Member','Nationals','Agronomist before politics.','105')]}
from fontTools.ttLib import TTFont
import glob
_t=TTFont([x for x in glob.glob('node_modules/@fontsource/cinzel/files/cinzel-latin-700-normal.woff2')][0]);_c=_t.getBestCmap();wid=lambda s:sum(_t['hmtx'][_c[ord(q)]][0] for q in s if ord(q) in _c)/_t['head'].unitsPerEm
def defs(p,u):
 fl=''.join(f'<stop offset="{(i+o)/7:.3f}" stop-color="{c}"/>' for i in range(7) for o,c in((.02,'#8d8a94'),(.22,'#c9c7d0'),(.62,'#fbfafc'),(.90,'#d9d7df'),(.98,'#8d8a94')))
 return f'''<defs><linearGradient id="fl{u}">{fl}</linearGradient><linearGradient id="cy{u}"><stop offset="0" stop-color="#1c1826" stop-opacity=".62"/><stop offset=".22" stop-color="#1c1826" stop-opacity=".08"/><stop offset=".42" stop-color="#fff" stop-opacity=".30"/><stop offset=".68" stop-color="#1c1826" stop-opacity=".10"/><stop offset="1" stop-color="#1c1826" stop-opacity=".66"/></linearGradient>
<linearGradient id="mv{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#dddbe3"/><stop offset=".55" stop-color="#b3b0bc"/><stop offset=".8" stop-color="#efeef3"/><stop offset="1" stop-color="#a4a1ae"/></linearGradient>
<linearGradient id="pl{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfe"/><stop offset="1" stop-color="#d6d4dd"/></linearGradient>
<linearGradient id="gd{u}" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#b57a1b"/><stop offset=".25" stop-color="#fff0ba"/><stop offset=".5" stop-color="#d59d33"/><stop offset=".75" stop-color="#ffe9a6"/><stop offset="1" stop-color="#a86f16"/></linearGradient>
<radialGradient id="vg{u}" cx=".5" cy=".42" r=".75"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></radialGradient><radialGradient id="vo{u}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#cfcdd6"/><stop offset="1" stop-color="#8a8794"/></radialGradient>
<radialGradient id="em{u}" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient><filter id="mb{u}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".012 .045" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .34  0 0 0 0 .42  2.2 0 0 0 -1.02"/></filter><clipPath id="cc{u}"><rect width="400" height="560" rx="9"/></clipPath></defs>'''
def spiral(x,y,m):
 pts=[];
 for i in range(0,66):
  t=i/65*2.35*2*math.pi;r=12.2*math.exp(-.142*t);pts.append((x+m*r*math.cos(t-math.pi/2),y+r*math.sin(t-math.pi/2)))
 return 'M'+'L'.join(f'{a:.2f} {b:.2f}' for a,b in pts)
def column(x,u,m):
 # one marble column, 40 wide, from the beam to the plinth
 V=x+38 if m>0 else x+2
 return f'''<g><rect x="{x+2}" y="92" width="36" height="352" fill="url(#fl{u})"/><rect x="{x+2}" y="92" width="36" height="352" fill="url(#cy{u})"/><rect x="{x+2}" y="92" width="36" height="352" filter="url(#mb{u})" opacity=".35"/>
<path d="M{x+2} 96Q{x+20} 90 {x+38} 96V92H{x+2}Z" fill="#6f6c78" opacity=".5"/><rect x="{x-1}" y="64" width="42" height="7" fill="url(#mv{u})"/><path d="M{x} 71H{x+40}V84Q{x+20} 91 {x} 84Z" fill="url(#pl{u})"/>{''.join(f'<path d="M{x+6+i*7} 75a3 4.500 0 0 1 6 0V82a3 3.500 0 0 1 -6 0Z" fill="#b9b6c2"/><path d="M{x+7.4+i*7} 76a1.800 3 0 0 1 3.400 0V81a1.700 2 0 0 1 -3.400 0Z" fill="#fff"/>' for i in range(4))}
<circle cx="{V}" cy="83.500" r="13" fill="url(#vo{u})" stroke="#77747f" stroke-width=".7"/><path d="{spiral(V,83.5,m)}" fill="none" stroke="#77747f" stroke-width="1.500"/><circle cx="{V}" cy="83.500" r="2" fill="#fff" stroke="#77747f" stroke-width=".6"/>
<rect x="{x-1}" y="440" width="42" height="7" rx="3.500" fill="url(#mv{u})"/><rect x="{x+1}" y="447" width="38" height="5" fill="#a9a6b2"/><rect x="{x-3}" y="452" width="46" height="10" rx="5" fill="url(#mv{u})"/><rect x="{x-5}" y="462" width="50" height="9" fill="url(#pl{u})"/></g>'''.replace('.500','.5').replace('.800','.8').replace('.400','.4').replace('.700','.7')
def emblem(p,u,x,y,k=1):
 # the Parliament House flagpole on a roundel, with the chamber's name across it
 ban='M-54 7H54L47 20L54 33H-54L-47 20Z'
 # two tapered outer legs, two finer inner ones, a collar, the mast and a plain flag: all inside the circle
 leg=lambda m:f'M{m*17.5} 8C{m*11} 1 {m*5.6} -9 {m*3.4} -23H{m*1.1}C{m*2.6} -8 {m*7} 2 {m*12.8} 8Z'
 legs=leg(1)+leg(-1)+''.join(f'M{m*6.6} 8C{m*4} -1 {m*2.2} -11 {m*1.5} -23H{m*.3}C{m*.7} -11 {m*2} -1 {m*4.2} 8Z' for m in(1,-1))
 fl='M1 -48.5C6 -51.5 11 -45.5 18.5 -48.5V-36.5C11 -33.5 6 -39.5 1 -36.5Z'
 return f'''<g transform="translate({x} {y}) scale({k})"><g fill="#fff" stroke="#fff" stroke-width="7.5" stroke-linejoin="round" style="filter:drop-shadow(0 2px 3px #0009)"><circle cy="-22" r="35"/><path d="{ban}"/></g>
<circle cy="-22" r="35" fill="{p['k']}"/><circle cy="-22" r="32.5" fill="none" stroke="url(#gd{u})" stroke-width="1.6"/><circle cy="-22" r="30.5" fill="{p['c']}"/><circle cy="-22" r="30.5" fill="url(#em{u})"/>
<clipPath id="ec{u}"><circle cy="-22" r="30.5"/></clipPath><g clip-path="url(#ec{u})" fill="#fff"><path d="{legs}"/><rect x="-1.2" y="-49.5" width="2.4" height="27"/><circle cy="-50" r="1.9"/><rect x="-5.2" y="-25.4" width="10.4" height="3" rx="1.5"/><path d="{fl}"/></g>
<path d="{ban}" fill="{p['k']}" stroke="{p['k']}" stroke-width="2" stroke-linejoin="round"/><path d="M-49.5 9.8H49.5L43.4 20L49.5 30.2H-49.5L-43.4 20Z" fill="{p['c']}" stroke="url(#gd{u})" stroke-width="1.3"/>
{TX(0,26.6,18.5,p['house'],'#fff',f='Cinzel',w=800,e='letter-spacing=".6"')}</g>'''
def shell(p,u,inner):
 return f'''{defs(p,u)}<g clip-path="url(#cc{u})"><image href="{U('ch/leather-'+p['leather']+'.jpg')}" width="400" height="560"/><rect x="0" y="50" width="400" height="430" fill="url(#vg{u})"/>
<rect x="54.5" y="74.5" width="291" height="385" fill="none" stroke="{p['k']}" stroke-opacity=".55" stroke-width="3"/><rect x="58" y="78" width="284" height="378" fill="#fff"/><rect x="59.8" y="79.8" width="280.4" height="374.4" fill="none" stroke="url(#gd{u})" stroke-width="1.2"/>{inner}
{column(5,u,1)}{column(355,u,-1)}
<rect y="0" width="400" height="48" fill="{p['k']}"/><rect y="46.500" width="400" height="1.500" fill="url(#gd{u})"/><rect y="48" width="400" height="7" fill="url(#mv{u})"/><rect y="55" width="400" height="9.500" fill="url(#pl{u})"/><rect y="55" width="400" height="9.500" filter="url(#mb{u})" opacity=".4"/><rect y="64" width="400" height="1.200" fill="#77747f"/>
<rect y="471" width="400" height="5" fill="url(#mv{u})"/><rect y="476" width="400" height="37" fill="url(#pl{u})"/><rect y="476" width="400" height="37" filter="url(#mb{u})" opacity=".5"/><rect y="513" width="400" height="6" fill="url(#mv{u})"/><rect y="519" width="400" height="1.500" fill="{p['k']}" opacity=".6"/></g>'''.replace('.500','.5').replace('.200','.2')
def foot(p,u,n,name):
 L=len(name);fs=25 if L<16 else 22.5 if L<19 else 19;w=wid(name)*fs/2
 return f'''{TX(200,495+fs*.34,fs,name,p['k'],f='Cinzel',w=700)}<path d="{star(200-w-15,494.5,6.5)}{star(200+w+15,494.5,6.5)}" fill="{p['c']}"/>{TX(18,546,19,f"{p['code']}–{n:02d}",'#fff','start',w=700)}{TX(200,545,15.5,f"{n} of {p['of']}",'#fff',w=600)}'''
def title(p):return TX(258,33,25,p['set'],'#fff',f='Cinzel',w=700,e='letter-spacing=".8"')
slug=lambda s:s.lower().replace(' ','-').replace('’','')
def badge(party,x,y,r=31):
 f,c,w,h=PT[party];return f'<div style="left:{x-r}px;top:{y-r}px;width:{2*r}px;height:{2*r}px;border-radius:50%;background:#fff;box-shadow:0 2px 5px #0009,inset 0 0 0 2.5px {c}"></div><div style="left:{x-w/2}px;top:{y-h/2}px;width:{w}px;height:{h}px;background:{c};-webkit-mask:url({U(f)}) center/contain no-repeat"></div>'
def front(ch,n,r):
 p=CH[ch];u=f'f{ch[0]}{n}';im=f'<image href="{U(f"ch/{slug(r[0])}.jpg")}" x="62" y="82" width="276" height="370" preserveAspectRatio="none"/>'
 return f'<div class="cc"><svg viewBox="0 0 400 560">{shell(p,u,im)}{title(p)}{emblem(p,u,69,66,.92)}{foot(p,u,n,r[0])}</svg>{badge(r[4],322,431)}{stamp(r[-1]+"/250",386,540,True)}</div>'
def back(ch,n,r):
 p=CH[ch];u=f'b{ch[0]}{n}';name,seat,yrs,role,party,line,num=r
 inner=f'<image href="{U("ch/leather-"+p["leather"]+".jpg")}" x="62" y="82" width="276" height="386" preserveAspectRatio="xMidYMin slice" clip-path="url(#ib{u})"/><clipPath id="ib{u}"><rect x="62" y="82" width="276" height="370"/></clipPath><rect x="62" y="82" width="276" height="370" fill="{p["k"]}" opacity=".62"/>'
 g=f'url(#gd{u})';rows=''.join((f'<path d="M80 {198+i*37}H320" stroke="#e8c877" stroke-opacity=".35"/>' if i else '')+TX(80,222+i*37,16.5,a,'#ecd08c','start')+TX(320,222+i*37,19.5 if len(b)<26 else 18,b,'#fff','end') for i,(a,b) in enumerate((('Seat',seat),('In Parliament',yrs),('Role',role),('Party',party))))
 w=line.split('. ')
 if len(w)==2:ls=[w[0]+'.',w[1]]
 else:
  z=line.split();h=min(range(1,len(z)),key=lambda i:abs(len(' '.join(z[:i]))-len(' '.join(z[i:]))));ls=[' '.join(z[:h]),' '.join(z[h:])]
 return f'<div class="cc"><svg viewBox="0 0 400 560">{shell(p,u,inner)}{title(p).replace("258","200")}{emblem(p,u,200,152,.95)}{rows}{TX(200,382,20,ls[0],"#ffe3a0",e=chr(102)+"ont-style=\'italic\'")}{TX(200,405,20,ls[1],"#ffe3a0",e=chr(102)+"ont-style=\'italic\'")}{TX(200,437,14.5,"Leader Unlocked","#fff",e="opacity=\'.8\'")}{foot(p,u,n,name)}</svg>{stamp(num+"/250",386,540,True)}</div>'
F=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in('saira-condensed/600.css','saira-condensed/700.css','cinzel/700.css','cinzel/800.css'))
def page(L,cols,f):open(f,'w').write('<!doctype html><meta charset=utf-8>'+F+STCSS+FOILF+f'<style>body{{margin:0;background:linear-gradient(#5a4d52,#2c2629);padding:28px;display:grid;grid-template-columns:repeat({cols},400px);gap:30px;width:max-content}}.cc{{position:relative;width:400px;height:560px;filter:drop-shadow(0 8px 12px #000a)}}.cc>*{{position:absolute}}.cc>svg{{left:0;top:0;width:400px;height:560px}}</style>'+''.join(L))
if 'try' in sys.argv:page([front('red',1,R['red'][0]),front('red',9,R['red'][8]),front('green',9,R['green'][8]),front('green',12,R['green'][11]),back('red',1,R['red'][0]),back('red',9,R['red'][8]),back('green',9,R['green'][8]),back('green',12,R['green'][11])],4,'chtry.html')
else:
 page([front('red',i+1,r) for i,r in enumerate(R['red'])]+[back('red',i+1,r) for i,r in enumerate(R['red'])],3,'red.html')
 page([front('green',i+1,r) for i,r in enumerate(R['green'])],3,'gcf.html');page([back('green',i+1,r) for i,r in enumerate(R['green'])],3,'gcb.html')
