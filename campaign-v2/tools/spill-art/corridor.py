"""Outside the caucus room, drawn once to pictures. Everything solid comes from solid.py: one eye, one lamp.
Usage: python3 corridor.py  (writes to assets/img/spill)"""
import io,json,os,random,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from playwright.sync_api import sync_playwright
from solid import *
from solid import P as PX,_n
random.seed(8)
DEFS='''<defs>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2727"/><stop offset="1" stop-color="#2f3a36"/></linearGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffd58a" stop-opacity=".62"/><stop offset=".4" stop-color="#e9b765" stop-opacity=".26"/><stop offset="1" stop-color="#d9a34e" stop-opacity="0"/></radialGradient>
<radialGradient id="cool"><stop offset="0" stop-color="#8fc0ff" stop-opacity=".34"/><stop offset="1" stop-color="#6fa0e8" stop-opacity="0"/></radialGradient>
<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d5d33"/><stop offset=".55" stop-color="#75492600"/><stop offset=".55" stop-color="#754926"/><stop offset="1" stop-color="#5a361b"/></linearGradient>
<linearGradient id="woodv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93623a"/><stop offset="1" stop-color="#5b371c"/></linearGradient>
<linearGradient id="frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b4e2b"/><stop offset="1" stop-color="#4a2c16"/></linearGradient>
<linearGradient id="brass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6426"/><stop offset=".35" stop-color="#f1d28a"/><stop offset=".6" stop-color="#c99a45"/><stop offset="1" stop-color="#6f4d1b"/></linearGradient>
<linearGradient id="brassv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c67a"/><stop offset="1" stop-color="#94692a"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c332c"/><stop offset="1" stop-color="#0f1d19"/></linearGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d625f"/><stop offset=".35" stop-color="#d6dad6"/><stop offset="1" stop-color="#4d524f"/></linearGradient>
<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4d49"/><stop offset=".18" stop-color="#2b2d2a"/><stop offset="1" stop-color="#121311"/></linearGradient>
<linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a3c"/><stop offset="1" stop-color="#7a4d28"/></linearGradient>
<linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2ad62"/><stop offset="1" stop-color="#8a5a2c"/></linearGradient>
<radialGradient id="foam" cx=".35" cy=".3"><stop offset="0" stop-color="#5a5d59"/><stop offset="1" stop-color="#0d0e0d"/></radialGradient>
<pattern id="weave" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#8b6233"/><path d="M0 2.500h7M7 7.500h7" stroke="#d2a262" stroke-width="3.600" stroke-linecap="round"/><path d="M0 7.500h7M7 2.500h7" stroke="#6b4823" stroke-width="3.200" stroke-linecap="round"/></pattern>
<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f9b78"/><stop offset=".45" stop-color="#176b50"/><stop offset="1" stop-color="#0a3a2b"/></linearGradient><linearGradient id="fall" x1="0" y1=".15" x2="1" y2=".7"><stop offset="0" stop-color="#ffd58a" stop-opacity=".2"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#050302" stop-opacity=".42"/></linearGradient><linearGradient id="round" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe0a0" stop-opacity=".22"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0a0502" stop-opacity=".6"/></linearGradient><pattern id="pile" width="6" height="4" patternUnits="userSpaceOnUse"><path d="M1 1h1.400M4 3h1.400" stroke="#4c7a69" stroke-width=".8"/></pattern><linearGradient id="deskw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a31"/><stop offset=".5" stop-color="#553218"/><stop offset="1" stop-color="#22120a"/></linearGradient><radialGradient id="tea" cx=".4" cy=".35"><stop offset="0" stop-color="#6b3f1f"/><stop offset="1" stop-color="#2a1408"/></radialGradient><linearGradient id="china" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4ecd8"/><stop offset="1" stop-color="#a59a80"/></linearGradient><linearGradient id="pen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#565a54"/><stop offset=".22" stop-color="#d3d8d1"/><stop offset=".36" stop-color="#4a4d48"/><stop offset=".75" stop-color="#151614"/><stop offset="1" stop-color="#33352f"/></linearGradient><filter id="b2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2"/></filter><filter id="b5" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter><filter id="b12" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12"/></filter></defs>'''
def grain(x,y,w,h,n,c='#2e190a',vert=True,o=.22):
    s=''
    for _ in range(n):
        t=random.random();j=random.uniform(-3,3);op=round(random.uniform(.25,1)*o,2);sw=round(random.uniform(.4,1.3),1)
        s+=f'<path d="M{x+w*t:.1f} {y}q{j:.1f} {h/3:.0f} 0 {h/2:.0f}t0 {h/2:.0f}" ' if vert else f'<path d="M{x} {y+h*t:.1f}q{w/3:.0f} {j:.1f} {w/2:.0f} 0t{w/2:.0f} 0" '
        s+=f'stroke="{c}" stroke-width="{sw}" opacity="{op}" fill="none"/>'
    return s
def panel(x,y,w,h):
    # A recessed panel: dark on the edges nearest the light, bright on the far ones.
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#000" opacity=".16"/><path d="M{x} {y+h}V{y}H{x+w}" fill="none" stroke="#24130699" stroke-width="3"/><path d="M{x+w} {y}V{y+h}H{x}" fill="none" stroke="#d09a62" stroke-width="1.600" opacity=".6"/><rect x="{x+5}" y="{y+5}" width="{w-10}" height="{h-10}" fill="none" stroke="#b9844f" stroke-width=".8" opacity=".35"/>'
def handle(px,py,h):
    X,Y=at(px,py+h/2,0);H=h/152
    return f'<rect x="{px+3}" y="{py+8}" width="8" height="{h}" rx="4" opacity=".5" filter="url(#b2)"/>'+box((X,Y,.008),(.085,H,.016),'#a87b34')+cyl((X,Y-H*.38,.01),(X,Y-H*.38,.09),.014,'#c99a45')+cyl((X,Y+H*.38,.01),(X,Y+H*.38,.09),.014,'#c99a45')+cyl((X,Y-H*.45,.095),(X,Y+H*.45,.095),.021,'#e2b85f')
