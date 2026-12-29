import base64,math
src=open('final.py').read()
exec(src[:src.index("open('final.html'")])
uri=lambda f:'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in ['cinzel-decorative/700.css','limelight/index.css','playball/index.css','gloock/index.css','graduate/index.css','berkshire-swash/index.css'])
CSS+=f'''<style>body{{width:1500px;padding:20px;gap:0 10px}}.wm{{position:absolute;-webkit-mask:url({uri('l2.png')}) center/100% 100%}}.st{{position:absolute;background:url({uri('l4.png')}) center/contain no-repeat}}</style>'''
# wordmark box is 329x120 with the word inside 13%..89% across, 19%..81% down
wm=lambda cx,cy,w,c,x='':f'<div class="wm" style="left:{cx-w/2}px;top:{cy-w*.182:.1f}px;width:{w}px;height:{w*.365:.1f}px;background:{c};{x}"></div>'
st=lambda cx,cy,w,x='':f'<div class="st" style="left:{cx-w/2}px;top:{cy-w/2}px;width:{w}px;height:{w}px;{x}"></div>'
t=lambda x,y,w,s,size,font,color,al='center',x2='':f'<div style="left:{x}px;top:{y}px;width:{w}px;text-align:{al};font:{size}px/1.15 {font};color:{color};white-space:nowrap;{x2}">{s}</div>'
SS="'Source Sans 3'"
CD="'Cinzel Decorative'";LL='Limelight';PB='Playball';GL='Gloock';GR='Graduate';BS="'Berkshire Swash'"
rule=lambda a,b,y,w=1.6:f'<rect x="{a}" y="{y}" width="{b-a}" height="{w}" fill="#c79a45"/>'
svg=lambda s,x='':f'<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px;{x}">{s}</svg>'
sh='filter:drop-shadow(0 2px 3px #0005)'
M={}
M[1]=(CD,'700 ',svg(rule(0,152,300,1.4)+rule(248,400,300,1.4)+'<circle cx="200" cy="281" r="47" fill="url(#gold)"/><circle cx="200" cy="281" r="43" fill="#191512"/><circle cx="200" cy="281" r="40" fill="url(#gold)"/><circle cx="200" cy="281" r="37.5" fill="#a81322"/>'+''.join(f'<path d="M200 238V242" stroke="#f3dc9a" stroke-width="1.6" transform="rotate({i*10} 200 281)"/>' for i in range(36)),sh)+st(200,281,68)+t(14,264,134,'Dual',27,'700 '.strip()and CD,'#231c14','right','font-weight:700')+t(254,267,134,'Signature',20,CD,'#231c14','left','font-weight:700')+t(14,304,134,'Labor',14.5,SS,'#5d4d36','right','font-weight:600')+t(255,304,140,'Facsimile',14.5,SS,'#5d4d36','left','font-weight:600'))
fan=''.join(f'<path d="M200 330 L{200+190*math.sin(a):.1f} {330-190*math.cos(a):.1f}" stroke="#c79a45" stroke-opacity=".34" stroke-width="1"/>' for a in [math.radians(-80+i*8) for i in range(21)])
M[2]=(LL,'',svg('<clipPath id="dc"><path d="M52 262H84V248H128V236H272V248H316V262H348V314H316V324H84V314H52Z"/></clipPath>'+rule(0,52,288)+rule(348,400,288)+'<path d="M52 262H84V248H128V236H272V248H316V262H348V314H316V324H84V314H52Z" fill="#14110f"/><g clip-path="url(#dc)">'+fan+'<rect x="84" y="268" width="232" height="34" fill="#14110f"/></g><path d="M52 262H84V248H128V236H272V248H316V262H348V314H316V324H84V314H52Z" fill="none" stroke="url(#gold)" stroke-width="2.6"/><rect x="158" y="230" width="84" height="30" fill="#a81322" stroke="url(#gold)" stroke-width="2"/>',sh)+wm(200,245,72,'#fff')+t(52,268,296,'Dual Signature',27,LL,'#f6dd97')+t(52,303,296,'Facsimile',14.5,SS,'#f4e6c4','center','font-weight:600'))
M[3]=(PB,'',svg('<path d="M18 270 60 262V312L18 320 32 295Z M382 270 340 262V312L382 320 368 295Z" fill="#6f0a15" stroke="url(#gold)" stroke-width="1.6"/><path d="M60 312 74 303V262H60ZM340 312 326 303V262H340Z" fill="#3f050c"/><path d="M60 254Q200 240 340 254V303Q200 289 60 303Z" fill="#a81322"/><path d="M60 254Q200 240 340 254M60 303Q200 289 340 303" fill="none" stroke="url(#gold)" stroke-width="2.6"/><path d="M60 259Q200 245 340 259M60 298Q200 284 340 298" fill="none" stroke="#f3dc9a" stroke-opacity=".6" stroke-width=".8"/>',sh)+t(60,250,280,'Dual Signature',32,PB,'#fff','center','text-shadow:0 1px 2px #3a030a')+wm(158,315,70,'#a81322')+t(202,306,90,'Facsimile',14.5,SS,'#4b3f2f','left','font-weight:600'))
pts=[];import random;random.seed(5);ph=[random.random()*6.3 for _ in range(5)]
for i in range(120):
 a=i/120*2*math.pi;r=52+1.8*math.sin(3*a+ph[0])+1.4*math.sin(5*a+ph[1])+1*math.sin(8*a+ph[2]);pts.append(f'{200+r*math.cos(a):.1f} {281+r*math.sin(a):.1f}')
