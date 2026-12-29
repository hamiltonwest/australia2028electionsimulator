exec(open('gorton_img.py').read().split('# colour portrait')[0])
def prep(src,S):
 a=np.array(Image.open(src));H,W=a.shape[:2];u=cv2.resize(a,(W*S,H*S),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,11,20,9).astype(float);b=cv2.GaussianBlur(u,(0,0),5);return np.clip(u*1.4-b*.4,0,255)/255,W*S,H*S
al=lambda f,W,H:np.array(Image.open(f).getchannel('A').resize((W,H),3)).astype(float)/255
def out(u,A,n,p=6.4,sat=.95):
 L=u.mean(2,keepdims=True);u=np.clip(L+(u-L)*sat,0,1);Image.fromarray((np.dstack([np.clip(dots(u,p,.13),0,1),np.clip(A,0,1)])*255).astype('uint8')).save(n);print(n,A.shape)
# Tim Fischer: 1990s photo (The Australian). Whole-photo tone only: red cast and grain eased, texture kept
a=np.array(Image.open('/mnt/user-data/uploads/cb426bc5-image.jpg').convert('RGB'));lab=cv2.cvtColor(a,cv2.COLOR_RGB2LAB)
lab[...,0]=cv2.fastNlMeansDenoising(lab[...,0],None,6,5,15)
for q in (1,2):lab[...,q]=cv2.GaussianBlur(cv2.medianBlur(lab[...,q],5),(0,0),1.6)
a=cv2.cvtColor(lab,cv2.COLOR_LAB2RGB);H,W=[2*v for v in a.shape[:2]];u=cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC).astype(float)
u=np.clip(u*1.35-cv2.GaussianBlur(u,(0,0),3)*.35,0,255)/255
A=al('fi2-u2n.png',W,H);yy,xx=np.mgrid[0:H,0:W]/2.
A=np.where((yy>690)&(xx>925),A*np.clip((948-xx)/14,0,1),A)
crown=np.clip((yy-(((xx-566)/92.)**2*7-1))/2.5,0,1);A=np.where((yy<14)&(xx>440)&(xx<700),A*crown,A)
e=cv2.erode(A.astype('float32'),np.ones((5,5)));e2=cv2.erode(A.astype('float32'),np.ones((13,13)));A=np.where(yy<330,e,A);A=np.where((yy>=330)&(yy<432)&(xx<440)&(xx>330),e2,A)
A=np.clip((cv2.GaussianBlur(A,(0,0),1.8)-.5)/.4,0,1);A[-6:]=A[-7];u=np.clip(defringe(u,A,3),0,1)
# rim light on the hair: hold back blown highlights at the back of the head
L=(u@[.3,.59,.11])[...,None];rim=((xx>600)&(yy<235)&(yy<(xx-600)*2.4+10)).astype('float32');rim=cv2.GaussianBlur(rim,(0,0),14)[...,None];u=u*(1-rim*np.clip((L-.5)/.4,0,1)*np.array([.16,.27,.42]))
L=(u@[.3,.59,.11])[...,None];sk=np.clip((u[...,0:1]-u[...,1:2]-.12)/.3,0,1)*np.clip((L-.18)/.2,0,1)
u=np.clip(u*(1+sk*(np.array([.97,1.05,1.10])-1)),0,1);L=(u@[.3,.59,.11])[...,None];u=np.clip(L+(u-L)*(1-.16*sk),0,1)**.93*np.array([1.0,.975,1.09]);u=np.clip(u,0,1)
out(u,A,'fischer-cut.png',8.6,1.0)
# Bob Brown: photo in front of the Thornton painting, supplied by the user; painting removed, coat run on 46px behind the badge
a=np.array(Image.open('/mnt/user-data/uploads/85512bc7-image.jpg').convert('RGB'));H,W=[4*v for v in a.shape[:2]];u=cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4)
u=cv2.bilateralFilter(u,7,14,5).astype(float);u=np.clip(u*1.45-cv2.GaussianBlur(u,(0,0),4)*.45,0,255)/255
A=np.array(Image.open('bnew-1.png').resize((W,H),3)).astype(float)/255;xx=np.mgrid[0:H,0:W][1]/4.;A[xx>462]=0
A=np.clip((cv2.GaussianBlur(A,(0,0),2.6)-.6)/.32,0,1);u=np.clip(defringe(u,A,7),0,1)
u=u**.9*np.array([1.0,1.0,1.03]);e=46*4;u=cv2.copyMakeBorder(u,0,e,0,0,cv2.BORDER_REFLECT);A=cv2.copyMakeBorder(A,0,e,0,0,cv2.BORDER_REPLICATE);out(u,A,'brown-cut.png',6,1.02)
