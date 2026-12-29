exec(open('gorton_img.py').read().split('# colour portrait')[0])
from rembg import remove,new_session
src=Image.open('/home/claude/australia2028electionsimulator/assets/img/cards/joh-bjelke-petersen.webp').convert('L').crop((126,0,430,360));S=5
g=np.array(src);g=cv2.fastNlMeansDenoising(g,None,7,5,15);W,H=src.width*S,src.height*S
u=cv2.resize(g,(W,H),interpolation=cv2.INTER_LANCZOS4);u=cv2.bilateralFilter(u,9,26,7).astype(float);u=np.clip(u*1.35-cv2.GaussianBlur(u,(0,0),6)*.35,0,255)/255
u=.05+.9*u**.92
tone=lambda u,lo,mid,hi:np.where(u[...,None]<.5,np.array(lo)+(np.array(mid)-lo)*(u[...,None]*2),np.array(mid)+(np.array(hi)-mid)*(u[...,None]*2-1))
h=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)])/255
warm=tone(u,h('#1d120e'),h('#8f7a66'),h('#fdf4e2'));duo=tone(u,h('#3a0714'),h('#c8602a'),h('#ffdc7a'))
big=Image.open('/home/claude/australia2028electionsimulator/assets/img/cards/joh-bjelke-petersen.webp').convert('RGB');big=big.resize((big.width*3,big.height*3),1)
ms=[np.array(remove(big,session=new_session(n),only_mask=True).crop((378,0,1290,1080)).resize((W,H),3)).astype(float)/255 for n in('isnet-general-use','u2net_human_seg')]
for i,m in enumerate(ms):Image.fromarray((m*255).astype('uint8')).save(f'joh-m{i}.png')
sv=lambda a,n:Image.fromarray((np.clip(dots(np.clip(a,0,1),7.4,.13),0,1)*255).astype('uint8')).save(n)
sv(warm,'joh-warm.png');sv(duo,'joh-duo.png');np.save('joh-w.npy',warm);np.save('joh-d.npy',duo)
V=Image.new('RGB',(W*4//2,H//2));[V.paste(Image.open(n).convert('RGB').resize((W//2,H//2)),(i*W//2,0)) for i,n in enumerate(('joh-warm.png','joh-duo.png','joh-m0.png','joh-m1.png'))];V.save('z1.png');print(W,H)
