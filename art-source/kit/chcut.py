import sys
from PIL import Image
from rembg import remove,new_session
CR={'james-paterson':(0,0,.535,1),'jacinta-nampijinpa-price':(.2,0,1,1),'andrew-hastie':(.27,0,1,1),'julian-leeser':(.17,0,.80,1),'keith-pitt':(.05,0,1,.86)}
N='penny-wong michaelia-cash stephen-conroy bridget-mckenzie matt-canavan jane-hume james-paterson perin-davey jacinta-nampijinpa-price peter-costello julie-bishop josh-frydenberg christopher-pyne stephen-smith david-littleproud darren-chester ed-husic ted-obrien kevin-hogan dan-tehan alex-hawke keith-pitt andrew-leigh andrew-hastie julian-leeser tim-wilson zoe-mckenzie pat-conaghan anne-webster sam-birrell'.split()
s=new_session(sys.argv[1])
for n in N:
 a=Image.open(f'/home/claude/australia2028electionsimulator/assets/img/cards/{n}.webp').convert('RGB');w,h=a.size
 if n in CR:x0,y0,x1,y1=CR[n];a=a.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h)))
 a=a.resize((a.width*3,a.height*3),Image.LANCZOS);a.save(f'pop/{n}.png');remove(a,session=s,only_mask=True).save(f'pop/{n}-{sys.argv[1][:3]}.png')
