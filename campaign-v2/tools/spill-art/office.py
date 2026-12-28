"""Extra things for the office on wide screens, past the edges of a phone. Same eye and lamp as the desk.
Usage: python3 office.py  (writes props.js for bake.html; the pieces are in room units)"""
import json,os,random,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import solid
from solid import *
# The eye is 45 cm above the desk. The wall is where the desk ends, at 650 units to the metre. The lamp's shade is solid, so little of its light goes up.
solid.setup(720,330,1040,1.6,.45,(-.61,.33,.36),(1.7,1.0,1.1),(1.35,.6,.34),.25);solid.SHADE=.16
random.seed(4);P=solid.P;LAMP=np.array([-.61,.33,.36]);SKY=np.array([1.9,1.1,1.5]);V=lambda *a:np.array(a,float)
DEFS='<defs>'+''.join(f'<filter id="ob{b}" x="-80%" y="-120%" width="260%" height="340%"><feGaussianBlur stdDeviation="{b}"/></filter>' for b in(2,5,12,24))+'<linearGradient id="oleaf" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#16382a"/><stop offset="1" stop-color="#4b8458"/></linearGradient><radialGradient id="foam" cx=".35" cy=".3"><stop offset="0" stop-color="#5a5d59"/><stop offset="1" stop-color="#0d0e0d"/></radialGradient></defs>'
def hull(p):
    p=sorted(set((round(a,1),round(b,1)) for a,b in p));c=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    def half(q):
        h=[]
        for x in q:
            while len(h)>1 and c(h[-2],h[-1],x)<=0:h.pop()
            h.append(x)
        return h[:-1]
    return half(p)+half(p[::-1])
def shape(pts,f,o=1,b=None):return '<polygon points="'+' '.join('%.1f,%.1f'%t for t in pts)+f'" fill="{f}" opacity="{o}"'+(f' filter="url(#ob{b})"' if b else '')+'/>'
def poly(pts,f,o=1):return shape([P(p) for p in pts],f,o)
def solidcorners(c,s,R=None):
    R=rot() if R is None else R;return [V(*c)+R@V(a*s[0]/2,b*s[1]/2,d*s[2]/2) for a in(-1,1) for b in(-1,1) for d in(-1,1)]
def on_desk(pts,o=.62):
    """The shadow something throws on the desk: every corner pushed away from the lamp until it meets the wood. Dark where it touches, soft where it ends."""
    foot=[P((p[0],0,p[2])) for p in pts];top=[]
    for p in pts:
        k=min(1.6,p[1]/max(.05,LAMP[1]-p[1]));push=(p-LAMP)*k;far=np.linalg.norm(push[[0,2]]);push=push*min(1,.13/max(far,.001));q=p+push;top.append(P((q[0],0,min(q[2],1.0) if q[2]>0 else .002)))
    mid=[((a[0]*.55+b[0]*.45),(a[1]*.55+b[1]*.45)) for a,b in zip(foot,top)]
    return shape(hull(foot+top),'#0a0503',o*.55,12)+shape(hull(foot+mid),'#0a0503',o*.7,5)+shape(hull(foot),'#050201',.8,2)
def on_wall(pts,light=SKY,o=.5,b=12):
    out=[]
    for p in pts:
        k=p[2]/(light[2]-p[2]);q=p+(p-light)*k;out.append(P((q[0],q[1],0)))
    near=[P((p[0],p[1],0)) for p in pts];return shape(hull(out+near),'#020605',o,b)+shape(hull(near),'#020605',o*.6,5)
def text(t,o,u,v,size,f,fam,w=700,anchor='middle'):
    """Lettering that lies on a surface: o is where it sits, u and v are a millimetre along and down it."""
    a,b,c=P(o),P(o+u*10),P(o+v*10);return f'<text transform="matrix({(b[0]-a[0])/10:.4f} {(b[1]-a[1])/10:.4f} {(c[0]-a[0])/10:.4f} {(c[1]-a[1])/10:.4f} {a[0]:.1f} {a[1]:.1f})" text-anchor="{anchor}" font-family="{fam}" font-weight="{w}" font-size="{size}" fill="{f}">{t}</text>'
