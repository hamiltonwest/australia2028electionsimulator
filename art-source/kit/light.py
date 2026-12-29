from PIL import Image
import numpy as np,cv2
# head box in the enlarged photo: left, top, right, chin
H={'ta':(136,50,750,830),'mt':(696,54,1222,732),'sm':(505,15,1015,578)}
A={};st={}
for n in H:
 im=Image.open(f'q-{n}.png').convert('RGB');a=np.array(im)
 u=np.array(Image.open(f'q-{n}-u2n.png')).astype(float);i=np.array(Image.open(f'q-{n}-isn.png')).astype(float)
 m=u if n=='ta' else np.maximum(u,i) if n=='sm' else np.minimum(np.maximum(u,i),255)
 s=im.width/800;m=np.clip((cv2.GaussianBlur(m.astype('float32'),(0,0),1.1*s)-(120 if n!='sm' else 95))*255/100,0,255)
 k=cv2.connectedComponentsWithStats((m>40).astype('uint8'));b=1+k[2][1:,4].argmax();m[(k[1]!=b)&(m>40)]=0
 solid=cv2.erode((m>245).astype('uint8'),np.ones((5,5)));ed=((m>0)&(solid==0)).astype('uint8')*255
 fill=cv2.inpaint(a[...,::-1].copy(),ed,4,cv2.INPAINT_TELEA)[...,::-1];w=(cv2.GaussianBlur(ed,(0,0),1.5)/255.)[...,None]*(.7 if n!='sm' else .35)
 a=(a*(1-w)+fill*w).astype('uint8');L=cv2.cvtColor(a.astype('float32')/255,cv2.COLOR_RGB2LAB)
 x0,y0,x1,y1=H[n];q=L[y0+(y1-y0)//3:y1-(y1-y0)//10,x0+(x1-x0)//6:x1-(x1-x0)//5].reshape(-1,3)
 st[n]=(np.median(q,0),q.std(0));A[n]=(L,m);print(n,np.round(st[n][0],1),np.round(st[n][1],1))
# one brightness, contrast and colour setting for each whole photo, moved most of the way to a shared look
T=np.array([54.,18.5,21.]);C=11.5
for n,(L,m) in A.items():
 md,sd=st[n];k=1;o=L.copy();g=(T[0]-md[0])*.8
 l=L[...,0];l=(l-md[0])*k+md[0]
 # brighten through a curve that leaves black and white where they are
 p=np.log(np.clip((md[0]+g)/100,.05,.95))/np.log(md[0]/100);o[...,0]=100*np.clip(l/100,0,1)**p
 for c in (1,2):o[...,c]=L[...,c]*(1+(T[c]/md[c]-1)*.65)
 if n=='ta':
  # deeper shadows and a little more colour, across the whole photo
  z=np.clip((o[...,0]-9)/88,0,1);z=z+.36*z*(1-z)*(2*z-1);o[...,0]=100*z*.985;o[...,1]*=.94;o[...,2]*=1.02
 r=np.clip(cv2.cvtColor(o.astype('float32'),cv2.COLOR_LAB2RGB),0,1);Image.fromarray(np.dstack([(r*255).astype('uint8'),m.astype('uint8')])).save(f'n-{n}.png');print(n,'contrast',round(float(k),2),'curve',round(float(p),2))
