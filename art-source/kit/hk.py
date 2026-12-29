from PIL import Image,ImageDraw,ImageFilter
import numpy as np,cv2
im=Image.open('p2.webp').convert('RGB');W,H=im.size
def poly(P,bl=1.5,smooth=False):
 S=2;m=Image.new('L',(W*S,H*S),0);ImageDraw.Draw(m).polygon([(x*S,y*S) for x,y in P],fill=255)
 return np.array(m.resize((W,H),1).filter(ImageFilter.GaussianBlur(bl))).astype(float)
def curve(P,n=14):
 # smooth line through the points
 P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
 for i in range(1,len(Q)-2):
  for t in np.linspace(0,1,n,endpoint=False):
   a,b,c,d=Q[i-1:i+3];o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
 return [tuple(p) for p in o]+[tuple(P[-1])]
u=np.array(Image.open('m_u2ne.png')).astype(float);s=np.array(Image.open('m_isne.png')).astype(float)
base=np.clip((cv2.GaussianBlur(np.maximum(u,s).astype('float32'),(0,0),1.2)-90)*255/110,0,255)
# Keating: hair and right shoulder by hand, face side from the cutout
hair=poly(curve([(984,250),(992,212),(1022,168),(1070,132),(1130,113),(1195,112),(1252,132),(1292,175),(1312,232),(1318,290),(1318,350)])+[(1250,420),(1000,300)],2.2)
body=poly(curve([(1300,480),(1345,524),(1420,549),(1500,549),(1590,552),(1655,574),(1702,622),(1735,690),(1772,780),(1822,880),(1880,1000),(1899,1060)])+[(1899,1251),(800,1251)]+curve([(806,995),(810,890),(822,805),(850,752),(885,720),(950,678),(1015,638),(1058,622)])+[(1200,560)],1.6)
kface=np.where(np.arange(W)[None]>930,base,0)*(poly([(930,100),(1330,100),(1330,520),(1500,900),(930,900)],0.5)/255)
kface=np.minimum(kface,255-poly([(900,300),(960,330),(985,470),(1010,545),(1040,600),(1052,624),(930,690),(880,730),(860,600)],1)) if False else kface
k=np.maximum(np.maximum(hair,body),kface);k[:, :806]=0
h=base.copy();h=np.minimum(h,255-poly([(806,470),(795,545),(768,602),(728,660),(690,700),(655,742),(700,752),(822,779),(905,870),(935,1000),(935,1251),(W,1251),(W,0),(806,0)],1.4))
hb=poly([(60,745),(140,705),(300,690),(400,655),(640,745),(822,780),(905,870),(935,1000),(935,1251),(0,1251),(0,950),(30,830)],1.6)
h=np.maximum(h,hb*(np.arange(H)[:,None]>770))
def out(m,box,f):
 a=np.dstack([np.array(im),np.clip(m,0,255).astype('uint8')]);Image.fromarray(a).crop(box).save(f);return Image.open(f)
K=out(k,(806,90,1900,1000),'hk-keating.png');A=out(h,(0,190,940,1010),'hk-hawke.png');print(K.size,A.size)
if __name__=='__main__':
 o=Image.new('RGB',(1720,820),(156,18,32));ImageDraw.Draw(o).rectangle([860,0,1720,820],fill=(247,241,228))
 for i in (0,860):
  a=A.resize((400,404),1);b=K.resize((470,408),1);o.paste(a,(i,0),a);o.paste(b,(i+390,400),b)
 o.save('z1.png')
