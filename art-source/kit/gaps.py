from PIL import Image
import numpy as np
a=np.array(Image.open('phoward-front.png').convert('RGB')).astype(int);S=3
def meas(x0,x1,ytop,h,name):
 # undo the slant, then read the red box and the lettering
 H=int((h+16)*S);o=np.zeros((H,int((x1-x0)*S),3),int)
 for i in range(o.shape[1]):
  x=x0*S+i;y=(ytop-8)*S-(x-20*S)*.0805;y=int(round(y));o[:,i]=a[y:y+H,x]
 red=(o[...,0]>170)&(o[...,1]<80);r=np.where(red.mean(1)>.3)[0];c=np.where(red.mean(0)>.4)[0]
 b=o[r.min()+2:r.max()-1,c.min()+2:c.max()-1];t=(b[...,1]>150);ys=np.where(t.any(1))[0];xs=np.where(t.any(0))[0]
 lt=t.copy();print(name,'top',(ys.min()+2)/S,'bottom',(b.shape[0]-1-ys.max()+2)/S,'left',(xs.min()+2)/S,'right',(b.shape[1]-1-xs.max()+2)/S,'box',(r.max()-r.min())/S)
y1=560-20-42
meas(18,382,y1,42,'bar')
meas(18,192,20+170*.0805-1.5,30,'tag')
