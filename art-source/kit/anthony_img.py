from PIL import Image,ImageDraw
import numpy as np,cv2
exec(open('gorton_img.py').read().split('# colour portrait')[0])
a=np.array(Image.open('/home/claude/legends/doug-anthony.webp').convert('L'));S=4;H0,W0=a.shape;a=cv2.fastNlMeansDenoising(a,None,4,5,15);H,W=H0*S,W0*S;k=W/1817
u=cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,9,16,7).astype(float);u=np.clip(u,0,255)/255
# match McEwen's press photo: less fine detail, harder contrast, film mottle
lo=cv2.resize(u,(530,298),interpolation=cv2.INTER_AREA);lo=np.clip(lo+.2*(lo-cv2.GaussianBlur(lo,(0,0),10)),0,1)
rg=np.random.default_rng(7);g1=cv2.GaussianBlur(rg.normal(0,1,lo.shape),(0,0),.8);g1/=g1.std();g2=cv2.GaussianBlur(rg.normal(0,1,lo.shape),(0,0),2.0);g2/=g2.std()
lo=np.clip(lo+(g1*.017+g2*.004)*(.4+2.4*lo*(1-lo)),0,1)
u=cv2.resize((lo*255).astype('uint8'),(W,H),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,11,20,9).astype(float);u=np.clip(u*1.5-cv2.GaussianBlur(u,(0,0),6)*.5,0,255)/255
A=np.array(Image.open('da-m1.png').convert('L').resize((W,H),3)).astype(float)/255;A=np.clip((cv2.GaussianBlur(A,(0,0),3.2)-.62)/.3,0,1);u=defringe(np.dstack([u]*3),A,11)[...,0];u=np.clip(u,0,1)
def P(q,s=5):
 m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in q],fill=255);return cv2.GaussianBlur(np.array(m).astype(float),(0,0),s)/255
shirt=np.maximum(P([(590,840),(612,872),(700,917),(792,942),(752,1030),(622,1030),(598,930)],3),P([(1008,712),(1024,735),(1072,850),(1087,1030),(945,1030),(880,947),(848,942),(935,872),(985,790)],3))
tie=P([(790,942),(850,940),(882,947),(947,1030),(746,1030)],3)
coat=np.maximum(P([(556,800),(592,845),(600,930),(624,1030),(100,1030),(100,960)],3),P([(1008,700),(1024,735),(1072,850),(1087,1030),(1817,1030),(1817,700)],3))
hair=P([(430,470),(466,440),(494,405),(500,265),(570,236),(700,196),(790,186),(890,228),(955,252),(962,330),(948,440),(942,565),(985,578),(1015,535),(1068,402),(1118,398),(1180,300),(1000,0),(700,0),(430,200)],9)
brow=np.maximum(P([(470,440),(530,410),(612,440),(600,462),(530,432),(480,455)],6),P([(700,440),(760,422),(870,452),(868,470),(760,446),(704,458)],6))
def ramp(v,c):c=np.array(c)/255;t=np.linspace(0,1,len(c));return np.dstack([np.interp(v,t,c[:,i]) for i in range(3)])
v=np.clip((u-.07)*1.34,0,1);v=v+.3*(v*v*(3-2*v)-v)
skin=ramp(np.clip(v*1.05+.02,0,1),[(24,18,16),(74,54,46),(148,110,92),(208,165,141),(237,205,182),(250,233,216)])
hr=ramp(v,[(24,16,12),(74,50,34),(128,92,60),(182,142,98),(220,188,144),(244,224,190)])
cl=ramp(np.clip(u*1.12,0,1),[(34,30,30),(104,98,96),(176,168,158),(228,220,204),(248,242,228)])
tw=ramp(np.clip(u*1.18,0,1),[(24,18,16),(72,52,40),(122,92,68),(170,136,102),(214,184,148)])
tg=ramp(np.clip(u*1.2,0,1),[(12,26,20),(30,74,52),(72,122,90),(140,176,140)])
f=skin;mix=lambda f,g,m:f*(1-m[...,None])+g*m[...,None]
f=mix(f,hr,hair);f=mix(f,hr,brow*.55)
# teeth and eyes: ease the skin tint off the light parts
te=P([(608,700),(700,706),(796,694),(780,722),(700,738),(640,730)],4);f=mix(f,cl,te*np.clip((v-.45)/.25,0,1)*.8)
f=mix(f,tw,coat);f=mix(f,cl,shirt);f=mix(f,tg,tie)
e=90*S;f=cv2.copyMakeBorder(f,0,e,0,0,cv2.BORDER_REFLECT);A=cv2.copyMakeBorder(A,0,e,0,0,cv2.BORDER_REPLICATE)
Image.fromarray((np.dstack([np.clip(f,0,1),A])*255).astype('uint8')).save('cl-da.png')
yy,xx=np.mgrid[0:H+e,0:W];p=8.05
def scr(t):co,si=np.cos(t),np.sin(t);return (np.cos(2*np.pi*(xx*co+yy*si)/p)+np.cos(2*np.pi*(-xx*si+yy*co)/p))/4+.5
o=np.zeros_like(f)
for i,t in enumerate((.26,1.31,0.)):
 q=np.clip((f[...,i]-.03)*1.06,0,1);d=np.clip((q-scr(t)*.92)*3+.5,0,1);o[...,i]=.77*q+.23*d
pa=np.array([246,234,206])/255;ink=np.array([30,24,22])/255;Image.fromarray((np.dstack([np.clip(ink+(pa-ink)*o,0,1),A])*255).astype('uint8')).save('cp-da.png')
