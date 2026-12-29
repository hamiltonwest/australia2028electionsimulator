"""Clean card art for the game: no sample numbers, so each player's own number can be printed as live text."""
import json,base64,io,sys,shutil,os
from PIL import Image,ImageFilter,ImageDraw
S='/home/claude/drafts/spills/';O=sys.argv[1]+'/'
M=json.load(open('/home/claude/drafts/masks.json'))
N=dict(hawke=((168,422,238,448),(-70,0)),rudd=((168,211,234,235.5),(66,0)),abbott=((168,523.5,234,547.5),(0,-24.5)))
def b64(im):f=io.BytesIO();im.save(f,'WEBP',quality=92,method=6);return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
def patch(a,box,off,clear=False):
 s=a.width/400;b=tuple(round(v*s) for v in box);w,h=b[2]-b[0],b[3]-b[1]
 if clear:
  z=Image.new(a.mode,(w,h),0);a.paste(z,b[:2]);return a
 src=a.crop((b[0]+round(off[0]*s),b[1]+round(off[1]*s),b[0]+round(off[0]*s)+w,b[1]+round(off[1]*s)+h))
 m=Image.new('L',(w,h),0);ImageDraw.Draw(m).rectangle((4,4,w-5,h-5),fill=255);a.paste(src,b[:2],m.filter(ImageFilter.GaussianBlur(3)));return a
for k,(box,off) in N.items():
 patch(Image.open(S+k+'-front.webp').convert('RGB'),box,off).save(O+k+'-front.webp',quality=88,method=6)
 m=Image.open(io.BytesIO(base64.b64decode(M[k+'-front-gold'].split(',')[1]))).convert('RGBA');M[k+'-front-gold']=b64(patch(m,box,off,True))
src=lambda k:f'/tmp/dual/pcl-{k}-back.png' if k in('curtin','chifley','menzies','mcewen') else f'/tmp/dual/p{k}-back.png'
for k in 'curtin chifley menzies mcewen anthony holt gorton howard fischer brown joh katter chipp despoja'.split():Image.open(src(k)).convert('RGB').resize((1000,1400),1).save(O+k+'-back.webp',quality=88,method=6)
for f in os.listdir(S):
 if f.endswith('.webp') and not os.path.exists(O+f) and 'thumb' not in f:shutil.copy(S+f,O+f)
json.dump(M,open(O+'masks.json','w'))
