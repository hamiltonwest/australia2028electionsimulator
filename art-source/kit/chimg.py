import cv2,numpy as np
from PIL import Image
K=2.4;W,H=276,370;X0,Y0=62,82  # window on the card
HT,HH=102,206
S={'penny-wong':(70,985,960,228,108),'michaelia-cash':(45,545,950),'stephen-conroy':(0,905,985),'bridget-mckenzie':(60,475,735),'matt-canavan':(62,492,705),'jane-hume':(90,455,995),'james-paterson':(55,572,615),'perin-davey':(60,482,765),'jacinta-nampijinpa-price':(140,800,600),'peter-costello':(52,1180,985,226,112),'julie-bishop':(52,605,690),'josh-frydenberg':(130,472,740),'christopher-pyne':(98,462,735),'stephen-smith':(70,885,960),'david-littleproud':(78,915,950),'darren-chester':(38,850,850),'ed-husic':(150,850,940),'ted-obrien':(65,512,700,236,88),'kevin-hogan':(155,870,985),'dan-tehan':(25,880,925),'alex-hawke':(180,722,1408),'keith-pitt':(8,322,620),'andrew-leigh':(118,617,985),'andrew-hastie':(48,845,640),'julian-leeser':(92,434,455),'tim-wilson':(215,817,965),'zoe-mckenzie':(165,985,1060,226,92),'pat-conaghan':(158,537,1015),'anne-webster':(95,612,940),'sam-birrell':(132,692,890)}
NECK={}
P='/home/claude/australia2028electionsimulator/assets/img/cards/'
def costello(a,m,N=440):
 # his photo stops just under the collar: carry on the shoulder line, the open jacket, the shirt and the tie. nothing above is touched
 h,w=a.shape[:2];X=np.arange(w,dtype='float32');A=[];M=[];G=np.random.default_rng(5)
 el=lambda r:589-(r-1359)*1.42
 jl=a[1310:1378,640:735].reshape(-1,3).mean(0);jr=a[1290:1378,1215:1330].reshape(-1,3).mean(0)
 for d in range(N):
  r=h-6-.22*d;T=el(h)-1.42*175*(1-np.exp(-d/175));q=1-np.exp(-d/60)
  sx=np.interp(X,[T-900,T,875,1190,w],[el(r)-900,el(r),875,1190,w]).astype('float32')[None];row=cv2.remap(a,sx,np.full_like(sx,r),1)[0]
  # left side of the jacket settles to its own cloth colour, clear of the microphone
  t=np.clip((X-T)/90,0,1)[:,None];lj=jl*(.80+.28*t)+(jr*.9-jl)*np.clip((X-760)/140,0,1)[:,None]*.5
  k=((X>T-4)&(X<900)).astype('float32')[:,None]*q;row=row*(1-k)+lj*k
  L=870+d*.43;Rr=1196-d*.37
  sh=np.array([.86,.87,.88])*(.98-.16*min(d/200,1)-.10*np.abs((X-1035)/160))[:,None];cv=lambda e,f=5.:np.clip((X-e)/f+.5,0,1)[:,None]
  on=cv(L)*(1-cv(Rr));sh=sh*(1-.34*np.exp(-np.clip(X-L,0,None)/16)[:,None]-.34*np.exp(-np.clip(Rr-X,0,None)/16)[:,None])
  g_=min(d/70,1);own=row.copy();wl=np.clip((X-845)/20,0,1)[:,None]*(X[:,None]<L+3);row=row*(1-wl)+lj*wl;wr=np.clip((1262-X)/30,0,1)[:,None]*(X[:,None]>=Rr-3);row=row*(1-wr)+jr*wr;row=row*(1-on)+sh*on
  tl,tr=932+22*min(d/110,1),1118-4*min(d/110,1)
  v=((X-1035)*.62-(d-46))/178.;fr=v-np.floor(v);st=np.clip((.075-np.abs(fr-.5))/.012,0,1)[:,None];pu=np.clip((.035-np.abs(fr-.68))/.012,0,1)[:,None]
  tie=np.array([.085,.075,.085])*(1.25-.5*np.abs((X-1035)/85))[:,None];tie=tie*(1-st)+np.array([.70,.76,.78])*st;tie=tie*(1-pu)+np.array([.46,.25,.42])*pu;tie=tie*(1.06-.30*np.clip(np.abs((X-1035)/85),0,1)[:,None]**2)
  to=cv(tl)*(1-cv(tr))*on;row=row*(1-to*1.)+tie*to
  z_=(g_*g_*(3-2*g_));mid=cv(L)*(1-cv(Rr))*(1-z_);row=row*(1-mid)+own*mid
  A.append(row);M.append(np.clip((X-T)/5+.5,0,1))
 A=np.array(A,'float32');A=cv2.GaussianBlur(A,(0,0),2.0)
 A+=cv2.GaussianBlur(G.normal(0,1,A.shape[:2]).astype('float32'),(0,0),1.6)[...,None]*.022
 A=np.vstack([a,A]);M=np.vstack([m,np.array(M,'float32')])
 b=cv2.GaussianBlur(A[h-14:h+14],(0,0),2.5);f=(1-np.abs(np.arange(28)-14)/14.)[:,None,None];A[h-14:h+14]=A[h-14:h+14]*(1-f)+b*f
 return np.clip(A,0,1).astype('float32'),M.astype('float32')
