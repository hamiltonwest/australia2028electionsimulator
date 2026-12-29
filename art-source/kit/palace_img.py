from PIL import Image,ImageDraw
import numpy as np,cv2
from scipy import ndimage as nd
a=Image.open('/mnt/user-data/uploads/07d018c3-image.webp').convert('L');W,H=a.size;g=np.array(a)
b=g.astype(float)/255;b=np.clip((b-.03)*1.04,0,1)**1.08;rgb=np.dstack([20+227*b,17+223*b,15+210*b]).astype('uint8');Image.fromarray(rgb).save('palace-bw.jpg',quality=94)
def big(m,n=1):
 l,k=nd.label(m);s=nd.sum(m,l,range(1,k+1));return np.isin(l,1+np.argsort(s)[::-1][:n])
def soft(m,out):
 al=cv2.GaussianBlur(m.astype('float32')*255,(0,0),1.5);al=np.clip((al-108)*255/80,0,255).astype('uint8')
 ok=nd.binary_erosion(m,iterations=2);i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);c=rgb[i[0],i[1]];Image.fromarray(np.dstack([c,al])).save(out)
def poly(P):
 m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(P,fill=255);return np.array(m)>0
m=np.array(Image.open('sam-fr.png'))>127;m[:,:688]=0;m=big(nd.binary_opening(m,iterations=1))
m|=poly([(806,765),(866,760),(868,800),(850,1000),(935,1140),(860,1185),(765,1045),(800,985),(806,900)]);m|=poly([(890,858),(912,855),(915,878),(890,880)]);m|=poly([(752,985),(815,980),(880,985),(870,1030),(935,1150),(858,1186),(755,1040)])
m=nd.binary_fill_holes(nd.binary_closing(m,iterations=7));m=big(nd.binary_opening(m,iterations=2));m[1240:]=0;fr=m;soft(m,'palace-fraser.png')
def refine(P,band=7):
 q=poly(P).astype('uint8')*255;k=np.ones((band*2+1,)*2,np.uint8);er,di=cv2.erode(q,k),cv2.dilate(q,k);G=np.full((H,W),2,np.uint8);G[di==0]=0;G[q>0]=3;G[er>0]=1
 cv2.grabCut(cv2.cvtColor(cv2.bilateralFilter(g,7,25,7),cv2.COLOR_GRAY2BGR),G,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK);r=(G==1)|(G==3);return big(nd.binary_fill_holes(nd.binary_opening(nd.binary_closing(r,iterations=2),iterations=2)))
cam=refine([(1057,850),(1064,828),(1090,826),(1100,836),(1112,846),(1138,806),(1160,796),(1185,794),(1206,808),(1219,838),(1214,872),(1226,898),(1232,936),(1222,985),(1216,1072),(1110,1062),(1116,1000),(1118,955),(1070,978),(1053,962),(1082,903),(1078,884),(1062,874)])|(np.array(Image.open('sam-cam.png'))>127)&poly([(1080,790),(1225,790),(1235,1090),(1085,1090)])
cam=big(nd.binary_fill_holes(nd.binary_closing(cam,iterations=4)))
mic=big(nd.binary_fill_holes(nd.binary_closing(np.array(Image.open('sam-mic.png'))>127,iterations=4)))
soft(cam|mic,'palace-front.png')
# letter: page only, without the archive stamp, enlarged gently and the ink firmed up
L=Image.open('/mnt/user-data/uploads/5a5f99a4-image.jpg').convert('RGB').crop((36,28,430,645));w,h=L.size;k=1960/w
u=cv2.resize(np.array(L),(1960,round(h*k)),interpolation=cv2.INTER_CUBIC).astype('float32');u=cv2.bilateralFilter(u,9,26,5);bl=cv2.GaussianBlur(u,(0,0),3.2);u=np.clip(u*1.9-bl*.9,0,255)/255
red=np.clip((u[...,0]-u[...,2])*4-.25,0,1)[...,None];lum=u.mean(2,keepdims=True);ink=np.clip((lum-.42)/.5,0,1)**1.15;u=(.09+.91*ink)*np.array([1,.985,.96])*(1-red)+np.clip((u-.08)*1.05,0,1)*red
yy,xx=np.mgrid[0:u.shape[0],0:u.shape[1]]/k;cr=cv2.GaussianBlur((((yy<74)&(xx>140)&(xx<258))).astype('float32'),(0,0),6)[...,None];t=np.clip((lum-.5)/.48,0,1)**1.1;u=u*(1-cr)+(np.array([.70,.10,.15])*(1-t)+np.array([1,.985,.96])*t)*cr
Image.fromarray((np.clip(u,0,1)*255).astype('uint8')).save('palace.jpg',quality=93);print('letter',u.shape,h/w)
Z=Image.new('RGB',(1900,1000),(0,150,80));x=0
for f,bx in (('palace-fraser.png',(640,600,1040,1100)),('palace-front.png',(180,740,1260,1120))):
 i=Image.open(f).crop(bx);s=min(900/i.width,980/i.height);i=i.resize((int(i.width*s),int(i.height*s)),1);Z.paste(i,(x,0),i);x+=850
p=Image.open('palace.jpg');Z.paste(p.crop((600,0,1450,440)),(850,450));Z.save('z1.png')

Image.open('/home/claude/legends/malcolm-fraser.webp').convert('RGB').crop((398,172,568,352)).resize((680,720),1).save('palace-face.png')
