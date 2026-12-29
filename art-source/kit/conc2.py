from stamp import *
import base64
U=lambda f:'data:image/'+('png' if f.endswith('png') else 'jpeg')+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
RED=dict(c='#a4474c',d='#6d2c31',m='m-alp.png',w=52,h=15.6);BLU=dict(c='#4d6a90',d='#2d4260',m='m-lnp.png',w=42,h=34)
P=dict(
 latham=dict(p=RED,n=1,name='Mark Latham',yr='04',sn='018',seat='Werriwa, NSW',led='Dec 2003 to Jan 2005',t=[('2004','60 of 150','Lost')],by='John Howard',say='Won the handshake. Lost the election.',runs='One Nation',tr=[(0,'L-Plate Latham','A plan of cards costing 10 or more loses 5 reach.'),(0,'That Handshake','A hearing at your rival’s stop loses 8 reach.')]),
 shorten=dict(p=RED,n=2,name='Bill Shorten',yr='19',sn='144',seat='Maribyrnong, Vic',led='Oct 2013 to May 2019',t=[('2016','69 of 150','Lost'),('2019','68 of 151','Lost')],by='Turnbull, then Morrison',say='Led nearly every poll. Except one.',runs='Labor',tr=[(1,'AWU Organiser','Union Organisers gain 10 reach.'),(0,'The Unlosable Election','In the last week, plans lose 3 reach.')]),
 dutton=dict(p=BLU,n=3,name='Peter Dutton',yr='25',sn='076',seat='Dickson, Qld',led='May 2022 to May 2025',t=[('2025','43 of 150','Lost')],by='Anthony Albanese',say='Lost the election. And his seat.',runs='Liberal',tr=[(1,'Queensland Copper','Your rival’s stop gains 6 reach.'),(0,'Lost Dickson','A Marginal Area stop loses 5 reach.')]),
 ley=dict(p=BLU,n=4,name='Sussan Ley',yr='26',sn='203',seat='Farrer, NSW',led='May 2025 to Feb 2026',t=[('2026','17 votes to 34','Lost')],by='Angus Taylor',say='Nine months. Never got an election.',runs='Liberal',tr=[(1,'Outback Pilot','Volunteer Drivers gain 11 reach.'),(0,'Coalition Split','Under 45% Unity, plans lose 3 reach.')]))
