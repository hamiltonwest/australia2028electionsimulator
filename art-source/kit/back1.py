exec(open('backs.py').read().replace("__name__=='__main__'",'False'))
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}/index.css">' for x in ('yeseva-one','marcellus'))
YE,MA="'Yeseva One'","'Marcellus'"
ST['steps']['plaque']=ST['steps']['plaque'].replace(S3,YE).replace("14.5px/1.1","14px/1.1").replace('font-weight:700;','')
LX,LY,LW=88,33,224;DOC='Dismissal Letter, 11 November 1975';LH=LW*1406/980
def gt(x,y,w,s,size,font=RO):
 b=f'left:{x}px;top:{y}px;width:{w}px;text-align:center;font:{size}px/1.15 {font};white-space:nowrap;'
 return f'<div style="{b}color:#140903;transform:translate(1px,1.6px)">{s}</div><div style="{b}background:linear-gradient(178deg,#fff3cb 14%,#e2ba5e 44%,#fbeebf 55%,#c99c43 84%);-webkit-background-clip:text;color:transparent">{s}</div>'
def ring_(X,Y,w,h):
 global WX,WY,WW,WH
 k=(WX,WY,WW,WH);WX,WY,WW,WH=X,Y,w,h
 n,m=round(w/6.6),round(h/6.6)
 dots=[(X-8.2+i*(w+16.4)/n,q) for i in range(n+1) for q in (Y-8.2,Y+h+8.2)]+[(q,Y-8.2+i*(h+16.4)/m) for i in range(1,m) for q in (X-8.2,X+w+8.2)]
 o=S(f'{bdefs}{bevel(12,4.5,0)}<g transform="rotate(180 {X+w/2} {Y+h/2})">{bevel(4.5,0,0)}</g><rect x="{X-12}" y="{Y-12}" width="{w+24}" height="{h+24}" fill="none" stroke="#5a3a0a" stroke-width=".8"/><rect x="{X-4.5}" y="{Y-4.5}" width="{w+9}" height="{h+9}" fill="none" stroke="#5a3a0a" stroke-opacity=".7" stroke-width=".7"/>'+''.join(f'<circle cx="{a:.1f}" cy="{b:.1f}" r="1.2" fill="#fff0c0" stroke="#7a500d" stroke-width=".4"/>' for a,b in dots))
 WX,WY,WW,WH=k;return o
def laurel():
 import math
 y0,y1=344,84;o='<path d="M52 356Q34 300 35 210T44 78" fill="none" stroke="url(#gold)" stroke-width="1.6" stroke-linecap="round"/>'
 P=lambda t:tuple((1-t)**2*a+2*t*(1-t)*b+t*t*c for a,b,c in ((50,29,44),(350,214,78)))
 for i in range(13):
  t=.05+i*.074;x,y=P(t);s=1-.35*t
  for sd in (-1,1):o+=f'<path d="M0 0Q{7*s:.1f} {-6*s:.1f} {19*s:.1f} 0Q{7*s:.1f} {6*s:.1f} 0 0Z" transform="translate({x:.1f} {y:.1f}) rotate({-92+sd*36})" fill="url(#gold)" stroke="#5a3a0a" stroke-width=".5"/>'
 x,y=P(1);o+=f'<path d="M0 0Q6-5 16 0Q6 5 0 0Z" transform="translate({x} {y}) rotate(-84)" fill="url(#gold)" stroke="#5a3a0a" stroke-width=".5"/>'
 return S(f'<g>{o}</g><g transform="translate(400 0) scale(-1 1)">{o}</g>','filter:drop-shadow(0 1.5px 1.5px #000b)')
def nb(d,r):# border with scooped corners
 a,b,c,e=d,d,400-d,560-d
 return f'M{a+r} {b}H{c-r}A{r} {r} 0 0 0 {c} {b+r}V{e-r}A{r} {r} 0 0 0 {c-r} {e}H{a+r}A{r} {r} 0 0 0 {a} {e-r}V{b+r}A{r} {r} 0 0 0 {a+r} {b}Z'