def leaf(x,y,w,h,side):
    hx=x+(w-15 if side<0 else 9)
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#woodv)"/>{grain(x+2,y,w-4,h,30)}{panel(x+15,y+20,w-30,h*.46)}{panel(x+15,y+h*.46+38,w-30,h*.54-78)}<rect x="{x+4}" y="{y+h-26}" width="{w-8}" height="20" fill="url(#brassv)"/><path d="M{x+4} {y+h-26}h{w-8}" stroke="#fbe6ae" stroke-width="1" opacity=".7"/>'+handle(hx+3,y+h*.42-7,88)
def doors(x,y,w,h,open_=False):
    f=13;ix,iy,iw,ih=x+f,y+f,w-2*f,h-f;s=wallshadow(x,y,w,h,.03,.55,2)
    L,T=at(x,y,0);Rr=at(x+w,y,0)[0];l,t=at(ix,iy,0);r_=at(ix+iw,iy,0)[0];jd=.07
    if not open_:s+=f'<rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" fill="#120a05"/>'+leaf(ix+1,iy+2,iw/2-2,ih-3,-1)+leaf(ix+iw/2+1,iy+2,iw/2-2,ih-3,1)
    else:
        q=lambda pts,fill,o=1:'<polygon points="'+' '.join('%.1f,%.1f'%PX(p) for p in pts)+f'" fill="{fill}" opacity="{o}"/>'
        B=-5;C=2.75;s+=f'<clipPath id="dw"><rect x="{ix}" y="{iy}" width="{iw}" height="{ih}"/></clipPath><g clip-path="url(#dw)">'
        s+=q([(-4,C,0),(4,C,0),(4,C,B),(-4,C,B)],'#b9a07a')+q([(-4,0,B),(4,0,B),(4,C,B),(-4,C,B)],'url(#room)')+q([(-4,0,0),(4,0,0),(4,0,B),(-4,0,B)],'#2a4a3e')
        for i in range(-6,7):s+='<path d="M%.1f %.1fL%.1f %.1f" stroke="#6b4019" stroke-width=".8" opacity=".35"/>'%(*PX((i*.45,0,B)),*PX((i*.45,C,B)))
        for zz in(-1.2,-2.6,-4):
            for xx in(-.7,.5):px_,py_=PX((xx,C,zz));k=F/(D-zz)*.12;s+=f'<ellipse cx="{px_:.1f}" cy="{py_:.1f}" rx="{k:.1f}" ry="{k*(C-1.5)/(D-zz):.1f}" fill="#fff3cf"/>'
        s+=q([(-4,.12,B+.01),(4,.12,B+.01),(4,0,B+.01),(-4,0,B+.01)],'#5a3519')
        s+=box((-.2,.72,-4),(1.5,.05,.6),'#9a6a3c')+box((-.2,.35,-3.75),(1.4,.7,.05),'#7a4d28',edge=0)+box((-.35,.9,-3.95),(.34,.32,.3),'#efe9d8')+box((-.35,1.063,-3.95),(.16,.004,.03),'#1b1a17',edge=0)
        for row,zz in enumerate((-3.0,-2.15,-1.3)):
            for i in range(-3,3):
                cx=-.1+i*.62+(row%2)*.31;px_,py_=PX((cx,0,zz));k=F/(D-zz);s+=f'<ellipse cx="{px_+7:.0f}" cy="{py_:.0f}" rx="{.33*k:.0f}" ry="{.33*k*1.5/(D-zz)*.8:.0f}" opacity=".45" filter="url(#b2)"/>'
                for p_ in(-.2,.2):s+=cyl((cx+p_,0,zz+.02),(cx+p_,.42,zz+.02),.014,'#aeb4ae',n=14)
                s+=box((cx,.44,zz-.2),(.5,.07,.46),'#2a8a68')+box((cx,.72,zz),(.5,.5,.075),'#2f9572',rot(0,6),edge=.8)
        W=(r_-l)/2
        for hx,sg in((l,1),(r_,-1)):
            R=rot(sg*78);c=np.array([hx,t/2,-.03])+R@np.array([sg*W/2,0,0]);s+=box(c,(W-.01,t-.01,.045),'#9a673b',R,edge=.5)
            g=lambda u,v,e=.0235:c+R@np.array([sg*(u-.5)*W,(v-.5)*t,e])
            for v0,v1 in((.52,.94),(.12,.45)):
                P4=[g(.14,v1),g(.86,v1),g(.86,v0),g(.14,v0)];s+=q(P4,'#000',.2)
                ln=lambda i,j,cl,wd:'<path d="M%.1f %.1fL%.1f %.1f" stroke="%s" stroke-width="%s"/>'%(*PX(P4[i]),*PX(P4[j]),cl,wd)
                s+=ln(0,1,'#241306',1.6)+ln(0,3,'#241306',1.6)+ln(1,2,'#d09a62',1)+ln(2,3,'#d09a62',1)
            s+=q([g(.03,.075),g(.97,.075),g(.97,.02),g(.03,.02)],'#b98a3e')+cyl(g(.9,.39,.075),g(.9,.56,.075),.02,'#e2b85f')+cyl(g(.9,.41,.02),g(.9,.41,.075),.012,'#c99a45')+cyl(g(.9,.54,.02),g(.9,.54,.075),.012,'#c99a45')
        s+='</g>'
    # the frame stands proud of the wall, so its inner sides and the underside of its head show
    for x0,x1 in((L,l),(r_,Rr)):s+=box(((x0+x1)/2,T/2,jd/2),(x1-x0,T,jd),'#8a5a32')
    s+=box(((L+Rr)/2,(T+t)/2,jd/2),(Rr-L,T-t,jd),'#8a5a32')
    for x0 in(x,x+w-f):s+=grain(x0,y+4,f,h-4,6,o=.3)
    s+=box(((L+Rr)/2,T+.03,.07),(Rr-L+.1,.07,.14),'#9a6a3c')
    return s+f'<rect x="{ix}" y="{iy}" width="{iw}" height="8" opacity=".32" filter="url(#b2)"/>'
