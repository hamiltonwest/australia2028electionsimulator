from PIL import Image,ImageDraw
import numpy as np,cv2
def load(f,box,Wz):
 a=Image.open(f).convert('L').crop(box);return np.array(a.resize((Wz,round(Wz*a.height/a.width)),3)).astype('float32')
def save(m,f,col,rot=0):
 o=Image.fromarray((np.clip(m,0,1)*255).astype('uint8'))
 if rot:o=o.rotate(rot,3,expand=True)
 m=np.array(o).astype(float)/255;ys,xs=np.where(m>.3);m=m[max(0,ys.min()-10):ys.max()+10,max(0,xs.min()-10):xs.max()+10];r=np.zeros(m.shape+(4,),'uint8');r[...,:3]=col;r[...,3]=(m*255).astype('uint8');Image.fromarray(r).save(f);print(f,m.shape);return m
sm=lambda m,s,w=.12:np.clip((cv2.GaussianBlur(m.astype('float32'),(0,0),s)-.5)/w+.5,0,1)
# Joh: name only
g=load('/mnt/user-data/uploads/cf822606-image.jpg',(12,518,150,578),1700);H,W=g.shape
K=Image.new('L',(W,H),0);ImageDraw.Draw(K).polygon([(20,H),(300,H),(600,560),(690,395),(850,365),(1050,320),(1300,252),(1420,240),(1700,180),(1700,0),(20,0)],fill=1)
g2=np.clip(g*2.3-cv2.GaussianBlur(g,(0,0),11)*1.3,0,255);m=np.clip((84-cv2.GaussianBlur(g2,(0,0),2))/50+.5,0,1)*np.array(K);n,l,s,_=cv2.connectedComponentsWithStats((m>.5).astype('uint8'));m=m*np.isin(l,[i for i in range(1,n) if s[i,4]>180])
j=save(sm(m,2.6,.2),'joh-sig.png',(24,26,48))
# Katter: follow each stroke, so the street scene and hat behind drop out
g=load('/mnt/user-data/uploads/993dbd4e-image.jpg',(205,112,372,248),1700);H,W=g.shape
L=[[(95,1790),(150,1740),(195,1620),(240,1650),(235,1740),(215,1765),(250,1740),(340,1770),(350,1820),(205,1980),(135,1740)],[(205,1980),(175,2030),(195,2075),(220,2055)],[(440,1700),(395,1735),(380,1800),(440,1740),(460,1540),(432,1560),(470,1700),(520,1712),(545,1665)],[(640,1390),(695,1535)],[(755,1265),(765,1330),(700,1445),(800,1455),(905,1600),(920,1520)],[(985,1290),(935,1320),(925,1380),(985,1350),(995,1290),(1020,1340),(1045,1310),(1070,1130)],[(1060,1290),(1110,1080)],[(1110,1180),(1140,1215)],[(975,1165),(1080,1040),(1335,775)],[(1190,1115),(1210,1140),(1295,1055)],[(1340,970),(1440,920),(1520,860),(1560,985),(1600,960),(1610,880)]]
R=Image.new('L',(W,H),0);d=ImageDraw.Draw(R)
for q in L:d.line([(x,y-760) for x,y in q],fill=255,width=46,joint='curve');[d.ellipse((x-23,y-783,x+23,y-737),fill=255) for x,y in q]
R=cv2.GaussianBlur(np.array(R).astype('float32')/255,(0,0),3)
gs=cv2.GaussianBlur(g,(0,0),3);bg=cv2.morphologyEx(gs,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(47,47)));t=(bg-gs)/bg
m=np.clip((t-.2)/.1,0,1)*(R>.4);n,l,s,_=cv2.connectedComponentsWithStats((m>.4).astype('uint8'));m=m*np.isin(l,[i for i in range(1,n) if s[i,4]>300])
k=save(sm(m,3.5),'katter-sig.png',(252,244,224),-27)
V=Image.new('RGB',(1700,1500),(240,225,180));a=Image.open('joh-sig.png');V.paste(a,(20,10),a);ImageDraw.Draw(V).rectangle((0,700,1700,1500),fill=(60,40,30));b=Image.open('katter-sig.png');V.paste(b,(20,720),b);V.save('z1.png')
