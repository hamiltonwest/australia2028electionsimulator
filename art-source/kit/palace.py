# Fraser's card: the same build as Gough's, with its own photo, letter, words on the same walnut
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
  R+=[("'Gough Whitlam',28","'Malcolm Fraser',27.5"),('21st Prime Minister, Labor','22nd Prime Minister, Liberal'),('brightness(.84) contrast(.97)','brightness(.74) contrast(1.02)'),('#0f0b08f2,#0f0b08b0 52%,#0f0b0800','#0f0b08f7,#0f0b08d8 52%,#0f0b0800'),('height:120px','height:126px')]
 if n=='back1.py':
  R+=[('LX,LY,LW=88,33,224','LX,LY,LW=98,33,204'),('Dismissal Letter, 11 November 1975','Palace Letter, 17 November 1975'),("'Gough Whitlam',20.5","'Malcolm Fraser',20.5"),('Labor Leader','Liberal Leader')]
 if n=='backs.py':R+=[('src="gough.png"','src="palace-face.png"')]
 for a,b in R:s=s.replace(a,b)
 return s
def open(f,*a,**k):
 if f in ('relic.py','steps2.py','back1.py','backs.py'):return _io.StringIO(_swap(f,builtins.open(f).read()))
 return builtins.open(f,*a,**k)
exec(open('back1.py').read().replace("__name__=='__main__'",'False'))
if __name__=='__main__':
 open('palace.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+f'<style>body{{width:900px;padding:0}}</style><div class="wrap" id="all" style="display:flex;gap:40px;padding:30px;background:#2b2721">{flat("steps",0,75)}<div class="bk">{fancy(0,75)}</div></div><div class="wrap" id="pc" style="display:grid;grid-template-columns:repeat(3,344px);gap:14px;padding:20px;width:1080px;background:#444">{"".join(piece(i) for i in range(9))}</div>')
