from PIL import Image,ImageDraw,ImageFilter
import numpy as np
im=Image.open('steps.png').convert('L');K=4;W,H=im.size;b=np.array(im.resize((W*K,H*K),Image.LANCZOS).filter(ImageFilter.UnsharpMask(5,60,2))).astype(float)/255
b=np.clip((b-.05)*1.1,0,1);rng=np.random.default_rng(5);n=np.array(Image.fromarray((rng.normal(0,1,(H*2,W*2))*40+128).clip(0,255).astype('uint8')).resize((W*K,H*K),Image.BICUBIC)).astype(float)/255-.5
b=np.clip(b+n*.10*(1-abs(b-.5)),0,1);rgb=np.dstack([20+(247-20)*b,17+(240-17)*b,15+(225-15)*b]).astype('uint8');Image.fromarray(rgb).save('steps-bw.jpg',quality=92)
P=lambda L:[((180+x/3)*K,(110+y/3)*K) for x,y in L]
def smooth(L,n=8):
 p=np.array(P(L));o=[]
 for i in range(len(p)):
  a,q,c,d=p[i-1],p[i],p[(i+1)%len(p)],p[(i+2)%len(p)]
  for t in np.linspace(0,1,n,endpoint=False):o.append(tuple(.5*((2*q)+(-a+c)*t+(2*a-5*q+4*c-d)*t*t+(-a+3*q-3*c+d)*t**3)))
 return o
G=[(612,325),(601,250),(605,155),(625,108),(668,82),(720,80),(760,98),(786,140),(796,190),(782,240),(770,290),(748,335),(762,366),(850,396),(880,440),(882,510),(890,560),(896,650),(902,790),(904,960),(600,960),(560,880),(520,760),(500,680),(460,590),(420,520),(425,425),(500,372),(585,335)]
F=[[(440,462),(480,449),(512,475),(515,520),(490,546),(456,562),(440,610),(424,660),(390,690),(345,688),(343,640),(355,590),(392,578),(420,530),(420,490)],[(475,602),(500,587),(528,600),(531,630),(506,646),(522,690),(515,742),(470,802),(400,802),(385,782),(420,740),(450,660),(480,640)],[(600,682),(625,650),(655,652),(671,690),(655,740),(630,757),(636,792),(600,855),(560,960),(480,960),(480,802),(560,752),(592,730)],[(-120,600),(0,556),(80,520),(200,510),(290,548),(312,640),(300,740),(342,790),(372,900),(380,960),(-120,960)],[(890,490),(1000,572),(1110,700),(1240,872),(1290,960),(1170,960),(1080,790),(990,702),(898,582)],[(1272,560),(1330,502),(1420,470),(1500,498),(1600,600),(1600,960),(1240,960),(1300,770),(1268,650)]]
def layer(ps,f):
 m=Image.new('L',(W*K,H*K),0);d=ImageDraw.Draw(m)
 for p in ps:d.polygon(smooth(p),fill=255)
 Image.fromarray(np.dstack([rgb,np.array(m.filter(ImageFilter.GaussianBlur(1.6)))])).resize((W*3,H*3),1).save(f)
layer([G],'steps-gough.png');layer(F,'steps-front.png')