def grain(a,b,c,d,n,o=.3):
    """Lines from edge a-b to edge c-d, in perspective."""
    s=''
    for _ in range(n):
        t=random.random();p,q=P(a+(b-a)*t),P(c+(d-c)*t);j=random.uniform(-1.6,1.6);s+=f'<path d="M{p[0]:.1f} {p[1]:.1f}Q{(p[0]+q[0])/2:.1f} {(p[1]+q[1])/2+j:.1f} {q[0]:.1f} {q[1]:.1f}" stroke="#1c0e05" stroke-width="{random.uniform(.5,1.4):.1f}" opacity="{random.uniform(.1,o):.2f}" fill="none"/>'
    return s
def shelves():
    """Two shelves on the wall, on brass brackets: Hansards, a cup for something, a plant."""
    x0,x1,d=-2.0,-1.245,.17;s=''
    for k,y in enumerate((.36,.68)):
        things='';cast=solidcorners(((x0+x1)/2,y-.011,d/2),(x1-x0,.022,d));x=x0+.02
        def book(x,w,h,col,band,lean=0):
            nonlocal things,cast
            c=(x+w/2+math.sin(math.radians(lean))*h/2,y+h/2*math.cos(math.radians(lean))+(abs(math.sin(math.radians(lean)))*w/2),.085);R=rot(0,0,-lean);o=box(c,(w-.0015,h,.125),col,R,edge=.55)
            for v,hh in band:o+=box(V(*c)+R@V(0,h*(v-.5),.0629),(w-.002,hh,.0006),'#c9a24a' if w>.03 else '#d9cfae',R,edge=0)
            cast+=solidcorners(c,(w,h,.125),R);return o
        if k==0:
            while x<-1.52:things+=book(x,.044,.225,'#6e2a28',((.8,.014),(.62,.006),(.24,.014)));x+=.044
            for w,h,c in((.03,.2,'#2f4a6b'),(.024,.18,'#c0b594'),(.036,.205,'#23463c')):things+=book(x,w,h,c,((.78,.008),));x+=w
            things+=book(x,.028,.19,'#7a2f35',((.8,.008),(.3,.008)),-13)
            c=-1.31;things+=box((c,y+.018,.085),(.07,.036,.07),'#33261c',edge=.7)+cyl((c,y+.036,.085),(c,y+.07,.085),.012,'#b98a3e',.006)+cyl((c,y+.07,.085),(c,y+.125,.085),.014,'#d9ae58',.037)
            for sg in(-1,1):
                a=[P((c+sg*(.034+.022*math.sin(t)),y+.099+.02*math.cos(t),.085)) for t in np.linspace(.1,math.pi-.1,14)];things+='<path d="M'+'L'.join('%.1f %.1f'%t for t in a)+'" fill="none" stroke="#b98a3e" stroke-width="3.400"/><path d="M'+'L'.join('%.1f %.1f'%t for t in a)+'" fill="none" stroke="#f1d28a" stroke-width="1"/>'
            cast+=solidcorners((c,y+.06,.085),(.08,.12,.07))
        else:
            for w,h,c in((.05,.2,'#394a3c'),(.05,.2,'#394a3c'),(.05,.2,'#394a3c'),(.03,.17,'#8a5a2c'),(.026,.215,'#59406a'),(.034,.19,'#c0b594'),(.028,.205,'#7a2f35'),(.04,.18,'#2f4a6b')):things+=book(x,w,h,c,((.8,.01),(.3,.006)));x+=w
            # a few lying flat
            for i,(w,c) in enumerate(((.2,'#6e2a28'),(.18,'#c0b594'),(.165,'#23463c'))):things+=box((-1.56,y+.014+i*.028,.088),(w,.026,.13),c,rot(random.uniform(-4,4)),edge=.6);cast+=solidcorners((-1.56,y+.014+i*.028,.088),(w,.026,.13))
            c=-1.35;things+=cyl((c,y,.085),(c,y+.075,.085),.034,'#a9573a',.045)+cyl((c,y+.075,.085),(c,y+.088,.085),.048,'#bf6846',.048,cap='#2a1a10');px,py=P((c,y+.09,.085));cast+=solidcorners((c,y+.08,.085),(.12,.16,.09));stems=leaves=''
            for i,a in enumerate(np.linspace(-3.0,-.14,15)):
                L=random.uniform(26,46);ex,ey=px+math.cos(a)*L*1.05,py+math.sin(a)*L*.8+random.uniform(2,16);g=random.uniform(8.5,12.5);t=math.degrees(math.atan2(ey-py,ex-px))+random.uniform(-14,14);stems+=f'<path d="M{px:.0f} {py:.0f}Q{(px+ex)/2:.0f} {min(py,ey)-9:.0f} {ex:.0f} {ey:.0f}" stroke="#264f36" stroke-width="2" fill="none"/>'
                leaves+=f'<g transform="translate({ex:.0f} {ey:.0f}) rotate({t:.0f})"><path d="M{-g*1.4:.1f} 0Q0 {-g:.1f} {g*1.5:.1f} 0Q0 {g:.1f} {-g*1.4:.1f} 0z" fill="url(#oleaf)"/><path d="M{-g*1.2:.1f} 0H{g*1.2:.1f}" stroke="#8fc09a" stroke-width=".9" opacity=".5"/></g>'
            things+=stems+leaves
        s+=on_wall(cast,o=.42)
        for bx in(-1.9,-1.36):s+=box((bx,y-.06,.006),(.02,.1,.012),'#8a6426',edge=.6)+box((bx,y-.0265,.07),(.02,.01,.13),'#8a6426',edge=.6)
        s+=box(((x0+x1)/2,y-.011,d/2),(x1-x0,.022,d),'#8a5a32',edge=.9)+grain(V(x0,y,d),V(x0,y-.022,d),V(x1,y,d),V(x1,y-.022,d),5)+things
    return s
