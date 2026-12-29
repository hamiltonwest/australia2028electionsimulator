exec(open('holt_img.py').read().split('# ---- walking')[0])
from scipy import ndimage as nd
def defringe(u,A,px):
 "swap the rim's colour for the colour just inside it, so none of the old background shows"
 ok=nd.binary_erosion(A>.9,iterations=px,border_value=1);i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);r=u[i[0],i[1]];w=np.clip(nd.gaussian_filter((~ok).astype(float),2),0,1)[...,None];return u*(1-w)+r*w
# colour portrait
a=Image.open(U+'ac273d15-image.jpg').convert('RGB');W,H=a.size;S=4
u=cv2.resize(np.array(a),(W*S,H*S),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,9,14,7).astype(float);b=cv2.GaussianBlur(u,(0,0),4);u=np.clip(u*1.35-b*.35,0,255)/255
al=[np.array(Image.open(f'gh-{m}.png').getchannel('A').resize((W*S,H*S),3)).astype(float)/255 for m in('isn','u2n')]
yy,xx=np.mgrid[0:H*S,0:W*S].astype(float);low=np.clip((yy/S-300)/30,0,1)
A=al[0]*(1-low)+np.maximum(al[0],al[1])*low;A=np.clip((cv2.GaussianBlur(A,(0,0),2)-.5)/.38,0,1)
u=defringe(u,A,9)
hair=np.clip((215-yy/S)/20,0,1);u2=defringe(u,A,24);u=u*(1-hair[...,None])+u2*hair[...,None]
# the red backdrop also glows on his outline: calm the red there only
d=cv2.distanceTransform((A>.5).astype('uint8'),cv2.DIST_L2,5)/S;w=np.clip(1-d/15,0,1)[...,None]*.75;L0=u@[.3,.59,.11];tgt=np.clip(L0[...,None]*np.array([1.22,.96,.74]),0,1);ex=np.clip((u[...,0]/(u[...,1]+.02)-1.45)/.4,0,1)[...,None];u=u*(1-w*ex)+tgt*w*ex
# the whole print has gone red with age: balance it on his white shirt
sh=u[int(405*S):int(440*S),int(205*S):int(228*S)].reshape(-1,3);m=np.median(sh,0);g=(m.mean()/m)**1.35;print('shirt',m,'gain',g);u=np.clip(u*g,0,1);u=np.clip((u-.02)*1.2,0,1)**.9;L1=u.mean(2,keepdims=True);u=np.clip(L1+(u-L1)*.86,0,1)
# carry the near shoulder on past the edge of the photo
E_=96*S;u=cv2.copyMakeBorder(u,0,0,E_,0,cv2.BORDER_REFLECT);A=cv2.copyMakeBorder(A,0,0,E_,0,cv2.BORDER_CONSTANT)
r=np.where(A[:,E_+3]>.5)[0].min()/S;r2=np.where(A[:,E_+30*S]>.5)[0].min()/S;sl=(r-r2)/30;print('shoulder',r,sl)
P=[(8,r-sl*7)]+[(-x,r+sl*x*1.02+.0065*x*x) for x in range(0,96,4)]+[(-96,H+40),(8,H+40)]
im=Image.new('L',(u.shape[1],H*S),0);ImageDraw.Draw(im).polygon([((x+96)*S,y*S) for x,y in P],fill=255);ext=cv2.GaussianBlur(np.array(im).astype(float)/255,(0,0),1.6)
xx=np.arange(u.shape[1])/S-96;t=np.clip((6-xx)/6,0,1)[None,:]
base=np.median(u[int((r+25)*S):,E_+4*S:E_+30*S].reshape(-1,3),0);sm=cv2.GaussianBlur(u,(0,0),14);hp=u-cv2.GaussianBlur(u,(0,0),5)
sm=np.minimum(sm,base*1.25);fill=np.clip(base*.55+sm*.45+hp*.7*(np.abs(hp)<.05),0,1);A=A*(1-t)+np.maximum(A*0,ext)*t;u=u*(1-t[...,None])+fill*t[...,None]
f=dots(u,8.6,.15);Image.fromarray((np.dstack([np.clip(f,0,1),A])*255).astype('uint8')).save('gorton-head.png');print(A.shape)
# garden photo, Gorton only
a=Image.open('go-full.png').convert('L');W,H=a.size;g=cv2.resize(np.array(a),(W*S,H*S),interpolation=cv2.INTER_LANCZOS4).astype(float)/255
A=np.array(Image.open('gf-u2n.png').getchannel('A').resize((W*S,H*S),3)).astype(float)/255;A=np.clip((cv2.GaussianBlur(A,(0,0),2)-.58)/.34,0,1)
u=defringe(np.dstack([g]*3),A,5);u=np.clip((u-.05)*1.28,0,1)**.86;f=dots(u,7.4,.14,False);Image.fromarray((np.dstack([np.clip(f,0,1),A])*255).astype('uint8')).save('gorton-fig.png');print(A.shape)
