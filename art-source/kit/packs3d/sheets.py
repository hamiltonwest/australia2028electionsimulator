import re,os,json,glob
from PIL import Image
O='out/';s=open(O+'data.js').read()
get=lambda n:json.loads(re.search(r'export const '+n+r'=(\[.*?\])\n(?=\n|//|export|$)',s+'\n',re.S)[1])
cand,lead,leg=get('candidates'),get('leaders'),get('legends');L='/home/claude/australia2028electionsimulator/assets/legends/'
def lp(k):
 for f in(k+'-front',k+'-flat',k+'0-flat'):
  if os.path.exists(L+f+'.webp'):return L+f+'.webp'
for f in glob.glob(O+'k/*'):os.remove(f)
def sheets(rows,name,path):
 out=[]
 for j in range(0,len(rows),4):
  g=rows[j:j+4];r=-(-len(g)//2);z=Image.new('RGBA',(2040 if len(g)>1 else 1020,1428*r))
  for i,x in enumerate(g):z.paste(Image.open(path(x)).convert('RGBA').resize((1020,1428),Image.LANCZOS),(i%2*1020,i//2*1428));out.append([*x[:-2],f'{name}{j//4}',i])
  z.save(O+f'k/{name}{j//4}.webp',quality=84,method=5)
 return out
C=[]
for st in 'VIC NSW QLD WA SA TAS ACT NT'.split():C+=sheets([c for c in cand if c[2]==st],f'c-{st}-',lambda x:f'hc/{x[0]}.webp')
D=[]
for t in('every','fifth','rare'):D+=sheets([l for l in lead if l[3]==t],t+'-',lambda x:f'hs/{x[0]}.webp')
V=sheets(leg,'legends-',lambda x:lp(x[0]))
f=lambda a:json.dumps(a,ensure_ascii=False,separators=(',',':')).replace('],[','],\n[')
open(O+'data.js','w').write('// The cards this draft can deal. The last two values are the picture sheet and the place on it.\n// id, name, state, border, seat\nexport const candidates='+f(C)+'\n// code, name, series, tier, state\nexport const leaders='+f(D)+'\n// key, name, kind, print run\nexport const legends='+f(V)+'\n')
n=sorted(glob.glob(O+'k/*'));print(len(n),sum(map(os.path.getsize,n))//1024,'KB');print(' '.join(os.path.basename(x) for x in n))
a=Image.open(O+'k/legends-0.webp').convert('RGB').resize((510,714));z=Image.new('RGB',(1020,714));z.paste(a,(0,0));z.paste(Image.open(O+'k/legends-1.webp').convert('RGB').resize((510,714)),(510,0));z.save('/tmp/try/l0.png')
