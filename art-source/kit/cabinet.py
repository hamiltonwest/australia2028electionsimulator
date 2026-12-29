import base64,sys,random
from stamp import *
U=lambda f:'data:image/'+('png' if f.endswith('png') else 'jpeg')+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
#  name, tab, tab colour, note, seat, in parliament, before politics, brief (| = blacked out), print no
R=[('Jim Chalmers','Treasury','#1f5f99','Find the surplus!','Rankin, Qld','Since 2013','Adviser to Wayne Swan','Wrote his PhD on Paul Keating. Still quotes |||||||| at dinner.','010'),
('Chris Bowen','Climate and Energy','#2f8f4e','Is it windy today?','McMahon, NSW','Since 2004','Mayor of Fairfield','Shadow Treasurer in 2019. We do not discuss ||||||||||.','119'),
('Tony Burke','Home Affairs','#4b4f58','Extend the sitting. Again.','Watson, NSW','Since 2004','Union organiser','Knows the standing orders better than |||||||||| does.','044'),
('Mark Butler','Health','#c0392b','Medicare card. Always.','Hindmarsh, SA','Since 2007','Union secretary','Two premiers in the family tree. Both were ||||||||||||.','182'),
('Jason Clare','Education','#d08a17','HECS: 20% off!','Blaxland, NSW','Since 2007','Adviser to Bob Carr','Cabramatta kid. Will tell you about it for |||||| minutes.','061'),
('Clare O’Neil','Housing','#b1572e','1.2 million homes. Start digging!','Hotham, Vic','Since 2013','Mayor of Dandenong','Became a mayor at 23. By 30 she had |||||||||||||.','205'),
('Michelle Rowland','Attorney-General','#5b3f8c','Under 16? Log off.','Greenway, NSW','Since 2010','Telecommunications lawyer','Brought in the under-16s ban. Teenagers call her ||||||||||.','137'),
('Murray Watt','Environment','#3f7d3a','Frogs or jobs? Both?','Senate, Qld','Since 2016','Lawyer','Got the new nature laws through. It only took ||||||||| calls.','073'),
('Madeleine King','Resources','#a8741c','Critical minerals: finders keepers','Brand, WA','Since 2016','Perth think tank executive','Rockingham local. In charge of everything under |||||||||.','228'),
('Anika Wells','Communications','#0f8a94','Is the pool ready for 2032?','Lilley, Qld','Since 2019','Lawyer','Looks after sport and the internet. Prefers ||||||||.','095'),
('Katy Gallagher','Finance','#2b6a5b','Receipts, please!','Senate, ACT','2015–18, 2019 on','ACT Chief Minister','Ran the ACT. Now runs the numbers on ||||||||||||.','151'),
('Tanya Plibersek','Social Services','#c2497d','Elected in 1998. Get cake!','Sydney, NSW','Since 1998','Domestic violence policy','Has outlasted six prime ministers and |||||||||||.','018')]
T=dict(manila=U('cab/manila.jpg'),paper=U('cab/paper.jpg'),desk=U('cab/desk.jpg'),ink=U('cab/ink.png'),ring=U('cab/ring.png'))
slug=lambda s:s.lower().replace(' ','-').replace('’','')
bar=lambda n,h=13:f'<i class="bar" style="width:{n*7.2:.0f}px;height:{h}px"></i>'
WORDS='The Minister notes that Cabinet agreed to the proposal in principle subject to advice from the department on costs and timing. Colleagues were reminded not to brief the media before the announcement.'.split()
def typed(seed,n,w):
 q=random.Random(seed);o='';k=q.randrange(8)
 for i in range(n):
  l='';c=0
  while c<w:
   wd=WORDS[k%len(WORDS)];k+=1
   if q.random()<.17 and c>4:m=q.randint(6,15);l+=bar(m,8).replace('7.2','4')+' ';c+=m
   else:l+=wd+' ';c+=len(wd)+1
  o+=l
 return o