def planner():
    """The whole year on one sheet, held by two pins, with the only date that matters ringed."""
    x0,y0=P((-1.205,.512,0));w,h=132,176;d=[(31,5),(29,1),(31,2),(30,5),(31,0),(30,3),(31,5),(31,1),(30,4),(31,6),(30,2),(31,4)];names='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split();x0=-38
    s=f'<g transform="rotate(.7 {x0+w/2} {y0:.0f})"><rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="#020605" opacity=".5" filter="url(#ob5)" transform="translate(-6 -4)"/><rect x="{x0-1}" y="{y0-1}" width="{w}" height="{h}" fill="#8f8a78"/><rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="url(#opage)"/><text x="{x0+11}" y="{y0+22}" font-family="Fraunces Desk" font-weight="600" font-size="19" fill="#1f5a45">2028</text><path d="M{x0+10} {y0+29}h{w-20}" stroke="#1f5a45" stroke-width="2"/>'
    for m in range(12):
        X,Y=x0+10+(m%3)*39,y0+35+(m//3)*34.5;s+=f'<text x="{X}" y="{Y+7}" font-family="Source Sans Desk" font-weight="700" font-size="7.500" fill="#3a3c38">{names[m]}</text>';n,f=d[m]
        for k in range(n):
            c,r=(f+k)%7,(f+k)//7;s+=f'<rect x="{X+c*4.900:.1f}" y="{Y+9.500+r*3.900:.1f}" width="3.500" height="2.600" fill="{"#a9a390" if c>4 else "#5d625c"}" opacity=".8"/>'
            if m==3 and k==28:s+=f'<path d="M{X+c*4.900+6:.1f} {Y+6+r*3.900:.1f}c-7 -5 -12 -1 -11 6s12 8 14 1s-4 -10 -9 -9" fill="none" stroke="#a5281d" stroke-width="1.900" stroke-linecap="round"/>'
    for k in(9,w-9):s+=f'<circle cx="{x0+k-3}" cy="{y0+4}" r="4.500" fill="#020605" opacity=".5" filter="url(#ob2)"/><circle cx="{x0+k}" cy="{y0+6}" r="4.600" fill="#8d2f2a"/><circle cx="{x0+k+1.200}" cy="{y0+7.200}" r="1.700" fill="#ff9d8d"/>'
    return f'<linearGradient id="opage" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#a7a28f"/><stop offset="1" stop-color="#e9dfc2"/></linearGradient>'+s+'</g>'
def sill():
    """On the window sill, with the daylight behind them: a radio and a cactus."""
    y=.45-(437-330)/669;s='';X,Z=.905,.045;R=rot(-7);c=V(X,y+.046,Z);w,h,d=.155,.092,.055
    s+=shape(hull([P((X+a*w/2+e,y,Z+b*d/2+g)) for a in(-1,1) for b in(-1,1) for e,g in((0,0),(-.012,.05))]),'#020605',.55,5)
    s+=box(c,(w,h,d),'#7a4d28',R,edge=.9);f=lambda u,v,e=.0006:c+R@V((u-.5)*w,(.5-v)*h,d/2+e);g=lambda u0,v0,u1,v1,cl,o=1:poly([f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)],cl,o)
    s+=g(.045,.09,.955,.92,'#5b371c')+g(.07,.14,.6,.87,'#b9a77e')
    for i in range(8):s+=g(.09,.2+i*.082,.58,.232+i*.082,'#4a3a24')
    s+=g(.65,.14,.93,.5,'#e9e0c6')
    for i in range(6):s+=g(.68+i*.042,.2,.688+i*.042,.3 if i%2 else .36,'#3a3c38')
    s+=g(.8,.17,.812,.47,'#a5281d')
    for u in(.71,.87):s+=cyl(f(u,.7,0),f(u,.7,.009),.0095,'#c99a45',n=20)
    a,b=c+R@V(-.066,h/2+.003,-.012),c+R@V(.062,h/2+.003,-.012);s+=cyl(a,b,.0016,'#c9cec9',n=8)+cyl(b,b+V(.001,.004,0),.003,'#c9cec9',n=10)
    # cactus, in front of the window's middle post so it doesn't block the view
    X,Z=1.142,.05;s+=shape(hull([P((X+.04*math.cos(t)+e,y,Z+.03*math.sin(t)+g)) for t in np.linspace(0,6.28,12) for e,g in((0,0),(-.01,.045))]),'#020605',.55,5)
    s+=cyl((X,y,Z),(X,y+.05,Z),.026,'#a9573a',.035)+cyl((X,y+.05,Z),(X,y+.061,Z),.038,'#c06a47',.038,cap='#2b1c12')
    def stalk(a,b,r,r2):
        o=cyl(a,b,r,'#3f7a50',r2,n=26);x,y_=P(b);sc=1040/(1.6-b[2]);o+=f'<ellipse cx="{x:.1f}" cy="{y_:.1f}" rx="{r2*sc:.1f}" ry="{r2*sc*.86:.1f}" fill="#4f8a5c"/>'
        for q in(-.62,-.2,.24,.66):
            p,p2=P(V(*a)+V(r*q,.004,r*math.sqrt(1-q*q))),P(V(*b)+V(r2*q,.006,r2*math.sqrt(1-q*q)));o+=f'<path d="M{p[0]:.1f} {p[1]:.1f}L{p2[0]:.1f} {p2[1]:.1f}" stroke="#1f4a33" stroke-width="1.300" opacity=".7"/><path d="M{p[0]:.1f} {p[1]:.1f}L{p2[0]:.1f} {p2[1]:.1f}" stroke="#dbe8c6" stroke-width="1.700" stroke-dasharray=".6 6.500" stroke-linecap="round" opacity=".8"/>'
        return o
    s+=stalk((X+.015,y+.1,Z),(X+.04,y+.106,Z),.009,.009)+stalk((X+.04,y+.104,Z),(X+.041,y+.143,Z),.0095,.0088)+stalk((X,y+.058,Z),(X,y+.158,Z),.021,.0185)
    x,y_=P((X,y+.178,Z))
    for a in range(0,360,60):s+=f'<ellipse cx="{x:.1f}" cy="{y_-3.500:.1f}" rx="2.600" ry="5" transform="rotate({a} {x:.1f} {y_:.1f})" fill="{"#d9657a" if a%120 else "#b8465c"}"/>'
    return s+f'<circle cx="{x:.1f}" cy="{y_:.1f}" r="2.400" fill="#f1d28a"/>'
