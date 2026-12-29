from PIL import Image
import numpy as np,cv2,sys
from rembg import remove,new_session
U='/mnt/user-data/uploads/'
F={'ta':(U+'3bd6d686-image.jpg',2),'mt':(U+'8395b387-image.webp',2),'sm':(U+'09536af8-image.webp',1)}
for n,(f,k) in F.items():
 im=Image.open(f).convert('RGB');im=im.resize((im.width*k,im.height*k),Image.LANCZOS)
 for m in ('isnet-general-use','u2net_human_seg'):
  remove(im,session=new_session(m),only_mask=True).save(f'q-{n}-{m[:3]}.png')
 im.save(f'q-{n}.png')
W=Image.new('RGB',(1560,900),(18,63,148));x=0
for j,m in enumerate(('isn','u2n')):
 x=0
 for n in F:
  i=Image.open(f'q-{n}.png');i.putalpha(Image.open(f'q-{n}-{m}.png'));i.thumbnail((640,440));W.paste(i,(x,j*450),i);x+=i.width+10
W.save('z1.png')
