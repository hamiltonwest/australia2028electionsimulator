import subprocess,json
from PIL import Image,ImageOps
R='/home/claude/australia2028electionsimulator/'
js=subprocess.run(['node','--experimental-strip-types','--no-warnings','--input-type=module','-e',"import * as s from './officeScene.ts';console.log('window.SCENE='+JSON.stringify({defs:s.defs,desk:s.desk,right:s.right,glow:s.glow,lamp:s.lamp,mug:s.mug}))"],cwd=R+'campaign-v2',capture_output=True,text=True,check=True).stdout
open('scene.js','w').write('// The existing campaign office drawings, reused as they are.\n'+js)
us='emma-comer milton-dick sen-anthony-chisholm sen-corinne-mulholland shayne-neumann meryl-swanson dan-repacholi alison-byrnes sam-rae rob-mitchell matt-burnell sen-raff-ciccone cassandra-fernando sally-sitou'.split()
q='ed-husic anika-wells jason-clare clare-oneil tony-burke sen-katy-gallagher ali-france madonna-jarrett renee-coffey matt-keogh kristy-mcbain andrew-charlton jerome-laxale rebecca-white josh-burns tania-lawrence'.split()
al='sen-penny-wong mark-butler sen-don-farrell tanya-plibersek catherine-king pat-conroy anne-aly andrew-giles sharon-claydon julian-hill ged-kearney susan-templeman sen-tim-ayres julie-collins'.split()
all_=us+q+al;W,H=150,200;s=Image.new('RGB',(12*W,-(-len(all_)//12)*H))
# The whole official portrait, at its own 3 by 4 shape.
for i,n in enumerate(all_):
    im=Image.open(R+f'assets/img/members/{n}.jpg').convert('RGB')
    if n=='x':pass
    w,h=im.size;t=min(h,w*4/3);im=im.crop((0,0,w,int(t)));s.paste(im.resize((W,H),Image.LANCZOS),(i%12*W,i//12*H))
s.save('img/faces.webp',quality=86,method=6)
nm=lambda n:' '.join({'oneil':'O’Neil','mcbain':'McBain'}.get(p,p.title()) for p in n.replace('sen-','').split('-'))
open('faces.js','w').write('window.FACES='+json.dumps([{'id':n.replace('sen-',''),'name':nm(n),'side':0 if n in us else 1 if n in q else 2} for n in all_],ensure_ascii=False)+'\n')
