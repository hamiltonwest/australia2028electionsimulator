import cv2,numpy as np,json
K=2.4;W,H=400,560;HT,HH=44,196   # head top and head height on the card
# mask, head top, chin, centre x (3x photo space), overrides
CB={'cathy-mcgowan':('u',98,563,665,dict(hh=200)),'kerryn-phelps':('u',95,425,785,dict(hh=184)),'zali-steggall':('u',120,472,735,dict(hh=186,dx=6)),'monique-ryan':('i',82,482,645,dict(hh=194)),'allegra-spender':('i',92,475,690,dict(hh=194)),'simon-holmes-a-court':('i',98,412,838,dict(hh=182,dx=-4))}
S={'pauline-hanson':('m',208,668,1286,dict(hh=194)),'barnaby-joyce':('i',25,690,1000,dict(pop=1,dx=26)),'malcolm-roberts':('m',45,345,650,dict(pop=1,hh=150)),'cory-bernardi':('u',10,580,640),
'christine-milne':('u',40,1080,920,dict(hh=214)),'richard-di-natale':('i',50,390,725,dict(pop=1,hh=184)),'adam-bandt':('m',50,430,690,dict(pop=1,hh=144,dx=-1)),'larissa-waters':('u',2,500,710),'sarah-hanson-young':('i',455,790,960,dict(hh=184)),'nick-mckim':('u',85,910,750),'mehreen-faruqi':('u',70,440,690,dict(hh=188)),'david-shoebridge':('u',85,540,700,dict(pop=1)),'penny-allman-payne':('u',100,480,765),'elizabeth-watson-brown':('u',100,460,730),'steph-hodgins-may':('u',130,380,790,dict(hh=184)),'max-chandler-mather':('u',35,640,800,dict(pop=1,dx=-22))}
import sys
ST={'jeff-kennett':('u',60,770,1000),'kristina-keneally':('u',93,430,690),'campbell-newman':('u',38,515,555),'steven-marshall':('u',38,600,700),'dominic-perrottet':('u',95,690,575),'daniel-andrews':('u',8,842,935),'gladys-berejiklian':('u',4,612,530),'mike-baird':('u',28,705,935),'annastacia-palaszczuk':('u',96,455,695),'mark-mcgowan':('u',130,710,700),'roger-cook':('u',108,1130,960),'david-crisafulli':('u',94,770,1165),'peter-malinauskas':('u',148,1065,970),'chris-minns':('u',38,1070,960),'john-barilaro':('u',133,575,745),'matt-kean':('u',213,535,1000,dict(hh=160,dx=14)),'dugald-saunders':('u',62,730,850)}
END=418
if 'st' in sys.argv:S=ST;HT,HH,END=52,186,384
if 'cb' in sys.argv:S=CB
for n,v in S.items():
 k,t,c,cx=v[:4];o=v[4] if len(v)>4 else {};hh=o.get('hh',HH)
 a=cv2.imread(f'pop/{n}.png').astype('float32')/255;u=cv2.imread(f'pop/{n}-u2n.png',0)/255.;i=cv2.imread(f'pop/{n}-isn.png',0)/255.
 m={'u':u,'i':i,'m':np.maximum(u,np.clip((i-.12)/.4,0,1))}[k];lo=.5 if n[0]=='b' or n[:4]=='adam' else .4
 m=np.clip((m-lo)/(.92-lo),0,1).astype('float32')
 if n[:4]=='malc':m[520:, :330]=0
 if n[:4]=='sara':m[1150:,:560]=0
 if n[:4]=='lari':yy,xx=np.mgrid[0:60,0:m.shape[1]];m[:60]*=np.clip((yy-(xx-690)**2/2600.)/6,0,1)
 if n[:4]=='nick':
  gr=a[...,1]-np.maximum(a[...,2],a[...,0]*.985);b_=np.clip((cv2.GaussianBlur(gr,(0,0),3)-.012)/.03,0,1);b_[330:]=0;b_[:,560:900][200:]=0;m*=1-b_
  hz=np.zeros_like(m);cv2.fillPoly(hz,[np.int32([(440,330),(475,235),(540,165),(640,128),(760,120),(860,150),(920,235),(945,330),(2000,400),(2000,2000),(0,2000),(0,400)])],1.);m*=cv2.GaussianBlur(hz,(0,0),5)
  w_=np.clip((330-np.mgrid[0:m.shape[0],0:m.shape[1]][0])/60.,0,1)[...,None];lum=a.mean(2,keepdims=True);a=a*(1-w_*.75)+lum*np.array([.97,1,1.03],'float32')*w_*.75;a=np.clip(a,0,1).astype('float32')
 if n[:4]=='cory':
  rd=a[...,2]-a[...,1];z=np.zeros_like(m);cv2.fillPoly(z,[np.int32([(300,215),(420,205),(428,165),(446,105),(495,55),(590,8),(590,0),(300,0)])],1);m*=1-z*np.clip((cv2.GaussianBlur(rd,(0,0),2)-.16)/.06,0,1)
 if n[:4]=='adam':
  # whole toothbrush, whole hand and card; nobody standing behind
  z=np.ones_like(m);cv2.fillPoly(z,[np.int32([(0,0),(478,0),(478,262),(368,309),(203,377),(150,402),(150,425),(515,960),(0,960)])],0);m*=cv2.GaussianBlur(z,(0,0),1.6)
  z[:]=0;cv2.fillPoly(z,[np.int32([(165,430),(228,412),(585,955),(528,955)]),np.int32([(990,684),(1160,722),(1166,790),(1172,960),(960,960),(960,684)]),np.int32([(478,480),(535,425),(560,560),(540,590)]),np.int32([(300,640),(268,645),(250,690),(238,750),(230,830),(215,900),(208,960),(560,960),(400,700)])],1);m=np.maximum(m,cv2.GaussianBlur(z,(0,0),2))
 if n[:4]=='step':
  # her hair runs down to the shoulder on this side; the cut-out had bitten into it
  z=np.zeros_like(m);cv2.fillPoly(z,[np.int32([(712,170),(700,205),(694,245),(690,290),(686,330),(680,365),(670,395),(662,425),(760,430),(760,170)])],1);m=np.maximum(m,cv2.GaussianBlur(z,(0,0),3.5))
 if n[:4]=='zali':
  z=np.ones_like(m);cv2.fillPoly(z,[np.int32([(1500,500),(960,500),(880,640),(877,690),(866,715),(855,755),(856,800),(860,850),(862,900),(862,1000),(1500,1000)])],0);m*=cv2.GaussianBlur(z,(0,0),1.8)
 if n[:4]=='simo':z=np.ones_like(m);z[620:740,:512]=0;m*=cv2.GaussianBlur(z,(0,0),2)
 if n[:4]=='matt':
  z=np.ones_like(m);cv2.fillPoly(z,[np.int32([(0,850),(420,800),(500,835),(600,872),(690,882),(728,890),(738,1000),(728,1290),(0,1290)])],0);m*=cv2.GaussianBlur(z,(0,0),1.6)
 if n=='john-barilaro':
  # the red stage light round his hair and ear, calmed at the very edge only
  ed=np.clip(cv2.GaussianBlur((m>.5).astype('float32'),(0,0),7)*-2+2,0,1)[...,None]*(m>.02)[...,None];rd=np.clip((a[...,2:3]-a.mean(2,keepdims=True)-.12)/.15,0,1);lm=a.min(2,keepdims=True)*np.array([1.05,1.08,1.2],'float32');a=(a*(1-ed*rd)+lm*ed*rd).astype('float32')
 # one piece only: drops stray bits
 q,l,st,_=cv2.connectedComponentsWithStats((m>.3).astype('uint8'));big=np.argmax(st[1:,4])+1;keep=np.isin(l,[z for z in range(1,q) if st[z,4]>st[big,4]*.03 or z==big]);m*=cv2.dilate(keep.astype('uint8'),np.ones((5,5)))
 s=hh*K/(c-t);h0,w0=a.shape[:2]
 # plain background from the same photo, person taken out and blurred
 sm=cv2.resize(a,(w0//6,h0//6),interpolation=cv2.INTER_AREA);hm=cv2.resize(cv2.dilate(m,np.ones((45,45))),(w0//6,h0//6));bg=cv2.inpaint((sm*255).astype('uint8'),(hm>.03).astype('uint8'),7,cv2.INPAINT_TELEA);bg=cv2.GaussianBlur(bg,(0,0),3.2)
 bw,bh=int(330*2),int(390*2);r=max(bw/bg.shape[1],bh/bg.shape[0]);bg=cv2.resize(bg,None,fx=r,fy=r,interpolation=cv2.INTER_CUBIC);x=int(bg.shape[1]*.085) if n[:4]=='paul' else (bg.shape[1]-bw)//2;y=(bg.shape[0]-bh)//2;bg=bg[y:y+bh,x:x+bw]
 cv2.imwrite(f'pop/{n}-bg.jpg',bg,[1,88])
 # keep cloth going a little below short photos; it disappears into the colour there
 a2=a;m2=m;need=((388 if n[:4] in('chri','adam') else END)-(HT+hh))*K/s-(h0-c)
 if need>0:
  N=int(need)+4;X=np.arange(w0,dtype='float32');A=[];M=[]
  for d in range(N):
   z=1+.34*(1-np.exp(-d/(N*.9)));sx=(cx+(X-cx)/z)[None].astype('float32');sy=np.full_like(sx,h0-3-(d*.18))
   A.append(cv2.remap(a,sx,sy,1)[0]);M.append(cv2.remap(m,sx,sy,1)[0])
  a2=np.vstack([a[:h0-2],np.array(A)]);m2=np.vstack([m[:h0-2],np.array(M)])
 T=np.float32([[s,0,(200+o.get('dx',0))*K-cx*s],[0,s,HT*K-t*s]]);sz=(int(W*K),int(H*K));fl=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC
 A=cv2.warpAffine(a2,T,sz,flags=fl,borderMode=cv2.BORDER_REPLICATE);M=cv2.warpAffine(m2,T,sz,flags=cv2.INTER_LINEAR)
 A=np.clip(A+(A-cv2.GaussianBlur(A,(0,0),2.2))*.45,0,1);A=np.clip((A-.5)*1.06+.515,0,1);g=A.mean(2,keepdims=True);A=np.clip(g+(A-g)*1.1,0,1)
 f=1.
 e=M*(1 if o.get('pop') else 1)*f;cv2.imwrite(f'pop/{n}-fg.png',(np.dstack([A,e])*255).astype('uint8'))
json.dump({} if len(sys.argv)>1 else {n:bool(len(v)>4 and v[4].get('pop')) for n,v in S.items()},open('pop/pop-cb.json' if len(sys.argv)>1 else 'pop/pop.json','w'))
