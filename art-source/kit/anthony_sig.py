from PIL import Image
import numpy as np,cv2
from skimage.graph import route_through_array as rt
c=cv2.imread('da-c.png',0).astype('float32');g=cv2.GaussianBlur(c,(0,0),3);bg=cv2.morphologyEx(g,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)));b=(bg-g)/(bg+12)
# strength of the pen line, evened out between white collar and dark jacket
s=np.clip(b/(cv2.GaussianBlur(cv2.dilate(b,np.ones((25,25))),(0,0),12)+.03),0,1);cost=.03+(1-s)**2.2
ST=[[(62,293),(100,280),(180,243),(240,231),(285,236),(302,262),(290,305),(240,355),(205,385),(120,440),(40,493),(60,460),(85,438)],[(183,245),(188,300),(198,350),(206,380)],
[(318,345),(345,333),(366,305),(367,275),(342,247),(315,262),(303,300),(310,340),(345,362),(385,352),(405,322),(430,352),(455,350),(470,318),(500,337),(525,325)],
[(552,325),(565,292),(600,325),(640,355),(668,400),(650,445),(600,462),(553,435),(580,395),(637,355)],
[(716,300),(703,190),(680,135),(655,190),(672,260),(715,308),(755,300),(795,250),(850,253),(890,225),(912,205),(940,235),(977,270),(950,215),(910,155),(860,130),(803,112),(880,75),(978,38),(985,100),(1000,175),(1045,225),(1080,183),(1130,207),(1175,195),(1190,165),(1180,148),(1145,140),(1200,150),(1350,127),(1500,106),(1600,101),(1700,108),(1762,140),(1700,187),(1580,200)],
[(745,462),(900,412),(1200,322),(1545,250)]]
W=[(12,12),(11,12),(11,10),(11,10),(12,13),(11,17)];K=2;H,Wd=c.shape;M=np.zeros((H*K,Wd*K),'float32')
def snap(p,r=9):
 x,y=p;y0,x0=max(0,y-r),max(0,x-r);w=cost[y0:y+r+1,x0:x+r+1]+.004*np.hypot(*np.mgrid[y0-y:y0-y+min(H,y+r+1)-y0,x0-x:x0-x+min(Wd,x+r+1)-x0]);i=np.unravel_index(w.argmin(),w.shape);return (y0+i[0],x0+i[1])
for q,(wa,wb) in zip(ST,W):
 n=[snap(p) for p in q];path=[]
 for u,v in zip(n,n[1:]):path+=rt(cost,u,v,fully_connected=True,geometric=True)[0]
 P=np.array(path,float)[:,::-1];z=np.pad(P,((14,14),(0,0)),'edge');kr=np.exp(-.5*(np.arange(-14,15)/3.6)**2);kr/=kr.sum();P=np.stack([np.convolve(z[:,i],kr,'valid') for i in(0,1)],1)
 t=np.linspace(0,1,len(P));wd=wa+(wb-wa)*t;tap=np.clip(np.minimum(t*len(P),(1-t)*len(P))/22,.45,1)
 for (x,y),r in zip(P,wd*tap):cv2.circle(M,(int(round(x*K*8)),int(round(y*K*8))),int(round(r*K/2*8)),1.,-1,cv2.LINE_AA,3)
M=np.clip(cv2.GaussianBlur(M,(0,0),1.3),0,1);ys,xs=np.where(M>.2);m=M[max(0,ys.min()-8):ys.max()+8,max(0,xs.min()-8):xs.max()+8]
o=np.zeros(m.shape+(4,),'uint8');o[...,:3]=(22,20,18);o[...,3]=(m*255).astype('uint8');im=Image.fromarray(o);im=im.resize((1500,round(1500*im.height/im.width)),1);im.save('/home/claude/legends/sig-doug-anthony_black.png');print(im.size)
e=np.clip((np.log(c+6)-np.log(28))/(np.log(120)-np.log(28)),0,1)*255;mm=cv2.resize(M,(Wd,H),interpolation=cv2.INTER_AREA)[...,None]
V=np.dstack([e]*3)*(1-mm*.75)+np.array([255,30,30])*mm*.75;Z=Image.new('RGB',(1800,1160),(246,231,180));Z.paste(Image.fromarray(V.astype('uint8')),(0,0));Z.paste(im,(100,560),im);Z.save('z1.png')
