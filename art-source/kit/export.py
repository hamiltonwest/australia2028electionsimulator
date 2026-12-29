import os,re,io
from PIL import Image
from playwright.sync_api import sync_playwright
OUT='/home/claude/australia2028electionsimulator/assets/series/';os.makedirs(OUT,exist_ok=True)
J=[('pe.html','.cc',[('pe',i,s) for s in('','-back') for i in range(1,5)]),('gwf.html','.cc',[('gw',i,'') for i in range(1,13)]),('gwb.html','.cc',[('gw',i,'-back') for i in range(1,13)]),('cb.html','.cc',[('cb',i,s) for s in('','-back') for i in range(1,7)]),
('stf.html','.cc',[('sh',i,'') for i in range(1,18)]),('stb.html','.cc',[('sh',i,'-back') for i in range(1,18)]),('red.html','.cc',[('uh',i,s) for s in('','-back') for i in range(1,10)]),('gcf.html','.cc',[('lh',i,'') for i in range(1,22)]),('gcb.html','.cc',[('lh',i,'-back') for i in range(1,22)]),
('cabf.html','.cc',[('cc',i,'') for i in range(1,13)]),('cabb.html','.cc',[('cc',i,'-back') for i in range(1,13)]),('c2f.html','.cc',[('cn',i,'') for i in range(1,5)]),('c2b.html','.cc',[('cn',i,'-back') for i in range(1,5)]),('c2x.html','.cc',[('cn',1,'-alt'),('cn',1,'-alt-back')]),
('acting-x.html','.dc',[('ap',i,'') for i in range(1,7)]),('acting-b-x.html','.dc',[('ap',i,'-back') for i in range(1,7)]),('vs.html','.card',[('db',1,''),('db',1,'-back')])]
n=0;tot=0
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files'])
 for f,sel,names in J:
  g=b.new_page(viewport={'width':1900,'height':1200},device_scale_factor=1.7);g.goto('file:///tmp/dual/'+f);g.evaluate('document.fonts.ready');g.wait_for_timeout(700)
  g.add_style_tag(content='html,body{background:transparent!important}.stmp{display:none!important}.cc,.card,.dc{filter:none!important;box-shadow:none!important}')
  E=g.query_selector_all(sel);assert len(E)==len(names),(f,len(E),len(names))
  for e,(c,i,s) in zip(E,names):
   im=Image.open(io.BytesIO(e.screenshot(omit_background=True))).convert('RGBA');q=OUT+f'{c}-{i:02d}{s}.webp';im.save(q,quality=80,method=6,alpha_quality=80);n+=1;tot+=os.path.getsize(q)
  g.close()
print(n,round(tot/1e6,1),'MB')
