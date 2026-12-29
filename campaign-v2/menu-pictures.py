"""Retakes the pictures on the menu's desk: the shop on its phone or laptop, and the build screen printed on page 3.
Serve the repo root, then: python3 menu-pictures.py 4917"""
import io,json,sys
from PIL import Image,ImageOps
from playwright.sync_api import sync_playwright
port=sys.argv[1] if len(sys.argv)>1 else '4917';O='../assets/menu/'
save=json.dumps({'dust':0,'dustCredited':1,'opened':0,'bonusPacks':0,'owned':{}})
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for n,W,H,d in (('p',390,780,2),('w',1440,810,1.5)):
  for name,button in (('shop','Shop'),('build','Play')):
   p=b.new_page(viewport={'width':W,'height':H},device_scale_factor=d,reduced_motion='reduce')
   p.goto(f'http://127.0.0.1:{port}/campaign-build/?effects=1');p.evaluate('v=>localStorage.setItem("es2028_campaign_cards_v1",v)',save);p.reload();p.wait_for_timeout(1200)
   p.get_by_role('button',name=button,exact=True).click();p.wait_for_timeout(3500)
   m=Image.open(io.BytesIO((p.locator('.shopScreen:not(.dkScreen)') if name=='shop' else p).screenshot())).convert('RGB');m.save(O+f'{name}-{n}.webp',quality=80,method=6);p.close()
   if name=='build':
    g=ImageOps.autocontrast(m.convert('L'),cutoff=1);w2=760 if n=='p' else 1300;g=g.resize((w2,round(g.height*w2/g.width)),Image.LANCZOS)
    ImageOps.colorize(g,(26,26,26),(236,235,231),mid=(131,130,128)).save(O+f'build-{n}-print.webp',quality=70,method=6)
 b.close()
