"""Cut-out portraits for the phone calls, and the wallet prints on the whiteboard. Needs a background-removal model (ISNet, onnx)."""
import json,os,sys,numpy as np,onnxruntime as ort
from PIL import Image
R='/home/claude/australia2028electionsimulator/assets/img/';O=R+'spill/';F=json.load(open('faces.json'));os.makedirs(O+'cut',exist_ok=True)
so=ort.SessionOptions();so.intra_op_num_threads=2
s=ort.InferenceSession(sys.argv[1] if len(sys.argv)>1 else '/tmp/cut/m.onnx',so);inp=s.get_inputs()[0]
HAVE=R+'htv-cut/'
def cut(im):
    im=im.convert('RGB')
    W,H=im.size;x=np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32)/255-.5
    a=s.run(None,{inp.name:x.transpose(2,0,1)[None]})[0][0,0];a=(a-a.min())/(a.max()-a.min())
    a=np.asarray(Image.fromarray((a*255).astype('uint8')).resize(im.size,Image.LANCZOS),np.float32)/255;a=np.clip((a-.08)/.86,0,1)
    o=Image.fromarray(np.dstack([np.asarray(im),(a*255).astype('uint8')]),'RGBA');b=o.getchannel('A').point(lambda v:255*(v>30)).getbbox();return o.crop((b[0],b[1],b[2],o.height))
every=sorted(set(F['ALP']+F['LIB']));ours=[]
# Most people already have a cut-out for the how-to-vote cards. Only the rest are made here, from the same official photos.
for f in every:
    if os.path.exists(HAVE+f+'.webp') or not os.path.exists(R+'members/'+f+'.jpg'):continue
    ours.append(f);p=O+'cut/'+f+'.webp'
    if not os.path.exists(p):cut(Image.open(R+'members/'+f+'.jpg')).save(p,quality=84,method=6)
# The prints: whole official portraits, 3 by 4, 14 to a row.
W,H=126,168;index={}
for c,l in F.items():
    l=[f for f in l if os.path.exists(R+'members/'+f+'.jpg')];sheet=Image.new('RGB',(14*W,-(-len(l)//14)*H))
    for i,f in enumerate(l):
        im=Image.open(R+'members/'+f+'.jpg').convert('RGB');w,h=im.size;t=min(h,int(w*4/3));im=im.crop((0,0,w,t));sheet.paste(im.resize((W,H),Image.LANCZOS),(i%14*W,i//14*H))
    sheet.save(O+f'faces-{c.lower()}.webp',quality=80,method=6);index[c]=l
json.dump({'faces':index,'ours':ours},open('/home/claude/australia2028electionsimulator/campaign-v2/spill/portraits.json','w'))