M[4]=(GL,'',svg('<filter id="wax" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/><feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.05" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting><feSpecularLighting in="b" surfaceScale="5" specularConstant=".55" specularExponent="22" lighting-color="#ffd9c8" result="s"><feDistantLight azimuth="235" elevation="48"/></feSpecularLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.1" k2=".1" result="c"/><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feMerge><feMergeNode in="c"/><feMergeNode in="s2"/></feMerge><feComposite in2="SourceAlpha" operator="in"/></filter>'+rule(0,140,281)+rule(260,400,281)+'<g style="filter:drop-shadow(0 3px 4px #0006)"><path d="M'+'L'.join(pts)+'Z" fill="#b01424" filter="url(#wax)"/></g><circle cx="200" cy="281" r="43" fill="#8f0f1c" stroke="#5e0711" stroke-width="1.4"/><circle cx="200" cy="281.8" r="43" fill="none" stroke="#e0606a" stroke-opacity=".5" stroke-width="1"/><path id="ar" d="M170.900 297A33 33 0 1 1 229.100 297" fill="none"/><path id="ab" d="M161 285A39 39 0 0 0 239 285" fill="none"/><g font-family="Gloock" font-size="15.5" fill="#ffe3b8" text-anchor="middle" letter-spacing=".5"><text><textPath href="#ar" startOffset="50%">Dual Signature</textPath></text><text font-size="14"><textPath href="#ab" startOffset="50%">Facsimile</textPath></text></g>'.replace('.500','.5'))+wm(200,283,62,'#ffe9cf'))
M[5]=(GR,'',svg('<linearGradient id="br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b78d3f"/><stop offset=".3" stop-color="#f1dc9d"/><stop offset=".55" stop-color="#cda456"/><stop offset=".8" stop-color="#f4e2a9"/><stop offset="1" stop-color="#a87c30"/></linearGradient><filter id="bru"><feTurbulence type="fractalNoise" baseFrequency=".008 .7" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .05 0 0 0 .5 -.13"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter><rect x="40" y="246" width="320" height="72" rx="5" fill="url(#br)" filter="url(#bru)"/><rect x="40.800" y="246.800" width="318.400" height="70.400" rx="4.500" fill="none" stroke="#fff3c4" stroke-width="1.200"/><rect x="46" y="252" width="308" height="60" rx="2" fill="none" stroke="#6b4a14" stroke-width="1"/>'.replace('00"','"')+''.join(f'<circle cx="{x}" cy="{y}" r="3.600" fill="#8a672a" stroke="#fbe9b4" stroke-width=".8"/><path d="M{x-2.2} {y-1.2}L{x+2.2} {y+1.2}" stroke="#3d2a0a" stroke-width="1"/>' for x in (54,346) for y in (260,304))+'<rect x="66" y="264" width="82" height="36" rx="3" fill="#a81322" stroke="#5e0711"/>','filter:drop-shadow(0 3px 3px #0006)')+wm(107,282,78,'#fff')+t(156,261,190,'Dual Signature',20,GR,'#2a1b06','center','text-shadow:0 1px 0 #fff0b8;letter-spacing:-.3px')+t(156,286,190,'Facsimile',15,SS,'#2a1b06','center','font-weight:700'))
M[6]=(BS,'',svg(rule(34,112,317,1.4)+rule(288,366,317,1.4))+t(0,248,400,'Dual Signature',45,BS,'#9c1220','center','text-shadow:0 .8px 0 #f3dc9a,0 1.6px 1.5px #0003')+wm(158,317,82,'#9c1220')+t(206,308,82,'Facsimile',14.5,SS,'#4b3f2f','left','font-weight:600'))
i=F.index(plate(246,'Dual Signature','Facsimile'));P=plate(246,'Dual Signature','Facsimile')
M[4]=(GL,'','<div class="a" style="inset:0;transform:translateY(-6px)">'+M[4][2]+'</div>')
NS={1:(23,0),2:(23.5,0),3:(32,0),4:(28,0),5:(21,0),6:(29,0)}
def front(k):
 fo,wt,m=M[k];s=NS[k][0]
 h=F.replace(P,m)
 for n in ('Kevin Rudd','Julia Gillard'):h=h.replace(f'<div class="f" style="font-size:26px;line-height:29px">{n}',f'<div style="font-family:{fo.replace(chr(34),"")};font-weight:{700 if k==1 else 400};font-size:{s}px;line-height:29px">{n}')
 return h