LX,LY,FY=33,186,470            # the lamp on the wall, and the floor line below it
EYE=242                        # eye height, 1.5 m. Anything standing at floor line y is (y-EYE)/1.5 pixels to the metre.
ppm=lambda y:(y-EYE)/1.5
def floorshadow(x,y,h,w,o=.5):
    """A standing thing's shadow on the carpet: away from the lamp's foot, longer the taller it is."""
    k=min(1.5,h/max(60,(FY-LY)*1.25-h) if h<(FY-LY)*1.1 else 1.5);dx=(x-LX)*k*.55;dy=(y-FY+26)*k*.8
    return f'<path d="M{x} {y}L{x+dx:.0f} {y+dy:.0f}" stroke="#020605" stroke-width="{w}" stroke-linecap="round" opacity="{o}" filter="url(#b2)"/><path d="M{x+dx*.4:.0f} {y+dy*.4:.0f}L{x+dx:.0f} {y+dy:.0f}" stroke="#020605" stroke-width="{w*2.2}" stroke-linecap="round" opacity="{o*.5}" filter="url(#b5)"/>'
def wallshadow(x,y,w,h,depth,o=.5,r=4):
    """A flat thing held `depth` in front of the wall: pushed away from the lamp, softer the further out it is."""
    dx=(x+w/2-LX)*depth;dy=(y+h/2-LY)*depth+4+depth*16
    return f'<rect x="{x+dx:.1f}" y="{y+dy:.1f}" width="{w}" height="{h}" rx="{r}" fill="#020605" opacity="{o}" filter="url(#{"b2" if depth<.05 else "b5" if depth<.12 else "b12"})"/>'
def sconce():
    return f'''<g><g opacity=".55" filter="url(#b2)" transform="translate(6 8)"><circle cx="{LX}" cy="{LY-72}" r="11"/><path d="M{LX-27} {LY-10}C{LX-24} {LY-34} {LX-14} {LY-44} {LX} {LY-44}S{LX+24} {LY-34} {LX+27} {LY-10}z"/></g><circle cx="{LX}" cy="{LY-72}" r="11" fill="url(#brass)"/><circle cx="{LX}" cy="{LY-72}" r="7.500" fill="none" stroke="#6f4d1b" stroke-width="1"/><path d="M{LX-8} {LY-78}a11 11 0 0 1 9 -4" stroke="#fff3cf" fill="none" stroke-width="1.300"/><rect x="{LX-3}" y="{LY-73}" width="6" height="22" rx="2" fill="url(#brass)"/><circle cx="{LX}" cy="{LY-72}" r="4" fill="#e9c676"/><g transform="translate({LX} {LY-18})"><path d="M-7 -37h14l3 12h-20z" fill="url(#brass)"/><path d="M-10 -26C-22 -21 -26 -8 -27 8H27C26 -8 22 -21 10 -26z" fill="url(#shade)"/><path d="M-13 -20C-20 -13 -21 -4 -22 5" stroke="#8fdcc0" stroke-width="2" fill="none" opacity=".6"/><ellipse cy="8" rx="27" ry="3.600" fill="#d8b25c"/><ellipse cy="8.600" rx="25" ry="2.700" fill="#fff0c2"/><ellipse cy="8.600" rx="16" ry="1.700" fill="#fffdf2"/></g></g>'''
def clock(h,m):
    x,y,r=332,87,25;z=.1;wx,wy=at(x,y,z);R=25*(D-z)/F
    s=wallshadow(x-r,y-r,2*r,2*r,.03,.6,r)+cyl((wx,wy,0),(wx,wy,z),R,'#4b4e49',n=44)
    P=lambda a,l:(x+l*math.sin(math.radians(a)),y-l*math.cos(math.radians(a)));t=''.join('<path d="M%.1f %.1fL%.1f %.1f" stroke="#26282a" stroke-width="%s"/>'%(*P(i*30,17.5),*P(i*30,20.5),2 if i%3==0 else 1) for i in range(12))
    hand=lambda a,l,w:'<path d="M%.1f %.1fL%.1f %.1f" stroke="#000" stroke-width="%s" opacity=".3" transform="translate(1.200 1.600)" stroke-linecap="round"/><path d="M%.1f %.1fL%.1f %.1f" stroke="#1c1e1f" stroke-width="%s" stroke-linecap="round"/>'%(x,y,*P(a,l),w,x,y,*P(a,l),w)
    return s+f'<circle cx="{x}" cy="{y}" r="{r-1}" fill="none" stroke="#8b8f89" stroke-width="1" opacity=".7"/><circle cx="{x}" cy="{y}" r="{r-3}" fill="#ece7d6"/><path d="M{x-20} {y+6}a21 21 0 0 1 17 -26" stroke="#000" stroke-width="3" fill="none" opacity=".22"/>{t}'
