from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_context(viewport={'width':396,'height':754},device_scale_factor=2).new_page()
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>399 and er.append(r.url));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(1500);fr=[]
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
 g.query_selector_all('#pick button')[-2].click();g.wait_for_timeout(1600);s()
 r=g.query_selector('#card').bounding_box();x=r['x']+r['width']/2;y=r['y']+250
 for d in(-50,60):
  g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+d,y,steps=9);g.wait_for_timeout(500);s();g.mouse.move(x,y,steps=9);g.mouse.up();g.wait_for_timeout(900)
 g.focus('#card');n=0
 g.keyboard.press('Enter');g.wait_for_timeout(1800);s();print(er,g.get_attribute('#card','aria-label'),g.evaluate("[document.documentElement.scrollHeight,innerHeight]"))
W=Image.new('RGB',(792*4,1508));[W.paste(f,(i*792,0)) for i,f in enumerate(fr)];W.save('/tmp/dual/z1.png')