# ---- backs
base=lambda bands:f'<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{shade}<rect width="400" height="560" fill="#f7f1e4" filter="url(#mi)"/><rect width="400" height="560" fill="#f7f1e4" opacity=".5"/>{bands}</svg>{frame(6,12,1.8)}'
W='#fff';Y='#ffe9b0';D='#231c14';RD='#9c1220';MU='#5d4d36'
chip=lambda x,y,w,im,n,fo,sz=17:f'<div style="left:{x}px;top:{y}px;width:{w}px;height:54px;border-radius:9px;background:#191512;box-shadow:0 0 0 1.5px #c79a45"><div class="a" style="left:5px;top:5px;width:44px;height:44px;border-radius:6px;overflow:hidden;background:#54443a">{im}</div><div class="a" style="left:58px;top:7px;color:#fff;font:{sz}px/20px {fo};white-space:nowrap">{n}</div><div class="a" style="left:58px;top:28px;font-size:14.5px;font-weight:600;color:#f4e6c4;line-height:18px;white-space:nowrap">Labor leader</div></div>'
rc=R.format('width:74px;left:-13px;top:0');gc=G.format('width:84px;left:-19px;top:1px')
circ=lambda who,cx,cy,d,dim='':f'<div style="left:{cx-d/2}px;top:{cy-d/2}px;width:{d}px;height:{d}px;border-radius:50%;overflow:hidden;background:#54443a;box-shadow:0 0 0 2.5px #d9b45f,0 2px 5px #0005;{dim}">'+(R.format(f'width:{d*1.55}px;left:{-d*.23}px;top:0') if who=='r' else G.format(f'width:{d*1.87}px;left:{-d*.42}px;top:{d*.015}px'))+'</div>'
foot=lambda y=526,c=Y:t(22,y,170,'Vault Legends',14.5,SS,c,'left','font-weight:600')+t(208,y,170,'1 in 160 packs',14.5,SS,c,'right','font-weight:600')
B={}
# 1 mirrors the front
def vr(y,l,d,r,win,fo):return t(28,y,70,l,29,fo,RD if win=='r' else '#7a6d58','left')+t(100,y+8,200,d,15,SS,D,'center','font-weight:700')+t(302,y,70,r,29,fo,RD if win=='g' else '#7a6d58','right')
B['A']=(base(band('M0 0H400V84C330 88 272 96 217 132S110 172 0 174Z')+band('M400 560H0V476C96 474 160 462 214 432S330 390 400 386Z')+'<ellipse cx="300" cy="44" rx="150" ry="52" fill="url(#dk)"/><ellipse cx="110" cy="522" rx="150" ry="46" fill="url(#dk)"/><path d="M0 174C110 172 162 168 217 132S330 88 400 84M0 476C96 474 160 462 214 432S330 390 400 386" fill="none" stroke="url(#gold)" stroke-width="3.5"/>')
 +f'''<div style="left:0;top:0;width:290px;height:200px;clip-path:path('M0 0H290V92C262 104 240 116 217 132C162 168 110 172 0 174Z')">{R.format('width:216px;left:-42px;top:0')}</div><div style="right:0;bottom:0;width:240px;height:194px;overflow:hidden;border-radius:0 0 17px 0">{G.format('width:258px;left:14px;top:2px')}</div>'''
 +t(150,18,230,'1,017 Days as PM',22.5,BS,W,'right')+t(150,49,230,'Unlocks Kevin ’07',15,SS,Y,'right','font-weight:700')
 +t(22,495,230,'1,099 Days as PM',22.5,BS,W,'left')+t(22,525,230,'Unlocks Julia ’10',15,SS,Y,'left','font-weight:700')
 +wm(338,122,84,RD)+t(28,186,344,'Three Turns at the Top',23,BS,RD)
 +t(28,222,344,'24 June 2010',15,SS,D,'center','font-weight:700')+t(28,241,344,'Rudd stands aside for Gillard',15,SS,MU)
 +svg('<path d="M28 271H372M28 318H372" stroke="#d8c6a0"/>')+vr(277,'31','27 February 2012','71','g',BS)+vr(324,'57','26 June 2013','45','r',BS)
 +t(28,372,230,'Printed signatures',14.5,SS,MU,'left')+t(28,391,230,'1 in 160 packs',14.5,SS,MU,'left'))