def mic():
    z=.62;X=-.445;H=1.08;x,y=PX((X,0,z));p=F/(D-z)
    s=floorshadow(x,y,H*p,5)+f'<ellipse cx="{x+5}" cy="{y+4}" rx="{.16*p}" ry="{.05*p}" opacity=".6" filter="url(#b2)"/>'
    s+=cyl((X,0,z),(X,.022,z),.14,'#4a4d48',n=48)+cyl((X,.022,z),(X,.05,z),.03,'#5a5d58',.016)+cyl((X,.04,z),(X,H,z),.0115,'#c9cec9')+cyl((X,.52,z),(X,.6,z),.02,'#3a3c39')+cyl((X-.235,H,z),(X+.235,H,z),.0115,'#c9cec9')+cyl((X-.02,H-.02,z),(X-.02,H+.02,z),.022,'#3a3c39')
    for i,c in enumerate(('#3a78d8','#e0a63c','#d23a3f','#3f9d74')):
        mx=X-.195+i*.13;t=(-.032,-.011,.011,.032)[i];a_=(mx,H-.02,z+.012);e=(mx+t,H+.16,z+.012);x0,y0=PX((mx,H-.02,z));x1,y1=PX((X,H-.34,z))
        s+=f'<path d="M{x0:.1f} {y0:.1f}C{x0+1:.1f} {y0+24:.1f} {x1+(i-1.5)*2.5:.1f} {y1-34:.1f} {x1+(i-1.5)*1.6:.1f} {y1:.1f}" stroke="#0e0f0e" stroke-width="1.600" fill="none"/><path d="M{x0-.5:.1f} {y0:.1f}C{x0+.5:.1f} {y0+24:.1f} {x1+(i-1.5)*2.5-.5:.1f} {y1-34:.1f} {x1+(i-1.5)*1.6-.5:.1f} {y1:.1f}" stroke="#5a5d58" stroke-width=".5" fill="none"/>'+cyl(a_,e,.0125,'#3d403b')+box((mx+t*.72,H+.105,z+.012),(.062,.062,.062),c,rot(28,0,-t*300))+ball((mx+t*1.35,H+.215,z+.012),.044,.056)
    return s
def camera(open_=False):
    z=1.3;X,Y=.50,1.0;B=np.array([X,Y,z]);yaw=26;R=rot(yaw);g=lambda x,y,zz:B+R@np.array([x,y,zz])   # local: -z looks at the doors
    s=''
    feet=[g(-.34,0,.2),g(.36,0,.16),g(.02,0,-.4)]
    for f in feet:f[1]=.01;fx,fy=PX(f);s+=floorshadow(fx,fy,140,4,.42)
    hub=g(0,-.24,0)
    for k,f in sorted(enumerate(feet),key=lambda t:t[1][2]):
        d_=f-hub;n=np.array([d_[2],0,-d_[0]]);n=n/np.linalg.norm(n)*.017
        s+=cyl(hub+n,hub+d_*.62+n,.0085,'#383b36')+cyl(hub-n,hub+d_*.62-n,.0085,'#383b36')+cyl(hub+d_*.5,f,.0095,'#5a5e58')+box(hub+d_*.6,(.05,.04,.03),'#3a3c39',R)+cyl(f,f+[0,.025,0],.022,'#2b2d2a')
        if k==0:mid=[]
        pass
    s+=cyl(hub-[0,.05,0],hub+[0,.05,0],.045,'#383b36')+box(g(0,-.155,0),(.13,.05,.17),'#2f322d',R)
    # back to front along the camera: hood, lens, body, battery, then what sits on top and at the side
    s+=cyl(g(0,.0,-.5),g(0,.0,-.44),.08,'#232522',.072)+cyl(g(0,.0,-.45),g(0,.0,-.24),.058,'#2b2d29',.062)
    for q in(-.4,-.35,-.3):s+=cyl(g(0,0,q-.012),g(0,0,q+.012),.064,'#3a3d38')
    s+=cyl(g(.03,.17,-.34),g(.03,.17,-.02),.024,'#232522')+cyl(g(.03,.17,-.36),g(.03,.17,-.33),.027,'#51544e')
    s+=box(g(0,0,-.02),(.17,.23,.44),'#363934',R,edge=.8)+box(g(0,-.01,.245),(.14,.18,.09),'#2b2e2a',R)
    s+=box(g(-.086,.055,.04),(.006,.05,.26),'#565a53',R)
    for q in(-.06,0,.06):s+=box(g(-.088,-.03,.02+q),(.008,.028,.036),'#6b6f68',R)
    s+=box(g(0,.135,-.12),(.03,.05,.03),'#2b2e2a',R)+box(g(0,.135,.12),(.03,.05,.03),'#2b2e2a',R)+box(g(0,.17,0),(.034,.026,.32),'#3d403b',R,edge=.8)
    # the fold-out screen, turned to face the operator
    S_=rot(yaw-34);c=g(-.19,.03,.02);s+=box(g(-.1,.03,-.02),(.05,.03,.03),'#2b2e2a',R)+box(c,(.2,.135,.018),'#30332e',S_)
    q=quad(c+S_@np.array([0,0,.0005]),(.176,.112,.018),S_);poly=lambda pts,f,o=1:f'<polygon points="{" ".join("%.1f,%.1f"%tuple(t) for t in pts)}" fill="{f}" opacity="{o}"/>'
    q=[np.array(t) for t in q];L=lambda u,v:(q[0]*(1-u)+q[1]*u)*(1-v)+(q[3]*(1-u)+q[2]*u)*v
    s+=poly(q,'#46524b')+poly([L(.22,.2),L(.78,.2),L(.78,1),L(.22,1)],'#e2ad62' if open_ else '#8a5a32')+('' if open_ else poly([L(.49,.2),L(.51,.2),L(.51,1),L(.49,1)],'#2e190a'))+poly([L(0,0),L(.6,0),L(.25,1),L(0,1)],'#ffffff',.1)
    x,y=PX(g(.03,.05,.292));s+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="#ff3a32" opacity=".3"/><circle cx="{x:.1f}" cy="{y:.1f}" r="3.400" fill="#ff4d43"/><circle cx="{x-1:.1f}" cy="{y-1:.1f}" r="1" fill="#ffd0cb"/>'
    return s+cyl(g(.05,-.17,.08),g(.13,-.24,.5),.0095,'#454842')+cyl(g(.108,-.22,.38),g(.13,-.24,.52),.017,'#3d403b')
