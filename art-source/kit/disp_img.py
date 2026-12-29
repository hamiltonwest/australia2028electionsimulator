import numpy as np,cv2
from PIL import Image,ImageFilter
from rembg import remove,new_session
R='/home/claude/australia2028electionsimulator/assets/img/'
S={'birefnet-portrait':new_session('u2net_human_seg')}
def cut(src,out,k,boost):
 a=Image.open(R+src).convert('RGB');big=a.resize((a.width*k,a.height*k),3)
 m=np.array(remove(a.resize((a.width*2,a.height*2),3),session=S['birefnet-portrait'],only_mask=True).resize(big.size,3)).astype(float)/255
 m=cv2.GaussianBlur(m,(0,0),1.2);m=np.clip((m-.35)/.5,0,1)
 # tone only: a little contrast and warmth, the face itself untouched
 er=cv2.erode(m,np.ones((k*2+1,k*2+1)));m=cv2.GaussianBlur(er,(0,0),1.6)
 b=np.array(big).astype(float)
 # the green studio wall spills onto the edges: neutralise it there only
 rim=1-cv2.erode(m,np.ones((k*5,k*5)));g=np.minimum(b[...,1],(b[...,0]+b[...,2])/2);b[...,1]=b[...,1]*(1-rim)+g*rim
 l=cv2.GaussianBlur(b,(0,0),3);b=np.clip(b+(b-l)*boost,0,255)
 r=np.dstack([b,m*255]).astype('uint8');Image.fromarray(r).save(out);print(out,r.shape)
cut('cards/anthony-albanese.webp','disp-alb.png',3,.55)
cut('members/anthony-albanese.jpg','disp-alb2.png',5,.7)
cut('members/angus-taylor.jpg','disp-tay.png',5,.7)
