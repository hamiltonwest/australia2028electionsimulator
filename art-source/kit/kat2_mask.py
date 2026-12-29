from PIL import Image
from rembg import remove,new_session
import numpy as np
a=Image.open('/mnt/user-data/uploads/a8c5ff77-image.jpg').convert('RGB');print(a.size);c=a.crop((360,0,1040,720));c.save('kat2-src.png')
V=Image.new('RGB',(680*3,720),(20,120,80))
for i,n in enumerate(('isnet-general-use','u2net_human_seg')):
 m=remove(c,session=new_session(n),only_mask=True);m.save(f'kat2-m{i}.png');V.paste(c,(i*680,0),m)
P=lambda x,y,l:{'type':'point','data':[x-360,y],'label':l}
try:
 m=remove(c,session=new_session('sam'),only_mask=True,sam_prompt=[P(700,180,1),P(690,350,1),P(560,500,1),P(850,600,1),P(620,640,1),P(880,310,1),P(740,600,1),P(430,340,0),P(1000,400,0),P(880,200,0),P(380,560,0)]);m.save('kat2-sam.png');V.paste(c,(1360,0),m)
except Exception as e:print(e)
V.save('z1.png')
