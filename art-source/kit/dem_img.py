from PIL import Image,ImageDraw
import numpy as np,cv2
from rembg import remove,new_session
R='/home/claude/australia2028electionsimulator/assets/img/cards/'
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)])/255
def ramp(v,cs):
 c=np.array([h(x) for x in cs]);t=np.linspace(0,1,len(c));return np.dstack([np.interp(v,t,c[:,i]) for i in range(3)])
def dots(f,p,k):
 yy,xx=np.mgrid[0:f.shape[0],0:f.shape[1]];o=np.zeros_like(f)
 for i,t in enumerate((.26,1.31,0.)):
  co,si=np.cos(t),np.sin(t);s=(np.cos(2*np.pi*(xx*co+yy*si)/p)+np.cos(2*np.pi*(-xx*si+yy*co)/p))/4+.5;o[...,i]=(1-k)*f[...,i]+k*np.clip((f[...,i]-s*.92)*3+.5,0,1)
 return np.clip(o,0,1)
def prep(n,crop,lw,OW,lev,seed,poly=None):
 """same effective detail, grain and dot size for both, whatever the source"""
 a=Image.open(R+n+'.webp').convert('RGB').crop(crop);big=a.resize((a.width*4,a.height*4),1)
 m=np.maximum(*[np.array(remove(big,session=new_session(q),only_mask=True)).astype(float)/255 for q in('isnet-general-use','u2net_human_seg')]) if n=='don-chipp' else np.array(remove(big,session=new_session('u2net_human_seg'),only_mask=True)).astype(float)/255
 g=np.array(a.convert('L')).astype('float32')/255;hh=round(lw*g.shape[0]/g.shape[1]);lo=cv2.resize(g,(lw,hh),interpolation=cv2.INTER_AREA if lw<g.shape[1] else cv2.INTER_CUBIC)
 lo=np.clip((lo-lev[0])/(lev[1]-lev[0]),0,1)**lev[2];lo=np.clip(lo+.25*(lo-cv2.GaussianBlur(lo,(0,0),9)),0,1)
 r=np.random.default_rng(seed);z=cv2.GaussianBlur(r.normal(0,1,lo.shape),(0,0),.75);z/=z.std();lo=np.clip(lo+z*.02*(.4+2.4*lo*(1-lo)),0,1)
 OH=round(OW*hh/lw);u=cv2.resize((lo*255).astype('uint8'),(OW,OH),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,11,22,8).astype(float);u=np.clip(u*1.45-cv2.GaussianBlur(u,(0,0),6)*.45,0,255)/255
 A=cv2.resize(m,(OW,OH),interpolation=cv2.INTER_CUBIC)
 if poly:
  P=Image.new('L',(OW,OH),0);k=OW/a.width;[ImageDraw.Draw(P).polygon([(x*k,y*k) for x,y in q],fill=255) for q in poly];A=A*(1-np.array(P)/255.)
 A=np.clip((cv2.GaussianBlur(A,(0,0),3)-.58)/.32,0,1);return u,A
J={'dc':prep('don-chipp',(170,0,450,373),280,1680,(.03,.80,.80),3),
   'ns':prep('natasha-stott-despoja',(105,0,555,360),330,1980,(.10,1.0,1.3),5,[[(0,360),(0,150),(60,163),(83,172),(94,196),(95,226),(74,250),(50,312),(31,360)]])}
for k,(u,A) in J.items():
 s=u+.35*(u*u*(3-2*u)-u);sv=lambda f,n,al=None:Image.fromarray((np.dstack([f]+([al] if al is not None else []))*255).astype('uint8')).save(n)
 warm=ramp(s,['#17120e','#5d4d40','#a8927c','#e0ceb4','#fbf1de'])
 sv(dots(warm,8,.16),f'{k}-warm.png',A)
 b=ramp(s,['#06251a','#0f5a3a','#6f9a3c','#e6bd2c','#ffe98f']);mix=b*(1-A[...,None])+warm*A[...,None];sv(dots(mix,8,.16),f'{k}-mix.png')
 # one-ink screen print: hard halftone in green
 yy,xx=np.mgrid[0:u.shape[0],0:u.shape[1]];p=13.;co=np.cos(.785);sc=(np.cos(2*np.pi*(xx+yy)*co/p)+np.cos(2*np.pi*(xx-yy)*co/p))/4+.5
 t=np.clip((s-.06)/.86,0,1);ink=np.clip((sc*.9+.05-t)*5+.5,0,1);ink=cv2.GaussianBlur(ink,(0,0),.8);Image.fromarray((np.dstack([np.ones_like(b)*h('#0a3d2a'),ink*A])*255).astype('uint8')).save(f'{k}-ink.png');Image.fromarray((np.dstack([np.ones_like(b)*h('#fff3c4'),A])*255).astype('uint8')).save(f'{k}-base.png')
W=Image.new('RGB',(2400,1500),(200,120,60));x=0
for k in J:
 for q in('warm','mix'):
  i=Image.open(f'{k}-{q}.png').convert('RGBA');i.thumbnail((600,900));W.paste(i,(x,0),i);x+=600
W.save('z1.png')
