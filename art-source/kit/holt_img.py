from PIL import Image,ImageDraw
import numpy as np,cv2
U='/mnt/user-data/uploads/';S=3
def dots(f,p,amt=.2,col=True):
 H,W=f.shape[:2];yy,xx=np.mgrid[0:H,0:W];o=np.zeros_like(f)
 for i,t in enumerate((.26,1.31,0.) if col else (.78,)*3):
  c,s=np.cos(t),np.sin(t);sc=(np.cos(2*np.pi*(xx*c+yy*s)/p)+np.cos(2*np.pi*(-xx*s+yy*c)/p))/4+.5;v=np.clip((f[...,i]-.03)*1.06,0,1);o[...,i]=(1-amt)*v+amt*np.clip((v-sc*.92)*3+.5,0,1)
 return np.array([30,24,22])/255+(np.array([248,238,214])-np.array([30,24,22]))/255*o
# ---- walking figure, black and white
a=Image.open(U+'980cb00f-image.jpg').convert('L');W,H=a.size
al=[np.array(Image.open(f'hf-{m}.png').getchannel('A').resize((W*S,H*S),3)).astype(float)/255 for m in('isn','u2n')]
m=np.maximum(np.clip((al[0]-.5)/.3,0,1),np.clip((al[1]-.55)/.3,0,1))
m[int(735*S):int(812*S),:int(318*S)]=0
D=Image.new('L',(W*S,H*S),0);d=ImageDraw.Draw(D);k=lambda P:[(x*S,y*S) for x,y in P]
for P in ([(128.5,207),(132,219),(132,236),(133.5,262),(136,275),(139.5,286),(139.5,438),(130,452),(122,440),(121.5,286),(126,275),(126,250),(125,225)],[(122.5,484),(138,484),(136.5,758),(147,775),(146,798),(109,798),(110,780),(123,758)],
 [(113,811),(140,801),(180,796),(220,788),(245,780),(242,768),(250,759),(262,762),(281,773),(287,757),(294,768),(296,780),(283,793),(262,808),(240,818),(200,828),(178,833),(158,837),(145,832),(120,819)],
 [(243,722),(286,722),(288,756),(281,774),(262,763),(256,752)],[(392,405),(406,405),(407,448),(394,450)],[(243,425),(255,438),(257,468),(245,468)]):d.polygon(k(P),fill=255)
def rope(P,w):
 P=np.array(P,float);t=np.arange(len(P));q=np.linspace(0,len(P)-1,len(P)*14)
 pts=[tuple(np.array([np.interp(q_,t,P[:,0]),np.interp(q_,t,P[:,1])])*S) for q_ in q]
 for x,y in pts:d.ellipse((x-w*S/2,y-w*S/2,x+w*S/2,y+w*S/2),fill=255)
rope([(122,287),(112,290),(101,298),(92,312),(87,330),(85.5,350),(88,372),(94,392),(103,408)],6);rope([(120,300),(110,304),(101,315),(98,333),(99,352),(104,375),(109,402)],6)
rope([(139,289),(150,292),(161,302),(169,320),(175.5,340),(176,362),(171,385),(163,404),(153,417)],6.4);rope([(139,301),(152,306),(163,318),(168,335),(165,355),(157,378),(147,396),(139,408)],5.6);rope([(153,416),(145,424),(138,429)],2.6)
m=np.maximum(m,np.array(D).astype(float)/255);m=np.clip((cv2.GaussianBlur(m,(0,0),2)-.38)/.4,0,1)
g=cv2.resize(np.array(a),(W*S,H*S),interpolation=cv2.INTER_LANCZOS4).astype(float)/255;g=np.clip((g-.06)*1.2,0,1);f=dots(np.dstack([g]*3),8.5,.14,False)
o=Image.fromarray((np.dstack([np.clip(f,0,1),m])*255).astype('uint8'));bb=o.getchannel('A').point(lambda v:255*(v>60)).getbbox();o=o.crop(bb);o.save('holt-fig.png');print('fig',o.size)
# ---- colour head and shoulders
a=Image.open(U+'05620a15-image.webp').convert('RGB');W,H=a.size
u=cv2.resize(np.array(a),(W*S,H*S),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,11,22,9).astype(float);b=cv2.GaussianBlur(u,(0,0),4);u=np.clip(u*1.4-b*.4,0,255)/255
A=np.array(Image.open('hh-isn.png').getchannel('A').resize((W*S,H*S),3)).astype(float)/255;A=np.clip((cv2.GaussianBlur(A,(0,0),2.5)-.55)/.35,0,1)
P=22*S      # the photo stops just short of the crown, so the hood alone is carried on over the top
u=cv2.copyMakeBorder(u,P,0,0,0,cv2.BORDER_REFLECT);A=cv2.copyMakeBorder(A,P,0,0,0,cv2.BORDER_CONSTANT);HH,WW_=A.shape
yy,xx=np.mgrid[0:HH,0:WW_].astype(float);px=xx/S;py=yy/S-22
O=np.array([(214,44),(221,31),(230,20),(240,10),(252,0.5),(266,-7.5),(284,-13.5),(305,-16),(325,-14.5),(342,-9.5),(355,-2),(366,8),(376,20),(384,33),(388,44)],float)
c=[]
for n in range(len(O)-1):
 p0,p1,p2,p3=O[max(n-1,0)],O[n],O[n+1],O[min(n+2,len(O)-1)]
 for t in np.linspace(0,1,14,endpoint=False):c.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
c.append(O[-1]);im=Image.new('L',(WW_,HH),0);ImageDraw.Draw(im).polygon([((x)*S,(y+22)*S) for x,y in c],fill=255);dome=np.array(im)
dist=cv2.distanceTransform(dome,cv2.DIST_L2,5)/S
top=np.clip((9-py)/7,0,1)                                                # only above the hood that the photo already shows
A=np.maximum(A*(1-top*(dome==0)),cv2.GaussianBlur(dome.astype(float)/255,(0,0),1.6)*top)
sx=np.clip(px-(10-py)*.17,266,349);row=cv2.GaussianBlur(u,(0,0),3)[int((22+11)*S)]
base=row[(sx*S).astype(int)]
hp=u-cv2.GaussianBlur(u,(0,0),4);gr=hp[np.clip((22+12+np.abs(py-10)*.8)*S,0,HH-1).astype(int),np.clip(sx*S,0,WW_-1).astype(int)]
rim=np.array([128,152,160])/255;w=(.62*np.clip(1-dist/9,0,1)**1.4)[...,None];fill=np.clip((base*.97)*(1-w)+rim*w+gr*.8,0,1)
t=(np.clip((8-py)/7,0,1)*(dome>0))[...,None];t=np.maximum(t,((dome>0)&(py<1))[...,None]);t=cv2.GaussianBlur(t.astype(float),(0,0),2)[...,None];u=u*(1-t)+fill*t
L=u.mean(2,keepdims=True);u=np.clip(L+(u-L)*1.12,0,1)
f=dots(u,7.2,.17);Image.fromarray((np.dstack([np.clip(f,0,1),A])*255).astype('uint8')).save('holt-head.png');print('head',A.shape)