CLIP='M5.500 15V52a5.500 5.500 0 0 1 -11 0V9a8.700 8.700 0 0 1 17.400 0V57a11.600 11.600 0 0 1 -23.200 0V18'.replace('00 ',' ').replace('00V','V')
CLIP='M5.5 15V52a5.5 5.5 0 0 1 -11 0V9a8.7 8.7 0 0 1 17.4 0V57a11.6 11.6 0 0 1 -23.2 0V18'
def clip(x,y,r):
 return f'''<svg class="clip" style="left:{x}px;top:{y}px;transform:rotate({r}deg)" width="60" height="96" viewBox="-30 -10 60 96"><defs><linearGradient id="st"><stop offset="0" stop-color="#5d656d"/><stop offset=".3" stop-color="#f4f7f9"/><stop offset=".55" stop-color="#a9b3bb"/><stop offset="1" stop-color="#59616a"/></linearGradient></defs>
<path d="{CLIP}" fill="none" stroke="#1a120a" stroke-opacity=".42" stroke-width="3.4" stroke-linecap="round" transform="translate(2.6 3.4)" style="filter:blur(1.3px)"/><path d="{CLIP}" fill="none" stroke="#434b53" stroke-width="3.5" stroke-linecap="round"/><path d="{CLIP}" fill="none" stroke="#aeb8c0" stroke-width="2.5" stroke-linecap="round"/><path d="{CLIP}" fill="none" stroke="#fff" stroke-width=".95" stroke-linecap="round" transform="translate(-.55 -.35)"/></svg>'''
def mark(t,x,y,r,c,fs,w,sub=''):
 return f'<div class="mark" style="left:{x-w/2}px;top:{y-23}px;width:{w}px;transform:rotate({r}deg);color:{c};border-color:{c}"><b style="font-size:{fs}px">{t}</b>{sub}</div>'
