exec(open('gorton_img.py').read().split('# colour portrait')[0])
src=Image.open('/mnt/user-data/uploads/a8c5ff77-image.jpg').convert('RGB').crop((360,0,1040,720));a=np.array(src);S=3
M=np.array(Image.open('kat2-m1.png').convert('L')).astype(float)/255
P=Image.new('L',(680*S,720*S),0);ImageDraw.Draw(P).polygon([(x*S,y*S) for x,y in [(0,180),(108,196),(115,214),(119,230),(140,262),(172,291),(205,312),(205,391),(176,412),(158,440),(142,455),(104,456),(74,465),(55,491),(46,540),(41,620),(27,720),(0,720)]],fill=255)
W0,H0=680*S,720*S;P=np.array(P).astype(float)/255
A0=cv2.resize(M,(W0,H0),interpolation=cv2.INTER_CUBIC)*(1-P);A0=np.clip((cv2.GaussianBlur(A0,(0,0),2.4)-.5)/.35,0,1)
g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY);g=cv2.fastNlMeansDenoising(g,None,3,5,15);u0=cv2.resize(g,(W0,H0),interpolation=cv2.INTER_LANCZOS4).astype(float);u0=np.clip(u0*1.4-cv2.GaussianBlur(u0,(0,0),4)*.4,0,255)/255
tone=lambda u,lo,mid,hi:np.where(u[...,None]<.5,np.array(lo)+(np.array(mid)-lo)*(u[...,None]*2),np.array(mid)+(np.array(hi)-mid)*(u[...,None]*2-1))
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)])/255
def make(x0,x1,n,seed=4):
 # same path as Joh: about 304 px across, hard press contrast, grain, then the same upscale and dot size
 u=u0[:,x0*S:x1*S];A=A0[:,x0*S:x1*S];w,hh=304,364;lo=cv2.resize(u,(w,hh),interpolation=cv2.INTER_AREA);Al=cv2.resize(A,(w,hh),interpolation=cv2.INTER_AREA)
 loc=cv2.GaussianBlur(lo,(0,0),9);lo2=lo+.38*(lo-loc);lo=lo+.55*(lo-loc)
 him=np.clip((lo2-.08)/.72,0,1)**1.0;him=him+.5*(him*him*(3-2*him)-him);b=np.clip((lo-.05)/.58,0,1);b=b+1.0*(b*b*(3-2*b)-b)
 r=np.random.default_rng(seed);gr=cv2.GaussianBlur(r.normal(0,1,(hh,w)),(0,0),.75);gr/=gr.std();v=lambda x,k:np.clip(x+gr*k*(.35+1.3*x*(1-x)*2),0,1)
 him=v(him,.042);b=v(b,.075)
 up=lambda x:(lambda q:np.clip(q*1.35-cv2.GaussianBlur(q,(0,0),6)*.35,0,255)/255)(cv2.bilateralFilter(cv2.resize((x*255).astype('uint8'),(1520,1820),interpolation=cv2.INTER_LANCZOS4),9,26,7).astype(float))
 him=.05+.9*up(him)**.92;b=.05+.9*up(b)**.92;A=cv2.resize(A,(1520,1820),interpolation=cv2.INTER_AREA)[...,None]
 o=tone(b,h('#3a0714'),h('#c8602a'),h('#ffdc7a'))*(1-A)+tone(him,h('#1d120e'),h('#8f7a66'),h('#fdf4e2'))*A
 Image.fromarray((np.clip(dots(np.clip(o,0,1),7.4,.13),0,1)*255).astype('uint8')).save(n)
make(45,647,'katter-a.png')
