import sys
from shapely.geometry import Point,Polygon
from shapely.ops import unary_union
s=open('textured.py').read();exec(s[:s.index("open('tex.html'")])
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in ('anton/index.css','barlow-condensed/500.css','barlow-condensed/600.css','barlow-condensed/700.css','barlow-condensed/700-italic.css','kaushan-script/index.css','reenie-beanie/index.css'))
A='/home/claude/australia2028electionsimulator/assets/img/';DK='#14211c';CRM='#f8f3e4'
CX,CY,R=200,266,163
circ=Point(CX,CY).buffer(R,128)
# crest: a stepped head like an office door plate; foot: a desk nameplate
top=Polygon([(54,40),(150,40),(162,24),(238,24),(250,40),(346,40),(346,104),(292,168),(108,168),(54,104)])
foot=Polygon([(110,372),(290,372),(352,440),(352,520),(48,520),(48,440)])
rnd=lambda g,r:g.buffer(-r).buffer(2*r).buffer(-r) if r else g
top,foot=top.buffer(-9).buffer(9),foot.buffer(-9).buffer(9)
inner=unary_union([circ,top,foot]);outer=inner.buffer(15,64);outer=outer.buffer(6).buffer(-6)
def P(g):
 return ''.join('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in q.exterior.coords)+'Z' for q in (g.geoms if hasattr(g,'geoms') else [g]))
OUT,INN,CIR=P(outer),P(inner),P(circ)
CSS+=f'''<style>body{{background:#2a2620;padding:16px;gap:0;width:1340px}}.wrap{{padding:6px 14px 18px}}.dc{{position:relative;width:400px;height:560px;filter:drop-shadow(1px 1.5px 0 #d9ceb2) drop-shadow(1px 1.5px 0 #b9ab8a) drop-shadow(3px 12px 12px #000b)}}.dc>*,.dc .a{{position:absolute}}.dc>svg{{left:0;top:0;width:400px;height:560px;overflow:visible}}.bc{{font-family:'Barlow Condensed';line-height:1;white-space:nowrap}}</style>'''
NAT=dict(c='#0a6a47',l='#1b8a60',d='#064a31',t='#ffe08a',logo='nat.png',lw=74,name='Nationals');ALP=dict(c='#b21d2b',l='#cf3d49',d='#7d101b',t='#ffe08a',logo='alp.png',lw=66,name='Labor')
rays=lambda c:'<g fill="%s" opacity=".5">'%c+''.join(f'<path d="M200 266L{200+500*math.cos(a):.1f} {266+500*math.sin(a):.1f}L{200+500*math.cos(a+.06):.1f} {266+500*math.sin(a+.06):.1f}Z"/>' for a in [i*math.pi/26 for i in range(52)])+'</g>'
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
def frame_(p,mid,uid):
 return f'''<svg viewBox="0 0 400 560"><clipPath id="o{uid}"><path d="{OUT}"/></clipPath><clipPath id="i{uid}"><path d="{INN}"/></clipPath><path d="{OUT}" fill="{CRM}"/><g clip-path="url(#o{uid})"><rect width="400" height="560" fill="#fff" filter="url(#fibre)" opacity=".22" style="mix-blend-mode:multiply"/></g>
<g clip-path="url(#i{uid})"><rect width="400" height="560" fill="{p['c']}"/>{rays(p['l'])}</g><path d="{INN}" fill="none" stroke="{DK}" stroke-width="7" stroke-linejoin="round"/><path d="{P(outer.buffer(-6.5))}" fill="none" stroke="url(#gold)" stroke-width="1.6"/>{mid}</svg>'''
def card(k,p,name,when,src,w,x,y,no):
 u=k
 ph=f'''<div style="left:{CX-R}px;top:{CY-R}px;width:{2*R}px;height:{2*R}px;border-radius:50%;overflow:hidden;background:#333"><img src="{src}" style="width:{w}px;left:{x}px;top:{y}px;filter:{'saturate(.74) brightness(1.05)' if k=='v' else 'contrast(1.03) saturate(1.04)'}"></div>'''
 fs=min(35,35*13/max(13,len(name)))
 return f'''<div class="wrap"><div class="dc">{frame_(p,'',u)}{ph}
<svg viewBox="0 0 400 560"><path d="{CIR}" fill="none" stroke="{DK}" stroke-width="8"/><path d="{P(circ.buffer(-5.5,128))}" fill="none" stroke="url(#gold)" stroke-width="2.6"/>
<g font-family="Anton" text-anchor="middle"><text x="200" y="103" font-size="62" letter-spacing="1" fill="#fff" stroke="{DK}" stroke-width="9" stroke-linejoin="round" paint-order="stroke">ACTING PM</text></g></svg><div style="left:140px;top:30px;width:120px;text-align:center;font:16px/16px 'Bebas Neue';letter-spacing:.8px;color:#ffe08a">AP–{no:02d}</div>
<svg viewBox="0 0 90 84" style="left:22px;top:338px;width:92px;height:86px;transform:rotate(-8deg);filter:drop-shadow(1px 3px 2px #0006)"><path d="M3 5H86V66Q79 74 68 79H3Z" fill="#fbe27a"/><path d="M86 66Q76 68 68 79Q70 71 66 66Z" fill="#dcbd4a"/><text font-family="Reenie Beanie" font-size="30" fill="#1f3f8f" text-anchor="middle"><tspan x="43" y="36">Back</tspan><tspan x="43" y="60">Monday!</tspan></text></svg>
<div class="bc" style="left:62px;top:{470-fs/2:.0f}px;font-size:{fs:.0f}px;font-weight:700;font-style:italic;color:#fff">{name}</div><svg viewBox="0 0 400 560"><path d="M62 490H252" stroke="url(#gold)" stroke-width="1.8"/><ellipse cx="300" cy="486" rx="45" ry="27" fill="{CRM}" stroke="{DK}" stroke-width="3.5"/></svg>
<div class="bc" style="left:62px;top:496px;font-size:18px;font-weight:600;color:{p['t']}">{when}</div>
{logo(p,300,486)}
</div></div>'''
C=A+'cards/'
def fit(src,W0,top,chin,cx,H=192,at=27,up=0):
 # every head the same height, sitting at the same level
 k=H/(chin-top);return src,round(W0*k,1),round(R-cx*k,1),round(at-(top+up)*k,1)
cards=[('a',NAT,'John Anderson','1999 to 2005',*fit(C+'john-anderson.webp',640,-2,212,316,at=7),1),('v',NAT,'Mark Vaile','2005 to 2007',*fit(C+'mark-vaile.webp',640,13,137,302),2),('s',ALP,'Wayne Swan','2010 to 2013',*fit(C+'wayne-swan.webp',640,132,340,318),3),('t',NAT,'Warren Truss','2013 to 2016',*fit(C+'warren-truss.webp',640,82,390,345),4),('m',NAT,'Michael McCormack','2018 to 2021',*fit('ap-michael-mccormack.png',462,2,188,228,up=60),5),('r',ALP,'Richard Marles','Since 2022',*fit(C+'richard-marles.webp',640,103,258,313),6)]

def back(k,p,name,no,rows,note,src,w,x,y):
 n=len(rows);y0=176
 rr=''.join(f'<div class="bc" style="left:0;width:400px;text-align:center;top:{y0+i*49}px;font-size:16px;font-weight:600;color:{p["c"]}">{a}</div><div class="bc" style="left:0;width:400px;text-align:center;top:{y0+17+i*49}px;font-size:22px;font-weight:700;color:{DK}">{b}</div>' for i,(a,b) in enumerate(rows))
 fs=min(38,38*13/max(13,len(name)))
 return f"""<div class="wrap"><div class="dc">{frame_(p,'','b'+k)}<svg viewBox="0 0 400 560"><path d="{CIR}" fill="{CRM}" stroke="{DK}" stroke-width="8"/><path d="{P(circ.buffer(-5.5,128))}" fill="none" stroke="url(#gold)" stroke-width="2.6"/></svg>
<div class="bc" style="left:0;width:400px;text-align:center;top:{75-fs/2:.0f}px;font-size:{fs:.0f}px;font-weight:700;font-style:italic;color:#fff">{name}</div><div style="left:140px;top:30px;width:120px;text-align:center;font:16px/16px 'Bebas Neue';letter-spacing:.8px;color:#ffe08a">AP–{no:02d}</div>
<div class="bc" style="left:0;width:400px;text-align:center;top:134px;font-size:25px;font-weight:700;color:{DK}">Minding the Shop</div><svg viewBox="0 0 400 560"><path d="M150 164H250" stroke="url(#gold)" stroke-width="2"/></svg>{rr}
<div class="bc" style="left:98px;width:204px;top:{y0+n*49+3}px;text-align:center;white-space:normal;font-size:17px;line-height:1.12;font-weight:500;color:#4a4433">{note}</div>
<div style="left:62px;top:446px;width:60px;height:60px;border-radius:50%;overflow:hidden;background:#333;box-shadow:0 0 0 2px #e2c06a"><img src="{src}" style="width:{w}px;left:{x}px;top:{y}px"></div>
<div class="bc" style="left:134px;top:454px;font-size:18px;font-weight:600;color:{p['t']}">Leader Unlocked</div><div class="bc" style="left:134px;top:475px;font-size:23px;font-weight:700;color:#fff">{name}</div>
<div style="left:310px;top:447px;width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#f8e6ad,#c79a45)"></div>{lock(315.5,451.5,15)}</div></div>"""
bk=back('m',NAT,'Michael McCormack',5,[('Deputy PM','February 2018 to June 2021'),('Deputy to','Turnbull and Morrison'),('Seat','Riverina, New South Wales')],'Lost the job when Barnaby Joyce came back for it.',C+'michael-mccormack.webp',122,-31,0)
H='<!doctype html><meta charset=utf-8>'+CSS+defs
open('acting.html','w').write(H+''.join(card(*c) for c in cards))
open('acting-fb.html','w').write(H+'<style>body{width:900px}</style>'+card(*cards[4])+bk)