# 2 timeline
node=lambda y,who,big,date,l1:circ(who,200,y,66)+(t(20,y-30,136,big,25,CD,RD,'right','font-weight:700')+t(20,y+1,136,l1,15,SS,MU,'right')+t(244,y-11,140,date,15,SS,D,'left','font-weight:700') if who=='r' else t(244,y-30,140,big,25,CD,RD,'left','font-weight:700')+t(244,y+1,140,l1,15,SS,MU,'left')+t(20,y-11,136,date,15,SS,D,'right','font-weight:700'))
B['B']=(base(band('M0 0H400V78H0Z')+band('M0 440H400V560H0Z')+'<rect y="440" width="400" height="120" fill="#5c0610" opacity=".45"/><ellipse cx="200" cy="38" rx="190" ry="50" fill="url(#dk)"/><path d="M0 78H400M0 440H400" stroke="url(#gold)" stroke-width="3.5"/><rect x="198" y="80" width="4" height="358" fill="#c79a45"/>')
 +t(0,14,400,'Rudd &amp; Gillard',27,CD,W,'center','font-weight:700')+t(0,47,400,'Who Was on Top, and When',15,SS,Y,'center','font-weight:700')
 +node(127,'r','Rudd','November 2007','Wins the election')+node(213,'g','Gillard','June 2010','Rudd stands aside')+node(299,'g','71 to 31','February 2012','Gillard holds on')+node(385,'r','57 to 45','June 2013','Rudd returns')
 +chip(22,458,170,rc,'Kevin ’07',GL)+chip(208,458,170,gc,'Julia ’10',GL)+foot())
