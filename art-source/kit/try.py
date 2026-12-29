from playwright.sync_api import sync_playwright
from PIL import Image
import io
fr=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_page(viewport={'width':900,'height':860},device_scale_factor=1)
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(1500)
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot())))
 r=g.query_selector('#card').bounding_box();X=lambda a:r['x']+r['width']*a;Y=lambda a:r['y']+r['height']*a
 s();g.mouse.move(X(.15),Y(.75));g.wait_for_timeout(900);s();g.mouse.move(X(.9),Y(.2));g.wait_for_timeout(900);s()
 g.mouse.down();g.mouse.move(X(.75),Y(.3),steps=4);g.mouse.move(X(.1),Y(.3),steps=12);g.wait_for_timeout(400);s();g.mouse.move(X(.0),Y(.3));g.mouse.up();g.wait_for_timeout(1500);g.mouse.move(X(.7),Y(.72));g.wait_for_timeout(800);s()
 g.keyboard.press('ArrowRight');g.keyboard.press('ArrowRight');g.wait_for_timeout(1500);s();print(er,g.evaluate('document.documentElement.scrollHeight'))
W=Image.new('RGB',(1800,1160))
for i,f in enumerate(fr):W.paste(f.convert('RGB').resize((600,573)),(i%3*600,i//3*580))
W.save('/tmp/dual/z1.png')
