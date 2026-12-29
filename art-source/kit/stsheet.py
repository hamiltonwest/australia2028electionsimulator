import cv2,numpy as np,re
N=re.search(r"N='(.*?)'",open('stcut.py').read()).group(1).split()
for part in(0,1,2):
 W=[]
 for n in N[part*6:part*6+6]:
  a=cv2.imread(f'pop/{n}.png')/255.;r=[]
  for m in('u2n','isn'):
   k=cv2.imread(f'pop/{n}-{m}.png',0)/255.;o=((a*k[...,None]+np.array([.75,.35,.75])*(1-k[...,None]))*255).astype('uint8')
   for t in range(0,2000,200):
    if t<o.shape[1]:cv2.line(o,(t,0),(t,2000),(0,255,255),2);cv2.putText(o,str(t),(t+4,34),0,1.1,(255,255,255),3)
    if t<o.shape[0]:cv2.line(o,(0,t),(2000,t),(0,255,255),2);cv2.putText(o,str(t),(4,t+34),0,1.1,(255,255,255),3)
   f=min(490/o.shape[1],470/o.shape[0]);o=cv2.resize(o,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);r.append(cv2.copyMakeBorder(o,0,480-o.shape[0],0,500-o.shape[1],cv2.BORDER_CONSTANT))
  W.append(np.hstack(r))
 if len(W)%2:W.append(W[-1]*0)
 cv2.imwrite(f'/tmp/try/sts{part}.png',np.vstack([np.hstack(W[i:i+2]) for i in range(0,len(W)-len(W)%2,2)]))