fl=lambda x,y,d:f'<g transform="translate({x} {y}) scale({d} 1)"><rect y="-.75" width="46" height="1.5" fill="#e6c476"/><path d="M-7 0l5-4 5 4-5 4Z" fill="#e6c476"/><path d="M46 0q9-9 14-3t-4 6q-6 0-4-4" fill="none" stroke="#e6c476" stroke-width="1.3" stroke-linecap="round"/></g>'
def fancy(i=None,n=75):
 h=walnutbg+R_(0,0,400,560,'background:radial-gradient(75% 60% at 50% 40%,#0000 40%,#0007)')
 h+=S(f'<linearGradient id="gx"><stop stop-color="#fbeebf"/><stop offset="1" stop-color="#c99c43"/></linearGradient><path d="{nb(8,15)}" fill="none" stroke="#120803" stroke-width="3.4"/><path d="{nb(8,15)}" fill="none" stroke="url(#gold)" stroke-width="2.2"/><path d="{nb(12.5,15)}" fill="none" stroke="url(#gold)" stroke-opacity=".7" stroke-width=".8"/>')
 h+=laurel()+R_(LX-12,LY-12,LW+24,LH+24,'box-shadow:0 6px 13px 3px #000c')
 L=letter(LX,LY,LW,i if i is not None else 0,sh='none')
 if i is None:L=L[:L.rindex('<div class="a"')]+'</div>'
 h+=L+R_(LX,LY,LW,LH,'box-shadow:inset 0 4px 10px #000a,inset 0 0 0 1px #0005')+ring_(LX,LY,LW,LH)
 # brass name plate across the bottom of the frame
 X,Y,W,H=46,364,308,70;pp=f'M{X+9} {Y}H{X+W-9}A9 9 0 0 0 {X+W} {Y+9}V{Y+H-9}A9 9 0 0 0 {X+W-9} {Y+H}H{X+9}A9 9 0 0 0 {X} {Y+H-9}V{Y+9}A9 9 0 0 0 {X+9} {Y}Z'
 gb='<linearGradient id="gb" x1="0" y1="0" x2="1" y2=".35"><stop stop-color="#b98d3c"/><stop offset=".2" stop-color="#fbeebf"/><stop offset=".38" stop-color="#d9b45f"/><stop offset=".54" stop-color="#f8e6ad"/><stop offset=".78" stop-color="#b0832f"/><stop offset="1" stop-color="#f0d891"/></linearGradient>'
 h+=S(f'{gb}<path d="{pp}" fill="url(#gb)" stroke="#5a3a0a"/><g transform="translate(200 399) scale(.965 .87) translate(-200 -399)"><path d="{pp}" fill="none" stroke="#6b4508" stroke-opacity=".6"/></g>{screw(X+15,Y+H/2,1)}{screw(X+W-15,Y+H/2,-1.4)}','filter:drop-shadow(0 4px 4px #000b)')
 e='text-shadow:0 1px 0 #fff3cb'
 h+=T(X,Y+7,W,DOC,16,RO,'#2a1804','center',e)+S(f'<path d="M{X+38} {Y+28.5}H{X+W-38}" stroke="#6b4508" stroke-opacity=".65" stroke-width=".9"/><path d="M200 {Y+25.5}l3 3-3 3-3-3Z" fill="#6b4508"/>')+T(X,Y+31,W,'Your Piece',16.5,RO,'#7d1019','center',e)
 if i is not None:h+=T(X,Y+48.5,W,P9[i][1],15,YE,'#2a1804','center',e)
 h+=gt(0,437,400,'Leader Unlocked',22)+S(fl(103,451,-1)+fl(297,451,1))
 # leader medal and plate
 X,Y,W,H=74,467,256,60
 h+=S(f'<rect x="{X}" y="{Y+5}" width="{W}" height="50" rx="25" fill="#160a04" stroke="url(#gold)" stroke-width="1.8"/><rect x="{X+4}" y="{Y+9}" width="{W-8}" height="42" rx="21" fill="none" stroke="#c99c43" stroke-opacity=".5" stroke-width=".8"/><circle cx="{X+27}" cy="{Y+30}" r="31" fill="url(#gb)" stroke="#5a3a0a"/><circle cx="{X+27}" cy="{Y+30}" r="26.500" fill="#54483c" stroke="#5a3a0a"/>'.replace('.500','.5')+''.join(f'<circle cx="{X+27+28.8*np.cos(a):.2f}" cy="{Y+30+28.8*np.sin(a):.2f}" r=".95" fill="#fff0c0" stroke="#7a500d" stroke-width=".35"/>' for a in np.linspace(0,2*np.pi,36,endpoint=False)),'filter:drop-shadow(0 3px 4px #000a)')+face(X+1,Y+4,52,26)
 h+=gt(X+58,Y+10,170,'Gough Whitlam',20.5)+T(X+58,Y+34,170,'Labor Leader',14.5,YE,'#f3dfae')+lock(X+W-14,Y+30,'#e7c778','#2a1804',11.5)
 h+=T(33,530.5,120,'Replica letter',12.5,MA,'#e0c88f','left')
 if i is not None:h+=T(247,530.5,120,f'Card {n} of 75',12.5,MA,'#e0c88f','right')
 return h
back=lambda k:f'<div class="card" style="background:#1c0e06">{fancy()}</div>'
if __name__=='__main__':
 open('back1.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+f'<style>body{{width:900px;padding:0}}</style><div class="wrap" id="all" style="display:flex;gap:40px;padding:30px;background:#2b2721">{flat("steps",7,75)}<div class="bk">{fancy(7,75)}</div></div>')
