import re,io,base64
exec(open('gough.py').read().replace("__name__=='__main__'",'False'));c=G
from PIL import Image
import numpy as np
from playwright.sync_api import sync_playwright
OUT='/home/claude/drafts/spills/';import os;os.makedirs(OUT,exist_ok=True)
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
name={**{'f'+k:f'gough{k}-front' for k in '123'},**{'b'+k:f'gough{k}-back' for k in '123'}};masks={}
for k,n in name.items():
 im=shots['base',k].resize((1000,1400),1);im.save(OUT+n+'.webp',quality=90,method=6);print(n,shots['base',k].size,os.path.getsize(OUT+n+'.webp')//1024)
 for m in 'gwi':
  a=np.array(shots[m+'1',k].convert('RGB')).astype(float).max(2)-np.array(shots[m+'0',k].convert('RGB')).astype(float).max(2);a=np.clip(a*1.15-8,0,255)
  if a.max()<30:continue
  q=Image.fromarray(a.astype('uint8')).resize((800,1120),1);w=Image.new('RGBA',q.size,(255,255,255,0));w.putalpha(q);f=io.BytesIO();w.save(f,'WEBP',quality=70,method=6,exact=False);masks[n+'-'+{'g':'gold','w':'wax','i':'ink'}[m]]='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode();print('  ',m,len(f.getvalue())//1024)
import json;old=json.load(open(OUT+'../masks.json'));old.update(masks);json.dump(old,open(OUT+'../masks.json','w'))

with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':600,'height':900},device_scale_factor=3)
 open('ly.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{padding:0;display:block}</style>'+''.join(letter(k) for k in '123'));g.goto('file:///tmp/dual/ly.html');g.wait_for_timeout(700)
 for k in '123':Image.open(io.BytesIO(g.query_selector('#l'+k).screenshot())).convert('RGB').resize((920,565),1).save(OUT+f'letter{k}.webp',quality=86,method=6)
print(WX/400,WY/560,WW/400,WH/560,WW,WH)
