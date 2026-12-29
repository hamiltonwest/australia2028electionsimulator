import sys
from PIL import Image
from rembg import remove,new_session
N=['malcolm-roberts']
s=new_session(sys.argv[1])
for n in N:
 a=Image.open(f'/home/claude/australia2028electionsimulator/assets/img/cards/{n}.webp').convert('RGB')
 if n[:4]=='malc':a=a.crop((100,40,580,300))
 a=a.resize((a.width*3,a.height*3),Image.LANCZOS);a.save(f'pop/{n}.png');remove(a,session=s,only_mask=True).save(f'pop/{n}-{sys.argv[1][:3]}.png')
