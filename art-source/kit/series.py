s=open('pick.py').read();exec(s[:s.index("open('pick.html'")])
L='/home/claude/legends/'
S['h']=trace(L+'sig-bob-hawke_black.png');S['k']=trace(L+'sig-paul-keating_black.png')
img=lambda f,st:f'<img src="{f}" style="{st}">'
nmx=lambda side,v,n,o:f'<div style="{side}:22px;{v}:19px;text-align:{side};color:#fff;text-shadow:0 1px 2px #3a030a"><div style="font-family:Playball;font-size:32px;line-height:29px;white-space:nowrap">{n}</div><div style="font-size:15px;font-weight:700;color:#ffe9b0;line-height:19px">{o}</div></div>'
def frontx(pa,pb,A,B,sa,sb):
 return f'''<div class="card" style="background:#f5eedf"><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{shade}<rect width="400" height="560" fill="#f7f1e4" filter="url(#mi)" />{band(TOP)}{band(BOT)}<ellipse cx="312" cy="40" rx="135" ry="50" fill="url(#dk)"/><ellipse cx="98" cy="520" rx="140" ry="50" fill="url(#dk)"/>{lines.replace("3.500","3.5")}</svg>{frame(6,12,1.8)}
<div style="left:0;top:0;width:290px;height:240px;clip-path:path('M0 0H290V105C262 113 240 126 217 146C162 196 110 218 0 220Z')">{pa}</div><div style="right:0;bottom:0;width:300px;height:250px;overflow:hidden;border-radius:0 0 17px 0">{pb}</div>
<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><path d="M0 220C110 218 162 196 217 146" fill="none" stroke="url(#gold)" stroke-width="3.5"/></svg>{nmx('right','top',*A)}{nmx('left','bottom',*B)}{sa}{sb}{rib}<div class="gloss"></div></div>'''
SH1='filter:drop-shadow(3px 1px 5px #0007) contrast(1.03)';SH2='filter:drop-shadow(-3px 1px 5px #0007) contrast(1.03)'
A1=frontx(img('hk-hawke.png','width:262px;left:-34px;top:6px;'+SH1),img('hk-keating.png','width:272px;left:86px;top:24px;'+SH2),('Bob Hawke','23rd Prime Minister'),('Paul Keating','24th Prime Minister'),sig('h',178,INK,'right:22px;top:140px',-4,.4,'ink'),sig('k',192,INK,'left:20px;top:330px',-3,2.4,'ink'))
def frontp(ph,edge):
 C='M0 0H400V268Q200 306 0 268Z'
 return f'''<div class="card" style="background:#f5eedf"><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{shade}<rect width="400" height="560" fill="#f7f1e4" filter="url(#mi)"/>{band('M0 0H400V268Q200 306 0 268Z')}{band('M0 560H400V474Q200 442 0 474Z')}<ellipse cx="200" cy="520" rx="260" ry="54" fill="url(#dk)"/></svg>
<div style="left:0;top:0;width:400px;height:300px;clip-path:path('{C}')">{ph}</div>
<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><path d="M0 268Q200 306 400 268M0 474Q200 442 400 474" fill="none" stroke="url(#gold)" stroke-width="3.5"/><path d="M0 464Q200 432 400 464" fill="none" stroke="#b98d3c" stroke-width=".9"/></svg>{frame(6,12,1.8)}
<div style="left:0;top:-3px;width:400px;height:560px">{rib}</div>{sig('h' if edge else 'k',170 if edge else 178,INK,'left:22px;top:352px' if edge else 'left:16px;top:352px',-4,.4 if edge else 2.2,'ink')}{sig('k' if edge else 'h',178 if edge else 164,INK,'right:14px;top:350px' if edge else 'right:22px;top:356px',-3,2.2 if edge else .4,'ink')}
{nmx('left','bottom',*(('Bob Hawke','23rd Prime Minister') if edge else ('Paul Keating','24th Prime Minister')))}{nmx('right','bottom',*(('Paul Keating','24th Prime Minister') if edge else ('Bob Hawke','23rd Prime Minister')))}<div class="gloss"></div></div>'''
B1=frontp(img('p2.webp','width:640px;left:-104px;top:-46px')+'<div class="a" style="inset:0;background:linear-gradient(#0000 62%,#2b0308aa)"></div>',1)
C1=frontp('<div class="a" style="inset:0;background:radial-gradient(circle at 50% 45%,#0000 30%,#4a040c99)"></div>'+img('hk-pair.png','width:560px;left:-103px;top:8px;filter:drop-shadow(0 2px 7px #0009)'),0)
def recx(rows,da,db):
 b=(t(0,62,352,'The Leadership Record',25,GL,D)+'<div style="left:126px;top:98px;width:100px;height:2px;background:#9c1220"></div>'+''.join(ln(111+58*i,*r)+hr(163+58*i) for i,r in enumerate(rows))+t(26,287,180,'Days as Prime Minister',15,SS,MU,'left','font-weight:700')+t(26,308,160,da,20,GL,RD,'left')+t(26,334,160,db,20,GL,RD,'left')+t(26,374,170,'Facsimile signatures',14.5,SS,MU,'left')).replace('<div style="','<div class="a" style="')
 return rec[:rec.index('<div class="a" style="left:0px;top:62px')]+b+sealx(266,347).replace('<svg ','<svg class="a" ',1)+'</div>'
ft=lambda n:t(22,524,220,'Leadership Spills',14.5,SS,Y,'left','font-weight:600')+t(208,524,170,n,14.5,SS,Y,'right','font-weight:600')
backx=lambda r,c1,c2,n:f'''<div class="card" style="background:#9c1220">{base(band('M0 0H400V560H0Z'))}{r}{c1}{c2}{ft(n)}<div class="gloss"></div></div>'''
hc=img('hk-hawke.png','width:80px;left:-20px;top:1px');kc=img('hk-keating.png','width:94px;left:-9px;top:1px')
BH=backx(recx([('25 November 1988','Hawke promises to hand over'),('3 June 1991','Hawke 66, Keating 44'),('19 December 1991','Keating 56, Hawke 51')],'Hawke 3,206','Keating 1,543'),chip(22,458,170,hc,'Bob Hawke',GL,18),chip(208,458,170,kc,'Paul Keating',GL,18),'1 of 3')
BR=backx(recx([('24 June 2010','Gillard elected unopposed'),('27 February 2012','Gillard 71, Rudd 31'),('26 June 2013','Rudd 57, Gillard 45')],'Rudd 1,017','Gillard 1,099'),chip(22,458,170,rc,'Kevin ’07',GL,18),chip(208,458,170,gc,'Julia ’10',GL,18),'2 of 3')
c={'A':A1,'B':B1,'C':C1,'K':BH,'F':FR,'R':BR}
open('series.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1500px;padding:20px}</style>'+''.join(f'<div class="wrap" id="{k}">{v}</div>' for k,v in c.items()))
