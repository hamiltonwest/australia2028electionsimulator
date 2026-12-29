from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_context(viewport={'width':390,'height':700},device_scale_factor=2).new_page()
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>399 and er.append(r.url));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(1500);fr=[]
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
 pk=g.query_selector_all('#pick button')
 for i in (9,8,6):
  pk[i].click();g.wait_for_timeout(1400)
  if len(fr)==1:g.focus('#card');g.keyboard.press('Enter');g.wait_for_timeout(1500)
  if len(fr)==2:
   r=g.query_selector('#card').bounding_box();x=r['x']+r['width']/2;y=r['y']+300;g.mouse.move(x,y);g.mouse.down();g.mouse.move(x-85,y,steps=9);g.wait_for_timeout(600)
  s()
 print(er,g.evaluate("[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth]"))
W=Image.new('RGB',(780*3,1400));[W.paste(f,(i*780,0)) for i,f in enumerate(fr)];W.save('/tmp/dual/z1.png')
