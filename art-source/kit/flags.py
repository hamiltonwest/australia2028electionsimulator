# real-looking cloth: a flat flag gathered into folds, lit from one side, with a weave
import cv2,numpy as np,re,sys
from playwright.sync_api import sync_playwright
src=open('state.py').read();ns={}
exec(src[src.index("JACK="):src.index("# --- emblem pictures")].replace("BADGE=dict(","BADGE=dict("),{'math':__import__('math')},ns) if 0 else None
import math
exec(src[src.index("JACK="):src.index("disc=lambda")])
rd=lambda s:open(f'/tmp/flagsrc/cf/package/flags/au-{s}.svg').read()
def bits(s,skip):
 t=rd(s);t=t[t.index('fill="#d80027" d="M32'):];t=t[t.index('/>')+2:t.rindex('</g></svg>')];return t
D=lambda inner:f'<g transform="translate(905 300) scale(1.95 1.24) translate(-382 -256)">{inner}</g>'
FL=dict(NSW=D(bits('nsw',0)),QLD=D(bits('qld',0)),
 VIC='<g transform="translate(900 312) scale(1.85 1.28) translate(-373 -274)">'+bits('vic',0)+'</g>',
 SA='<g transform="translate(905 300) scale(1.38 .88)"><circle r="105" fill="#ffc61e"/><g transform="translate(0 4) scale(2.05)">'+SHR.format(a='#111',b='#fff')+'</g></g>',
 WA='<g transform="translate(905 300) scale(1.38 .88)"><circle r="105" fill="#ffc61e"/><g transform="translate(4 14) scale(-2.1 2.1)">'+SWN.format(a='#111',b='#33302a',c='#c8202f')+'</g></g>')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_page(viewport={'width':1200,'height':600},device_scale_factor=1.6)
 for s,x in FL.items():
  open('fl.html','w').write(f'<body style="margin:0"><svg width="1200" height="600" viewBox="0 0 1200 600"><rect width="1200" height="600" fill="#00247d"/><g transform="scale(10)">{JACK}</g>{x}</svg>');g.goto('file:///tmp/dual/fl.html');g.screenshot(path=f'pop/flat-{s}.png')
K=2.4;W,H=int(400*K),int(490*K);yy,xx=np.mgrid[0:H,0:W].astype('float32')/K
R=np.random.default_rng(7)
weave=R.normal(0,1,(H,W)).astype('float32');wv=cv2.GaussianBlur(weave,(1,9),0)*.6+cv2.GaussianBlur(weave,(9,1),0)*.6
def cloth(s,seed):
 q=np.random.default_rng(seed);ph=q.uniform(0,6.28,5)
 # folds hang from the top, lean and widen a little on the way down
 lean=xx+ (yy-60)*.10*math.sin(ph[0])+9*np.sin(yy/118+ph[1])+4*np.sin(yy/47+ph[2]+xx/90)
 t=lean*(1-.00035*(yy-100))
 z=11.5*np.sin(t/19.5+ph[3])+6.5*np.sin(t/33+ph[4]+.4*np.sin(yy/140))+2.2*np.sin(t/9.3+ph[1]+yy/160)
 z=z*(.72+.28*np.sin(yy/190+ph[2]))
 zx=np.gradient(z,1/K,axis=1);zy=np.gradient(z,1/K,axis=0)
 L=np.sqrt(1+(1.55*zx)**2);u=np.cumsum(L,1)/K
 mid=u[:,int(200*K)][:,None];u=(u-mid)
 sc=430/ (u[:,int(395*K)]-u[:,int(5*K)]).mean();u=u*sc*1.0
 f=cv2.imread(f'pop/flat-{s}.png').astype('float32')/255;fh,fw=f.shape[:2]
 # the whole flag across the picture, badge sitting clear of the head
 FU=fw/ (430*1.06);cu=fw*.468
 mu=(cu+u*FU).astype('float32');mv=((yy+22+z*.42)/372*fh).astype('float32')
 c=cv2.remap(f,mu,mv,cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
 n=np.dstack([-zx*1.25,-zy*1.25,np.ones_like(z)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
 l=np.array([-.52,-.34,.78]);l/=np.linalg.norm(l);d=np.clip((n*l).sum(2),0,1)
 h=l+np.array([0,0,1.]);h/=np.linalg.norm(h);sp=np.clip((n*h).sum(2),0,1)**26
 ao=np.clip((z-cv2.GaussianBlur(z,(0,0),12*K/2))/16,-1,1)*.5+.5
 sh=(.20+.98*d**1.35)*(.55+.45*ao)
 o=c*sh[...,None]*1.13+sp[...,None]*.13*(.35+c);o*=1+wv[...,None]*.035
 o=cv2.GaussianBlur(o.astype('float32'),(0,0),1.6*K/2.4)
 g=o.mean(2,keepdims=True);o=g+(o-g)*.93
 return np.clip(o,0,1)
import json
order=[x for x in re.findall(r"\('(NSW|VIC|QLD|SA|WA)',",src[src.index("R=[("):])]
for i,s in enumerate(order):cv2.imwrite(f'pop/flag{i+1}.jpg',(cloth(s,i*5+3)*255).astype('uint8'),[1,88])
r=[cv2.imread(f'pop/flag{i}.jpg') for i in(1,9,12,14,16)];cv2.imwrite('/tmp/try/cl.png',cv2.resize(np.hstack(r),None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA))
