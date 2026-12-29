import re,os
E=open('era.html').read().replace('of 4<','of 5<');open('era5.html','w').write(E)
from bs4 import BeautifulSoup as B
head=E[:E.index('<div class="sheet"')];d=B(E,'html.parser');c=[str(x) for x in d.select('.sheet > .c')]
fix=lambda s:s.replace('viewbox','viewBox').replace('textpath','textPath')
MF,MB=fix(c[1]),fix(c[3]);F,K=MF,MB
def R(s,*ps):
 for a,b in ps:
  assert a in s,a;s=s.replace(a,b)
 return s
F=R(F,('cp-mc.png','cp-da.png'),('left:-162px;top:30px;width:736px','left:-131px;top:36px;width:736px'),('>18th<','>Deputy<'))
SG='/home/claude/legends/sig-doug-anthony_black.png'
i=F.index('<img src="/home/claude/legends/sig-john');j=F.index('/>',i)+2
F=F[:i]+f'<img src="{SG}" style="left:211px;top:470.5px;width:141px;height:{141*408/1500:.1f}px"/>'+F[j:]
F=R(F,('John McEwen','Doug Anthony'),('>Deputy PM<','>Richmond<'))
K=R(K,('>4</div>','>5</div>'),('John McEwen','Doug Anthony'),('18th Prime Minister, Country','Deputy Prime Minister, Country'),('29 March 1900','31 December 1929'),('Chiltern, Victoria','Murwillumbah, New South Wales'),('Murray, Victoria','Richmond, New South Wales'),('>As PM<','>Deputy PM<'),('December 1967 to January 1968','1971 to 1972, 1975 to 1983'),
 ('Orphan, soldier settler and trade minister. Menzies’ deputy from 1958, he signed the 1957 trade deal with Japan and stepped in as PM when Holt vanished.','Took over from McEwen in 1971 and became our longest-serving Deputy PM. Several summers he ran the country as Acting PM from a caravan.'),
 ('Days as PM','Years as MP'),('>22<','>26<'),('Days as Acting PM','Years as Leader'),('>463<','>12<'),('12 years','9 years'),('No. 4 of 5','No. 5 of 5'),('cp-mc.png','cp-da.png'),('left:-22px;top:3px;width:102px','left:-17px;top:2px;width:104px'))
open('anthony.html','w').write(head+'<div class="sheet" id="a" style="grid-template-columns:repeat(2,400px);width:900px">'+MF+F+MB+K+'</div>')
flat='<style>.c{border-radius:0!important;box-shadow:none!important}</style>'
open('panthony.html','w').write(head+flat+''.join(f'<div class="w" id="{n}" style="width:400px;height:560px">{x}</div>' for n,x in(('front',F),('back',K))))
