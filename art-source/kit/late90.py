import json
SRC=open('howard.py').read();SRC=SRC[:SRC.index("\nif __name__")]
def card(c):
 s=SRC
 def R(a,b,must=True):
  nonlocal s
  if must:assert a in s,(c['n'],a)
  s=s.replace(a,b)
 R('fill="#fff" stroke="#19c4d8"','fill="#fff" stroke="'+c['b1s']+'"');R('No. 1 of 3','No. '+c['no']+' of 3')
 R('cx,cy=186,212','cx,cy=%d,%d'%c['ray']);R('46% 38%','%.0f%% %.0f%%'%(c['ray'][0]/4,c['ray'][1]/5.6))
 for a,b in c['col'].items():R(a,b,False)
 R("'John Howard',35,BC","NAME,35,BC");R("T(W_-92.4,-.85,80,'PM'","T(W_-172.4,-.85,160,ROLE");R("'John Howard',40,BC","NAME,40,BC");R("'John Howard',22,BC","NAME,22,BC")
 R(">Landslide</text>",">'+B1+'</text>");R(">Winner</text>",">'+B2+'</text>")
 R('src="howard-cut.png" style="left:0;top:37px;width:{w}px"','src="{CUT}" style="{POS}"');R("'<img src=\"howard-cut.png\" style=\"width:70px;left:-16px;top:-9px\">'","f'<img src=\"{CUT}\" style=\"{TH}\">'")
 R("'25th Prime Minister, Liberal'","SUB");i=s.index(" rows=((");j=s.index("\n",i);s=s[:i]+" rows=ROWS"+s[j:]
 i=s.index(" el=((");j=s.index("y=313;rh=21",i);s=s[:i]+" el=EL;"+s[j:]
 R("y=313;rh=21","y=313;rh=21 if len(EL)>3 else 31");R("'Coalition Seats'","COL");R('height="{rh*6+2}"','height="{rh*(len(EL)+1)+2}"')
 i=s.index("'Lost the leadership in 1989");j=s.index("',17.5,BC",i)+1;s=s[:i]+"BIO"+s[j:]
 if c.get('sig'):R('howard-sig.png',c['sig']);R('left:177px;top:391px;width:194px;height:{194*690/1960:.1f}px;transform:rotate(-4.6deg)',c['sigpos'])
 else:
  i=s.index("{sg('linear-gradient(118deg,#c9f3ff");j=s.index("')}",i)+3;s=s[:i]+s[j:];R('{sg("#fff")}','');R("'Facsimile signature'","'Class of ’96'")
 R('["Landslide"]','["'+c['b'][0]+'"]')
 g=dict(NAME=c['n'],ROLE=c['role'],B1=c['b'][0],B2=c['b'][1],CUT=c['cut'],POS=c['pos'],TH=c['th'],SUB=c['sub'],ROWS=c['rows'],EL=c['el'],COL=c['colh'],BIO=c['bio'],json=json,__name__='x');exec(s,g);return g
C=dict(
 fischer=dict(sig='fischer-sig.png',sigpos='left:206px;top:392px;width:152px;height:71.1px;transform:rotate(3deg)',ray=(272,205),no='2',b1s='#c2561a',n='Tim Fischer',role='Deputy PM',b=('Outback','Hero'),cut='fischer-cut.png',pos='left:-6px;top:106px;width:516px',th='width:84px;left:-25px;top:3px',sub='Deputy Prime Minister, Nationals',
  col={'#2b54c9':'#ff9a1f','#0c1a52':'#c8400f','#070d2c':'#6a1606','#060b22':'#1c0a02',"['#19c4d8','#d62c8c','#2f6bff']":"['#ffe14a','#0f9a52','#ff6a1a']",'#d3202c':'#0e7a3b','#19c4d8':'#ffc62e','#0b1d4a':'#3b1806','#12336f':'#4a2109','#dfeaf5':'#f6ead9','#ff4fa8':'#7be08a','#0a0f1e':'#0a160d'},
  rows=(('Born','3 May 1946'),('Birthplace','Lockhart, New South Wales'),('Trade','Soldier and farmer'),('Seat','Farrer, New South Wales'),('Deputy PM','March 1996 to July 1999')),
  bio='Vietnam veteran, train lover and owner of politics’ most famous Akubra. Backed Howard’s 1996 gun laws despite anger in the bush.',colh='Nationals Seats',el=(('1993','16 of 147','Lost'),('1996','18 of 148','Won'),('1998','16 of 148','Won'))),
 brown=dict(sig='brown-sig.png',sigpos='left:207px;top:385px;width:160px;height:75.1px;transform:rotate(-1deg)',ray=(163,183),no='3',b1s='#0f7f74',n='Bob Brown',role='Senator',b=('Forest','Fighter'),cut='brown-cut.png',pos='left:-98px;top:36px;width:950px',th='width:153px;left:-22px;top:-5px',sub='Greens Leader, Tasmania',
  col={'#2b54c9':'#1c9a6a','#0c1a52':'#06402f','#070d2c':'#031c16','#060b22':'#02140f',"['#19c4d8','#d62c8c','#2f6bff']":"['#a6e83a','#14b8a6','#f2e24a']",'#d3202c':'#167a3c','#19c4d8':'#a6e83a','#0b1d4a':'#063528','#12336f':'#0a4a35','#dfeaf5':'#e2f2e8','#ff4fa8':'#35d6c0','#0a0f1e':'#04140f'},
  rows=(('Born','27 December 1944'),('Birthplace','Oberon, New South Wales'),('Trade','Doctor'),('Seat','Senate, Tasmania'),('Senator','July 1996 to June 2012')),
  bio='The doctor who joined the Franklin River blockade in 1982. Took his fight to the Senate in 1996, then led the Australian Greens until 2012.',colh='Greens Senators',el=(('1996','2 of 76','Elected'),('2001','2 of 76','Re-elected'),('2007','5 of 76','Re-elected'))))
if __name__=='__main__':
 h=None;sh='';
 for k,c in C.items():
  g=card(c);h='<!doctype html><meta charset=utf-8>'+g['CSS']+g['SVG'];sh+=g['hfront']()+g['hback']()
  open(f'p{k}.html','w').write(h+'<style>.c{border-radius:0!important;box-shadow:none!important}body{background:#000}</style>'+''.join(f'<div class="w" id="{i}" style="width:400px;height:560px">{x}</div>' for i,x in (('front',g['hfront']()),('back',g['hback']()),('mfront',g['hfront'](mask=True)),('mback',g['hback'](True)))))
 open('late90.html','w').write(h+'<div class="sheet" id="a" style="grid-template-columns:repeat(4,400px);width:1780px">'+sh+'</div>')
