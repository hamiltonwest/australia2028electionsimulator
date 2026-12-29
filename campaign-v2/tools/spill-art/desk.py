"""The desk top in the leadership challenge, drawn from the room's one camera, with everything that lies on it: grain, mat, shadows, lamp foot, charger, mug.
The eye is 45 cm above the desk. Anything that stands on the desk in room.css is listed in OBJ, so its shadow falls where it really is; keep them in step.
Usage: python3 desk.py   (needs numpy, scipy, pillow; keeps the part of the old picture above the desk's back edge)"""
import os,sys,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,map_coordinates,zoom
HERE=os.path.dirname(os.path.abspath(__file__));A=os.path.join(HERE,'../../../assets/img/spill/')
H=.45
R={'wide':dict(F=1040,ex=720,ey=330,box=(-420,300,2280,840),k=1.75,edge=622,foot=(190,672),knee=(114.5,476),lampx=205,mouth=462,
      lap=(776,1210,882,284),phone=(10,316,888.5,206),mug=(1317,872),mat=(.003,.444,.795,1.215),brick=(490,552,686)),
   'tall':dict(F=1788,ex=450,ey=480,box=(-260,660,1420,1330),k=1.5,edge=982,foot=(190,1033),knee=(113,838),lampx=208,mouth=823,
      lap=(262,878,1257,403),phone=(14,466,1589,384),mug=None,mat=(-.152,.291,.975,1.415),brick=None)}
