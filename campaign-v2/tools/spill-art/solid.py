"""Solids for the corridor. Metres: x across, y up from the floor, z out from the wall towards the viewer.
One eye (1.5 m up, 4 m from the wall) and one lamp, so every side, top and shadow agrees."""
import math,numpy as np
EX,EY,F,D=198,242,608,4.0
EH=1.5  # height of the eye above whatever y=0 is: the floor in the corridor, the desk top in the office
def setup(ex,ey,f,d,eh,lamp,fill,k=(.95,1.5,.52),base=.33):
    """Point the same tools at a different room."""
    global EX,EY,F,D,EH,LAMP,FILL,KEY,BASE
    EX,EY,F,D,EH,LAMP,FILL,KEY,BASE=ex,ey,f,d,eh,np.array(lamp),np.array(fill),k,base
LAMP=np.array([-1.085,1.86,.28]);FILL=np.array([-.9,2.6,3.4])
_n=[0]
KEY,BASE=(.95,1.5,.52),.33
SHADE=None  # a lamp with a solid shade: how much of its light still reaches things above it
def P(p):x,y,z=p;s=F/(D-z);return (EX+x*s,EY-(y-EH)*s)
def at(px,py,z):s=F/(D-z);return (px-EX)/s,EH-(py-EY)/s
def hexc(c):return np.array([int(c[i:i+2],16) for i in (1,3,5)],float)
def lit(p,n):
    v=0
    for L,k,r in((LAMP,KEY[0],KEY[1]),(FILL,KEY[2],99)):
        d=L-p;l=np.linalg.norm(d)
        if SHADE is not None and L is LAMP:t=max(0,min(1,(.18-(-d[1]/l))/.36));k=k*(SHADE+(1-SHADE)*t*t*(3-2*t))
        v+=k*max(0,float(np.dot(n,d/l)))/(1+(l/r)**2)
    return BASE+v
def tint(c,v):
    a=hexc(c)*min(v,1);b=max(0,v-1)
    a=a+(np.array([255,226,170])-a)*min(.55,b*.8);return '#%02x%02x%02x'%tuple(int(max(0,min(255,t))) for t in a)
def face(pts,c,edge=.35,o=1,force=None):
    """One flat face: hidden if it looks away from the eye, shaded from its own angle to the lamp, brighter at the corner nearest it."""
    q=[np.array(p,float) for p in pts];n=np.cross(q[1]-q[0],q[2]-q[0]);n/=np.linalg.norm(n) or 1;m=sum(q)/len(q)
    if np.dot(n,np.array([0,EH,D])-m)<=0:return ''
    v=[lit(p,n) for p in q];s=[P(p) for p in q];i,j=int(np.argmax(v)),int(np.argmin(v));_n[0]+=1;g=f'g{_n[0]}'
    pt=' '.join(f'{x:.1f},{y:.1f}' for x,y in s)
    return f'<linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="{s[i][0]:.1f}" y1="{s[i][1]:.1f}" x2="{s[j][0]+.1:.1f}" y2="{s[j][1]+.1:.1f}"><stop offset="0" stop-color="{tint(c,v[i]*1.08)}"/><stop offset="1" stop-color="{tint(c,v[j]*.86)}"/></linearGradient><polygon points="{pt}" fill="url(#{g})" stroke="url(#{g})" stroke-width=".7" stroke-linejoin="round" opacity="{o}"/>'+(f'<polyline points="{s[0][0]:.1f},{s[0][1]:.1f} {s[1][0]:.1f},{s[1][1]:.1f}" stroke="{tint(c,1.75)}" stroke-width=".8" opacity="{edge}" fill="none"/>' if edge else '')
def rot(yaw=0,pitch=0,roll=0):
    a,b,c=map(math.radians,(yaw,pitch,roll));Y=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]);X=np.array([[1,0,0],[0,math.cos(b),-math.sin(b)],[0,math.sin(b),math.cos(b)]]);Z=np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]);return Y@X@Z
def corners(c,s,R):
    w,h,d=[t/2 for t in s];f=lambda x,y,z:np.array(c,float)+R@np.array([x*w,y*h,z*d]);return f
def box(c,s,col,R=None,cols={},edge=.35):
    R=rot() if R is None else R;f=corners(c,s,R)
    F6={'back':[(1,1,-1),(-1,1,-1),(-1,-1,-1),(1,-1,-1)],'bottom':[(-1,-1,1),(-1,-1,-1),(1,-1,-1),(1,-1,1)],'left':[(-1,1,1),(-1,1,-1),(-1,-1,-1),(-1,-1,1)],'right':[(1,1,-1),(1,1,1),(1,-1,1),(1,-1,-1)],'top':[(-1,1,-1),(-1,1,1),(1,1,1),(1,1,-1)],'front':[(-1,1,1),(-1,-1,1),(1,-1,1),(1,1,1)]}
    s_=''
    for k in('back','bottom','left','right','top','front'):
        p=[f(*t) for t in F6[k]];e=edge
        if k=='front':p=[p[3],p[0],p[1],p[2]]
        if k=='top':p=[p[1],p[2],p[3],p[0]]
        s_+=face(p,cols.get(k,col),e)
    return s_
