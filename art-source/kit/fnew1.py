from PIL import Image
from rembg import remove,new_session
import numpy as np
a=Image.open('/mnt/user-data/uploads/cb426bc5-image.jpg').convert('RGB')
W=Image.new('RGB',(a.width*2,a.height),(240,110,30))
for i,n in enumerate(('isnet-general-use','u2net_human_seg')):
 m=remove(a,session=new_session(n),only_mask=True);m.save(f'fnew-{i}.png');W.paste(a,(i*a.width,0),m)
W.save('z1.png')
