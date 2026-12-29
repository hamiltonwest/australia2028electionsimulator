exec(open('gorton_img.py').read().split('# colour portrait')[0])
S=4;a=Image.open('gs-full.png').convert('L');W,H=a.size;q=S*608/1390
im=Image.new('L',(W*S,H*S),0);d=ImageDraw.Draw(im);k=lambda P:[(x*q,y*q) for x,y in P]
def sm(P,n=8):
 P=np.array(P,float);o=[]
 for i in range(len(P)):
  p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%len(P)],P[(i+2)%len(P)]
  for t in np.linspace(0,1,n,endpoint=False):o.append(tuple(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)))
 return o
d.polygon(k(sm([(330,270),(352,300),(372,294),(425,298),(465,315),(490,350),(510,392),(530,440),(546,488),(569,503),(577,538),(548,574),(543,592),(556,640),(571,700),(582,780),(588,835),(597,848),(596,866),(591,880),(600,920),(605,960),(599,1010),(584,1045),(560,1058),(530,1058),(506,1066),(524,1080),(526,1150),(526,1230),(533,1300),(546,1350),(556,1400),(385,1400),(374,1330),(354,1250),(328,1180),(303,1116),(304,1180),(296,1260),(293,1330),(291,1400),(110,1400),(100,1300),(90,1200),(81,1104),(75,1070),(60,1010),(56,940),(48,870),(44,800),(46,730),(50,690),(66,655),(45,600),(36,555),(41,500),(46,450),(56,396),(80,362),(112,343),(155,336),(195,322)])),fill=255)
for h in ([(110,668),(125,690),(133,720),(140,738),(125,755),(108,790),(101,815),(105,760),(108,710)],[(494,612),(502,655),(517,725),(528,785),(531,835),(532,870),(524,912),(519,922),(505,872),(482,822),(469,770),(474,738),(486,690)]):d.polygon(k(sm(h)),fill=0)
B=np.array(im);g8=cv2.resize(np.array(a),(W*S,H*S),interpolation=cv2.INTER_LANCZOS4)
kk=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25));er,di=cv2.erode(B,kk),cv2.dilate(B,kk);G=np.full(B.shape,2,np.uint8);G[di==0]=0;G[B>0]=3;G[er>0]=1;c=cv2.bilateralFilter(cv2.cvtColor(g8,cv2.COLOR_GRAY2BGR),7,30,7)
cv2.grabCut(c,G,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK);R=(((G==1)|(G==3))*255).astype('uint8');R=cv2.morphologyEx(cv2.morphologyEx(R,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
body=.55*B.astype(float)+.45*R                                          # mostly the traced line, nudged by the photo's own edges
yy=np.mgrid[0:H*S,0:W*S][0]/q;hd=np.array(Image.open('gs-isn.png').getchannel('A').resize((W*S,H*S),3)).astype(float);hd=np.clip((hd/255-.42)/.4,0,1)*255
xq=np.arange(W*S)[None,:]/q;t=np.clip((yy-326)/10,0,1);A=np.maximum(hd*(1-t)*((yy<262)|((xq>168)&(xq<335))),body*(yy>262))
A=np.clip((cv2.GaussianBlur(A,(0,0),2.4)/255-.42)/.3,0,1);A[(yy<330)&(np.arange(W*S)[None,:]/q<140)]=0
u=defringe(np.dstack([g8.astype(float)/255]*3),A,5);u=np.clip((u-.07)*1.13,0,1);u=np.where(u>.62,.62+(u-.62)*.8,u);f=dots(u,7.8,.13,False)
Image.fromarray((np.dstack([np.clip(f,0,1),A])*255).astype('uint8')).save('gorton-fig2.png');print(A.shape)
W2=Image.new('RGB',(W*S,H*S),(80,180,220));i=Image.open('gorton-fig2.png');W2.paste(i,(0,0),i);W2.resize((640,1390),1).save('z1.png')