def run(n):
 v=S[n];t,c,cx=v[:3];hh,ht=(v[3],v[4]) if len(v)>3 else (HH,HT)
 if n=='bob-hawke':
  a=Image.open(P+n+'.webp').convert('RGB');a=a.crop((0,0,int(.62*a.width),a.height));a=np.array(a.resize((a.width*3,a.height*3),Image.LANCZOS))[...,::-1].astype('float32')/255;m=np.ones(a.shape[:2],'float32')
 else:
  a=cv2.imread(f'pop/{n}.png').astype('float32')/255;u=cv2.imread(f'pop/{n}-u2n.png',0)/255.;i=cv2.imread(f'pop/{n}-isn.png',0)/255.
  m=np.maximum(u,i) if n in('sam-birrell',) else u;m=np.clip((m-.4)/.5,0,1).astype('float32')
  Z={'jacinta-nampijinpa-price':[(0,0),(215,0),(215,780),(120,1010),(0,1090)],'andrew-hastie':[(0,0),(330,0),(330,850),(120,960),(0,985)],'james-paterson':[(815,600),(1100,600),(1100,900),(1000,860),(900,760)],'julian-leeser':[(0,615),(75,640),(138,700),(140,1000),(0,1000)]}.get(n)
  if Z:z=np.ones_like(m);cv2.fillPoly(z,[np.int32(Z)],0);m*=cv2.GaussianBlur(z,(0,0),2)
  q,l,st,_=cv2.connectedComponentsWithStats((m>.3).astype('uint8'))
  big=np.argmax(st[1:,4])+1;m*=cv2.dilate((l==big).astype('uint8'),np.ones((5,5)))
 if n=='peter-costello':a,m=costello(a,m)
 s=hh*K/(c-t);h0,w0=a.shape[:2];need=(456-(ht+hh))*K/s-(h0-c)
 af,mf=a,m
 if need>0:
  N=int(need)+6;X=np.arange(w0,dtype='float32');A=[];M=[]
  for d in range(N):
   z=1+(.05 if n=='peter-costello' else .30)*(1-np.exp(-d/(N*.9)));xs=X
   if n in NECK:
    # a jacket that was still closing when the photo ran out: let it finish closing
    l,r,cl=NECK[n];f=max(0.,1-d/cl);f=f*f*(3-2*f)*.5+f*.5;md=(l+r)/2;L_,R_=md-(md-l)*f,md+(r-md)*f;xs=np.interp(X,[-600,L_-.6,L_,R_,R_+.6,w0+600],[-600+0,l-14,l,r,r+14,w0+600]) if f>0 else np.interp(X,[-600,md-.5,md+.5,w0+600],[-600,l-14,r+14,w0+600])
   sx=(cx+(xs-cx)/z)[None].astype('float32') if n not in NECK else xs[None].astype('float32');sy=np.full_like(sx,h0-3-d*(.03 if n=='peter-costello' else .18));A.append(cv2.remap(a,sx,sy,1)[0]);M.append(cv2.remap(m,sx,sy,1)[0])
  af=np.vstack([a[:h0-2],np.array(A)]);mf=np.vstack([m[:h0-2],np.array(M)])
 T=np.float32([[s,0,(W/2)*K-cx*s],[0,s,(ht-Y0)*K-t*s]]);sz=(int(W*K),int(H*K));fl=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC
 A=cv2.warpAffine(af,T,sz,flags=fl,borderMode=cv2.BORDER_REPLICATE);M=cv2.warpAffine(mf,T,sz,flags=1)
 # their own background, softened, with nothing of them smeared into it
 w=(1-cv2.dilate(m,np.ones((13,13))));bp=cv2.copyMakeBorder(a,900,900,900,900,cv2.BORDER_REFLECT);wp=cv2.copyMakeBorder(w,900,900,900,900,cv2.BORDER_REFLECT)+1e-4
 T2=T.copy();T2[0,2]-=900*s;T2[1,2]-=900*s
 B=cv2.warpAffine(bp*wp[...,None],T2,sz,flags=1);Wt=cv2.warpAffine(wp,T2,sz,flags=1)
 o=None
 for sg in(4.2,14,45):
  b=cv2.GaussianBlur(B,(0,0),sg*K/2.4);wt=cv2.GaussianBlur(Wt,(0,0),sg*K/2.4);g=np.clip(wt/.35,0,1)[...,None];r=b/np.maximum(wt,1e-3)[...,None]
  o=(r,g) if o is None else (o[0]*o[1]+r*(1-o[1]),np.maximum(o[1],g))
 B=np.clip(o[0],0,1)
 A=np.clip(A+(A-cv2.GaussianBlur(A,(0,0),2.2))*.4,0,1);M=M[...,None];o=A*M+B*(1-M)
 g=o.mean(2,keepdims=True);o=np.clip(g+(o-g)*1.05,0,1);cv2.imwrite(f'ch/{n}.jpg',(o*255).astype('uint8'),[1,90])
