from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);c=b.new_context(viewport={'width':396,'height':754},device_scale_factor=3);g=c.new_page()
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>399 and er.append(r.url));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(2000);fr=[]
 r=g.query_selector('#card').bounding_box();cx=r['x']+r['width']/2;cy=r['y']+r['height']/2
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((475,905),1))
 s()
 def spin(px):
  g.mouse.move(cx,cy);g.mouse.down();g.mouse.move(cx+px,cy,steps=10);g.wait_for_timeout(600);s();g.mouse.move(cx,cy,steps=10);g.mouse.up();g.wait_for_timeout(900)
 spin(-60);spin(95);spin(130);g.keyboard.press('ArrowRight');g.wait_for_timeout(1300);spin(158);print(er,g.evaluate("[document.documentElement.scrollHeight,innerHeight,document.querySelectorAll('.wall').length]"))
W=Image.new('RGB',(475*5,905))
for i,f in enumerate(fr):W.paste(f,(i*475,0))
W.save('/tmp/dual/z1.png')