# 3 tally board
def board(y,date,l,r,win):
 c=lambda w:'#ffdf8e' if w else '#b9ab8d'
 return svg(f'<rect x="22" y="{y}" width="356" height="98" fill="#14110f" stroke="url(#gold)" stroke-width="2"/><path d="M200 {y+34}V{y+88}" stroke="#c79a45"/>')+t(22,y+9,356,date,15,SS,'#f4e6c4','center','font-weight:700')+t(34,y+26,150,l,54,LL,c(win=='r'))+t(216,y+26,150,r,54,LL,c(win=='g'))
B['C']=(base(band('M0 0H400V560H0Z')+'<rect width="400" height="560" fill="#5c0610" opacity=".5"/>')
 +circ('r',62,60,74)+circ('g',338,60,74)+wm(200,40,104,W)+t(100,63,200,'The Tally',25,LL,'#f6dd97')+t(22,106,178,'Rudd',21,LL,W)+t(200,106,178,'Gillard',21,LL,W)
 +board(136,'27 February 2012','31','71','g')+board(246,'26 June 2013','57','45','r')
 +t(22,356,120,'1,017',29,LL,'#ffdf8e')+t(130,363,140,'Days as PM',16,SS,W,'center','font-weight:700')+t(258,356,120,'1,099',29,LL,'#ffdf8e')
 +svg('<rect x="22" y="401" width="356" height="1.6" fill="#c79a45"/>')+t(0,411,400,'Unlocks Two Hidden Leaders',18,LL,'#f6dd97')
 +chip(22,446,170,rc,'Kevin ’07',LL,15.5)+chip(208,446,170,gc,'Julia ’10',LL,15.5)+foot(520))
# 4 signed record on paper, with the seal
seal=lambda cx,cy,k:f'<div style="left:{cx-200*k}px;top:{cy-281*k}px;width:400px;height:560px;transform:scale({k});transform-origin:0 0">{M[4][2].replace(rule(0,140,281),"").replace(rule(260,400,281),"")}</div>'
line=lambda y,a,b:t(48,y,304,a,15,SS,MU,'left','font-weight:700')+t(48,y+19,304,b,19,GL,D,'left')
B['D']=(base(band('M0 0H400V560H0Z'))+svg('<g transform="rotate(-.8 200 230)"><rect x="26" y="24" width="348" height="404" fill="#fffaf0"/><rect x="36" y="34" width="328" height="384" fill="none" stroke="#c9a04c" stroke-width="1"/></g>','filter:drop-shadow(0 4px 7px #0008)')
 +wm(200,62,112,RD)+t(0,87,400,'The Leadership Record',23,GL,D)+svg('<path d="M150 122H250" stroke="#9c1220" stroke-width="2"/>')
 +line(134,'24 June 2010','Gillard replaces Rudd, unopposed')+line(188,'27 February 2012','Gillard 71, Rudd 31')+line(242,'26 June 2013','Rudd 57, Gillard 45')
 +svg('<path d="M48 180H352M48 234H352M48 290H352" stroke="#e0d3b5"/>')
 +t(48,299,200,'Days as Prime Minister',15,SS,MU,'left','font-weight:700')+t(48,319,200,'Rudd 1,017',20,GL,RD,'left')+t(48,344,200,'Gillard 1,099',20,GL,RD,'left')+t(48,386,200,'Printed signatures',14.5,SS,MU,'left')+seal(303,361,.98)
 +chip(22,456,170,rc,'Kevin ’07',GL,18)+chip(208,456,170,gc,'Julia ’10',GL,18)+foot(524))
back=lambda k:f'<div class="card" style="background:#f7f1e4">{B[k]}<div class="gloss"></div></div>'
import sys
h='<!doctype html><meta charset=utf-8>'+CSS+defs
open('of.html','w').write(h+''.join(f'<div class="wrap" id="c{k}">{front(k)}</div>' for k in range(1,7)))
open('ob.html','w').write(h+'<style>body{width:1980px}</style>'+''.join(f'<div class="wrap" id="b{k}">{back(k)}</div>' for k in 'ABCD'))
