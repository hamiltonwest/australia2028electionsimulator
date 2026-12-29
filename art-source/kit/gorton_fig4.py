exec(open('gorton_img.py').read().split('# colour portrait')[0])
from scipy import ndimage as nd
S=4;a=Image.open('gs-full.png').convert('L');W,H0=a.size;H=900
def sm(P,n=7,closed=True):
 P=np.array(P,float);o=[]
 for i in range(len(P)):
  p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%len(P)],P[(i+2)%len(P)]
  for t in np.linspace(0,1,n,endpoint=False):o.append(tuple(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)*S))
 return o
def mask(polys,holes=(),bl=1.5):
 im=Image.new('L',(W*S,H*S),0);d=ImageDraw.Draw(im)
 for p in polys:d.polygon(sm(p),fill=255)
 for p in holes:d.polygon(sm(p),fill=0)
 return cv2.GaussianBlur(np.array(im).astype(float)/255,(0,0),bl)
B=[(82,47),(80.5,42),(83,34),(90,26),(94,19),(102,14.8),(110,15),(118,17.5),(121,22),(125,24.8),(131,24.8),(138,26.6),(145,29),(152,31),(159,35),(162.5,41),(161,47),(164,54),(165.6,62),(165,70),(164.6,77),(162.5,83),(160.3,88),(160,93),(157,100),(151,107),(146,112),(143.5,115),(149,122),(154,125.5),(160,123),(170,123),(185,126.3),(200,130.5),(210,140),(217,148),(221,155),(227,167),(233,183),(238,200),(240.3,213),(243.5,216),(247,221),(252,231),(252.6,235),(249,238),(243,241),(236,246),(235,250),(238,262),(244,280),(249,292),(251.5,305),(253,330),(256,350),(257,362),(260,371),(260.6,376),(258,381),(259,392),(261,405),(264,420),(264.6,430),(263,442),(261,453),(257,459.6),(250,461.5),(244,460.6),(238,457),(231,457),(225,462),(222,462),(226,467),(228,475),(229,486),(230.6,495),(231,505),(231.3,520),(231,531),(233,540),(237.5,552),(240.6,562),(242.6,572),(244,585),(245.4,625),(246,660),(173,660),(169.6,625),(163.5,590),(161.5,575),(160.5,560),(156.5,545),(152.5,532),(147,518),(142.5,508),(139.5,498),(137,490),(134.5,484.5),(133,492),(132,505),(130.4,520),(129.4,540),(130,560),(129.6,575),(128.6,590),(126.6,625),(124.6,660),(51.6,660),(49,625),(46.5,595),(44.5,580),(43.5,560),(41.5,543),(38.5,520),(36.5,500),(36,487),(38,481),(33.5,474),(30,463),(27,452),(25.6,438),(25,424),(22,408),(19,392),(16.6,375),(16,355),(16.6,338),(17.6,320),(20,305),(26,297),(29.6,289),(29.4,282),(25.5,266),(20.5,250),(17.6,235),(18.6,215),(20.5,198),(25.5,180),(31,170),(41,158.6),(53,151.8),(66,149),(76,147.6),(82.5,143.6),(83,140.6),(79.4,137),(78.3,130),(76.8,123),(73.3,116),(69.8,107),(66.4,98),(67.3,88),(69.8,78),(70.4,70),(73.4,62),(77.3,54)]
HO=[[(50.4,290),(54,300),(59.4,309.6),(60,316),(55,325),(49.6,334),(46.3,340),(46.8,325),(48,310),(49.2,297)],[(213,299),(216.6,312),(220,326),(224,343),(229,358),(232,370),(233.6,380),(232,392),(229,403),(225.8,409.5),(225.4,396),(220.8,380),(213.6,364),(207.6,350),(204.6,337),(202.8,322),(206,311),(210,302.6)]]
g=np.zeros((H*S,W*S));g0=cv2.resize(np.array(a),(W*S,H0*S),interpolation=cv2.INTER_LANCZOS4).astype(float)/255;g[:H0*S]=g0
body=mask([B],HO);body[605*S:]=0
# ---- lower legs: painted by an image model to follow on from the photo (gorton-legs.png); nothing above the knee is touched
z=1.35;X0,Y0=-49,325;gen=np.array(Image.open('gorton-legs.png').convert('L')).astype('float32')/255
bgv=cv2.medianBlur((np.tile(np.median(np.concatenate([gen[:,:60],gen[:,-40:]],1),1)[:,None],(1,512))*255).astype('uint8'),5).astype('float32')/255
d_=np.abs(cv2.GaussianBlur(gen,(0,0),.7)-bgv)
big=lambda q,it=cv2.INTER_CUBIC:cv2.warpAffine(q.astype('float32'),np.float32([[S/z,0,X0*S],[0,S/z,Y0*S]]),(W*S,H*S),flags=it,borderMode=cv2.BORDER_REPLICATE)
yy=np.mgrid[0:H*S,0:W*S][0]/S
D=big(d_);m=((D>.13)&(yy>590)).astype('uint8');n,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=8);m=np.isin(l,[k for k in range(1,n) if st[k,4]>40000])
m=nd.binary_fill_holes(m);m=nd.binary_opening(m,iterations=6);am=cv2.GaussianBlur(m.astype(float),(0,0),4);am=np.clip((am-.42)/.2,0,1)
G=big(gen,cv2.INTER_LANCZOS4);rng=np.random.default_rng(3);G=G+cv2.GaussianBlur(rng.normal(0,1,G.shape),(0,0),3)*.05*np.clip(G*3,.3,1)   # the photo's film grain
w=np.clip((yy-598)/6,0,1);full=np.clip(g*(1-w)+G*w,0,1);body2=mask([B],HO);body2=np.clip((body2-.35)/.3,0,1);A=body2*(1-w)+am*w
print('row check',[round(float(np.where(A[int(r*S)]>.5)[0].min()/S),1) for r in (590,597,603,610)],[round(float(np.where(A[int(r*S)]>.5)[0].max()/S),1) for r in (590,597,603,610)],'sole',np.where(A.max(1)>.5)[0].max()/S)
u=np.dstack([full]*3)
u=defringe(u,A,6);u=np.clip((u-.06)*1.2,0,1);u=np.where(u>.64,.64+(u-.64)*.8,u)
f=dots(u,9.5,.12,False);o=Image.fromarray((np.dstack([np.clip(f,0,1),A])*255).astype('uint8'));o=o.crop((8*S,10*S,280*S,884*S));o.save('gorton-fig4.png');print(o.size)
W2=Image.new('RGB',o.size,(80,180,220));W2.paste(o,(0,0),o);q=W2.resize((int(o.width*1500/o.height),1500),1);C=Image.new('RGB',(q.width+900,1500));C.paste(q,(0,0));C.paste(W2.crop((0,0,1056,1056)).resize((900,900),1),(q.width,0));C.save('z1.png')