def stack(c,w,d,n,rot0,jig,t=.0011,col='#efe9d8'):
    s='';y=c[1]
    for i in range(n):s+=box((c[0]+random.uniform(-jig,jig),y+t/2,c[2]+random.uniform(-jig,jig)),(w,t*.8,d),col if i%4 else '#c9c0a8',rot(rot0+random.uniform(-jig,jig)*260),edge=.18);y+=t
    return s,y
def intray():
    """Two wire-edged trays at the left end of the desk. The bottom one is winning."""
    X,Z,a=-1.075,.44,5;R=rot(a);w,d=.232,.315;pt=lambda u,v,y:V(X,y,Z)+R@V(u*w/2,0,v*d/2);s=on_desk(solidcorners((X,.05,Z),(w,.1,d),R))
    for k,Y in enumerate((.012,.082)):
        if k:
            for u in(-1,1):
                for v in(-1,1):s+=cyl(pt(u*.97,v*.97,.012),pt(u*.97,v*.97,.086),.0032,'#a08a55',n=12)
        s+=box((X,Y,Z),(w,.004,d),'#2f3430',R,edge=.6);st,top=stack((X,Y+.002,Z-.004),.21,.292,(30,9)[k],a,(.0035,.005)[k]);
        lip=.02
        s+=box(pt(0,-1,Y+lip/2),(w,lip,.003),'#3f4540',R,edge=.8)+st+box(pt(-1,0,Y+lip/2),(.003,lip,d),'#3f4540',R,edge=.9)
        o=pt(-.72,-.62,top+.0006);u,v=R@V(.001,0,0),R@V(0,0,.001)
        if k:
            for i,(n,h) in enumerate(((70,5),(150,2),(140,2),(150,2),(110,2),(148,2),(132,2),(90,2))):q=o+v*(i*13+8);s+=poly([q,q+u*n,q+u*n+v*h,q+v*h],'#6d6a5e',.75)
            q=o+u*98+v*132;s+=poly([q,q+u*62,q+u*62+v*30,q+v*30],'#a5281d',.85)+text('URGENT',q+u*31+v*21,u,v,15,'#f6efdc','Source Sans Desk',800)
        s+=box(pt(1,0,Y+lip/2),(.003,lip,d),'#4a514b',R,edge=1)+box(pt(-.62,1,Y+lip/2),(w*.36,lip,.003),'#4a514b',R,edge=1)+box(pt(.62,1,Y+lip/2),(w*.36,lip,.003),'#4a514b',R,edge=1)
    return s
