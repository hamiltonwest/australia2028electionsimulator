exec(open('gorton_img.py').read().split('# colour portrait')[0])
w,d=np.load('joh-w.npy'),np.load('joh-d.npy');H,W=w.shape[:2];k=W/644
m0,m1=[np.array(Image.open(f'joh-m{i}.png')).astype(float)/255 for i in(0,1)]
P=Image.new('L',(W,H),0);ImageDraw.Draw(P).polygon([(x*k,y*k) for x,y in [(235,450),(330,530),(398,488),(436,525),(462,600),(476,680),(482,770),(165,770),(150,640),(160,455)]],fill=255);P=cv2.GaussianBlur(np.array(P).astype(float)/255,(0,0),3)
A=np.maximum(np.maximum(np.clip((m0-.6)/.35,0,1),m1),P);A=np.clip((cv2.GaussianBlur(A,(0,0),3)-.45)/.35,0,1)[...,None]
o=d*(1-A)+w*A;Image.fromarray((np.clip(dots(np.clip(o,0,1),7.4,.13),0,1)*255).astype('uint8')).save('joh-mix.png')
