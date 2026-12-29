exec(open('gorton_img.py').read().split('# colour portrait')[0])
src=Image.open('/mnt/user-data/uploads/a8c5ff77-image.jpg').convert('RGB').crop((360,0,1040,720));a=np.array(src);S=3
M=np.array(Image.open('kat2-m1.png').convert('L')).astype(float)/255
P=Image.new('L',(680*S,720*S),0);ImageDraw.Draw(P).polygon([(x*S,y*S) for x,y in [(0,180),(108,196),(115,214),(119,230),(140,262),(172,291),(205,312),(205,391),(176,412),(158,440),(142,455),(104,456),(74,465),(55,491),(46,540),(41,620),(27,720),(0,720)]],fill=255)
W0,H0=680*S,720*S;P=np.array(P).astype(float)/255
A0=cv2.resize(M,(W0,H0),interpolation=cv2.INTER_CUBIC)*(1-P);A0=np.clip((cv2.GaussianBlur(A0,(0,0),2.4)-.5)/.35,0,1)
g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY);g=cv2.fastNlMeansDenoising(g,None,3,5,15);u0=cv2.resize(g,(W0,H0),interpolation=cv2.INTER_LANCZOS4).astype(float);u0=np.clip(u0*1.4-cv2.GaussianBlur(u0,(0,0),4)*.4,0,255)/255
tone=lambda u,lo,mid,hi:np.where(u[...,None]<.5,np.array(lo)+(np.array(mid)-lo)*(u[...,None]*2),np.array(mid)+(np.array(hi)-mid)*(u[...,None]*2-1))
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)])/255
def make(x0,x1,top,n):
 u=u0[:,x0*S:x1*S];A=A0[:,x0*S:x1*S]
 if top:
  t=top*S;sk=cv2.GaussianBlur(u[:t][::-1],(0,0),14);u=np.vstack([sk,u]);A=np.vstack([np.zeros((t,u.shape[1])),A]);w=np.clip(np.abs(np.arange(u.shape[0])-t)/60,0,1)[:,None];u=np.where(A>0,u,cv2.GaussianBlur(u,(0,0),12)*(1-w)+u*w)
 p=np.clip((u-.03)/.86,0,1)**.8;p=p+.3*(p*p*(3-2*p)-p);b=np.clip((u-.03)/.66,0,1)**.85;b=b+.7*(b*b*(3-2*b)-b)
 o=tone(b,h('#3a0714'),h('#c8602a'),h('#ffdc7a'))*(1-A[...,None])+tone(p,h('#1d120e'),h('#8f7a66'),h('#fdf4e2'))*A[...,None]
 k=1600/u.shape[1];o=cv2.resize(o,(1600,round(u.shape[0]*k)),interpolation=cv2.INTER_AREA);Image.fromarray((np.clip(dots(np.clip(o,0,1),7,.13),0,1)*255).astype('uint8')).save(n);print(o.shape)
make(45,647,0,'katter-a.png');make(0,680,94,'katter-b.png')