def pens():
    X,Z=-1.015,.13;s=on_desk(solidcorners((X,.045,Z),(.062,.09,.062)))+on_wall(solidcorners((X,.05,Z),(.06,.1,.06)),light=V(-.2,.34,.6),o=.28)
    s+=cyl((X,0,Z),(X,.088,Z),.031,'#5f4a32',.033,cap='#120c08')+cyl((X,.079,Z),(X,.0885,Z),.0338,'#8a6a45',.0338,cap='#120c08')
    clip=P((X,.0885,Z));s_=''
    for c,a,b in(('#1c6b43',(-.012,.006),(-.032,.15)),('#c9a24a',(.004,-.008),(.002,.163)),('#8d2f2a',(.012,.004),(.026,.152)),('#2b2e2c',(-.002,.012),(.012,.14))):
        p,q=V(X+a[0],.07,Z+a[1]),V(X+b[0],b[1],Z+a[1]*.4-.004);s_+=cyl(p,q,.0037,c,n=14)+(cyl(q,q+(q-p)*.09,.0037,'#e4c79a',.0008,n=12) if c!='#2b2e2c' else cyl(q-(q-p)*.12,q,.0041,'#c9a24a',n=12))
    # front rim goes over the pens
    rim=[P((X+.0338*math.cos(t),.0885,Z+.0338*math.sin(t))) for t in np.linspace(0,math.pi,24)];low=[P((X+.0338*math.cos(t),.074,Z+.0338*math.sin(t))) for t in np.linspace(math.pi,0,24)]
    return s+s_+cyl((X,.0,Z),(X,.0765,Z),.031,'#5f4a32',.0326)+shape(rim+low,'#8a6a45')+'<path d="M'+'L'.join('%.1f %.1f'%t for t in rim)+'" fill="none" stroke="#c9a77a" stroke-width="1.200" opacity=".8"/>'
