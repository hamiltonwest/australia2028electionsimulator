# Cuts out light hair against a dark room, strand by strand. Made for the ACT pack; change the photo and the thresholds for another.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pymatting import estimate_alpha_cf,estimate_foreground_ml
R='/home/claude/australia2028electionsimulator/art-source/work/pop/katy-gallagher'
im=Image.open(R+'.png').convert('RGB');p=np.asarray(im).astype(float)/255;H,W=p.shape[:2]
A=[np.asarray(Image.open(R+f).convert('L').resize((W,H))).astype(float)/255 for f in('-isn.png','-u2n.png')]
m=np.maximum(*A)>.5;m=nd.binary_fill_holes(m);l,c=nd.label(m);m=l==1+np.argmax(nd.sum(m,l,range(1,c+1)))
import cv2
q=cv2.bilateralFilter(cv2.GaussianBlur(p.astype('float32'),(0,0),1.6),9,.08,5).astype(float)
lum=nd.gaussian_filter(p@[.3,.59,.11],1.2);yy=np.arange(H)[:,None]
head=(yy<770)                                  # hair and shoulders' start
near=nd.distance_transform_edt(m);out=nd.distance_transform_edt(~m)
unk=np.where(head,(near<48)&(out<14),(near<9)&(out<9))&((near>0)|(out>0))
t=np.where(m,1.,0.);t[unk]=.5
t[unk&head&(lum>.36)&(near>4)]=1               # clearly lit hair or skin
t[unk&head&(lum<.17)&(near<42)]=0               # clearly the dark room
al=estimate_alpha_cf(q,t);al=np.clip((al-.30)/.55,0,1)
al=nd.gaussian_filter(al,1.1)
solid=nd.binary_fill_holes(al>.6);al=np.where(solid&(nd.distance_transform_edt(solid)>2),1,al)
l,c=nd.label(al>.25);k=1+np.argmax(nd.sum(al>.25,l,range(1,c+1)));al*=nd.binary_dilation(l==k,iterations=4)
fg=estimate_foreground_ml(p,al)
o=Image.fromarray((np.dstack([fg,al])*255).clip(0,255).astype('uint8'),'RGBA');o.save('kg-new.png');print(o.getbbox(),Image.open('src/katy-gallagher.png').size)
z=Image.new('RGB',(2000,1000),'#3f6fd0');b=o.crop((560,20,1260,900)).resize((795,1000),Image.LANCZOS);z.paste(b,(0,0),b);b=o.copy();b.thumbnail((1150,1000));z.paste(b,(830,60),b);z.save('/tmp/try/kg2.png')
