exec(open('classic.py').read().split("if __name__")[0])
import io
from PIL import Image
from playwright.sync_api import sync_playwright
OUT='/home/claude/drafts/spills/'
flat='<style>.c{border-radius:0!important;box-shadow:none!important}.sheet{background:none!important}</style>'
open('p09.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+SVG+flat+'<div class="sheet" id="s">'+a1('cu')+a1('ch')+'<p></p>'+a2('cu')+a2('ch')+'</div>')
open('p52.html','w').write(open('era5.html').read()+flat)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':1340,'height':1250},device_scale_factor=3)
 for f,n in (('p09.html',('curtin-front','chifley-front','curtin-back','chifley-back')),('p52.html',('menzies-front','mcewen-front','menzies-back','mcewen-back'))):
  g.goto('file:///tmp/dual/'+f);g.evaluate('document.fonts.ready');g.wait_for_timeout(900);e=g.query_selector_all('.sheet>.c');assert len(e)==4
  for k,x in zip(n,e):
   if k:im=Image.open(io.BytesIO(x.screenshot())).convert('RGB');im.save('/tmp/dual/pcl-'+k+'.png');im.resize((1000,1400),1).save(OUT+k+'.webp',quality=88,method=6)