def quad(c,s,R):f=corners(c,s,R);return [P(f(x,y,1)) for x,y in((-1,1),(1,1),(1,-1),(-1,-1))]
def cyl(a,b,r,col,r2=None,n=30,cap=None):
    """A round bar from a to b. The far end is drawn first, then the sides, then the near end."""
    a,b=np.array(a,float),np.array(b,float);r2=r if r2 is None else r2;ax=(b-a)/np.linalg.norm(b-a);u=np.cross(ax,[0,0,1] if abs(ax[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);w=np.cross(ax,u);R=lambda p,k,q:p+(u*math.cos(q)+w*math.sin(q))*k
    out=[]
    for i in range(n):
        p,q=2*math.pi*i/n,2*math.pi*(i+1.06)/n;f=[R(a,r,p),R(a,r,q),R(b,r2,q),R(b,r2,p)];m=sum(f)/4;nn=u*math.cos((p+q)/2)+w*math.sin((p+q)/2)
        if np.dot(nn,np.array([0,EH,D])-m)<=0:continue
        v=lit(m,nn);out.append(f'<polygon points="{" ".join("%.1f,%.1f"%P(t) for t in f)}" fill="{tint(col,v*1.05)}" stroke="{tint(col,v*1.05)}" stroke-width=".5"/>')
    s=''.join(out)
    for e,k,sg in((a,r,-1),(b,r2,1)):
        ring=[R(e,k,2*math.pi*i/36*sg) for i in range(36)]
        if k>.004:s+=face(ring,cap or col,0)
    return s
def ball(c,r,ry=None):
    x,y=P(c);s=F/(D-c[2]);return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r*s:.1f}" ry="{(ry or r)*s:.1f}" fill="url(#foam)"/>'
def wirebasket(c,a,b,h,phones):
    """A woven basket: rings of cane, light over dark, with its inside back wall showing over the rim."""
    cx,cy,cz=c;N,M=52,9;R=lambda i,j:np.array([cx+a*(.8+.2*j/M)*math.cos(2*math.pi*i/N),cy+h*j/M,cz+b*(.8+.2*j/M)*math.sin(2*math.pi*i/N)])
    ins=out=''
    for j in range(M):
        for i in range(N):
            f=[R(i,j+1),R(i,j),R(i+1,j),R(i+1,j+1)];m=sum(f)/4;n=np.array([(m[0]-cx)/a**2,0,(m[2]-cz)/b**2]);n/=np.linalg.norm(n);see=np.dot(n,np.array([0,EH,D])-m)>0;v=lit(m,n if see else -n);on=(i//2+j)%2
            col='#e6b06a' if on else '#a8702f';q=' '.join('%.1f,%.1f'%P(t) for t in f);v=v*(1.12 if on else .86)
            if see:out+=f'<polygon points="{q}" fill="{tint(col,v)}" stroke="{tint(col,v*(.7 if j%1==0 else 1))}" stroke-width=".5"/>'
            else:ins+=f'<polygon points="{q}" fill="{tint(col,v*(.28+.05*j))}"/>'
    ring=lambda k,lo,hi,w,cl:'<path d="M'+'L'.join('%.1f %.1f'%P((cx+a*k*math.cos(t),cy+h+.004,cz+b*k*math.sin(t))) for t in np.linspace(lo,hi,40))+f'" fill="none" stroke="{cl}" stroke-width="{w}" stroke-linecap="round"/>'
    back=ring(1.01,math.pi,2*math.pi,6,'#6b4720')+ring(1.0,math.pi,2*math.pi,3,'#b98645');front=ring(1.02,0,math.pi,7.5,'#7a5326')+ring(1.01,0,math.pi,4,'#dcae6c')+ring(.995,.6,math.pi-.1,1,'#f8dca6')
    return ins+back+phones+out+front
def matrix(q,w,h):
    """CSS matrix that lays a w by h picture onto four screen points."""
    A=[];B=[]
    for (x,y),(X,Y) in zip([(0,0),(w,0),(w,h),(0,h)],q):A+=[[x,y,1,0,0,0,-x*X,-y*X],[0,0,0,x,y,1,-x*Y,-y*Y]];B+=[X,Y]
    a,b,c,d,e,f,g,i=np.linalg.solve(np.array(A),np.array(B));return 'matrix3d(%s)'%','.join('%.8f'%t for t in(a,d,0,g,b,e,0,i,0,0,1,0,c,f,0,1))
