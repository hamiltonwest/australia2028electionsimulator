import cv2,numpy as np,base64,json
R=np.random.default_rng(4);K=2.5;W,H=340,470
# src, head top, chin, centre x (3x photo space), head height, head top in window, gamma
S=dict(latham=('mark-latham',68,800,690,232,137,1.0),shorten=('bill-shorten',90,418,700,190,72,1.0),dutton=('peter-dutton',145,640,1012,200,72,.62),ley=('sussan-ley',70,515,965,200,62,.92))
def shoulders(a,m,y0=948,N=190):
 # the photo stops just below the collar: carry the shoulders out and close the collar, leaving everything above alone
 h,w=a.shape[:2];Y=y0+N;A=np.zeros((Y,w,3),'float32');M=np.zeros((Y,w),'float32');A[:y0]=a[:y0];M[:y0]=m[:y0]
 P0=lambda y:np.array([345-1.3*(y-948),448-.18*(y-948),583+1.35*(y-948),744-1.1*(y-948),940+.1*(y-948),1172+2.4*(y-948)],float)
 X=np.arange(w,dtype='float32')
 for d in range(N):
  r=y0-1-.22*d;S=P0(r);e=1-np.exp(-d/110);T=np.array([345-215*e,448-.1*d,583+1.35*52*(1-np.exp(-d/52)),744-1.1*52*(1-np.exp(-d/52)),940+.1*d,1172+225*(1-np.exp(-d/95))])
  if T[2]>T[3]-1:c=(583*1.1+744*1.35)/2.45;T[2]=c-.5;T[3]=c+.5;S[2]-=9;S[3]+=9
  sx=np.interp(X,T,S).astype('float32')[None];q=cv2.remap(a,sx,np.full_like(sx,r),cv2.INTER_LINEAR)[0]
  g=cv2.remap(a,X[None],np.full((1,w),max(0,y0-1-d),'float32'),cv2.INTER_LINEAR)[0]
  on=np.clip((X-T[0])/7,0,1)*np.clip((T[5]-X)/7,0,1);A[y0+d]=q*on[:,None]+g*(1-on[:,None]);M[y0+d]=on
 z=A[y0-6:].copy();z=cv2.GaussianBlur(z,(0,0),1.2);A[y0:]=z[6:]
 return A,M
EYE=203;E=dict(latham=433,shorten=297,dutton=395,ley=322)
for k,(f,t,c,cx,hh,at,g) in S.items():
 a=cv2.imread(f'dep/{f}.png').astype('float32')/255;u=cv2.imread(f'dep/{f}-u2n.png',0)/255.;i=cv2.imread(f'dep/{f}-isn.png',0)/255.
 m=i if k=='dutton' else np.minimum(u,i)
 if k=='shorten':
  z=np.ones_like(m,'float32');cv2.fillPoly(z,[np.int32([(200,545),(385,560),(420,640),(425,860),(640,960),(200,960)])],0);m=m*cv2.GaussianBlur(z,(0,0),3)
 if k=='dutton':m[:, :780]=0;m[:,1260:]=0
 m=np.clip((m-.35)/.5,0,1).astype('float32')
 if k=='latham':a,m=shoulders(a,m)
 s=hh*K/(c-t);at=EYE-(E[k]-t)*s/K;w,h=int(W*K),int(H*K);y0=int(round(at*K-t*s));x0=int(round(W*K/2-cx*s))
 sz=(int(a.shape[1]*s),int(a.shape[0]*s));ip=cv2.INTER_AREA if s<1 else cv2.INTER_LANCZOS4
 a=cv2.resize(a,sz,interpolation=ip);m=cv2.resize(m,sz)
 # background on its own, so any extra room above is filled with background only
 hole=(cv2.dilate(m,np.ones((25,25)))>.05).astype('uint8');sm=cv2.resize(a,None,fx=.2,fy=.2);bg=cv2.inpaint((sm*255).clip(0,255).astype('uint8'),cv2.resize(hole,(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_NEAREST),5,cv2.INPAINT_TELEA)
 bg=cv2.GaussianBlur(cv2.resize(bg,sz).astype('float32')/255,(0,0),9)
 T=max(0,y0);B=max(0,h-(y0+sz[1]));L=max(0,x0);Q=max(0,w-(x0+sz[0]))
 def pad(v,mode):return cv2.copyMakeBorder(v,T,B,L,Q,mode)
 A=pad(a,cv2.BORDER_REFLECT);G=pad(bg,cv2.BORDER_REFLECT);M=pad(m,cv2.BORDER_CONSTANT);I=pad(np.ones(m.shape,'float32'),cv2.BORDER_CONSTANT)
 I=cv2.GaussianBlur(cv2.erode(cv2.copyMakeBorder(I,60,60,60,60,cv2.BORDER_REPLICATE),np.ones((41,41))),(0,0),12)[60:-60,60:-60]
 if T: 
  r=np.clip((np.arange(A.shape[0])-T)/50.,0,1)[:,None];I=np.repeat(r,A.shape[1],1).astype('float32')
 else:I[:]=1
 I=np.maximum(I,M);A=A*I[...,None]+G*(1-I[...,None])
 oy,ox=max(0,-y0),max(0,-x0);A=A[oy:oy+h,ox:ox+w];M=M[oy:oy+h,ox:ox+w,None]
 A=np.clip(A,0,1)**g;l=(A@np.array([.114,.587,.299],'float32'))[...,None]
 back=np.repeat((np.clip(l,0,1)**1.15)*.72+.035,3,2)*np.array([1.03,1,.97])
 fr=(l+(A-l)*.56);fr=.075+fr*.80;fr=fr*np.array([.94,1,1.02])
 o=back*(1-M)+fr*M
 yy,xx=np.mgrid[0:h,0:w];v=1-.55*np.clip((((xx-w/2)/(w*.62))**2+((yy-h*.45)/(h*.62))**2)-.35,0,1);o=o*v[...,None]
 # black fade round the picture, deepest behind the name bar
 st=lambda q:np.clip(q,0,1)**2*(3-2*np.clip(q,0,1));X_,Y_=xx/K,yy/K
 fd=st((np.minimum(X_,W-X_)+6)/62)*st((Y_+4)/78)*st((424-Y_)/96);fd=.02+.98*fd;o=o*fd[...,None]
 n=cv2.GaussianBlur(R.normal(0,1,(h,w)).astype('float32'),(0,0),1.0);o=np.clip(o+n[...,None]*.045,0,1)
 cv2.imwrite(f'dep/{k}-f.jpg',(o*255).astype('uint8'),[1,93])
 gg=cv2.GaussianBlur((back*v[...,None]).astype('float32'),(0,0),5)*.42+.03;gg+=n[...,None]*.02;cv2.imwrite(f'dep/{k}-b.jpg',(np.clip(gg,0,1)*255).astype('uint8'),[1,90])
