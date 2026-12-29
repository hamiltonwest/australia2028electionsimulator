from PIL import Image,ImageFilter
import numpy as np,cv2
R='/home/claude/australia2028electionsimulator/assets/img/'
for k,n in dict(ch='ben-chifley',cu='john-curtin',me='robert-menzies').items():
 a=Image.open(f'{R}members/{n}.jpg').convert('RGB');al=Image.open(f'{R}htv-cut/{n}.webp').convert('RGBA').getchannel('A')
 S=5;W,H=a.width*S,a.height*S
 u=cv2.resize(np.array(a),(W,H),interpolation=cv2.INTER_LANCZOS4)
 u=cv2.bilateralFilter(u,11,16,9)                      # smooth the enlargement, keep the edges
 b=cv2.GaussianBlur(u,(0,0),5);u=np.clip(u*1.45-b*.45,0,255).astype('uint8')
 A=cv2.resize(np.array(al),(W,H),interpolation=cv2.INTER_CUBIC).astype(float);A=cv2.GaussianBlur(A,(0,0),3.2);A=np.clip((A-168)*2.3+110,0,255).astype('uint8')
 Image.fromarray(np.dstack([u,A])).save(f'cl-{k}.png')
 # printed version: ink on card, soft colour, fine dots
 f=u.astype(float)/255;L=f@[.3,.59,.11];yy,xx=np.mgrid[0:H,0:W];p=7.5
 def scr(t):c,s=np.cos(t),np.sin(t);return (np.cos(2*np.pi*(xx*c+yy*s)/p)+np.cos(2*np.pi*(-xx*s+yy*c)/p))/4+.5
 out=np.zeros_like(f)
 for i,t in enumerate((.26,1.31,.0)):
  v=np.clip((f[...,i]-.03)*1.06,0,1);dot=np.clip((v-scr(t)*.92)*3+.5,0,1);out[...,i]=.8*v+.2*dot
 g=out.mean(2,keepdims=True);out=g+(out-g)*.92
 paper=np.array([246,234,206])/255;ink=np.array([30,24,22])/255;out=ink+(paper-ink)*out
 Image.fromarray(np.dstack([(out*255).astype('uint8'),A])).save(f'cp-{k}.png')
 print(n,W,H)