for n in S:run(n)
# leather: a pebbled skin lit from the top left
R=np.random.default_rng(3);w,h=int(400*K),int(560*K)
pts=R.uniform(0,1,(52000,2))*[w,h];im=np.full((h,w),255,'uint8');im[pts[:,1].astype(int),pts[:,0].astype(int)]=0
d,lab=cv2.distanceTransformWithLabels(im,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);e=(cv2.Laplacian(lab.astype('float32'),cv2.CV_32F)!=0).astype('uint8');dd=cv2.distanceTransform(1-e,cv2.DIST_L2,5)
z=cv2.GaussianBlur(np.minimum(dd,2.2),(0,0),.9)+cv2.GaussianBlur(R.normal(0,1,(h,w)).astype('float32'),(0,0),30)*9
gx,gy=cv2.Sobel(z,cv2.CV_32F,1,0)/8,cv2.Sobel(z,cv2.CV_32F,0,1)/8;L=1+.34*(gx+gy)*1.0+(z-z.mean())*.03
for n,c in(('red',(37,24,158)),('green',(66,96,28))):cv2.imwrite(f'ch/leather-{n}.jpg',np.clip(np.array(c)*L[...,None],0,255).astype('uint8'),[1,88])
import re
r=[cv2.resize(cv2.imread(f'ch/{n}.jpg'),(207,278)) for n in S];cv2.imwrite('/tmp/try/cw.png',np.vstack([np.hstack(r[i:i+10]) for i in(0,10,20)]))
