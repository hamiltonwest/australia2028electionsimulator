import re,io,base64
s=open('textured.py').read();exec(s[:s.index("import sys\n")])
from PIL import Image
import numpy as np
from playwright.sync_api import sync_playwright
OUT='/home/claude/drafts/spills/';import os;os.makedirs(OUT,exist_ok=True)
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}/index.css">' for x in ('yeseva-one','marcellus'))
CSS+="<style>.card{font-family:'Yeseva One'}</style>"
import re
def refont(h,front):
 def f(m):
  z=float(m[2]);return f"font:{m[1] or ''}{z*(.94 if front else 1.04):.4g}px{m[3]}"+("'Yeseva One'" if front else "'Marcellus'")
 h,n=re.subn(r"font:((?:\d+ )?)([\d.]+)px([^;'\"]*)'Source Sans 3'",f,h);r=h.count('Source Sans')
 h=re.sub(r'font-size:([\d.]+)px;font-weight:[67]00',lambda m:f'font-size:{float(m[1])*.95:.4g}px;font-weight:400',h)
 if front:h=h.replace("font-weight:600","font-weight:400").replace("font-weight:700","font-weight:400")
 print('swapped',n,'left',r);return h
c={k:refont(v,k.isupper()) for k,v in c.items()}
for k in c:
 if k.islower():
  i=c[k].index('<div class="REC"');j=c[k].index('>',i);t=c[k][i:j];assert 'rotate(' in t,t
  c[k]=c[k][:i]+re.sub(r'rotate\([^)]*\)','rotate(0deg)',t)+c[k][j:]
print(re.findall(r'font-size:[\d.]+px;font-weight:400',c['RR']))
c['RR']=re.sub(r'font-size:([\d.]+)px;font-weight:400',lambda m:f'font-size:{float(m[1])*.93:.4g}px;font-weight:400',c['RR'])
base='<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>html,body{background:transparent!important}body{padding:0;width:1300px;gap:20px}.card{box-shadow:none!important}.gloss{display:none}</style>'+''.join(f'<div id="{k}">{v}</div>' for k,v in c.items())
gold='#b98d3c #f8e6ad #c79a45 #fbeebf #b0832f #6f490a #b98a30 #7a500d #c99c43 #6b4508 #8a6420 #e9cb7c #b48a3a #f6e3a6 #a67a2c #e2c06a #c9a04c #d9b45f'.split()
waxc='#b01424 #174ba8 #b2182a #164a9f'.split()
swap=lambda h,L,to:re.sub('|'.join(L),to,h)
pages={'base':base,'g0':swap(base,gold,'#000000'),'g1':swap(base,gold,'#ffffff'),'w0':swap(base,waxc,'#000000'),'w1':swap(base,waxc,'#ffffff'),'i0':swap(base,[INK],'#000000'),'i1':swap(base,[INK],'#ffffff')}
shots={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':1300,'height':1200},device_scale_factor=3)
 for n,h in pages.items():
  open('ly.html','w').write(h);g.goto('file:///tmp/dual/ly.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(700)
  for k in c:shots[n,k]=Image.open(io.BytesIO(g.query_selector(f'#{k} .card').screenshot(omit_background=True))).convert('RGBA')
name={'HH':'hawke-front','hh':'hawke-back','RR':'rudd-front','rr':'rudd-back','LL':'abbott-front','ll':'abbott-back'};masks={}
for k,n in name.items():
 im=shots['base',k].resize((1000,1400),1);im.save(OUT+n+'.webp',quality=90,method=6);print(n,shots['base',k].size,os.path.getsize(OUT+n+'.webp')//1024)
 for m in 'gwi':
  a=np.array(shots[m+'1',k].convert('RGB')).astype(float).max(2)-np.array(shots[m+'0',k].convert('RGB')).astype(float).max(2);a=np.clip(a*1.15-8,0,255)
  if a.max()<30:continue
  q=Image.fromarray(a.astype('uint8')).resize((800,1120),1);w=Image.new('RGBA',q.size,(255,255,255,0));w.putalpha(q);f=io.BytesIO();w.save(f,'WEBP',quality=70,method=6,exact=False);masks[n+'-'+{'g':'gold','w':'wax','i':'ink'}[m]]='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode();print('  ',m,len(f.getvalue())//1024)
import json;old=json.load(open(OUT+'../masks.json'));old.update(masks);json.dump(old,open(OUT+'../masks.json','w'))
Z=Image.new('RGB',(1800,840),(0,60,0));x=0
for k in ('HH','hh','LL'):
 for m in 'gw':
  a=np.array(shots[m+'1',k].convert('RGB')).astype(float).max(2)-np.array(shots[m+'0',k].convert('RGB')).astype(float).max(2);Z.paste(Image.fromarray(np.clip(a,0,255).astype('uint8')).resize((300,420)),(x,0 if m=='g' else 420))
 Z.paste(shots['base',k].resize((300,420)),(x+300,0));x+=600
Z.save('z1.png')