def sidetable():
    z1=2.59;z0=2.1;Y=.72;xl=-1.4;xr=.03;T=.035
    s='<path d="M-30 520L212 520 250 600 250 730 -30 730z" opacity=".5" filter="url(#b12)" transform="translate(14 14)"/>'
    for lx,lz in((xr-.06,z0+.05),(-.42,z0+.05),(xr-.05,z1-.06)):s+=box((lx,(Y-T)/2,lz),(.045,Y-T,.045),'#7d5230')
    s+=box((( xl+xr)/2,Y-T-.05,z1-.05),(xr-xl-.05,.08,.02),'#6b4424',edge=0)+box((xr-.05,Y-T-.05,(z0+z1)/2),(.02,.08,z1-z0-.1),'#6b4424',edge=0)
    s+=box(((xl+xr)/2,Y-T/2,(z0+z1)/2),(xr-xl,T,z1-z0),'#a8713f')
    # grain follows the top's own perspective
    for i in range(16):
        zz=z0+(z1-z0)*random.random();a_,b_=PX((-.55,Y,zz)),PX((xr-.01,Y,zz));s+=f'<path d="M{a_[0]:.0f} {a_[1]:.1f}Q{(a_[0]+b_[0])/2:.0f} {a_[1]+random.uniform(-2,2):.1f} {b_[0]:.0f} {b_[1]:.1f}" stroke="#2e190a" stroke-width="{random.uniform(.4,1.2):.1f}" opacity="{random.uniform(.08,.25):.2f}" fill="none"/>'
    gx,gy=PX((-.4,Y,2.2));s+=f'<ellipse cx="{gx:.0f}" cy="{gy:.0f}" rx="110" ry="30" fill="url(#warm)" opacity=".8"/>'
    c=(-.33,Y,2.33);bx,by=PX(c)
    s+=f'<ellipse cx="{bx+26:.0f}" cy="{by+10:.0f}" rx="70" ry="20" opacity=".55" filter="url(#b5)"/><ellipse cx="{bx+4:.0f}" cy="{by+4:.0f}" rx="55" ry="17" opacity=".6" filter="url(#b2)"/>'
    ph=''
    for i,(cl,rl,dx,dz,up) in enumerate((('#3a3d39',7,-.075,-.045,.035),('#9fb0bc',-7,-.045,-.05,.03),('#b85a53',-12,.05,-.045,.03),('#2f5a86',5,-.02,.0,.02),('#ebe6d8',7,.075,.0,.015),('#4a4d48',-6,-.08,.02,.005))):
        R=rot(-12+i*5,-14,rl);p=np.array([c[0]+dx,Y+.115+up,c[2]+dz]);ph+=box(p,(.075,.155,.0095),cl,R,edge=.6)
        e=lambda x,y,z_:p+R@np.array([x,y,z_]);ph+=box(e(-.019,.053,.0065),(.03,.034,.004),cl,R,edge=.5)
        for u,v in((-.026,.061),(-.013,.046)):x_,y_=PX(e(u,v,.009));ph+=f'<circle cx="{x_:.1f}" cy="{y_:.1f}" r="2.400" fill="#0b0c0d"/><circle cx="{x_-.7:.1f}" cy="{y_-.7:.1f}" r=".7" fill="#9fc0cc"/>'
    s+=wirebasket(c,.165,.105,.125,ph)
    # your phone, flat on the table, lit by a message
    p=np.array([-.065,Y+.006,2.4]);R=rot(-14,-90);a_,b_=PX(p);s+=f'<ellipse cx="{a_+8:.0f}" cy="{b_+7:.0f}" rx="22" ry="13" opacity=".6" filter="url(#b2)"/>'+box(p,(.075,.155,.012),'#8b908a',R,edge=.6)
    q=[np.array(t) for t in quad(p+R@np.array([0,0,.0004]),(.067,.146,.012),R)];L=lambda u,v:(q[0]*(1-u)+q[1]*u)*(1-v)+(q[3]*(1-u)+q[2]*u)*v;pg=lambda t,f:f'<polygon points="{" ".join("%.1f,%.1f"%tuple(k) for k in t)}" fill="{f}"/>'
    return s+pg(q,'#0f1a22')+pg([L(.12,.2),L(.7,.2),L(.7,.36),L(.12,.36)],'#e8ece9')+pg([L(.12,.44),L(.86,.44),L(.86,.62),L(.12,.62)],'#e8ece9')
def carpet():
    q=lambda x0,x1,z0,z1,c,o:'<polygon points="'+' '.join('%.1f,%.1f'%PX((x_,0,z_)) for x_,z_ in((x0,z0),(x1,z0),(x1,z1),(x0,z1)))+f'" fill="{c}" opacity="{o}"/>'
    s=q(-4,4,.14,.17,'#8fc0ac',.4)+q(-4,4,.2,.26,'#8fc0ac',.26)
    for i in range(-8,9):
        for j in range(6):
            if (i+j)%2:s+=q(i*.5,i*.5+.5,.4+j*.5,.9+j*.5,'#8fc0ac',.055)
    for j in range(70):
        z_=.01+3.05*(j/70)**.9;y_=PX((0,0,z_))[1];k=F/(D-z_);s+=f'<path d="M{-410-(j%2)*k*.02:.1f} {y_:.1f}H790" stroke="#79a797" stroke-width="{k*.0035:.2f}" stroke-dasharray="{k*.012:.2f} {k*.028:.2f}" opacity=".3"/>'
    return s
def flat(pts,**k):return ' '.join('%.1f,%.1f'%PX((x_,.004,z_)) for x_,z_ in pts)
def plate(x,y,w,h,z,c):
    X,Y=at(x+w/2,y+h/2,z);k=(D-z)/F;return box((X,Y,z/2),(w*k,h*k,z),c)
