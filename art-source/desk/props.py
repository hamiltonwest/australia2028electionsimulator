"""Renders the menu desk's mug and lamp. Each is drawn as the resting camera sees it from where it stands,
flattened onto the desk, so it lines up with everything else. Run: python3 props.py  (writes assets/menu)"""
import numpy as np, os
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/menu/')
N=np.linalg.norm
def unit(v): return v/np.maximum(N(v,axis=-1,keepdims=True),1e-9)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def cyl(p,r,z0,z1,rd=0):
    d=np.stack([np.hypot(p[...,0],p[...,1])-r+rd,np.abs(p[...,2]-(z0+z1)/2)-(z1-z0)/2+rd],-1)
    return np.minimum(d.max(-1),0)+N(np.maximum(d,0),axis=-1)-rd
def mug(p):
    outer=cyl(p,42,0,68,3);inner=cyl(p,37.5,7,90,3)
    body=-smin(-outer,inner,1.2)
    a=np.deg2rad(-14);x=p[...,0]*np.cos(a)+p[...,1]*np.sin(a);y=-p[...,0]*np.sin(a)+p[...,1]*np.cos(a)
    q=np.hypot((x-42)/1.0,(p[...,2]-35)*.98)-20;loop=np.hypot(q,y*.72)-4.4
    body=smin(body,np.where(np.hypot(p[...,0],p[...,1])<39,9,loop),3)
    coffee=cyl(p,38.5,8,55)
    return [body,coffee]
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def lamp(p):
    foot=np.minimum(cyl(p,46,0,7,2.5),cyl(p,37,5,11,3));foot=smin(foot,cyl(p,9,8,22,3),6)
    stem=cyl(p,4.2,8,118);knob=N(p-np.array([0,0,46.]),axis=-1)-7
    a=np.deg2rad(-7);x=p[...,0]*np.cos(a)+p[...,1]*np.sin(a);y=-p[...,0]*np.sin(a)+p[...,1]*np.cos(a);z=p[...,2]-88
    def dome(L,R,H):
        X=np.maximum(np.abs(x)-L,0);k=np.sqrt((X/R)**2+(y/R)**2+(z/H)**2);return (k-1)*min(R,H)*.8
    shade=np.maximum(np.maximum(dome(64,42,38),-dome(64,39.5,35.5)),-z)
    e=np.hypot(np.hypot(np.maximum(np.abs(x)-64,0),y)-41,z)-2.1
    fin=np.minimum(cyl(p,9,124,129,1.5),N(p-np.array([0,0,134.]),axis=-1)-6)
    return [np.minimum(np.minimum(foot,stem),knob),shade,np.minimum(e,fin)]
