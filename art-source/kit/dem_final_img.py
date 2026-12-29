exec(open('dem_img.py').read().split("J={'dc'")[0])
from scipy.interpolate import splprep,splev
Q=8;TOP=30
def tex(g,lw,OW,lev,seed,la=.25,gr=.02):
 hh=round(lw*g.shape[0]/g.shape[1]);lo=cv2.resize(g,(lw,hh),interpolation=cv2.INTER_AREA if lw<g.shape[1] else cv2.INTER_CUBIC)
 lo=np.clip((lo-lev[0])/(lev[1]-lev[0]),0,1)**lev[2];lo=np.clip(lo+la*(lo-cv2.GaussianBlur(lo,(0,0),9)),0,1)
 r=np.random.default_rng(seed);z=cv2.GaussianBlur(r.normal(0,1,lo.shape),(0,0),.75);z/=z.std();lo=np.clip(lo+z*gr*(.4+2.4*lo*(1-lo)),0,1);OH=round(OW*hh/lw)
 u=cv2.resize((lo*255).astype('uint8'),(OW,OH),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,11,22,8).astype(float);return np.clip(u*1.45-cv2.GaussianBlur(u,(0,0),6)*.45,0,255)/255
def save(k,u,A,w,s_=.35):
 """w = printed width on the card; ink dots, cream base and a cream cut-out edge"""
 s=u+s_*(u*u*(3-2*u)-u);H,W=u.shape;yy,xx=np.mgrid[0:H,0:W];p=2.55*W/w;co=np.cos(.785);sc=(np.cos(2*np.pi*(xx+yy)*co/p)+np.cos(2*np.pi*(xx-yy)*co/p))/4+.5
 ink=np.clip((sc*.9+.05-np.clip((s-.05)/.87,0,1))*5+.5,0,1);ink=cv2.GaussianBlur(ink,(0,0),.8);f=lambda c,a,n:Image.fromarray((np.dstack([np.ones((H,W,3))*h(c),np.clip(a,0,1)])*255).astype('uint8')).save(n)
 e=int(1.1*W/w);Ai=cv2.GaussianBlur(cv2.erode(np.vstack([A,A[-1:].repeat(e+2,0)]).astype('float32'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*e+1,2*e+1)))[:H],(0,0),2);f('#0a3d2a',ink*Ai,f'{k}-ink2.png');r=int(3.4*W/w);E=cv2.dilate(A.astype('float32'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)));f('#fff6d6',np.clip((cv2.GaussianBlur(E,(0,0),r*.45)-.35)/.3,0,1),f'{k}-base2.png');print(k,W,H)
# Chipp: same photo, stray hairs on the cut-out edge cleaned off
u,A=prep('don-chipp',(170,0,450,373),280,1720,(.03,.80,.80),3);B=cv2.morphologyEx(A.astype('float32'),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)));A=np.minimum(A,cv2.GaussianBlur(cv2.dilate(B,np.ones((5,5))),(0,0),2.5));A=np.clip((cv2.GaussianBlur(A.astype(float),(0,0),4)-.42)/.2,0,1);save('dc',u,A,430)
# Stott Despoja
a=np.array(Image.open(R+'natasha-stott-despoja.webp').convert('RGB'));x0,x1=105,555
mic=Image.new('L',(640,360),0);ImageDraw.Draw(mic).polygon([(166,226),(168,202),(180,195),(192,197),(198,206),(197,222),(188,232),(176,232)],fill=255);mic=np.array(mic)
b=a.copy();src=a[196:236,206:240];b[196:236,166:200]=np.where(mic[196:236,166:200,None]>0,src,b[196:236,166:200])
s=cv2.GaussianBlur(mic.astype(float)/255,(0,0),1.6)[...,None];b=(b*(1-(s>.02)*0)).astype(float);b=np.where(s>.02,cv2.GaussianBlur(b,(0,0),.8),b)
g=cv2.cvtColor(b.astype('uint8'),cv2.COLOR_RGB2GRAY).astype('float32')/255
# hair crown: strands above the crop follow the ones just below it
yy,xx=np.mgrid[-TOP:0,0:640].astype('float32');half=np.clip(1-(-yy/21.)**2,0.02,1)**.5;mx=304+(xx-304)/np.maximum(half,.2)*1.0;mx=np.clip(mx,249,360);my=(-yy)*.55
cr=cv2.remap(g,mx.astype('float32'),my.astype('float32'),cv2.INTER_CUBIC);cr=cr*(1-.16*np.clip(-yy/21,0,1)**2);G_=np.vstack([cr,g])
seam=np.exp(-((np.mgrid[0:G_.shape[0],0:640][0]-TOP)/3.)**2);G_=G_*(1-seam)+cv2.GaussianBlur(G_,(5,9),0)*seam;G_=G_.astype('float32')
def curve(p,n=900):
 p=np.array(p,float);t,_=splprep(p.T,s=len(p)*.35,k=3);return np.array(splev(np.linspace(0,1,n),t)).T