def base(n,r,seed):
 name,tab,col=r[:3];q=random.Random(seed)
 return f'''<div class="desk"></div><div class="sheet" style="left:20px;top:33px;width:352px;height:100px;transform:rotate(-.6deg)"></div><div class="sheet" style="left:26px;top:37px;width:350px;height:100px;transform:rotate(.5deg)"></div>
<div class="fold"><svg width="400" height="560" viewBox="0 0 400 560" style="position:absolute;left:0;top:0"><defs><clipPath id="fc"><path d="M8 57Q8 47 18 47H178C187 47 187 14 199 14H375Q384 14 385 24L387 47Q392 48 392 57V544Q392 552 384 552H16Q8 552 8 544Z"/></clipPath><linearGradient id="fs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5a3508" stop-opacity=".30"/></linearGradient></defs><g clip-path="url(#fc)"><image href="{T['manila']}" width="400" height="560" preserveAspectRatio="none"/><rect width="400" height="560" fill="url(#fs)"/></g><path d="M8 57Q8 47 18 47H178C187 47 187 14 199 14H375Q384 14 385 24L387 47" fill="none" stroke="#fff4d6" stroke-opacity=".75" stroke-width="1.2"/></svg></div>
<div class="tab" style="border-top-color:{col}{';font-size:14px' if len(tab)>16 else ''}">{tab}</div>'''
def foot(n,num):return f'<div class="cn l">CC–{n:02d}</div><div class="cn m">{n} of 12</div>'+stamp(num+'/250',371.5,537.6,size=23).replace('#6f490a 24%,#b98a30 38%,#7a500d 48%,#c99c43 57%,#6b4508 72%','#3f2703 20%,#7d5310 38%,#4a2e05 50%,#93661a 60%,#3c2402 76%')
def front(n,r):
 name,tab,col,note,seat,yrs,was,brief,num=r;q=random.Random(n*7);p=-2.2+q.uniform(-.5,.5);a=q.uniform(.5,.9)
 L=len(name)
 return f'''<div class="cc">{base(n,r,n)}<div class="ring" style="left:{230+q.randint(-14,20)}px;top:{392+q.randint(-10,14)}px;transform:rotate({q.randint(0,300)}deg)"></div>
<div class="page" style="transform:rotate({a:.2f}deg)"><div class="body">{typed(n,7,50)}</div></div>
<div class="photo" style="transform:rotate({p:.2f}deg)"><img src="{U(f'cab/{slug(name)}.jpg')}"><s></s></div>{clip(88,44,-4+q.uniform(-1,1))}
<div class="note" style="transform:rotate({4+q.uniform(-1.5,2.5):.1f}deg)"><span>{note}</span></div>
{mark('Cabinet-in-Confidence',200,433,-2.6+q.uniform(-.6,.6),'#c01f26',26,304)}
<div class="label"><u style="background:{col}"></u><b style="font-size:{27 if L<14 else 25}px">{name}</b></div>{foot(n,num)}</div>'''
def back(n,r):
 name,tab,col,note,seat,yrs,was,brief,num=r;q=random.Random(n*13)
 import re
 bt=re.sub(r'\|+',lambda m:bar(len(m.group(0)),13),brief)
 rows=''.join(f'<div class="rw"><em>{a}</em><b>{b}</b></div>' for a,b in(('Portfolio',tab),('Seat',seat),('In Parliament',yrs),('Before Politics',was),('Party','Labor')))
 return f'''<div class="cc">{base(n,r,n)}<div class="ring" style="left:{26+q.randint(-8,20)}px;top:{352+q.randint(-10,14)}px;transform:rotate({q.randint(0,300)}deg)"></div>
<div class="page file" style="transform:rotate({q.uniform(-.4,.4):.2f}deg)"><div class="t1">Personnel File</div><div class="t2">Do not leave on the photocopier.</div>{rows}<div class="br"><em>Brief</em>{bt}</div></div>{clip(312,44,4)}
{mark('Leader Unlocked',259,432,-3+q.uniform(-.8,.8),'#1f4fa3',21,190)}
<div class="label"><u style="background:{col}"></u><b style="font-size:{27 if len(name)<14 else 25}px">{name}</b></div>{foot(n,num)}</div>'''
F=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in('courier-prime/400.css','courier-prime/700.css','stardos-stencil/700.css','caveat/700.css','saira-condensed/600.css','saira-condensed/700.css'))
CSS=f'''.cc{{position:relative;width:400px;height:560px;border-radius:11px;overflow:hidden;box-shadow:0 8px 14px #000a}}.cc *{{box-sizing:border-box}}.cc>*{{position:absolute}}
.desk{{inset:0;background:url({T['desk']}) center/cover;box-shadow:inset 0 0 26px #000c}}.sheet,.page{{background:url({T['paper']}) center/500px;box-shadow:0 0 1px #0006,0 1.5px 3px #0005}}
.fold{{inset:0;filter:drop-shadow(0 -1px 1px #0005) drop-shadow(0 3px 6px #000a)}}
.tab{{left:206px;top:20px;width:164px;height:23px;background:#fbf8ef;border-top:4px solid;font:700 15.500px/20px 'Courier Prime';text-align:center;color:#20201f;white-space:nowrap;box-shadow:0 .5px 1.5px #0006;letter-spacing:-.2px}}
.page{{left:30px;top:59px;width:340px;height:400px;padding:0 20px;box-shadow:0 0 1px #0007,0 2px 5px #3a22084d,0 8px 16px #3a22082e}}
.hd{{font:700 11px 'Courier Prime';color:#2b2a28;text-align:right;margin-top:7px}}.body{{position:absolute;left:18px;right:18px;top:281px;height:65px;overflow:hidden;font:9.500px/13px 'Courier Prime';color:#4a463f}}.ln{{white-space:nowrap;overflow:hidden}}
.bar{{display:inline-block;background:#0d0c0c;vertical-align:-2px;border-radius:1px 2px 1px 2px;transform:rotate(-.25deg);box-shadow:0 0 .6px #000}}
.photo{{left:70px;top:74px;width:260px;height:286px;padding:12px;background:linear-gradient(135deg,#fff,#f1eee8);box-shadow:0 0 1.5px #0008,0 2px 3px #2a180655,0 10px 18px -2px #2a180680;border-radius:1.500px}}.photo img{{display:block;width:236px;height:262px;box-shadow:inset 0 0 2px #000}}.photo s{{position:absolute;inset:12px;background:linear-gradient(118deg,#ffffff4d 0,#ffffff1f 21%,#fff0 21.500%,#fff0 70%,#ffffff17 100%);box-shadow:inset 0 0 0 .6px #0005}}
.clip{{overflow:visible}}.note{{left:288px;top:288px;width:86px;height:84px;padding:6px 5px;background:linear-gradient(172deg,#f3d84c,#ffe96b 26%,#fff08a);box-shadow:0 1px 1px #0004,2px 9px 9px -3px #2a180699;border-radius:0 0 12px 1px/0 0 5px 1px;display:grid;place-items:center;text-align:center;font:700 19.500px/18px Caveat;color:#1d3f8f}}
.mark{{border:3px solid;border-radius:4px;padding:6px 0 5px;text-align:center;mix-blend-mode:multiply;-webkit-mask:url({T['ink']}) 0 0/420px;mask:url({T['ink']}) 0 0/420px;outline:1.2px solid;outline-offset:-6.500px;height:46px;opacity:.95}}.mark b{{font-family:'Stardos Stencil';letter-spacing:.3px;line-height:29px;white-space:nowrap;display:block}}
.ring{{width:150px;height:150px;background:url({T['ring']}) center/contain;mix-blend-mode:multiply;opacity:.75}}
.label{{left:30px;top:472px;width:340px;height:47px;background:#fdfbf4;border-radius:3px;box-shadow:0 0 1px #0007,0 1.5px 3px #2a180677;overflow:hidden;text-align:center;color:#1a1918}}.label u{{display:block;height:7px}}.label b{{font-family:'Courier Prime';line-height:43px;letter-spacing:-.4px;display:block;white-space:nowrap}}
.cn{{top:529px;height:20px;font:700 18px/20px 'Saira Condensed';color:#4a2f0c}}.cn.l{{left:30px}}.cn.m{{left:0;width:400px;text-align:center;font-weight:600;font-size:16px}}
.file{{padding:0 24px}}.t1{{font:700 25px 'Courier Prime';margin-top:15px;color:#1f1e1c}}.t2{{font:12px 'Courier Prime';color:#55504a;margin:3px 0 9px;padding-bottom:8px;border-bottom:1.500px solid #2b2a28;letter-spacing:-.3px}}
.rw{{padding:5px 0 2px;border-bottom:1px solid #2b2a2830}}.rw em,.br em{{display:block;font:12px 'Courier Prime';color:#746c62}}.rw b{{display:block;font:700 16.500px/18px 'Courier Prime';color:#1f1e1c;letter-spacing:-.4px}}.br{{font:700 15px/20px 'Courier Prime';color:#1f1e1c;padding-top:7px;letter-spacing:-.4px}}'''.replace('.500','.5')
def page(L,cols,f):open(f,'w').write('<!doctype html><meta charset=utf-8>'+F+STCSS+FOILF+f'<style>{CSS}body{{margin:0;background:linear-gradient(#5a5a5e,#29292c);padding:28px;display:grid;grid-template-columns:repeat({cols},400px);gap:30px;width:max-content}}</style>'+''.join(L))
if 'try' in sys.argv:I=(0,4,5,9);page([front(i+1,R[i]) for i in I]+[back(i+1,R[i]) for i in I],4,'cabtry.html')
else:page([front(i+1,r) for i,r in enumerate(R)],4,'cabf.html');page([back(i+1,r) for i,r in enumerate(R)],4,'cabb.html')
