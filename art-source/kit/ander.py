import cv2,numpy as np
a=cv2.imread('/home/claude/australia2028electionsimulator/assets/img/cards/john-anderson.webp').astype('float32');H,W=a.shape[:2];S=4;n=60
A=cv2.resize(a,(W*S,H*S),interpolation=cv2.INTER_CUBIC);N=n*S;out=np.zeros(((H+n)*S,W*S,3),'float32');out[N:]=A
# background carried upward, with the hair columns bridged from either side
row=A[:4*S].mean(0);xl,xr=(273-9)*S,(368+9)*S;f=np.linspace(0,1,xr-xl)[:,None];row[xl:xr]=row[xl-6*S:xl].mean(0)*(1-f)+row[xr:xr+6*S].mean(0)*f
row=cv2.GaussianBlur(row[None],(0,0),6*S)[0]*.75+row*.25
g=np.random.default_rng(3).normal(0,1,(H+n,W)).astype('float32');g=cv2.resize(cv2.GaussianBlur(g,(0,0),.9),(W*S,(H+n)*S))*3.2
bg=np.repeat(row[None],N,0)+g[:N,:,None]
# the crown: one smooth arc from where the hair leaves the photo
cx,r,yc=320.6,74.,56.6
yy,xx=np.mgrid[0:N,0:W*S].astype('float32');y=(yy-N)/S;x=xx/S
half=np.sqrt(np.maximum(r*r-(y-yc)**2,0));ys=-y*.62
hs=np.sqrt(np.maximum(r*r-(ys-yc)**2,1));u=(x-cx)/np.maximum(half,1)
sx=(cx+u*hs*.97)*S;hair=cv2.remap(A,sx.astype('float32'),(ys*S).astype('float32'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
wob=cv2.GaussianBlur(np.random.default_rng(8).normal(0,1,(1,W*S)).astype('float32'),(0,0),5)[0]*4
d=(r+wob[None]*.55-np.hypot(x-cx,y-yc))*1.0;m=np.clip(d/1.7+.5,0,1);m[half<=0]=0
sh=np.clip(d/9,0,1)*.22+.78
out[:N]=bg*(1-m[...,None])+hair*sh[...,None]*m[...,None]
# melt the join
band=out[N-3*S:N+2*S].copy();out[N-3*S:N+2*S]=cv2.GaussianBlur(out,(1,9),.01,sigmaY=2.2)[N-3*S:N+2*S]*.6+band*.4
cv2.imwrite('ap-john-anderson.png',np.clip(cv2.resize(out,(W*2,(H+n)*2),interpolation=cv2.INTER_AREA),0,255))