def poly(p):
 m=np.zeros(((360+TOP)*Q,640*Q),'uint8');cv2.fillPoly(m,[np.round((np.array(p)+[0,TOP])*Q).astype(int)],255,cv2.LINE_AA);return m
L=curve([(250,163),(230,167.5),(215,170.5),(202,172),(193,174.5),(187,181),(184,191),(182.5,203),(182,216),(181,229),(178.5,242),(175,256),(171.5,270),(168,285),(163,298),(157,306),(155,315),(151,328),(146,340),(141,350),(135,364)])
Rr=curve([(395,158),(420,163),(440,167.5),(455,168),(467,172),(476,181),(482,195),(483,208),(481.5,219),(485,231),(492,245),(501,260),(511,276),(517,289),(519.5,302),(526,318),(533,335),(541,364)])
body=poly(np.vstack([L[::-1],Rr])[...,:])
hd=curve([(243,172),(239,160),(235,147),(231,133),(227.5,118),(224.5,102),(222.5,82),(222,60),(224.5,40),(231.5,20),(247,0),(262,-11),(284,-19),(307,-21),(331,-16),(349,-8),(362,0),(374,18),(382,38),(388,58),(391,78),(391.5,100),(391,118),(392.5,132),(397,146),(404,158),(414,170)])
head=poly(np.vstack([hd,[(400,190),(250,190)]]))
big=Image.fromarray(a).resize((2560,1440),1);m=np.array(remove(big,session=new_session('u2net_human_seg'),only_mask=True).resize((640*Q,360*Q),3)).astype(float)/255;m=np.vstack([np.zeros((TOP*Q,640*Q)),m]);Y_=np.mgrid[0:m.shape[0],0:1][0]/Q-TOP
M=np.maximum(body,head)/255.
M=np.clip((cv2.GaussianBlur(M,(0,0),Q*.55)-.4)/.2,0,1)[:,x0*Q:x1*Q]
OW=1980;Gc=G_[:,x0:x1];X=np.mgrid[0:Gc.shape[0],0:Gc.shape[1]];jk=cv2.resize(cv2.GaussianBlur(body.astype('float32')/255,(0,0),Q*2)[:,x0*Q:x1*Q],(Gc.shape[1],Gc.shape[0]),interpolation=cv2.INTER_AREA)
# white jacket: bring its weave and folds back so it prints
jw=jk*np.clip((Gc-.60)/.2,0,1)*np.clip((X[0]-TOP-150)/14,0,1);det=Gc-cv2.GaussianBlur(Gc,(0,0),7);Gc=Gc*(1-jw)+np.clip(.83*Gc+1.0*det,0,1)*jw
u=tex(Gc.astype('float32'),440,OW,(.12,.97,1.22),5,.42,.014);A=cv2.resize(M,(OW,u.shape[0]),interpolation=cv2.INTER_AREA);save('ns',u,A,495,.75)
W=Image.new('RGB',(1980,u.shape[0]),(240,190,30));[W.paste(Image.open(f'ns-{q}2.png'),(0,0),Image.open(f'ns-{q}2.png')) for q in('base','ink')];W.save('z1.png')
