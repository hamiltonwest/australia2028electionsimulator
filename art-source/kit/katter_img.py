exec(open('gorton_img.py').read().split('# colour portrait')[0])
src=Image.open('/home/claude/australia2028electionsimulator/assets/img/cards/bob-katter.webp').convert('RGB');x0,x1,top=64,442,92;S=4
a=np.array(src);w=src.width
M=np.maximum(*[np.array(Image.open(f'kat-m{i}.png').convert('L').resize((w,360),1)).astype(float)/255 for i in(0,1)])
# sky above the hat: stretched and blurred from the background only, him removed first
bgd=cv2.inpaint(a,(cv2.dilate(M,np.ones((9,9)))>.05).astype('uint8'),5,cv2.INPAINT_TELEA)
sky=cv2.GaussianBlur(cv2.resize(bgd[:60][::-1],(w,top)),(0,0),5);full=np.vstack([sky,a]);bfull=np.vstack([sky,bgd]);M=np.vstack([np.zeros((top,w)),M])
t=np.clip((np.arange(top+360)-top+3)/6,0,1)[:,None,None];full=(cv2.GaussianBlur(bfull,(0,0),4)*(1-t)*(1-M[...,None])+full*(1-(1-t)*(1-M[...,None]))).astype('uint8')
g=cv2.cvtColor(full,cv2.COLOR_RGB2GRAY)[:,x0:x1];g=cv2.fastNlMeansDenoising(g,None,4,5,15);H,W=[v*S for v in g.shape]
u=cv2.resize(g,(W,H),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,9,18,6).astype(float);u=np.clip(u*1.5-cv2.GaussianBlur(u,(0,0),5)*.5,0,255)/255
A=cv2.resize(M[:,x0:x1],(W,H),interpolation=cv2.INTER_CUBIC);A=np.clip((cv2.GaussianBlur(A,(0,0),2.5)-.5)/.35,0,1)[...,None]
tone=lambda u,lo,mid,hi:np.where(u[...,None]<.5,np.array(lo)+(np.array(mid)-lo)*(u[...,None]*2),np.array(mid)+(np.array(hi)-mid)*(u[...,None]*2-1))
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)])/255
# him: a little more snap to sit with Joh; background: wide contrast so the two inks both show
p=np.clip((u-.08)/.86,0,1);p=p+.35*(p*p*(3-2*p)-p);b=np.clip((u-.2)/.62,0,1);b=b*b*(3-2*b)
warm=tone(p,h('#1d120e'),h('#8f7a66'),h('#fdf4e2'));duo=tone(b,h('#3a0714'),h('#c8602a'),h('#ffdc7a'))
o=duo*(1-A)+warm*A;Image.fromarray((np.clip(dots(np.clip(o,0,1),6.6,.13),0,1)*255).astype('uint8')).save('katter-mix.png');print(W,H)