rng=np.random.default_rng(28)
def wood():
    """Walnut boards running along the desk, 1400 pixels to the metre."""
    P=1400;w,h=int(3.7*P),int(1.2*P);n=lambda sx,sy:(lambda g:(g-g.mean())/g.std())(gaussian_filter(rng.standard_normal((h//2,w//2)),(sy/2,sx/2)))
    up=lambda g:zoom(g,2,order=1)[:h,:w];g=np.zeros((h,w))
    fine=up(n(90,1.1));mid=up(n(220,4));big=up(n(420,26));pore=up(n(26,.8));warp=up(n(500,60))
    yy=np.arange(h)[:,None]/P;board=.148;b=np.floor((yy+.03)/board).astype(int);f=((yy+.03)/board)%1
    tone=np.array([.05,-.07,.02,-.03,.08,-.05,.03,-.02,.05,0.]);shift=(b*977)%w
    ring=np.sin((yy*P*.12+warp*7+b*2.1)+big*1.6)
    g=.075*fine+.07*mid+.07*ring+.05*big-.07*np.clip(pore-1.3,0,2)
    g=np.take_along_axis(g,(np.arange(w)[None,:]+shift)%w,1)+tone[b%10]
    seam=np.minimum(f,1-f)*board;g-=.55*np.exp(-(seam/.0011)**2);g+=.10*np.exp(-((seam-.0032)/.0014)**2)
    return np.clip(1+g,.35,1.5),P
def boxhit(o,d,B):
    """Which rays from o along d (0 to 1) meet a box."""
    lo=np.array(B[0]);hi=np.array(B[1]);dd=np.where(np.abs(d)<1e-9,1e-9,d);a=(lo-o)/dd;b=(hi-o)/dd;t0=np.minimum(a,b).max(-1);t1=np.maximum(a,b).min(-1);return (t1>np.maximum(t0,1e-4))&(t0<1)
def objects(r):
    s=lambda Y:(Y-r['ey'])/H;X=lambda x,Y:(x-r['ex'])/s(Y);D=lambda Y:H*r['F']/(Y-r['ey'])
    x0,x1,Y,dep=r['lap'];d=D(Y);k=s(Y);out=[((X(x0,Y),0,d),(X(x1,Y),.014,d+dep/k)),((X(x0,Y),0,d+dep/k-.004),(X(x1,Y),(x1-x0)*.655/k,d+dep/k+.006))]
    x0,x1,Y,face=r['phone'];d=D(Y);k=s(Y)
    for i in range(5):out.append(((X(x0,Y),0,d+face*.87/k*i/5),(X(x1,Y),.02+face*.49/k*(i+1)/5,d+face*.87/k*(i+1)/5)))
    if r['mug']:
        x,Y=r['mug'];d=D(Y);out+=[((X(x,Y)-.040,0,d-.026),(X(x,Y)+.040,.09,d+.026)),((X(x,Y)-.027,0,d-.040),(X(x,Y)+.027,.09,d+.040))]
    if r['brick']:x0,x1,Y=r['brick'];d=D(Y);out.append(((X(x0,Y),0,d),(X(x1,Y),.03,d+.05)))
    x,Y=r['foot'];d=D(Y);out+=[((X(x,Y)-.1,0,d-.045),(X(x,Y)+.1,.012,d+.045)),((X(x,Y)-.06,0,d-.09),(X(x,Y)+.06,.012,d+.09))]
    return out,D,X
def light(r):
    """The bulb, in metres: across, up, and out from the eye."""
    d=1.24;return np.array([(r['lampx']-r['ex'])*d/r['F'],H-(r['mouth']-r['ey'])*d/r['F']+.035,d]),.105
def surface(mode,W0):
    r=R[mode];F,ex,ey=r['F'],r['ex'],r['ey'];x0,y0,W,Hh=r['box'];k=r['k'];tw,P=W0;obj,D,X=objects(r);L,mouth=light(r)
    w,h=round(W*k),round(Hh*k);top=round((r['edge']-y0)*k);xs=x0+(np.arange(w)+.5)/k;ys=y0+(np.arange(top,h)+.5)/k
    # light and shadow, worked out at a third of the size because they are soft
    q=3;lx=xs[q//2::q];ly=ys[q//2::q];d=H*F/(ly-ey);gx=(lx[None,:]-ex)*d[:,None]/F;gd=np.broadcast_to(d[:,None],gx.shape);p=np.stack([gx,np.zeros_like(gx),gd],-1).reshape(-1,3)
    def area(c,rad,n,flat=True):
        vis=np.zeros(len(p));m=int(math.sqrt(n))
        for i in range(m*m):
            a=2*math.pi*(i*.618034%1);t=rad*math.sqrt((i+.5)/(m*m));o=np.array([math.cos(a)*t,0,math.sin(a)*t]) if flat else np.array([math.cos(a)*t,math.sin(a)*t*.6,0]);v=c+o-p;hit=np.zeros(len(p),bool)
            for B in obj:hit|=boxhit(p,v,B)
            vis+=~hit
        return vis/(m*m)
    v=L-p;dist=np.linalg.norm(v,axis=1);cos=v[:,1]/dist;spread=np.hypot(v[:,0],v[:,2])/np.maximum(v[:,1],.01);cone=1-np.clip((spread-mouth/.035*.62)/(mouth/.035*.75),0,1)*.8
    lamp=cos/dist**2*cone*area(L,.045,36)
    sky=np.array([.25,1.3,.55]);v2=sky-p;d2=np.linalg.norm(v2,axis=1);amb=v2[:,1]/d2/d2**2*area(sky,.75,49)
    win=np.array([1.75,.95,.75]);v3=win-p;d3=np.linalg.norm(v3,axis=1);cool=v3[:,1]/d3/d3**2*area(win,.35,36,False)
    g=lambda a,s=1.2:gaussian_filter(a.reshape(gx.shape),s);lamp,amb,cool=g(lamp),g(amb),g(cool)
    full=lambda a:map_coordinates(a,np.meshgrid((np.arange(len(ys))-q//2)/q,(np.arange(w)-q//2)/q,indexing='ij'),order=1,mode='nearest')
    lamp,amb,cool=full(lamp),full(amb),full(cool)
    d=H*F/(ys-ey);gx=(xs[None,:]-ex)*d[:,None]/F;gd=np.broadcast_to(d[:,None],gx.shape)
    tex=map_coordinates(tw,[(gd-.5)*P,(gx+1.85)*P],order=1,mode='mirror')
    alb=np.array([.40,.215,.11])[None,None]*tex[...,None]**np.array([1.,1.12,1.25])
    # the desk mat: green leather, a line of stitching, a rounded lip that catches the lamp
    a,b,e,f=r['mat'];rad=.012;cx,cd=(a+b)/2,(e+f)/2;qx=np.abs(gx-cx)-(b-a)/2+rad;qd=np.abs(gd-cd)-(f-e)/2+rad;sd=np.hypot(np.maximum(qx,0),np.maximum(qd,0))+np.minimum(np.maximum(qx,qd),0)-rad
    px=gd/F/k;on=np.clip(.5-sd/(px*1.2),0,1);grain=gaussian_filter(rng.standard_normal(gx.shape),1.1)
    leather=np.array([.085,.175,.145])[None,None]*(1+.5*grain)[...,None];st=np.exp(-((sd+.011)/np.maximum(.0009,px))**2)*(((np.where(qx>qd,gd,gx)*1000/5.2)%1)<.62)
    leather=leather*(1-st[...,None]*.8)+np.array([.42,.37,.25])*st[...,None]*.8;lip=np.exp(-((sd+.002)/np.maximum(.0014,px*1.2))**2);leather=leather*(1+1.1*lip[...,None])
    shade=np.exp(-np.maximum(sd,0)/.004)*(1-on)*.5;alb=alb*(1-shade[...,None]);alb=alb*(1-on[...,None])+leather*on[...,None]
    # polish: the lamp and the window glance off it more the further back you look
    eye=np.stack([-gx,np.full_like(gx,H),-gd],-1);eye/=np.linalg.norm(eye,axis=-1,keepdims=True)
    def sheen(c,s):v=np.stack([c[0]-gx,np.full_like(gx,c[1]),c[2]-gd],-1);v/=np.linalg.norm(v,axis=-1,keepdims=True);n=v+eye;n/=np.linalg.norm(n,axis=-1,keepdims=True);t=np.hypot(n[...,0]/.55,n[...,2])/n[...,1];return np.exp(-(t/s)**2)
    fres=.035+.965*(1-eye[...,1])**5;gloss=(1-.72*on)*(.8+.4*(tex-1));vl=np.clip(lamp/np.maximum(gaussian_filter(lamp,40),1e-3),0,1)
    warm,cold=np.array([1,.80,.50]),np.array([.62,.78,.90]);
    c=alb*(lamp[...,None]*.098*warm+amb[...,None]*.20*np.array([1,.90,.80])+cool[...,None]*.20*cold+.030)
    c+=(sheen(L,.20)*fres*gloss*vl)[...,None]*1.5*warm+(sheen(np.array([1.0,.55,1.75]),.34)*fres*gloss)[...,None]*.5*cold+(fres*gloss)[...,None]*.05*np.array([.55,.62,.60])
    back=np.exp(-((ys-r['edge'])/1.6)**2)[:,None,None];c=c*(1+back*1.1)
    c=1-np.exp(-c*1.55);return (np.clip(c,0,1)**(1/1.75)*255+.5).astype(np.uint8),top
def bez(p,n=40):
    out=[p[0]]
    for i in range(1,len(p),3):
        a,b,c,d=[np.array(q,float) for q in(p[i-1],p[i],p[i+1],p[i+2])]
        for t in np.linspace(0,1,n)[1:]:out.append(tuple((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d))
    return out
def finish(mode,rgb,top):
    r=R[mode];x0,y0,W,Hh=r['box'];k=r['k'];name=A+f'desk-{mode}.webp';keep=os.path.join(HERE,f'desk-{mode}-top.webp')
    if not os.path.exists(keep):Image.open(name).convert('RGBA').crop((0,0,round(W*k),top)).save(keep,quality=94,method=6)
    im=Image.new('RGBA',(round(W*k),round(Hh*k)));up=Image.open(keep).convert('RGBA');im.paste(up,(0,0));im.paste(Image.fromarray(rgb).convert('RGBA'),(0,top))
    S=2;ov=Image.new('RGBA',(im.width*S,(im.height-top)*S));dr=ImageDraw.Draw(ov);T=lambda p:((p[0]-x0)*k*S,((p[1]-y0)*k-top)*S)
    def line(pts,w,cols):
        for f,c,(ox,oy) in cols:
            q=[T((x+ox,y+oy)) for x,y in pts];rr=w*f*k*S/2;dr.line(q,fill=c,width=max(1,round(rr*2)),joint='curve')
            for a in(q[0],q[-1]):dr.ellipse((a[0]-rr,a[1]-rr,a[0]+rr,a[1]+rr),fill=c)
    wire=[(1,(12,13,12,255),(0,0)),(.35,(84,84,76,255),(-.3,-.7))]
    def soft(pts,w,dx,dy,o):
        s=Image.new('L',ov.size);d2=ImageDraw.Draw(s);d2.line([T((x+dx,y+dy)) for x,y in pts],fill=o,width=round(w*k*S),joint='curve');s=s.filter(ImageFilter.GaussianBlur(3*S));ov.alpha_composite(Image.composite(Image.new('RGBA',ov.size,(8,4,2,255)),Image.new('RGBA',ov.size),s))
    if mode=='wide':
        ch=bez([(264,554),(264,600),(300,640),(372,652),(420,660),(452,664),(486,670)]);lead=bez([(556,674),(620,690),(668,696),(706,712),(744,728),(757,752),(766,790)]);ph=bez([(54,562),(54,600),(40,628),(62,646),(96,672),(118,690),(128,740)])
        plug=bez([(224,556),(224,596),(290,600),(288,634),(287,652),(276,662),(262,668)])
        for l,w in((ch,5),(lead,3.6),(ph,4.4),(plug,4.4)):soft([p for p in l if p[1]>622],w+2,3,4,150)
        for l,w in((plug,4.4),(ch,5),(lead,3.6),(ph,4.4)):line([p for p in l if p[1]>=621],w,wire)
        bx0,bx1,Y=r['brick'];F,ex,ey=r['F'],r['ex'],r['ey'];d0=H*F/(Y-ey);d1=d0+.05;pr=lambda X,h,d:(ex+X*F/d,ey+(H-h)*F/d);a,b=(bx0-ex)*d0/F,(bx1-ex)*d0/F
        dr.polygon([T(pr(a,0,d0)),T(pr(b,0,d0)),T(pr(b,.03,d0)),T(pr(a,.03,d0))],fill=(30,31,28,255));dr.polygon([T(pr(b,0,d0)),T(pr(b,0,d1)),T(pr(b,.03,d1)),T(pr(b,.03,d0))],fill=(18,19,17,255));dr.polygon([T(pr(a,.03,d0)),T(pr(b,.03,d0)),T(pr(b,.03,d1)),T(pr(a,.03,d1))],fill=(82,81,70,255));dr.line([T(pr(a,.03,d0)),T(pr(b,.03,d0))],fill=(140,136,112,255),width=round(1*k*S))
    else:
        ph=bez([(54,922),(54,1010),(30,1060),(60,1180),(74,1240),(110,1270),(140,1300)]);ch=bez([(264,914),(264,955),(292,976),(330,992)]);plug=bez([(224,916),(224,956),(290,960),(288,994),(287,1012),(276,1022),(262,1028)])
        for l,w in((ph,4.4),(ch,5),(plug,4.4)):soft([p for p in l if p[1]>982],w+2,3,4,150);line([p for p in l if p[1]>=981],w,wire)
    # the lamp's foot, a heavy brass disc, and the bottom of its arm
    fx,fy=r['foot'];s=(fy-r['ey'])/H;rx=.108*s;d=H*r['F']/(fy-r['ey']);ry=rx*H/d;th=.013*s
    yy,xx=np.mgrid[0:ov.height,0:ov.width];ux=xx/(k*S)+x0;uy=(yy+top*S)/(k*S)+y0;arr=np.zeros((ov.height,ov.width,4));inside=lambda cy,a,b:((ux-fx)/a)**2+((uy-cy)/b)**2
    side=(np.abs(ux-fx)<rx)&(uy>fy-th)&(inside(fy,rx,ry)<=1);t=(ux-fx)/rx;c=np.stack([150+70*np.exp(-((t-.25)/.3)**2),106+58*np.exp(-((t-.25)/.3)**2),40+34*np.exp(-((t-.25)/.3)**2)],-1)*.72
    arr[side]=np.concatenate([c[side],np.full((side.sum(),1),255)],1);e=inside(fy-th,rx,ry);tp=e<=1;gl=np.exp(-(((ux-fx-rx*.12)/(rx*.8))**2+((uy-fy+th-ry*.25)/(ry*.75))**2));rim=np.exp(-((np.sqrt(e)-.93)/.035)**2)
    base=np.array([176,128,52])+gl[...,None]*np.array([66,64,56])+rim[...,None]*np.array([40,38,30])-(np.exp(-((np.sqrt(e)-.86)/.03)**2)*34)[...,None];arr[tp]=np.concatenate([np.clip(base[tp],0,255),np.full((tp.sum(),1),255)],1)
    foot=Image.fromarray(arr.astype(np.uint8));foot.alpha_composite(ov);ov2=foot if mode=='tall' else foot
    dr=ImageDraw.Draw(ov2);kx,ky=r['knee'];ty=fy-th-3;ax=lambda y:kx+(fx-1-kx)*(y-ky)/(ty-8-ky);seg=[(ax(y),y) for y in(r['edge']-3,ty-8)]
    dr.rectangle([*T((fx-9,ty-13)),*T((fx+9,ty))],fill=(158,112,42,255));dr.rectangle([*T((fx-1,ty-13)),*T((fx+4,ty))],fill=(226,184,100,255));q=[T((fx-9,ty-3)),T((fx+9,ty+3))];dr.ellipse((q[0][0],q[0][1],q[1][0],q[1][1]),fill=(158,112,42,255))
    line(seg,13,[(1,(146,102,34,255),(0,0)),(.5,(232,192,110,255),(1.6,-.4))])
    im.alpha_composite(ov2.resize((im.width,im.height-top),Image.LANCZOS),(0,top));im.save(name,quality=88,method=6);print(name,im.size,os.path.getsize(name)//1024,'KB')
def mug():
    """The mug, standing at its place on the desk. A true wide-angle view would lean it over, so it is turned most of the way towards you."""
    SQ=.16
    r=R['wide'];F,ex,ey=r['F'],r['ex'],r['ey'];mx,my=r['mug'];d0=H*F/(my-ey);x0=(mx-ex)*d0/F;box=(1250,722,170,184);k=3.2;ss=2
    N=lambda v:np.linalg.norm(v,axis=-1);T=92.
    def cyl(p,R_,a,b,e=0):q=np.stack([np.hypot(p[:,0],p[:,1])-R_+e,np.abs(p[:,2]-(a+b)/2)-(b-a)/2+e],-1);return np.minimum(q.max(-1),0)+N(np.maximum(q,0))-e
    def smin(a,b,c):h=np.clip(.5+.5*(b-a)/c,0,1);return b*(1-h)+a*h-c*h*(1-h)
    def sdf(p):
        body=-smin(-cyl(p,41,0,T,3.5),cyl(p,36.8,7,T+30,3),1.4);a=math.radians(-26);x=p[:,0]*math.cos(a)+p[:,1]*math.sin(a);y=-p[:,0]*math.sin(a)+p[:,1]*math.cos(a);z=p[:,2]-47
        lo=np.hypot(np.hypot(np.maximum(np.abs(x-44)-6,0),np.maximum(np.abs(z)-10,0))-19,y*.62)-4.2;body=smin(body,np.where(np.hypot(p[:,0],p[:,1])<38.5,9,lo),3.5);return np.stack([body,cyl(p,37.6,8,T-13)])
    f=lambda p:sdf(p).min(0);w,h=round(box[2]*k*ss),round(box[3]*k*ss);X,Y=np.meshgrid(box[0]+(np.arange(w)+.5)/(k*ss),box[1]+(np.arange(h)+.5)/(k*ss))
    D=np.stack([(X-mx+(mx-ex)*SQ)/F,np.full_like(X,-1.),-(Y-ey)/F],-1).reshape(-1,3);D/=N(D)[:,None];o=np.array([-x0*1000*SQ,d0*1000,H*1000.]);t=np.full(len(D),(d0-.12)*1000);live=np.ones(len(D),bool);hit=~live
    for _ in range(150):
        i=np.where(live)[0]
        if not len(i):break
        e=f(o+D[i]*t[i,None]);t[i]+=e*.85;hit[i[e<.02]]=True;live[i[(e<.02)|(t[i]>(d0+.25)*1300)]]=False
    i=np.where(hit)[0];p=o+D[i]*t[i,None];up=p[:,2]>-.3;i,p=i[up],p[up];kind=sdf(p).argmin(0);n=np.stack([f(p+np.eye(3)[j]*.06)-f(p-np.eye(3)[j]*.06) for j in range(3)],-1);n/=N(n)[:,None];v=-D[i]
    L,_=light(r);to=lambda q:np.array([(q[0]-x0)*1000,-(q[2]-d0)*1000,q[1]*1000])
    def seen(l):
        s=np.ones(len(p));u=np.full(len(p),2.)
        for _ in range(46):e=f(p+n*.5+l*u[:,None]);s=np.minimum(s,np.clip(9*e/u,0,1));u+=np.clip(e,1,14)
        return s
    ao=np.ones(len(p))
    for e in(4,10,20):ao-=np.clip(e-f(p+n*e),0,e)/e*.2
    ao*=.62+.38*np.clip(p[:,2]/26,0,1)
    def lit(q,s=True):l=to(q)-p;l/=N(l)[:,None];return np.clip((n*l).sum(-1),0,1)*(seen(l) if s else 1),l
    a,la=lit(L);b,lb=lit((1.75,.95,.75));c_,lc=lit((.1,1.3,.1),False);spec=lambda l,q:np.clip((n*((l+v)/N(l+v)[:,None])).sum(-1),0,1)**q
    col=np.tile(np.array([.86,.82,.72]),(len(p),1))
    # the green tick, on the side facing you
    az=np.arctan2(p[:,0],p[:,1])*41+4;zz=p[:,2]-46
    def seg(ax,ay,bx,by):t=np.clip(((az-ax)*(bx-ax)+(zz-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2),0,1);return np.hypot(az-ax-(bx-ax)*t,zz-ay-(by-ay)*t)
    tick=(np.minimum(seg(-15,-1,-4,-14),seg(-4,-14,18,16))<4.3)&(kind==0)&(np.hypot(p[:,0],p[:,1])>39.5);col[tick]=(.02,.25,.16);col[kind==1]=(.11,.05,.022)
    bounce=np.clip(-n[:,2]*.5+.5,0,1)*np.clip(1-p[:,2]/60,0,1);c=col*((a*.55)[:,None]*np.array([1,.8,.52])+(b*.5)[:,None]*np.array([.68,.84,1])+(c_*.42)[:,None]*np.array([1,.95,.88])+((.17+.08*n[:,2])*ao)[:,None]+(bounce*.10)[:,None]*np.array([1,.55,.3]))
    c+=(spec(la,70)*.28*(a>0))[:,None]*np.array([1,.85,.6])+(spec(lb,46)*.22*(b>0))[:,None]*np.array([.75,.88,1]);c*=np.where(kind==1,1,ao*.35+.65)[:,None];c=np.clip(1-np.exp(-c*1.7),0,1)**(1/1.7)
    im=np.zeros((w*h,4));im[i,:3]=c;im[i,3]=1;im=im.reshape(h,w,4);im[...,:3]*=im[...,3:];im=im.reshape(h//ss,ss,w//ss,ss,4).mean((1,3));im[...,:3]/=np.maximum(im[...,3:],1e-6)
    Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).save(A+'mug.webp',quality=92,method=6);print('mug',box)
if __name__=='__main__':
    W=wood()
    for m in('wide','tall'):finish(m,*surface(m,W))
    mug()
