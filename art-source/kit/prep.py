# the traced photo figure on a plain backdrop, with everything below the knee left for the model
import sys,numpy as np,cv2
sys.path.insert(0,'/tmp/dual')
from PIL import Image,ImageDraw
import os;os.chdir('/tmp/dual')
src=open('gorton_fig3.py').read();src=src[:src.index('# ---- lower legs')];exec(src)
CUT=600                                   # photo is kept untouched above this row (source pixels)
bg=.74;A=np.clip((body-.35)/.3,0,1);u=defringe(np.dstack([g]*3),A,5)[...,0]
im=u*A+bg*(1-A)
# view: 512x768 at 1.35 px per source px
z=1.35;X0,Y0=-49,325;M=np.float32([[z/S,0,-X0*z],[0,z/S,-Y0*z]])
v=cv2.warpAffine(im.astype('float32'),M,(512,768),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_CONSTANT,borderValue=bg)
yy=np.mgrid[0:768,0:512][0]/z+Y0
v=np.where(yy>604,bg,v);m=(yy>CUT-2).astype('uint8')*255
Image.fromarray((np.clip(v,0,1)*255).astype('uint8')).convert('RGB').save('/home/claude/sd/in.png');Image.fromarray(m).save('/home/claude/sd/mask.png')