def render(scene,lean,box,px,top,shade,name,ss=2):
    x0,y0,x1,y1=box;w,h=round((x1-x0)*px*ss),round((y1-y0)*px*ss)
    X,Y=np.meshgrid(x0+(np.arange(w)+.5)/(px*ss),y0+(np.arange(h)+.5)/(px*ss))
    L=np.array([lean[0],lean[1]]);D=np.array([L[0],L[1],-1.]);D=D/N(D)
    o=np.stack([X-top*L[0],Y-top*L[1],np.full_like(X,top)],-1).reshape(-1,3)
    t=np.zeros(len(o));live=np.ones(len(o),bool);hit=np.zeros(len(o),bool);end=top/-D[2]
    for _ in range(170):
        i=np.where(live)[0]
        if not len(i):break
        d=np.min(scene(o[i]+D*t[i,None]),axis=0);t[i]+=d*.8;hit[i[d<.02]]=True;live[i[(d<.02)|(t[i]>end)]]=False
    i=np.where(hit)[0];P=o[i]+D*t[i,None];which=np.argmin(scene(P),axis=0);e=.05
    f=lambda q:np.min(scene(q),axis=0)
    n=unit(np.stack([f(P+np.eye(3)[k]*e)-f(P-np.eye(3)[k]*e) for k in range(3)],-1))
    ao=np.ones(len(P))
    for s in (3,8,16): ao-=np.clip(s-f(P+n*s),0,s)/s*.22
    def seen(l,far=160,soft=10):
        r=np.ones(len(P));t=np.full(len(P),1.2)
        for _ in range(48): d=f(P+n*.3+l*t[:,None]);r=np.minimum(r,np.clip(soft*d/t,0,1));t+=np.clip(d,.8,9)
        return np.where(r<.01,0,r)
    c=np.clip(shade(P,n,-D,which,np.clip(ao,0,1),seen),0,1)
    img=np.zeros((len(o),4));img[i,:3]=c;img[i,3]=1
    img=img.reshape(h,w,4);img[...,:3]*=img[...,3:];img=img.reshape(h//ss,ss,w//ss,ss,4).mean((1,3))
    a=img[...,3:];img[...,:3]=np.where(a>0,img[...,:3]/np.maximum(a,1e-6),0)
    Image.fromarray((img*255+.5).astype(np.uint8)).save(OUT+name+'.webp',quality=90,method=6);print(name,w//ss,h//ss)
def spec(n,v,l,p): return np.clip((n*unit(l+v)).sum(-1),0,1)**p
warm=np.array([1.,.93,.78])
def china(P,n,v,k,ao,seen):
    l=unit(np.array([-.84,-.1,.62]));up=n[:,2]*.5+.5;d=np.clip(n@l,0,1)*seen(l)
    cup=np.array([.93,.9,.83])*((.2+.24*up)*ao+.0)[:,None]*np.array([1.06,.95,.8])+np.array([.93,.9,.83])*(d*.74)[:,None]*warm+(spec(n,v,l,60)*seen(l)*.35)[:,None]*warm
    r=np.hypot(P[:,0],P[:,1])/37.5;cof=np.array([.2,.095,.035])*(.55+.5*seen(l,soft=5))[:,None]*(1+.7*smooth(.82,1,r))[:,None]+(spec(np.array([0,0,1.])+0*n,v,unit(np.array([-.3,.75,.6])),26)*.16+np.exp(-((P[:,0]+14)**2/150+(P[:,1]+12)**2/60))*.16)[:,None]*warm
    return np.where((k==1)[:,None],cof,cup)**(1/1.12)
def banker(P,n,v,k,ao,seen):
    l=unit(np.array([-.35,-.55,.75]));r=2*(n*v).sum(-1,keepdims=True)*n-v
    # brass: a warm room mirrored in it, brightest upward, and the bulb shining down on the foot
    sky=.5+.5*r[:,2];band=.24+.44*sky**1.4+.3*np.exp(-((r[:,0]+.35)**2)/.05)
    bulb=np.array([0,0,86.])-P;bd=N(bulb,axis=-1);b=np.clip((n*(bulb/bd[:,None])).sum(-1),0,1)*smooth(90,40,P[:,2])*np.clip(1.25-np.hypot(P[:,0],P[:,1])/110,0,1)
    brass=np.array([.83,.6,.24])*(band*(.45+.55*ao)+b*.13)[:,None]+(spec(n,v,l,50)*.5)[:,None]*warm
    # green glass over an opal lining: glows a little at the lower edge, with one long soft highlight
    z=(P[:,2]-88)/38;d=np.clip(n@l,0,1);inside=n[:,2]<-.05
    g=np.array([.035,.30,.20])*(.42+.75*d)[:,None]+np.array([.10,.42,.24])*(smooth(.45,0,z)*.55)[:,None]+(spec(n,v,l,22)*.1+smooth(.988,.998,(n*unit(l+v)).sum(-1))*.26)[:,None]*np.array([.9,1.,.92])
    fres=(1-np.clip((n*v).sum(-1),0,1))**3;g=g+fres[:,None]*np.array([.16,.26,.2])*.7
    g=np.where(inside[:,None],np.array([1.,.93,.74]),g)
    return np.where((k==1)[:,None],g,brass)**(1/1.15)
if __name__=='__main__':
    render(mug,(.575,-.607),(-50,-92,108,50),4,70,china,'mug-w')
    render(mug,(.1,-.06),(-50,-52,76,50),5,70,china,'mug-p')
    render(lamp,(-.53,-.566),(-186,-134,66,52),4,142,banker,'lamp')