QUAD=[]
def painting(x,y,w,h,seed):
    a,b_=at(x+w/2,y+h/2,.05),(D-.05)/F;s=wallshadow(x,y,w,h,.035,.6,2)+box((a[0],a[1],.025),(w*b_,h*b_,.05),'#7a4d28',edge=.6)
    X0,Y0,WW,HH=x+9,y+9,w-18,h-18;r=random.Random(seed);k=f'pt{seed}'
    s+=f'<clipPath id="{k}"><rect x="{X0}" y="{Y0}" width="{WW}" height="{HH}"/></clipPath><g clip-path="url(#{k})"><rect x="{X0}" y="{Y0}" width="{WW}" height="{HH}" fill="{"#b9a271" if seed==1 else "#8fa3a0"}"/>'
    for i,cl in enumerate(('#8d8a63','#6b7350','#4c5a3e','#33432f') if seed==1 else ('#6f8582','#56706c','#3d5a52','#27443b')):
        yy=Y0+HH*(.38+i*.16);s+=f'<path d="M{X0} {yy:.0f}'+''.join(f'q{WW/8:.0f} {r.uniform(-13,3):.0f} {WW/4:.0f} {r.uniform(-4,4):.0f}' for _ in range(4))+f'V{Y0+HH}H{X0}z" fill="{cl}"/>'
    return s+f'</g><path d="M{X0} {Y0+HH}V{Y0}H{X0+WW}" stroke="#000" stroke-width="3" opacity=".35" fill="none"/><path d="M{X0+WW} {Y0}V{Y0+HH}H{X0}" stroke="#d8ab6d" stroke-width="1" opacity=".6" fill="none"/>'
def wide():
    """What a wide screen sees past the edges of a phone: two paintings, and a bench further along."""
    s=painting(-262,116,176,118,2)+painting(470,116,196,128,1);fx,fy=PX((2.65,0,.45));s_=f'<ellipse cx="{fx+30:.0f}" cy="{fy:.0f}" rx="150" ry="16" opacity=".5" filter="url(#b5)"/>'
    BENCH[:]=[s_+''.join(cyl((x_,0,z_),(x_,.4,z_),.02,'#aeb4ae') for x_ in(1.98,3.3) for z_ in(.2,.62))+box((2.64,.43,.41),(1.5,.09,.5),'#2a7a5e',edge=.7)+box((2.64,.375,.41),(1.44,.025,.46),'#6b4424',edge=0)];return s
BENCH=[]
def socket():
    X_,Y_=2.06,.32;x_,y_=PX((X_,Y_,0));lx,ly=PX((X_,0,.05))
    return wallshadow(x_-16,y_-10,32,21,.012,.6,2)+plate(x_-16,y_-10,32,21,.03,'#d9d6c6')+f'<rect x="{x_-13}" y="{y_-6}" width="12" height="13" rx="2" fill="#1b1c1a"/><path d="M{x_+5} {y_-4}l2 3M{x_+11} {y_-4}l-2 3M{x_+8} {y_+1}v3" stroke="#3a3c38" stroke-width="1.200"/><path d="M{x_-7} {y_+4}V{ly:.1f}H{lx:.1f}" stroke="#0c0d0c" stroke-width="2.600" fill="none"/>'+''.join(BENCH)
def corridor(open_=False,hm=(10,4),yaw=8):
    MX,MY,MW=231,178,156;MH=MW*9/16;base_=488
    b='<rect x="-410" width="1200" height="900" fill="url(#wall)"/>'+wide()
    b+=f'<ellipse cx="{LX}" cy="{LY+30}" rx="330" ry="330" fill="url(#warm)"/><ellipse cx="{LX}" cy="{LY+6}" rx="90" ry="120" fill="url(#warm)" opacity=".8"/>'
    # cornice, skirting, carpet
    b+='<rect x="-410" y="452" width="1200" height="18" fill="url(#frame)"/><path d="M-410 452.500h1200" stroke="#b07a48" opacity=".8"/>'+grain(-410,453,1200,16,14,vert=False)
    b+=f'<rect x="-410" y="470" width="1200" height="430" fill="url(#floor)"/>'+carpet()+f'<ellipse cx="90" cy="500" rx="260" ry="62" fill="url(#warm)" opacity=".8"/>'
    b+='<rect x="-410" y="470" width="1200" height="8" opacity=".5" filter="url(#b2)"/>'
    b+=doors(62,104,206,366,open_)
    b+='<rect x="62" y="96" width="206" height="374" fill="url(#fall)"/>'
    if open_:b+='<polygon points="75,470 255,470 292,640 10,640" fill="#f0b860" opacity=".22" filter="url(#b12)"/>'
    b+=clock(*hm)
    b+=wallshadow(289,122,86,22,.03,.6,2)+plate(289,122,86,22,.035,'#c99a45')+'<rect x="289" y="122" width="86" height="22" rx="2" fill="url(#brassv)"/><path d="M289.500 144v-21.500h85" stroke="#fff3cf" opacity=".85" fill="none"/><circle cx="293.500" cy="133" r="1.300" fill="#6b4a18"/><circle cx="370.500" cy="133" r="1.300" fill="#6b4a18"/>'
    # power point, with the screen's lead running to it
    ld=lambda pts,w_:(lambda p_:f'<path d="{p_}" stroke="#000" stroke-width="{w_*1.5}" opacity=".45" fill="none" filter="url(#b2)" transform="translate(3 3)"/><path d="{p_}" stroke="#0c0d0c" stroke-width="{w_}" fill="none"/><path d="{p_}" stroke="#5a5d58" stroke-width="{w_*.3}" fill="none" transform="translate(-.4 -.5)"/>')('M%.1f %.1fC%.1f %.1f %.1f %.1f %.1f %.1f'%tuple(t_ for p in pts for t_ in PX((p[0],.004,p[1]))))
    b+=ld([(.662,.3),(.95,.72),(1.3,.12),(2.06,.05)],2.6)+socket()
    b+=sconce()
    # the screen on its stand
    Z=.3;X,Y=.662,1.6;R=rot(yaw);foot_=PX((X,0,Z))
    b+=wallshadow(MX,MY,MW,MH+10,.13,.62,6)+f'<ellipse cx="{MX+MW/2}" cy="{MY+MH/2}" rx="{MW*.8}" ry="{MH*.95}" fill="url(#cool)"/><ellipse cx="{foot_[0]-14}" cy="502" rx="110" ry="22" fill="url(#cool)" opacity=".7"/>'
    legs=[np.array([X+.3*math.sin(math.radians(t_)),.03,Z+.3*math.cos(math.radians(t_))]) for t_ in(180,60,-60)]
    for g_ in legs[1:]:gx,gy=PX(g_);b+=floorshadow(gx,gy,60,4,.45)
    for g_ in legs:b+=cyl((X,.13,Z),g_,.013,'#aeb4ae')+cyl(g_-[0,.028,0],g_+[0,.012,0],.022,'#2b2d2a')
    b+=cyl((X,.1,Z),(X,Y,Z),.02,'#c9cec9')+cyl((X,.62,Z),(X,.72,Z),.032,'#3a3c39')+cyl((X,.1,Z),(X,.17,Z),.034,'#3a3c39')
    c_=np.array([X,Y,Z+.08]);W_,H_=.95,.575
    b+=box(c_-R@np.array([0,.02,.06]),(.7,.4,.07),'#3a3c39',R)+box(c_,(W_,H_,.07),'#4a4d48',R,cols={'front':'#33352f'},edge=.7)
    sc=quad(c_+R@np.array([0,.011,.001]),(W_-.05,(W_-.05)*9/16,.07),R)
    b+='<polygon points="'+' '.join('%.1f,%.1f'%t_ for t_ in sc)+'" fill="#000" stroke="#000" stroke-width="2"/>'
    QUAD[:]=sc
    f=ld([(.5,1.3),(.42,1.75),(.12,1.35),(.16,2.6)],3.6)+f'<polygon points="{flat([(.2,1.56),(.36,1.52),(.37,1.57),(.21,1.61)])}" fill="#c9a531"/><polyline points="{flat([(.2,1.56),(.36,1.52)])}" stroke="#f1d571" fill="none"/>'
    return b+mic()+f+camera(open_)+sidetable()
