import cv2,numpy as np
K=2.4;w,h=960,1344;R=np.random.default_rng(12)
N=lambda s,sy=None:(lambda z:(z-z.mean())/z.std())(cv2.GaussianBlur(R.normal(0,1,(h,w)).astype('float32'),(0,0),s,sigmaY=sy or s))
def fibres(n,l0,l1):
 f=np.zeros((h,w),'float32')
 for _ in range(n):
  x,y,a,l=R.uniform(0,w),R.uniform(0,h),R.uniform(0,6.28),R.uniform(l0,l1);c=R.uniform(-.8,.8);p=[(x+np.cos(a+c*t)*l*t,y+np.sin(a+c*t)*l*t) for t in np.linspace(0,1,6)];cv2.polylines(f,[np.int32(p)],False,float(R.choice([-1,1])*R.uniform(.4,1)),1,cv2.LINE_AA)
 return cv2.GaussianBlur(f,(0,0),.7)
def relief(z,k):return k*(cv2.Sobel(z,cv2.CV_32F,1,0)+cv2.Sobel(z,cv2.CV_32F,0,1))/8
# manila: warm card, mottled, fibrous, handled
def manila(seed):
 L=1+.018*N(70)+.014*N(14)+.012*N(1.1)+.075*fibres(2600,8,34)+relief(N(2.2),.045)
 cr=np.zeros((h,w),'float32')
 for p in([(0,1130),(150,1190),(330,1344)],[(960,190),(880,150),(800,60)],[(960,820),(850,870),(790,860)]):
  q=np.array(p,float);t=np.linspace(0,1,60);P=np.stack([np.interp(t,np.linspace(0,1,3),q[:,i])+np.cumsum(R.normal(0,.7,60)) for i in(0,1)],1);cv2.polylines(cr,[np.int32(P)],False,1.,2,cv2.LINE_AA)
 cr=cv2.GaussianBlur(cr,(0,0),1.6);L+=relief(cr,.9)+cr*.05
 c=np.array([128,186,221],'float32')*np.stack([L*.985**1,L,L],2);st=np.clip(N(120)*.5,-1,1)[...,None];c*=1+st*np.array([-.035,-.018,.004])
 yy,xx=np.mgrid[0:h,0:w];e=np.minimum.reduce([xx,w-xx,yy,h-yy]).astype('float32');wear=np.clip(1-(e+N(9)*5)/15,0,1)[...,None];c=c*(1-wear*.42)+np.array([196,222,238])*wear*.42
 return np.clip(c,0,255).astype('uint8')
cv2.imwrite('cab/manila.jpg',manila(0),[1,90])
L=1+.010*N(60)+.008*N(1)+.03*fibres(1200,5,20)+relief(N(3),.02);cv2.imwrite('cab/paper.jpg',np.clip(np.array([228,240,245])*L[...,None],0,255).astype('uint8'),[1,90])
# timber desk
g=N(150,2.2)*.5+N(260,.9)*.35+N(90,7)*.6;yy=np.mgrid[0:h,0:w][0];g+=.5*np.sin(yy/23+N(300,40)*2.4);L=1+.16*g;cv2.imwrite('cab/desk.jpg',np.clip(np.array([24,40,74])*L[...,None],0,255).astype('uint8'),[1,90])
# ink that did not take evenly
m=N(.9)*.55+N(5)*.75+N(26)*.55;m=np.clip((m+1.75)/.8,0,1)*np.clip(1-np.clip(-N(1.6)-1.75,0,1)*3,0,1);b=np.zeros((h,w,4),'uint8');b[...,3]=(m*255).astype('uint8');cv2.imwrite('cab/ink.png',b[:480,:900])
# coffee ring
z=np.zeros((520,520),'float32');y,x=np.mgrid[0:520,0:520];r=np.hypot(x-260,y-260);an=np.arctan2(y-260,x-260);rr=218+3*np.sin(an*3+1);z=np.exp(-((r-rr)/3.2)**2)*.85+np.exp(-((r-rr+7)/8)**2)*.3+(r<rr)*.07;z*=np.clip(.62+.5*np.sin(an+.7)+.2*np.sin(an*5),.08,1.1);b=np.zeros((520,520,4),'uint8');b[...,:3]=(22,54,98);b[...,3]=np.clip(z*150,0,255);cv2.imwrite('cab/ring.png',b)
S={'jim-chalmers':(55,795,1030),'chris-bowen':(70,765,985),'tony-burke':(115,590,965),'mark-butler':(95,780,885),'jason-clare':(75,880,815),'clare-oneil':(22,745,965),'michelle-rowland':(8,815,870),'murray-watt':(50,885,985),'madeleine-king':(185,885,1010),'anika-wells':(75,635,930),'katy-gallagher':(65,765,955),'tanya-plibersek':(105,480,715)}
from PIL import Image
PW,PH=int(236*3),int(262*3)
for n,(t,c,cx) in S.items():
 a=np.array(Image.open(f'/home/claude/australia2028electionsimulator/assets/img/cards/{n}.webp').convert('RGB'))[...,::-1].astype('float32')/255;t,c,cx=t/3,c/3,cx/3;H,W=a.shape[:2]
 hh=162.;s=hh*3/(c-t);top=20*3-t*s;gap=PH-(top+H*s)
 if gap>0:s2=min(s*1.12,s*(PH-14)/(PH-14-gap));s=s2;top=max(min(0,0),PH-H*s) if H*s>=PH else 0
 if top>0:s=max(s,(PH)/(H));top=min(0,top)
 top=min(0,max(PH-H*s,top)) if H*s>=PH else 0
 if H*s<PH:s=PH/H;top=0
 lx=min(0,max(PW-W*s,PW/2-cx*s));T=np.float32([[s,0,lx],[0,s,top]])
 o=cv2.warpAffine(a,T,(PW,PH),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);o=np.clip(o+(o-cv2.GaussianBlur(o,(0,0),2.6))*.45,0,1)
 # printed-photo look: a touch more contrast, slightly warm blacks
 o=np.clip((o-.5)*1.07+.505,0,1);o=o*.965+np.array([.018,.020,.026]);cv2.imwrite(f'cab/{n}.jpg',(np.clip(o,0,1)*255).astype('uint8'),[1,91]);print(n,'head',round((c-t)*s/3))
r=[cv2.resize(cv2.imread(f'cab/{n}.jpg'),(300,333)) for n in S];cv2.imwrite('/tmp/try/cq.png',np.vstack([np.hstack(r[:6]),np.hstack(r[6:])]))
