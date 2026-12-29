from PIL import Image
from rembg import remove,new_session
a=Image.open('/mnt/user-data/uploads/85512bc7-image.jpg').convert('RGB');print(a.size)
b=a.resize((a.width*3,a.height*3),1);W=Image.new('RGB',(b.width,b.height*2),(20,120,80))
for i,n in enumerate(('isnet-general-use','u2net_human_seg')):
 m=remove(b,session=new_session(n),only_mask=True);m.save(f'bnew-{i}.png');W.paste(b,(0,i*b.height),m)
W.save('z1.png')
