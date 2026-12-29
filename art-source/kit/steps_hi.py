src=open('steps.py').read()
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,cv2
hi=Image.open('/mnt/user-data/uploads/907621d1-image.webp').convert('L');print(hi.size)
# line the new photo up with the old one, so the same cutting lines fit
old=np.array(Image.open('steps.png').convert('L'));f=hi.width/862;h2=np.array(hi.resize((862,round(hi.height/f)),Image.LANCZOS))
best=min((float(np.mean((cv2.resize(h2,None,fx=s,fy=s)[max(0,dy)+60:max(0,dy)+360,max(0,dx)+150:max(0,dx)+650].astype(float)-old[60+max(0,-dy):360+max(0,-dy),150+max(0,-dx):650+max(0,-dx)])**2)),s,dx,dy) for s in (.99,1,1.01,1.02) for dx in range(-6,14,2) for dy in range(-10,14,2));print(best)
_,s,dx,dy=best;Q=f/s
M=lambda x,y:((x+dx)*Q,(y+dy)*Q)
exec(src[src.index("G=["):src.index("def layer")]);W,H=hi.size
def smooth(L,n=8):
 p=np.array([M(180+x/3,110+y/3) for x,y in L]);o=[]
 for i in range(len(p)):
  a,q,c,d=p[i-1],p[i],p[(i+1)%len(p)],p[(i+2)%len(p)]
  for t in np.linspace(0,1,n,endpoint=False):o.append(tuple(.5*((2*q)+(-a+c)*t+(2*a-5*q+4*c-d)*t*t+(-a+3*q-3*c+d)*t**3)))
 return o
b=np.array(hi).astype(float)/255;b=np.clip((b-.04)*1.07,0,1);rgb=np.dstack([20+227*b,17+223*b,15+210*b]).astype('uint8');Image.fromarray(rgb).save('steps-bw.jpg',quality=93)
bgr=cv2.cvtColor(np.array(hi),cv2.COLOR_GRAY2BGR);bgr=cv2.bilateralFilter(bgr,7,30,7)
def cut(polys,band,refine=True):
 out=np.zeros((H,W),np.uint8)
 for p in polys:
  m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(smooth(p),fill=255);m=np.array(m)
  if refine:
   k=np.ones((band*2+1,)*2,np.uint8);er,di=cv2.erode(m,k),cv2.dilate(m,k);g=np.full((H,W),cv2.GC_BGD,np.uint8);g[di>0]=cv2.GC_PR_BGD;g[m>0]=cv2.GC_PR_FGD;g[er>0]=cv2.GC_FGD
   x,y,w,h=cv2.boundingRect(di);x0,y0,x1,y1=max(0,x-30),max(0,y-30),min(W,x+w+30),min(H,y+h+30);sub=g[y0:y1,x0:x1].copy();cv2.grabCut(bgr[y0:y1,x0:x1],sub,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
   r=((sub==1)|(sub==3)).astype(np.uint8)*255;r=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));m=np.zeros_like(m);m[y0:y1,x0:x1]=r
  out=np.maximum(out,m)
 a=cv2.GaussianBlur(out.astype('float32'),(0,0),2.6);return np.clip((a-100)*255/90,0,255).astype('uint8')
ga,fa=cut([G],7),cut(F,7)
Image.fromarray(np.dstack([rgb,ga])).save('steps-gough.png');Image.fromarray(np.dstack([rgb,fa])).save('steps-front.png')
import json;json.dump(dict(W=W,H=H,Q=Q,dx=dx,dy=dy),open('steps-map.json','w'))
o=Image.new('RGB',(W*2,H),(0,140,60));
for i,a in enumerate((ga,fa)):o.paste(Image.fromarray(rgb),(i*W,0),Image.fromarray(a))
o.crop((0,0,W*2,1000)).resize((1762,500),1).save('z1.png')
