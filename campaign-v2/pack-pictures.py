"""Redraws the shop's pack pictures from the 3D packs. Needs the repo root served: python3 pack-pictures.py 4917"""
import base64,io,sys
from PIL import Image
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 p=b.new_page();p.goto('http://127.0.0.1:'+sys.argv[1]+'/assets/packs/open/shot.html');p.wait_for_function('!!window.take',timeout=60000)
 for k in 'VIC NSW QLD WA SA TAS ACT NT'.split():
  im=Image.open(io.BytesIO(base64.b64decode(p.evaluate('k=>take(k)',k).split(',')[1])));im=im.crop(im.getbbox());im=im.resize((560,round(im.height*560/im.width)),Image.LANCZOS);im.save(f'../assets/img/packs/{k.lower()}.webp',quality=86,method=6);print(k,im.size)
 b.close()
