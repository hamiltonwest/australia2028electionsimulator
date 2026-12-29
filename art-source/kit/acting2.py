import sys
from shapely.geometry import Point,Polygon
from shapely.ops import unary_union
s=open('textured.py').read();exec(s[:s.index("open('tex.html'")])
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in ('anton/index.css','barlow-condensed/500.css','barlow-condensed/600.css','barlow-condensed/700.css','barlow-condensed/700-italic.css','kaushan-script/index.css','reenie-beanie/index.css'))
A='/home/claude/australia2028electionsimulator/assets/img/';DK='#14211c';CRM='#f8f3e4'

CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in ('alfa-slab-one/index.css','oswald/500.css','oswald/600.css'))
from datetime import date
C=A+'cards/'
CX,CY,R=200,250,158
pol=lambda r,a:(CX+r*math.sin(math.radians(a)),CY-r*math.cos(math.radians(a)))
circ=Point(CX,CY).buffer(R,128)
AN,RO=50,R+62
head=Polygon([pol(RO,a) for a in range(-AN,AN+1,2)]+[pol(R-20,a) for a in range(AN,-AN-1,-2)])
tab=Polygon([(148,62),(158,13),(242,13),(252,62)])
foot=Polygon([(78,398),(322,398),(362,438),(362,528),(38,528),(38,438)])
sm_=lambda g,r:g.buffer(-r,32).buffer(2*r,32).buffer(-r,32)
head=sm_(unary_union([head,tab]),7);foot=sm_(foot,9)
inner=unary_union([circ,head,foot]);inner=inner.buffer(7,32).buffer(-7,32);outer=inner.buffer(14,64);outer=outer.buffer(9,32).buffer(-9,32)
def P(g):return ''.join('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in q.exterior.coords)+'Z' for q in (g.geoms if hasattr(g,'geoms') else [g]))
OUT,INN,CIR=P(outer),P(inner),P(circ)
CSS+=f'''<style>body{{background:#2a2620;padding:16px;gap:0;width:1340px}}.wrap{{padding:6px 14px 18px}}.dc{{position:relative;width:400px;height:556px;filter:drop-shadow(1px 1.5px 0 #d9ceb2) drop-shadow(1px 1.5px 0 #b9ab8a) drop-shadow(3px 12px 12px #000b)}}.dc>*,.dc .a{{position:absolute}}.dc>svg{{left:0;top:0;width:400px;height:560px;overflow:visible}}.bc{{font-family:'Barlow Condensed';line-height:1;white-space:nowrap}}</style>'''
NAT=dict(c='#0a6a47',l='#1b8a60',d='#064a31',t='#ffe08a',logo='nat.png',lw=74,name='Nationals');ALP=dict(c='#b21d2b',l='#cf3d49',d='#7d101b',t='#ffe08a',logo='alp.png',lw=66,name='Labor')
from PIL import Image as I_
import io as io_
def mk(f,inv,out):
 a=I_.open(f).convert('RGBA');al=a.split()[3]
 if inv:
  al=al.point(lambda v:255-v);b=al.crop((8,8,al.width-8,al.height-8));al=b.crop(b.getbbox())
 z=I_.new('RGBA',al.size,(0,0,0,0));z.putalpha(al);z.save(out)
mk(A+'logos/nat.png',0,'m-nat.png');mk(A+'logos/alp.png',1,'m-alp.png')
def logo(p,cx,cy,col=None):
 w,h=(76,23.4) if p is NAT else (60,18);f=uri('m-nat.png' if p is NAT else 'm-alp.png')
 return f'<div style="left:{cx-w/2}px;top:{cy-h/2}px;width:{w}px;height:{h}px;background:{col or p["c"]};-webkit-mask:url({f}) center/contain no-repeat"></div>'

rays=lambda c:'<g fill="%s" opacity=".42">'%c+''.join(f'<path d="M{CX} {CY}L{CX+520*math.cos(a):.1f} {CY+520*math.sin(a):.1f}L{CX+520*math.cos(a+.05):.1f} {CY+520*math.sin(a+.05):.1f}Z"/>' for a in [i*math.pi/32 for i in range(64)])+'</g>'
def shell(p,uid,title,size,sp,no):
 return f"""<svg viewBox="0 0 400 560"><clipPath id="o{uid}"><path d="{OUT}"/></clipPath><clipPath id="i{uid}"><path d="{INN}"/></clipPath><path d="{OUT}" fill="{CRM}"/><g clip-path="url(#o{uid})"><rect width="400" height="560" fill="#fff" filter="url(#fibre)" opacity=".2" style="mix-blend-mode:multiply"/></g><g clip-path="url(#i{uid})"><rect width="400" height="560" fill="{p['c']}"/>{rays(p['l'])}</g><path d="{INN}" fill="none" stroke="{DK}" stroke-width="5" stroke-linejoin="round"/><path d="{P(inner.buffer(-6.5,32))}" fill="none" stroke="url(#gold)" stroke-width="1.5"/><path d="{P(outer.buffer(-5,32))}" fill="none" stroke="url(#gold)" stroke-width="1.3"/>
<path id="t{uid}" d="M{pol(R+14,-60)[0]:.1f} {pol(R+14,-60)[1]:.1f}A{R+14} {R+14} 0 0 1 {pol(R+14,60)[0]:.1f} {pol(R+14,60)[1]:.1f}" fill="none"/><g font-family="Alfa Slab One" font-size="{size}" text-anchor="middle" letter-spacing="{sp}"><text fill="{p['d']}" transform="translate(1.5 2.5)"><textPath href="#t{uid}" startOffset="50%">{title}</textPath></text><text fill="#fff8e6"><textPath href="#t{uid}" startOffset="50%">{title}</textPath></text></g>
<text x="200" y="33.500" font-family="Oswald" font-weight="600" font-size="13.500" text-anchor="middle" letter-spacing=".6" fill="{p['t']}">AP–{no:02d}</text></svg>""".replace('.500','.5')
# the number plate, set into the foot of the card
def plate(t,p):return f'''<svg viewBox="0 0 400 560"><rect x="152" y="509" width="96" height="29" rx="8" fill="{CRM}" stroke="{DK}" stroke-width="4"/><rect x="156" y="513" width="88" height="21" rx="5" fill="none" stroke="#c79a45" stroke-width="1.1"/></svg><div style="left:140px;top:510px;width:120px;height:28px;filter:url(#foilf)"><div class="a" style="inset:0;text-align:center;font:20px/29px 'Bebas Neue';letter-spacing:1.2px;text-indent:1.2px;background:linear-gradient(100deg,#6f490a 24%,#b98a30 38%,#7a500d 48%,#c99c43 57%,#6b4508 72%);-webkit-background-clip:text;color:transparent">{t}</div></div>'''
ring=lambda:f'<path d="{CIR}" fill="none" stroke="{DK}" stroke-width="7"/><path d="{P(circ.buffer(-5,128))}" fill="none" stroke="url(#gold)" stroke-width="2.6"/>'
def nameplate(name,sub,p,y=0):
 fs=min(29,29*14.2/max(14.2,len(name)))
 return f"""<svg viewBox="0 0 400 560"><g text-anchor="middle"><text x="201" y="{471+y+1.6}" font-family="Alfa Slab One" font-size="{fs:.1f}" fill="{p['d']}">{name}</text><text x="200" y="{470+y}" font-family="Alfa Slab One" font-size="{fs:.1f}" fill="#fff8e6">{name}</text><path d="M58 {489+y}H98M302 {489+y}H342" stroke="#d8b25c" stroke-width="1.6"/><text x="200" y="{495+y}" font-family="Oswald" font-weight="500" font-size="17" fill="{p['t']}">{sub}</text></g></svg>"""
note_=lambda:"""<svg viewBox="0 0 90 84" style="left:10px;top:318px;width:88px;height:82px;transform:rotate(-8deg);filter:drop-shadow(1px 3px 2px #0006)"><path d="M3 5H86V66Q79 74 68 79H3Z" fill="#fbe27a"/><path d="M86 66Q76 68 68 79Q70 71 66 66Z" fill="#dcbd4a"/><text font-family="Reenie Beanie" font-size="30" fill="#1f3f8f" text-anchor="middle"><tspan x="43" y="36">Back</tspan><tspan x="43" y="60">Monday!</tspan></text></svg>"""
pic=lambda src,w,x,y,k,d=1:f'<img src="{src}" style="width:{w*d:.1f}px;left:{x}px;top:{y}px;filter:{"saturate(.74) brightness(1.05)" if k=="v" else "contrast(1.03) saturate(1.04)"}">'
def card(k,p,name,when,src,w,x,y,no):
 return f"""<div class="wrap"><div class="dc">{shell(p,k,'ACTING PM',36.5,2.2,no)}<div style="left:{CX-R}px;top:{CY-R}px;width:{2*R}px;height:{2*R}px;border-radius:50%;overflow:hidden;background:#333">{pic(src,w,x,y,k)}</div>
<svg viewBox="0 0 400 560">{ring()}<ellipse cx="200" cy="411" rx="54" ry="22" fill="{CRM}" stroke="{DK}" stroke-width="4"/><ellipse cx="200" cy="411" rx="49.5" ry="17.500" fill="none" stroke="url(#gold)" stroke-width="1.2"/></svg>{logo(p,200,411)}{note_()}{nameplate(name,'Deputy PM, '+when,p,-3)}{plate(f'{SN[k]:03d}/250',p)}</div></div>""".replace('17.500','17.5')
def fit(src,W0,top,chin,cx,H=186,at=26,up=0):
 # every head the same height, sitting at the same level
 k=H/(chin-top);return src,round(W0*k,1),round(R-cx*k,1),round(at-(top+up)*k,1)
cards=[('a',NAT,'John Anderson','1999 to 2005',*fit('ap-john-anderson.png',640,-17,212,316,at=22,up=60),1),('v',NAT,'Mark Vaile','2005 to 2007',*fit(C+'mark-vaile.webp',640,13,137,302),2),('s',ALP,'Wayne Swan','2010 to 2013',*fit(C+'wayne-swan.webp',640,132,340,318),3),('t',NAT,'Warren Truss','2013 to 2016',*fit(C+'warren-truss.webp',640,82,390,345),4),('m',NAT,'Michael McCormack','2018 to 2021',*fit('ap-michael-mccormack.png',462,2,188,228,up=60),5),('r',ALP,'Richard Marles','since 2022',*fit(C+'richard-marles.webp',640,103,258,313),6)]
info=dict(a=((1999,7,20),(2005,7,6),'July 1999 to July 2005','Howard','Gwydir, NSW','Handed the keys to Mark Vaile.'),v=((2005,7,6),(2007,12,3),'July 2005 to Dec 2007','Howard','Lyne, NSW','Signed the US trade deal.'),s=((2010,6,24),(2013,6,27),'June 2010 to June 2013','Gillard','Lilley, Qld','Treasurer through the GFC.'),t=((2013,9,18),(2016,2,18),'Sept 2013 to Feb 2016','Abbott, Turnbull','Wide Bay, Qld','Left on his own terms.'),m=((2018,2,26),(2021,6,22),'Feb 2018 to June 2021','Turnbull, Morrison','Riverina, NSW','Barnaby Joyce came back for it.'),r=((2022,5,23),None,'Since May 2022','Albanese','Corio, Vic','Runs Defence as well.'))
SN=dict(a=41,v=112,s=7,t=198,m=63,r=150)
def back(c):
 k,p,name,when,src,w,x,y,no=c;a,b,span,pms,seat,line=info[k]
 big,lab=(f'{(date(*b)-date(*a)).days:,}','days as Deputy PM') if b else ('2022','In the job since')
 d=.29;O=lambda x_,y_,sz,t_,col,wt=500,an='middle':f'<text x="{x_}" y="{y_}" font-family="Oswald" font-weight="{wt}" font-size="{sz}" fill="{col}" text-anchor="{an}">{t_}</text>'
 dy=0 if b else 0
 return f"""<div class="wrap"><div class="dc">{shell(p,'b'+k,'MINDING THE SHOP',22.5,.5,no)}<svg viewBox="0 0 400 560"><path d="{CIR}" fill="{CRM}"/><clipPath id="c{k}"><path d="{CIR}"/></clipPath><g clip-path="url(#c{k})"><rect y="80" width="400" height="340" fill="#fff" filter="url(#fibre)" opacity=".2" style="mix-blend-mode:multiply"/><g transform="translate(200 250)" fill="none" stroke="{p['c']}" stroke-width=".6" opacity=".16">{''.join(f'<ellipse rx="150" ry="{58+i*2}" transform="rotate({i*10})"/>' for i in range(18))}</g><circle cx="200" cy="250" r="112" fill="{CRM}" opacity=".72"/></g>{ring()}
{O(200,143,16.5,span,'#5d5340') if b else O(200,143,17,lab,'#5d5340')}<text x="200" y="{212}" font-family="Alfa Slab One" font-size="66" text-anchor="middle" fill="{p['c']}">{big}</text>{O(200,240,19,lab if b else 'and still there',DK,600)}
<path d="M92 258H308" stroke="#c79a45" stroke-width="1.8"/><path d="M200 270V318" stroke="#c9b98f" stroke-width="1.2"/>
{O(136,284,14.5,'Deputy to',p['c'])}{O(136,308,18.5 if len(pms)<13 else 15.5,pms,DK,600)}{O(264,284,14.5,'Seat',p['c'])}{O(264,308,18.5 if len(seat)<14 else 15.5,seat,DK,600)}
<path d="M112 328H288" stroke="#c79a45" stroke-width="1.8"/>{O(200,353,15.5,line,'#5d5340')}</svg>
<div style="left:58px;top:430px;width:66px;height:66px;border-radius:50%;overflow:hidden;background:#333;box-shadow:0 0 0 2px #e2c06a,0 0 0 4px {DK}">{pic(src,w*.235,x*.235-2,y*.235,k)}</div>
<svg viewBox="0 0 400 560">{O(138,454,16,'Leader Unlocked',p['t'],500,'start')}<text x="138" y="482" font-family="Alfa Slab One" font-size="{min(22,22*13.5/max(13.5,len(name))):.1f}" fill="#fff8e6">{name}</text></svg>
<div style="left:326px;top:450px;width:0;height:0"></div><div style="left:246px;top:437px;width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,#f8e6ad,#c79a45)"></div>{lock(251,441,14)}{plate(f'{no} of 6',p)}</div></div>"""
H='<!doctype html><meta charset=utf-8>'+CSS+defs
open('acting.html','w').write(H+''.join(card(*c) for c in cards))
open('acting-b.html','w').write(H+''.join(back(c) for c in cards))