def surface(k=1):
    return '<rect width="396" height="713" fill="url(#deskw)"/>'+f'<g transform="scale({k})">'+grain(0,0,396/k,713/k,int(90/k),o=.34,vert=False)+'</g>'+'<ellipse cx="30" cy="70" rx="420" ry="430" fill="url(#warm)"/>'
def cup(x,y,r,paper=False,mm=1.17):
    # mm is pixels to the millimetre. The foot sits below the rim by the cup's height times the tilt, and drifts in towards the middle of the view.
    H=(115 if paper else 92)*mm;fx,fy=x+(198-x)*H/1300*.9,y+H*.242+(356-y)*H/1300*.5;fr=r*(.7 if paper else .84);c1,c2=('#f2eee2','#8d8674') if paper else ('#efe6d0','#8b8067')
    _n[0]+=1;g=f'c{_n[0]}';dx,dy=x-fx,y-fy;L=math.hypot(dx,dy) or 1;A=math.atan2(dy,dx);al=math.acos(max(-1,min(1,(fr-r)/L)));pt=lambda cx,cy,rr,t:(cx+rr*math.cos(t),cy+rr*math.sin(t))
    p1,p2,p3,p4=pt(fx,fy,fr,A+al),pt(x,y,r,A+al),pt(x,y,r,A-al),pt(fx,fy,fr,A-al)
    s=f'<linearGradient id="{g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient><ellipse cx="{fx+r*.55}" cy="{fy+r*.7}" rx="{r*1.15}" ry="{r*1.05}" opacity=".6" filter="url(#b5)"/><ellipse cx="{fx+4}" cy="{fy+5}" rx="{fr}" ry="{fr}" opacity=".6" filter="url(#b2)"/>'
    body=f'<circle cx="{fx}" cy="{fy}" r="{fr}" fill="url(#{g})"/><polygon points="{" ".join("%.1f,%.1f"%t for t in(p1,p2,p3,p4))}" fill="url(#{g})"/>'
    if paper:return s+body+f'<circle cx="{(x+fx)/2}" cy="{(y+fy)/2}" r="{(r+fr)/2}" fill="#8a5f36"/><circle cx="{x-1.5}" cy="{y+2}" r="{r+1}" fill="#0b0c0b"/><circle cx="{x}" cy="{y}" r="{r+1}" fill="url(#dark)"/><circle cx="{x}" cy="{y}" r="{r-6}" fill="#232522"/><path d="M{x-r+6} {y+5}a{r-6} {r-6} 0 0 1 {r-1} -{r-1}" stroke="#000" stroke-width="3" fill="none" opacity=".6"/><path d="M{x-r+1} {y+4}a{r} {r} 0 0 1 {r+3} -{r+3}" stroke="#a5aaa3" stroke-width="1.600" fill="none"/><ellipse cx="{x-r*.3}" cy="{y+r*.45}" rx="7" ry="3.500" fill="#050505"/>'
    hd=lambda q,w,c,o='':f'<path d="M{x+r*.86+q} {y-r*.34+q}H{x+r*1.28+q}Q{x+r*1.56+q} {y-r*.34+q} {x+r*1.56+q} {y+q}T{x+r*1.28+q} {y+r*.34+q}H{x+r*.86+q}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linecap="round" {o}/>'
    s+=hd(8,r*.26,'#000','opacity=".4" filter="url(#b2)"')+body+hd(0,r*.27,'#8b8067')+hd(-1,r*.2,'#cfc5ab')+hd(-2.2,r*.07,'#fff8e4')
    ix,iy=x+(fx-x)*.35,y+(fy-y)*.35
    return s+f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{g})"/><circle cx="{x}" cy="{y}" r="{r*.88}" fill="#a89d84"/><clipPath id="k{g}"><circle cx="{x}" cy="{y}" r="{r*.88}"/></clipPath><g clip-path="url(#k{g})"><circle cx="{x-r*.1}" cy="{y-r*.12}" r="{r*.9}" fill="#5e553f" opacity=".55"/><circle cx="{ix+r*.06}" cy="{iy+r*.08}" r="{r*.8}" fill="url(#tea)"/><path d="M{ix-r*.74} {iy-r*.02}a{r*.8} {r*.8} 0 0 1 {r*.7} -{r*.68}" stroke="#000" stroke-width="{r*.18}" opacity=".35" fill="none"/><path d="M{ix+r*.28} {iy+r*.66}a{r*.7} {r*.7} 0 0 0 {r*.38} -{r*.5}" stroke="#c08a53" stroke-width="2" fill="none" opacity=".8"/></g><path d="M{x-r*.95} {y-r*.1}a{r*.95} {r*.95} 0 0 1 {r*.75} -{r*.83}" stroke="#fff" stroke-width="1.800" fill="none" opacity=".9"/>'
