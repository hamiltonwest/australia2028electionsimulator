exec(open('holt_img.py').read().split('# ---- walking')[0])
R='/home/claude/legends/';S=5
a=Image.open(R+'john-howard.webp').convert('RGB');al=Image.open(R+'john-howard.png').convert('RGBA').getchannel('A');bx=(176,30,446,340)
a=a.crop(bx);al=al.crop(bx);W,H=a.size
u=cv2.resize(np.array(a),(W*S,H*S),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,11,20,9).astype(float);b=cv2.GaussianBlur(u,(0,0),5);u=np.clip(u*1.4-b*.4,0,255)/255
L=u.mean(2,keepdims=True);f=np.clip(L+(u-L)*.9,0,1);f=dots(f,6.4,.13)
Image.fromarray((np.clip(f,0,1)*255).astype('uint8')).save('howard-photo.png')
A=cv2.resize(np.array(al),(W*S,H*S),interpolation=cv2.INTER_CUBIC).astype(float)/255;A=np.clip((cv2.GaussianBlur(A,(0,0),4)-.5)/.35,0,1)
Image.fromarray((np.dstack([np.clip(f,0,1),A])*255).astype('uint8')).save('howard-cut.png');print(W*S,H*S)
