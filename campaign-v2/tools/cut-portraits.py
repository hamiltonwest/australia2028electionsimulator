"""Cut member portraits out for how-to-vote cards.

pip install onnxruntime numpy pillow, download the RMBG-1.4 ONNX model (briaai/RMBG-1.4 on Hugging Face, check its licence), then
from campaign-v2: python3 tools/cut-portraits.py model.onnx first-last [first-last ...]
Reads assets/img/members/<name>.jpg and writes assets/img/htv-cut/<name>.webp. git add the results, run map-tools/htv-cuts.py, and look at every one.
"""
import numpy as np,onnxruntime as ort,sys
from PIL import Image
R=str(__import__('pathlib').Path(__file__).resolve().parents[2]/'assets/img')+'/'
s=ort.InferenceSession(sys.argv[1]);inp=s.get_inputs()[0]
for n in sys.argv[2:]:
    im=Image.open(R+f'members/{n}.jpg').convert('RGB');W,H=im.size
    x=np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32)/255-.5
    a=s.run(None,{inp.name:x.transpose(2,0,1)[None]})[0][0,0];a=(a-a.min())/(a.max()-a.min())
    a=np.asarray(Image.fromarray((a*255).astype('uint8')).resize((W,H),Image.LANCZOS),np.float32)/255
    a=np.clip((a-.06)/.88,0,1);p=np.asarray(im,np.float32)
    # take the studio background out of the soft edge
    bg=np.median(np.concatenate([p[:12].reshape(-1,3),p[:60,:8].reshape(-1,3),p[:60,-8:].reshape(-1,3)]),0)
    e=(a>.02)&(a<.98);f=p.copy();f[e]=np.clip((p[e]-(1-a[e])[:,None]*bg)/np.maximum(a[e],.25)[:,None],0,255)
    Image.fromarray(np.dstack([f,a*255]).astype('uint8'),'RGBA').save(R+f'htv-cut/{n}.webp',quality=90,method=6)
