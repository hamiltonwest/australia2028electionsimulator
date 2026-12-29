from PIL import Image
import numpy as np,cv2
a=cv2.imread('/mnt/user-data/uploads/3b94dec2-image.jpg').astype(float);a=cv2.resize(a,None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC)
b,g,r=a[...,0],a[...,1],a[...,2]
q=b-r;bg=cv2.resize(cv2.medianBlur(np.clip(cv2.resize(q,None,fx=.2,fy=.2,interpolation=cv2.INTER_AREA)+128,0,255).astype('uint8'),61).astype(float)-128,(q.shape[1],q.shape[0]));d=cv2.GaussianBlur(q-bg,(0,0),1.6)      # blue ink only: black type and paper stay near zero
m=np.clip((d-12)/24,0,1)
n,l,s,_=cv2.connectedComponentsWithStats((m>.25).astype('uint8'),connectivity=8)
keep=np.isin(l,[i for i in range(1,n) if s[i,4]>2500 and np.percentile(d[l==i],90)>38]);keep=cv2.dilate(keep.astype('uint8'),np.ones((5,5)));m=m*keep
ys,xs=np.where(m>.3);m=np.clip(cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2,2))),(0,0),1),0,1);x0,x1,y0,y1=xs.min()-4,xs.max()+4,ys.min()-4,ys.max()+4;m=m[max(0,y0):y1,max(0,x0):x1]
o=np.zeros(m.shape+(4,),'uint8');o[...,:3]=(22,20,18);o[...,3]=(m*255).astype('uint8');im=Image.fromarray(o);im=im.resize((960,round(960*im.height/im.width)),1);im.save('/home/claude/legends/sig-john-mcewen_black.png');print(im.size)
