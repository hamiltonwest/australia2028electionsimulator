exec(open('gorton_img.py').read().split('# colour portrait')[0])
n=np.array(Image.open('gn-full.png').convert('L'));H,W=n.shape;yy,xx=np.mgrid[0:H,0:W].astype(float)
g=n.astype(float)/255
# his real face and hair, from the National Archives photo
o=cv2.resize(np.array(Image.open('gs-full.png').convert('L')),None,fx=3,fy=3,interpolation=cv2.INTER_LANCZOS4);M=np.load('gn-M.npy')
r=cv2.warpAffine(o,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(float)/255
def poly(P,b=0):
 m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(P,fill=255);m=np.array(m).astype(float)/255;return cv2.GaussianBlur(m,(0,0),b) if b else m
hm=poly([(180,20),(520,20),(520,250),(455,285),(418,303),(400,345),(330,368),(262,372),(200,340),(180,200)],7);core=hm>.9
r=np.clip((r-r[core].mean())*(g[core].std()/r[core].std())+g[core].mean(),0,1);g=g*(1-hm)+r*hm
al=[np.array(Image.open(f'gn-{m}.png').getchannel('A').resize((W,H),3)).astype(float)/255 for m in('isn','u2n')]
A=np.where((yy>1250)&(yy<1840),np.maximum(al[0],al[1]),al[0])
A*=1-poly([(633,838),(641,900),(645,960),(646,1000),(640,1030),(633,1050),(634,1090),(636,1130),(634,1152),(626,1160),(622,1100),(620,1050),(626,1000),(628,960),(622,900),(612,850),(604,812),(612,800)],1.2)
feet=poly([(203,1790),(389,1790),(388,1850),(384,1880),(393,1905),(392,1955),(388,1972),(368,1984),(340,1990),(328,2000),(327,2018),(322,2035),(300,2048),(265,2054),(230,2050),(200,2042),(192,2036),(192,2021),(197,2015),(196,2000),(202,1985),(214,1968),(230,1955),(245,1935),(258,1912),(262,1902),(228,1892),(213,1880),(207,1850)],1.5)
feet=np.maximum(feet,poly([(515,1790),(692,1790),(692,1850),(691,1900),(686,1924),(694,1945),(706,1970),(726,1992),(745,2012),(758,2036),(760,2060),(768,2066),(769,2080),(764,2086),(740,2093),(700,2098),(668,2097),(640,2085),(628,2076),(624,2060),(620,2040),(612,2026),(598,2028),(586,2030),(572,2020),(561,2006),(558,1980),(559,1955),(562,1936),(530,1920),(524,1880)],1.5))
t=np.clip((yy-1800)/30,0,1);A=A*(1-t)+feet*t
A=np.clip((cv2.GaussianBlur(A,(0,0),1.2)-.45)/.35,0,1);u=defringe(np.dstack([g]*3),A,3)
u=np.clip((u-.05)*1.16,0,1)**.95;f=dots(u,5.4,.12,False)
o=Image.fromarray((np.dstack([np.clip(f,0,1),A])*255).astype('uint8'));o=o.crop(o.getchannel('A').point(lambda v:255*(v>60)).getbbox());o.save('gorton-fig5.png');print(o.size)