PEN='<g transform="translate(150 622) rotate(-9)"><path d="M-84 5h168" stroke="#000" stroke-width="12" opacity=".5" filter="url(#b2)" stroke-linecap="round" transform="translate(5 7)"/><path d="M-94 0l16 -4.500v9z" fill="url(#brassv)"/><rect x="-78" y="-6" width="74" height="12" fill="url(#dark)"/><rect x="-4" y="-7" width="5" height="14" fill="url(#brassv)"/><rect x="1" y="-7" width="82" height="14" rx="6" fill="url(#dark)"/><path d="M-76 -4h72M4 -5h74" stroke="#c9cec6" stroke-width="1.200" opacity=".75"/><path d="M12 -9.500h54" stroke="#e8c67a" stroke-width="2.600" stroke-linecap="round"/></g>'
def paper(w=342,x=27,y=52):
    h=w*1560/1100;pages=''.join(f'<div class="a" style="left:{i*.22:.1f}px;top:{i*.62:.1f}px;width:{w}px;height:{h:.0f}px;border-radius:0 0 3px 3px;background:{"linear-gradient(100deg,#f1ead8,#b9b19c)" if i%2 else "linear-gradient(100deg,#a89f89,#7b735f)"}"></div>' for i in range(8,0,-1))
    return f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;height:{h:.0f}px;transform:{TILT} rotate(-1deg)"><div class="a" style="left:4px;top:12px;width:{w}px;height:{h-2:.0f}px;box-shadow:2px 0 6px #0009,10px 12px 18px #0008,24px 28px 44px #0008"></div>{pages}<div class="a" style="inset:0;overflow:hidden;border-radius:0 0 2px 2px"><img src="{D_}paper.png" style="width:{w}px"><div class="a" style="inset:0;background:linear-gradient(#0000 57.300%,#3a2c161f 59.200%,#3a2c1652 60.100%,#fffbe9b8 60.350%,#fffbe933 61.800%,#fff0 64%),radial-gradient(420px 460px at 4% 0,#ffdc944d,#ffdc9400),linear-gradient(118deg,#0000 42%,#1a10044a)"></div></div></div>'
PEN='<g transform="translate(130 606) rotate(-8)"><path d="M-84 7h160" stroke="#000" stroke-width="13" opacity=".55" filter="url(#b2)" stroke-linecap="round" transform="translate(6 8)"/><path d="M-96 0l5 -1 13 -4.500v11l-13 -4.500z" fill="url(#brassv)"/><rect x="-78" y="-6.500" width="74" height="13" rx="2" fill="url(#pen)"/><rect x="-4" y="-7.500" width="6" height="15" rx="1.500" fill="url(#brassv)"/><rect x="2" y="-7.500" width="82" height="15" rx="6" fill="url(#pen)"/><rect x="78" y="-6.500" width="6" height="13" rx="3" fill="url(#brassv)"/><path d="M10 -3h58" stroke="#000" stroke-width="4" opacity=".5" stroke-linecap="round"/><path d="M8 -6h60" stroke="#8a6426" stroke-width="4.500" stroke-linecap="round"/><path d="M8 -7h60" stroke="#f1d28a" stroke-width="2" stroke-linecap="round"/><circle cx="68" cy="-6.500" r="3" fill="#e8c67a"/></g>'

OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/img/spill/')
if __name__=='__main__':
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  def bake(name,inner,x,y,W,H,k,q=84,clear=False):
   p=b.new_page(viewport={'width':W,'height':H},device_scale_factor=k);p.set_content(f'<style>*{{margin:0}}html,body{{background:transparent}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="{x} {y} {W} {H}">{DEFS}{inner}</svg>')
   im=Image.open(io.BytesIO(p.screenshot(omit_background=clear)));im=im if clear else im.convert('RGB');im.save(OUT+name+'.webp',quality=q,method=6);p.close();print(name,im.size,os.path.getsize(OUT+name+'.webp')//1024,'KB')
  random.seed(8);shut=corridor();random.seed(8);wide_open=corridor(True)
  bake('hall-shut',shut,-400,0,1180,880,1.9);bake('hall-open',wide_open,-40,90,440,600,1.9);bake('hall-screen',shut,206,100,190,290,5,80)
  print('screen',matrix(QUAD,1280,720))
  random.seed(8);bake('desk-above',surface().replace('width="396" height="713"','width="1200" height="900"',1).replace(grain.__name__,''),0,0,396,713,3,80)
  # cups are drawn where they'll sit, because how much side shows depends on it
  bake('mug-above',cup(316,592,46),255,535,150,145,3,88,True);bake('cup-above',cup(500,40,170,True,4.05),290,-140,420,600,2,86,True);bake('pen-above',PEN,24,570,210,70,3,88,True)
