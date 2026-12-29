import json,re
import numpy as np
from PIL import Image
r=json.load(open('../relic.json'))
def fins(f,step):
 a=np.array(Image.open(f).convert('RGBA').resize((400,560),1))[...,3]>150;o=[]
 for x in range(step//2,400,step):
  c=a[:,x];y=0
  while y<560:
   if c[y]:
    z=y
    while z<560 and c[z]:z+=1
    if z-y>9:o.append([x,y+2,z-1])
    y=z
   y+=1
 return o
r.pop('bust',0);r.pop('fore',0);json.dump(r,open('../relic.json','w'))
r2=json.load(open('../relic-palace.json'));r['pre']='piece';r2['pre']='ppiece'
# the crowd in front fades out before the card's edge, so nothing pokes past it
for k in('steps','palace'):
 a=np.array(Image.open(f'/home/claude/drafts/{k}-fore-full.webp').convert('RGBA')).astype(float);x=np.arange(a.shape[1])*400/a.shape[1]
 a[...,3]*=np.clip((np.minimum(x,400-x)-5)/26,0,1);Image.fromarray(a.astype('uint8')).save(f'{k}-fore.webp',quality=88,method=6)
s=open('page.html').read()
s=s.replace('T,T+3.7,FELT','T,T+2.7,FELT').replace('T,T+6.4,FELT','T,T+4.9,FELT').replace('pointer-events:none;outline:1px solid transparent}\n.relic>:not','pointer-events:none}\n.relic>:not')
open('page.html','w').write(s);m=json.load(open('../masks.json'));open('index.html','w').write(s.replace('/*MASKS*/{}',json.dumps(m)).replace('/*RELIC*/{}',json.dumps({'steps':r,'palace':r2})))
Image.open('/tmp/dual/back1-all.png').convert('RGB').crop((60,60,860,1180)).resize((240,336),1).save('steps-thumb.webp',quality=86)


Image.open('/tmp/dual/palace-all.png').convert('RGB').crop((60,60,860,1180)).resize((240,336),1).save('palace-thumb.webp',quality=86)