def folders():
    """Briefs for later, square on the desk past the mug, with your glasses on top."""
    X,Z=.885,.53;w,d=.232,.312;s=on_desk(solidcorners((X,.018,Z),(w,.036,d)));Y=0
    for c,r,n in(('#2a5a48',2.5,9),('#7a2f35',-2,6),('#24405f',1,7)):
        s+=box((X,Y+.0012,Z),(w,.002,d),c,rot(r),edge=.4);st,Y=stack((X+.002,Y+.0026,Z+.001),.21,.295,n,r,.0012);s+=st+box((X,Y+.0012,Z),(w,.002,d),c,rot(r),edge=.95);Y+=.0024
    R=rot(1);u,v=R@V(.001,0,0),R@V(0,0,.001);o=V(X,Y+.0004,Z)+R@V(-.098,0,.052);s+=poly([o,o+u*104,o+u*104+v*62,o+v*62],'#e9e2cc')+poly([o+v*4+u*4,o+u*100+v*4,o+u*100+v*5.500,o+u*4+v*5.500],'#a5281d')+text('BUDGET',o+u*52+v*29,u,v,21,'#23262a','Source Sans Desk',800)+text('Option C (do not lose)',o+u*52+v*49,u,v,13.500,'#4a4d48','Spill Hand')
    # glasses, open and upside up, near the back
    R=rot(-16);g=V(X+.04,Y+.001,Z-.03);q=lambda a,b,c:g+R@V(a,b,c);rim=[];arms=''
    for k in(-1,1):arms+=cyl(q(k*.063,.031,-.002),q(k*.06,.028,-.085),.0019,'#3a2517',n=10)+cyl(q(k*.06,.028,-.085),q(k*.057,.006,-.122),.0022,'#3a2517',n=10)
    lens=''
    for k in(-1,1):
        ring=[P(q(k*.0325+.0265*math.copysign(abs(math.cos(t))**.82,math.cos(t)),.0205+.0195*math.copysign(abs(math.sin(t))**.82,math.sin(t)),0)) for t in np.linspace(0,2*math.pi,48)];p=' '.join('%.1f,%.1f'%t for t in ring);lens+=f'<polygon points="{p}" fill="#cfe3e6" fill-opacity=".13"/><polygon points="{p}" fill="none" stroke="#2b1a10" stroke-width="4.200" stroke-linejoin="round"/><polyline points="{" ".join("%.1f,%.1f"%t for t in ring[14:26])}" fill="none" stroke="#c98a5a" stroke-width="1.100" opacity=".85"/><path d="M{ring[20][0]+6:.1f} {ring[20][1]+13:.1f}l9 -11" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>'
    a,b=P(q(-.0065,.026,0)),P(q(.0065,.026,0));lens+=f'<path d="M{a[0]:.1f} {a[1]:.1f}Q{(a[0]+b[0])/2:.1f} {a[1]-6:.1f} {b[0]:.1f} {b[1]:.1f}" stroke="#2b1a10" stroke-width="4" fill="none" stroke-linecap="round"/>'
    sh_=[P(q(a,0,c)) for a,c in((-.062,.002),(.062,.002),(.085,-.03),(-.03,-.03))];return s+shape(hull(sh_),'#020608',.5,5)+shape([P(q(a,0,c)) for a,c in((-.06,-.002),(.06,-.002),(.06,.004),(-.06,.004))],'#020608',.6,2)+arms+lens
def frame():
    """A photo of somewhere with no reception, leaning back on its stand."""
    X,Z=.985,.17;w,h=.168,.128;R=rot(-17)@rot(0,-13);c=V(X,h/2*math.cos(math.radians(13))+.001,Z);cs=solidcorners(c,(w,h,.013),R)
    s=on_desk(cs+[V(X+.03,0,Z-.06)])+on_wall(cs,light=V(-.4,.36,.75),o=.25)+box(c-R@V(0,.012,.03),(.05,.09,.004),'#2b2018',R@rot(0,24),edge=.2)+box(c,(w,h,.013),'#7d5230',R,edge=1)
    f=lambda u,v,e=.0068:c+R@V((u-.5)*w,(.5-v)*h,e);g=lambda pts,cl,o=1:poly([f(.09+p[0]*.82,.115+p[1]*.77) for p in pts],cl,o)
    s+=poly([f(.065,.085),f(.935,.085),f(.935,.915),f(.065,.915)],'#2b1a0e')+poly([f(.075,.097),f(.925,.097),f(.925,.903),f(.075,.903)],'#cfc6ae')
    s+=g([(0,0),(1,0),(1,1),(0,1)],'#c99a68')+g([(0,.28),(1,.28),(1,1),(0,1)],'#b9744e',.75)+g([(0,.5),(.2,.43),(.45,.5),(.7,.41),(1,.5),(1,.62),(0,.62)],'#45535a')+g([(0,.6),(1,.6),(1,.83),(0,.83)],'#356a74')+g([(0,.64),(1,.64),(1,.655),(0,.655)],'#8fb3b0',.5)+g([(0,.8),(.5,.74),(1,.84),(1,1),(0,1)],'#b89a6c')+g([(.6,.66),(.64,.6),(.7,.62),(.71,.7),(.76,.8),(.77,.92),(.62,.92),(.63,.78)],'#21150e')+g([(.6,.66),(.55,.67),(.56,.7),(.62,.71)],'#21150e')+g([(.76,.88),(.84,.84),(.85,.87),(.77,.93)],'#21150e')
    return s+g([(0,0),(.42,0),(.12,1),(0,1)],'#ffffff',.07)
if __name__=='__main__':
    o={'defs':DEFS,'wall':shelves()+planner(),'sill':sill(),'desk':frame()+pens()+intray()+folders()}
    open(sys.argv[1] if len(sys.argv)>1 else 'props.js','w').write('window.PROPS='+json.dumps(o))
