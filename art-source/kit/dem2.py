exec(open('dem.py').read().split("\nif __name__")[0]);import math
O={'dc':(-24,-52,430),'ns':(-61.5,40.5,495)}   # both pairs of eyes on the same line
def poster(k):
 cx=386 if k=='dc' else -14
 ray=''.join(f'<path d="M{cx} 236L{cx+900*math.cos(t-.0654):.1f} {236+900*math.sin(t-.0654):.1f}L{cx+900*math.cos(t+.0654):.1f} {236+900*math.sin(t+.0654):.1f}Z" fill="#ffd95a"/>' for t in [i*2*math.pi/24+math.pi/24 for i in range(24)])
 rs=f'<svg class="a" viewBox="0 0 372 532" style="left:0;top:0;width:372px;height:532px">{ray}</svg>';x,y,w=O[k]
 fig=im(k,'base2',x,y,w,'filter:drop-shadow(2.5px 2.5px 0 #0c4a3155)')+im(k,'ink2',x,y,w)
 bar=lambda a,b,yy:f'<rect x="{a}" y="{yy}" width="{b-a}" height="4.5" fill="{G}"/>'
 tx=lambda s,z,yy,L:f'<text x="{186-L/2}" y="{yy}" font-family="Anton" font-size="{z}" fill="{G}" textLength="{L}" lengthAdjust="spacingAndGlyphs">{s}</text>'
 t=(tx('Keep the',33,425,126)+bar(18,112,411)+bar(260,354,411)+tx('Bastards',77,496.5,336)) if k=='dc' else tx('Honest',113.5,496.5,336)
 t=f'<svg class="a" viewBox="0 0 372 532" style="left:0;top:0;width:372px;height:532px"><rect y="384" width="372" height="148" fill="{Y}"/><rect y="384" width="372" height="4.5" fill="{G}"/>{t}<rect y="506" width="372" height="26" fill="{G}"/></svg>'
 nm='Don Chipp' if k=='dc' else 'Natasha Stott Despoja'
 return f'''<div class="c r" style="background:{C}">{box(14,14,372,532,f'overflow:hidden;border-radius:4px;background:{Y}',rs+fig+t+T(18,506,220,nm,18,BC,C,'left','font-weight:700;line-height:25px;letter-spacing:.2px')+T(154,506,200,'Parliament '+dict(dc='1960 to 1986',ns='1995 to 2008')[k],18,BC,Y,'right','font-weight:700;line-height:25px;letter-spacing:.2px'))}{paper(.34,.08)}</div>'''
B_=dict(dc=dict(n='Don Chipp',sub='Democrats Founding Leader',rows=(('Born','21 August 1925'),('Birthplace','Melbourne, Victoria'),('Service','RAAF, 1943 to 1945'),('Seat','Hotham, then Senate, Victoria'),('Parliament','1960 to 1986')),
  bio='Quit the Liberals in March 1977 and was leading a new party within weeks. In 1980 he gave it a job for life: “Keep the bastards honest.”',head=('Election','Senate Vote','Won','Senators'),el=(('1977','11.1%','2','2 of 64'),('1980','9.3%','3','5 of 64'),('1983','9.6%','5','5 of 64'),('1984','7.6%','5','7 of 76')),no='1',th='width:64px;left:-16px;top:-13px'),
 ns=dict(n='Natasha Stott Despoja',sub='Democrats Leader',rows=(('Born','9 September 1969'),('Birthplace','Adelaide, South Australia'),('Trade','Political adviser'),('Seat','Senate, South Australia'),('Parliament','1995 to 2008')),
  bio='At 26 she was the youngest woman yet to enter Federal Parliament. Became the Democrats’ longest-serving senator, then an ambassador.',head=('Year','Milestone','',''),el=(('1995','Joins the Senate at 26','',''),('1997','Deputy Leader','',''),('2001','Elected Leader with 69%','',''),('2001','Wins 4 Senate seats','','')),no='2',th='width:80px;left:-20px;top:0px'))
def back(k):
 b=B_[k];X0,W0=30,340
 r=''.join(T(X0,122+i*23,88,a,18.5,BC,'#1d7a45','left','font-weight:700;line-height:22px')+T(X0+84,122+i*23,256,v,18.5,BC,I,'left','font-weight:600;line-height:22px') for i,(a,v) in enumerate(b['rows']))
 ty,rh=334,22.5;tb=box(X0,ty,W0,rh*5+3.2,f'border:1.8px solid {G};border-radius:4px;overflow:hidden;background:#fffaea',box(0,0,W0,rh,f'background:{G}')+box(0,rh*2,W0,rh,'background:#f8e6a6')+box(0,rh*4,W0,rh+2,'background:#f8e6a6'))
 for i,q in enumerate((b['head'],)+b['el']):
  c=C if i==0 else I;st=f'font-weight:{700 if i==0 else 600};line-height:{rh}px';y=ty+1.4+i*rh
  tb+=T(X0+12,y,70,q[0],17.5,BC,c,'left',st)+(T(X0+88,y,240,q[1],17.5,BC,c,'left',st) if k=='ns' else T(X0+82,y,90,q[1],17.5,BC,c,'center',st)+T(X0+176,y,60,q[2],17.5,BC,c,'center',st)+T(X0+W0-102,y,90,q[3],17.5,BC,c,'right',st))
 big=36 if k=='dc' else 30.5
 return f'''<div class="c r" style="background:{Y}">{box(14,14,372,532,f'background:{C};border-radius:4px;overflow:hidden',box(0,0,372,92,f'background:{G}')+box(0,92,372,5,'background:#1d7a45'))}
 {T(X0,24 if k=='dc' else 25.5,W0,b['n'],big,AN,Y,'left','line-height:48px;letter-spacing:.4px')}{T(X0+1,73,W0,b['sub'],19,BC,C,'left','font-weight:700;line-height:24px')}{r}{box(X0,243,W0,2,f'background:{G}')}
 {T(X0,252,W0,b['bio'],18.5,BC,I,'left','white-space:normal;font-weight:500;line-height:23px;text-wrap:pretty')}{tb}
 {box(X0,460,W0,50,f'background:{G};border-radius:4px')}{box(X0+5,465,40,40,f'overflow:hidden;border-radius:3px;background:{Y}',f'<img src="{k}-base2.png" style="{b["th"]}"><img src="{k}-ink2.png" style="{b["th"]}">')}{T(X0+56,462,200,'Leader Unlocked',17,BC,Y,'left','font-weight:700;line-height:21px')}{T(X0+56,482,230,b['n'],22,BC,C,'left','font-weight:700;line-height:24px')}{lock(X0+W0-26,485,Y,G,13.5)}
 {T(X0,517,170,f"Vault Legends, No. {b['no']} of 2",16.5,BC,I,'left','font-weight:600;line-height:22px')}{T(X0+W0-180,517,180,'Australian Democrats',16.5,BC,I,'right','font-weight:600;line-height:22px')}{paper(.36,.09)}</div>'''
if __name__=='__main__':
 h='<!doctype html><meta charset=utf-8>'+CSS+SVG
 open('dem2.html','w').write(h+'<div class="sheet" id="a" style="grid-template-columns:400px 400px;width:874px;gap:26px 14px">'+poster('dc')+poster('ns')+back('dc')+back('ns')+'</div>')
 for n,k in(('chipp','dc'),('despoja','ns')):open(f'p{n}.html','w').write(h+'<style>.c{border-radius:0!important;box-shadow:none!important}</style>'+''.join(f'<div class="w" id="{i}" style="width:400px;height:560px">{x}</div>' for i,x in(('front',poster(k)),('back',back(k)))))
