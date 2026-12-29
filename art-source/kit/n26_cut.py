import cv2,numpy as np,json,os
from PIL import Image
from rembg import remove,new_session
B='/home/claude/australia2028electionsimulator/assets/img/members/'
TB='kristy-mcbain matt-keogh andrew-giles daniel-mulino sam-rae sen-jenny-mcallister julian-hill rebecca-white andrew-charlton libby-coker ali-france sally-sitou dan-repacholi'.split()
BC='sen-anne-ruston sen-claire-chandler melissa-mcintosh sen-sarah-henderson sen-andrew-bragg phillip-thompson aaron-violi sen-james-mcgrath angie-bell simon-kennedy sen-dave-sharma ben-small mary-aldred'.split()
os.makedirs('pop',exist_ok=True);ss=[new_session('u2net_human_seg') if 0 else new_session('isnet-general-use'),new_session('u2net_human_seg')]
info={}
for n in TB+BC:
 p=B+n+'.jpg'
 if not os.path.exists(p):print('missing',n);continue
 a=Image.open(p).convert('RGB');k=n.replace('sen-','');s=6*150/a.width
 b=a.resize((round(a.width*s),round(a.height*s)),Image.LANCZOS);b.save(f'pop/{k}.png')
 m=[np.array(remove(b,session=z,only_mask=True)) for z in ss];cv2.imwrite(f'pop/{k}-isn.png',m[0]);cv2.imwrite(f'pop/{k}-u2n.png',m[1])
 rows=np.where((m[1]>128).sum(1)>20)[0];info[k]=dict(orig=a.size,size=b.size,top=int(rows[0]));print(k,info[k])
json.dump(info,open('n26.json','w'))

# contact sheet with a ruler every 100px (6x photo space)
from PIL import ImageDraw,ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11);z=Image.new('RGB',(9*232,3*345),'#fff')
for i,k in enumerate(info):
 m=Image.open(f'pop/{k}.png').convert('RGB');a=Image.open(f'pop/{k}-u2n.png');b=Image.new('RGB',m.size,'#19f');b.paste(m,(0,0),a.convert('L'));w=225;t=b.resize((w,round(b.height*w/b.width)));d=ImageDraw.Draw(t)
 for y in range(0,b.height,100):d.line((0,y*w/b.width,w,y*w/b.width),fill='#ff0' if y%500 else '#f00');d.text((1,y*w/b.width),str(y),fill='#ff0',font=f)
 for x in range(0,b.width,100):d.line((x*w/b.width,0,x*w/b.width,t.height),fill='#ff06' if x-400 else '#0f0')
 d.text((40,2),k,fill='#fff',font=f);z.paste(t.crop((0,0,w,340)),((i%9)*232,(i//9)*345))
z.save('/tmp/try/n26.png')
