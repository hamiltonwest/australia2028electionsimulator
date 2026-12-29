from PIL import Image,ImageDraw
import numpy as np,cv2
R='/home/claude/legends/';S=4
a=np.array(Image.open(R+'john-mcewen.webp').convert('L'));c=np.array(Image.open(R+'john-mcewen.png').convert('RGBA').getchannel('A'));H,W=a.shape
u=cv2.resize(a,(W*S,H*S),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,11,20,9).astype(float);b=cv2.GaussianBlur(u,(0,0),4);u=np.clip(u*1.35-b*.35,0,255)/255
def poly(p,s=5):
 m=Image.new('L',(W*S,H*S),0);ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in p],fill=255);return cv2.GaussianBlur(np.array(m).astype(float),(0,0),s)/255
suit=poly([(228,286),(205,303),(178,317),(120,330),(60,336),(0,341),(0,412),(524,412),(470,393),(420,368),(383,336),(383,412),(306,412)],4)
head=cv2.resize(c,(W*S,H*S),interpolation=cv2.INTER_CUBIC).astype(float);head=np.clip((cv2.GaussianBlur(head,(0,0),3)-160)*2.2+110,0,255)/255
head=np.maximum(head,poly([(221,213),(245,208),(247,226),(240,240),(238,272),(231,280),(230.8,263),(229,243),(225,223)],3))
col=poly([(218,279),(229,280),(240,291.5),(260,308),(290,331),(322,354),(350,351),(385,310),(388,412),(298,412),(219,293)],3)
stops=np.array([0,.18,.42,.68,.88,1]);
def ramp(c):c=np.array(c)/255;return np.dstack([np.interp(u,stops,c[:,i]) for i in range(3)])
skin=ramp([(24,18,16),(72,54,47),(146,108,91),(206,163,140),(236,204,182),(249,232,216)]);cloth=ramp([(20,18,20),(60,58,62),(118,114,114),(182,176,168),(232,226,212),(248,243,230)])
s2=np.clip(u*1.25+.03,0,1);navy=np.dstack([.075+.55*s2,.085+.57*s2,.13+.6*s2])
f=skin*(1-col[...,None])+cloth*col[...,None];f=navy*(1-head[...,None])+f*head[...,None]
A=np.clip(np.maximum(suit,head),0,1)
def save(f,n):Image.fromarray(np.dstack([np.clip(f*255,0,255),A*255]).astype('uint8')).save(n)
save(f,'cl-mc.png')
yy,xx=np.mgrid[0:H*S,0:W*S];p=6.6
def scr(t):co,si=np.cos(t),np.sin(t);return (np.cos(2*np.pi*(xx*co+yy*si)/p)+np.cos(2*np.pi*(-xx*si+yy*co)/p))/4+.5
o=np.zeros_like(f)
for i,t in enumerate((.26,1.31,0.)):
 v=np.clip((f[...,i]-.03)*1.06,0,1);d=np.clip((v-scr(t)*.92)*3+.5,0,1);o[...,i]=.8*v+.2*d
pa=np.array([246,234,206])/255;ink=np.array([30,24,22])/255;save(ink+(pa-ink)*o,'cp-mc.png')