X=lambda x,y,s,t,c='#1b1c1e',f='Michroma',a='start',e='':f'<text x="{x}" y="{y}" font-family="{f}" font-size="{s}" fill="{c}" text-anchor="{a}" {e}>{t}</text>'
WIN='M40 30H322Q370 30 370 78V490Q370 500 360 500H40Q30 500 30 490V40Q30 30 40 30Z'
OUT='M36 23H324Q377 23 377 76V496Q377 507 366 507H34Q23 507 23 496V36Q23 23 36 23Z'
def shell(k,img,u):
 p=P[k]['p'];d=P[k]
 return f'''<div class="wrap"><div class="cc"><svg viewBox="0 0 400 560"><defs><clipPath id="w{u}"><path d="{WIN}"/></clipPath><linearGradient id="s{u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4e4e2"/><stop offset=".5" stop-color="#a5a7a9"/><stop offset="1" stop-color="#d3d4d4"/></linearGradient><radialGradient id="a{u}" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#ebe9e3"/><stop offset="1" stop-color="#d6d2c6"/></radialGradient></defs>
<rect width="400" height="560" rx="7" fill="url(#a{u})"/><path d="{OUT}" fill="none" stroke="{p['c']}" stroke-width="2.6"/><image href="{U(img)}" x="30" y="30" width="340" height="470" preserveAspectRatio="none" clip-path="url(#w{u})"/><path d="{WIN}" fill="none" stroke="{p['c']}" stroke-width="1.6"/>'''
def foot(k,u,sub):
 d=P[k];p=d['p']
 return f'''<path d="M70 446H312L334 474H70Z" fill="#17181a"/><path d="M70 476H336L352 502H70Z" fill="#ebe9e3" stroke="{p['c']}" stroke-width="1.6"/><path d="M318 446H377V507H358L334 474Z" fill="#17181a"/>
{X(117,465.5,13.5,d['name'],'#f1efe9')}{X(117,494,11,sub)}
<circle cx="347" cy="474" r="21" fill="url(#s{u})" stroke="#0d0e0f" stroke-width="1.5"/>{X(346,480,14,'’'+d['yr'],'#3a3c3f',a='middle',e='font-weight="700"')}
<circle cx="66" cy="470" r="42" fill="#ebe9e3" stroke="{p['c']}" stroke-width="3"/><circle cx="66" cy="470" r="36" fill="none" stroke="{p['c']}" stroke-opacity=".45"/>
{X(24,540,15,f"CN–{d['n']:02d}",p['c'],e='stroke="'+p['c']+'" stroke-width=".5"')}{X(200,539,11,f"{d['n']} of 4",'#3a3c3f',a='middle')}</svg><div style="left:{66-p['w']/2}px;top:{470-p['h']/2}px;width:{p['w']}px;height:{p['h']}px;background:{p['d']};-webkit-mask:url({U(p['m'])}) center/contain no-repeat"></div>{stamp(d['sn']+'/250',384,534)}</div></div>'''
def front(k):return shell(k,f'dep/{k}-f.jpg','f'+k)+foot(k,'f'+k,'The Concession')
def back(k):
 d=P[k];p=d['p'];w='#e9e7e1';g='#a9abad';o=shell(k,f'dep/{k}-b.jpg','b'+k)
 o+=X(200,68,17,'The Concession',w,a='middle')+f'<path d="M50 82H350" stroke="{p["c"]}" stroke-width="2"/>'
 y=94;o+=f'<rect x="50" y="{y}" width="300" height="25" fill="{p["c"]}"/>'+X(62,y+17,10,'Year',w)+X(200,y+17,10,'Votes' if k=='ley' else 'Seats Won',w,a='middle')+X(338,y+17,10,'Result',w,a='end')
 for i,(a,b,c) in enumerate(d['t']):
  yy=y+25+i*28;o+=f'<rect x="50" y="{yy}" width="300" height="28" fill="#e9e7e1" fill-opacity="{.15 if i%2==0 else .07}"/>'+X(62,yy+19,12,a,w)+X(200,yy+19,12,b,w,a='middle')+X(338,yy+19,12,c,w,a='end')
 e=y+25+28*len(d['t'])+32;st=31 if len(d['t'])==1 else 27
 for i,(a,b) in enumerate((('Lost To',d['by']),('Leader',d['led']),('Seat',d['seat']),('In Game',d['runs']))):o+=X(50,e+i*st,11,a,g)+X(350,e+i*st,11,b,w,a='end')+(f'<path d="M50 {e+i*st+10}H350" stroke="#e9e7e1" stroke-opacity=".16"/>' if i<3 else '')
 for i,t in enumerate(d['say'].split('. ')):o+=X(200,351+i*28,18,t.rstrip('.')+'.',w,'Special Elite','middle')
 h=foot(k,'b'+k,'Leader Unlocked')
 if False:h=h[:h.index('<div style')]+f'<div style="left:36px;top:455.7px;width:60px;height:28.6px;background:#b3602c;-webkit-mask:url({U("/home/claude/australia2028electionsimulator/assets/img/logos/onp.png")}) center/contain no-repeat"></div></div></div>'
 return o+h
CSS='<!doctype html><meta charset=utf-8>'+STCSS+FOILF+'<link rel=stylesheet href="node_modules/@fontsource/michroma/index.css"><link rel=stylesheet href="node_modules/@fontsource/special-elite/index.css"><link rel=stylesheet href="node_modules/@fontsource/barlow-condensed/500.css"><style>text[font-family="Barlow Condensed"]{font-weight:500}body{margin:0;background:linear-gradient(#6f7478,#3d4043);padding:16px;width:1758px;display:flex;height:608px}.wrap{padding:16px 18px 24px}.cc{position:relative;width:400px;height:560px;filter:drop-shadow(0 8px 12px #0009)}.cc>*{position:absolute}.cc svg{left:0;top:0;width:400px;height:560px}</style>'
open('c2f.html','w').write(CSS+''.join(front(k) for k in P));open('c2b.html','w').write(CSS+''.join(back(k) for k in P))
