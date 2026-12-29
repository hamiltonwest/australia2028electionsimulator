from rembg import remove,new_session
from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as nd
s=new_session('isnet-general-use');h=new_session('u2net_human_seg');P='/tmp/dual/pop/';R='/home/claude/australia2028electionsimulator/assets/img/cards/'
z=Image.new('RGB',(2000,560),'#2c7a4a')
for i,(n,f) in enumerate((('richard-marles',R+'richard-marles.webp'),('jim-chalmers',P+'jim-chalmers.png'),('andrew-hastie',P+'andrew-hastie.png'),('mark-butler',P+'mark-butler.png'),('albanese','/tmp/dual/dx-alb.png'))):
 a=Image.open(f)
 if n!='albanese':
  a=a.convert('RGB')
  if a.width<1000:a=a.resize((a.width*3,a.height*3),Image.LANCZOS).filter(ImageFilter.UnsharpMask(3,60,2))
  M=[np.array(remove(a,session=k,only_mask=True)).astype(float)/255 for k in(s,h)];y=np.linspace(0,1,a.height)[:,None]
  m=np.where(y<.5,M[0],np.maximum(M[0],M[1]));m=np.clip((m-.35)/.4,0,1);l,c=nd.label(m>.3);k=1+np.argmax([(l==j).sum() for j in range(1,c+1)]);m*=nd.binary_dilation(l==k,iterations=3);a.putalpha(Image.fromarray((m*255).astype('uint8')))
 a=a.crop(a.getbbox());a.save(f'src/{n}.png');print(n,a.size);a.thumbnail((395,550));z.paste(a,(i*400,0),a)
z.save('/tmp/try/cut.png')
