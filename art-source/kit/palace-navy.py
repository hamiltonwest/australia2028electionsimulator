# Fraser's card: the same build as Gough's, with its own photo, letter, words and navy timber
import builtins,io as _io
_K=980/394;_pc=lambda n,name,x,y,w,c,r=0:(n,name,round((x-36)*_K,1),round((y-28)*_K,1),round(344/(_K*w),3),r,c)
PAL=[_pc('crest','The Palace crest',149,29,172,5),_pc('personal','“Personal and Confidential”',72,78,168,8,-.6),_pc('date','The date',283,66,146,8,.5),_pc('dear','“Dear Governor General”',118,122,176,6,-.8),
 _pc('queen','“Showed to the Queen”',212,146,212,9,.5),_pc('challenge','“Cannot easily be challenged”',88,262,214,10),_pc('heart','“Heart and soul of his campaign”',206,316,218,10,-.5),_pc('phone','“Telephoned to me at 4.15 a.m.”',88,378,218,9,.6),_pc('fraser','“No confidence in Mr. Fraser”',86,404,274,10,-.3)]
assert sum(q[-1] for q in PAL)==75
def _swap(n,s):
 R=[('steps-bw.jpg','palace-bw.jpg'),('steps-gough.png','palace-fraser.png'),('steps-front.png','palace-front.png'),('letter2.jpg','palace.jpg'),('1406','1534.7')]
 if n=='relic.py':
  i=s.index('P9=[');j=s.index('\n',i);s=s[:i]+'P9=PAL'+s[j:]
  s=s.replace('random.Random(1975)','random.Random(1717)').replace("sc=.84;sx,sy=204-417*sc,80-139*sc","sc=1410*.44/862;sx,sy=224-830*.44,82-640*.44").replace('if order[10]!=1:fix(11,1)','if order[10]!=8:fix(11,8)').replace('if order[74]!=7:fix(75,7)','if order[74]!=0:fix(75,0)')
  s=s.replace('height:78px;','height:78px;')
 if n=='steps2.py':
  R+=[(">The Dismissal</div>'''",">The Palace Letters</div>'''"),("font:57px/60px","font:43.5px/60px"),("'Gough Whitlam',28","'Malcolm Fraser',27.5"),('21st Prime Minister, Labor','22nd Prime Minister, Liberal'),(".10 .24 .36 .47",".035 .075 .125 .19"),(".045 .115 .185 .26",".055 .115 .19 .28"),(".02 .055 .09 .135",".115 .225 .35 .49"),('brightness(.84) contrast(.97)','brightness(.7) contrast(1.02)'),('#0f0b08f2,#0f0b08b0 52%,#0f0b0800','#0a0d14f7,#0a0d14d8 50%,#0a0d1400'),('#1b0d05','#050a14'),('#8a5a30','#4a6da8'),('height:120px','height:128px')]
 if n=='back1.py':
  R+=[('LX,LY,LW=81,36,238','LX,LY,LW=91,36,218'),("'Gough Whitlam',20.5","'Malcolm Fraser',20.5"),('Labor Leader','Liberal Leader'),("#7d1019","#123a78"),('#160a04','#081020'),('#120803','#050a14'),('#1c0e06','#0c1626')]
 if n=='backs.py':R+=[('src="gough.png"','src="palace-face.png"')]
 for a,b in R:s=s.replace(a,b)
 return s
def open(f,*a,**k):
 if f in ('relic.py','steps2.py','back1.py','backs.py'):return _io.StringIO(_swap(f,builtins.open(f).read()))
 return builtins.open(f,*a,**k)
exec(open('back1.py').read().replace("__name__=='__main__'",'False'))
if __name__=='__main__':
 open('palace.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+f'<style>body{{width:900px;padding:0}}</style><div class="wrap" id="all" style="display:flex;gap:40px;padding:30px;background:#2b2721">{flat("steps",0,75)}<div class="bk">{fancy(0,75)}</div></div><div class="wrap" id="pc" style="display:grid;grid-template-columns:repeat(3,344px);gap:14px;padding:20px;width:1080px;background:#444">{"".join(piece(i) for i in range(9))}</div>')
