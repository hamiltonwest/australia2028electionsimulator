import sys,json
from rembg import remove,new_session
from PIL import Image
k,box,pts=sys.argv[1],json.loads(sys.argv[2]),json.loads(sys.argv[3])
a=Image.open('/mnt/user-data/uploads/07d018c3-image.webp').convert('RGB').crop(box)
m=remove(a,session=new_session('sam'),only_mask=True,sam_prompt=[dict(type='point',data=[q[0]-box[0],q[1]-box[1]],label=q[2]) for q in pts]).convert('L')
f=Image.new('L',(1410,1881),0);f.paste(m,(box[0],box[1]));f.save(f'sam-{k}.png');print(k,'ok')
