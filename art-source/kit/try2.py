from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_page(viewport={'width':900,'height':900},device_scale_factor=2)
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(1500);fr=[]
 r=g.query_selector('#card').bounding_box();X=lambda a:r['x']+r['width']*a;Y=lambda a:r['y']+r['height']*a
 clip={'x':r['x']-70,'y':r['y']-20,'width':r['width']+140,'height':r['height']+70}
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot(clip=clip))).convert('RGB').resize((600,int(600*clip['height']/clip['width'])),1))
 g.mouse.move(X(.2),Y(.85));g.wait_for_timeout(900);s();g.mouse.move(X(.62),Y(.62));g.wait_for_timeout(900);s()
 g.mouse.move(X(.9),Y(.5));g.mouse.down();g.mouse.move(X(.62),Y(.5),steps=10);g.wait_for_timeout(500);s();g.mouse.move(X(.45),Y(.5),steps=8);g.wait_for_timeout(500);s();g.mouse.up();g.wait_for_timeout(1500);g.mouse.move(X(.74),Y(.7));g.wait_for_timeout(900);s()
 c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True);q=c.new_page();q.on('pageerror',lambda e:er.append(str(e)));q.goto('http://127.0.0.1:4931/');q.wait_for_timeout(1500);k=q.query_selector('#card').bounding_box();q.touchscreen.tap(k['x']+k['width']*.6,k['y']+200);q.wait_for_timeout(1400);ph=Image.open(io.BytesIO(q.screenshot())).convert('RGB').resize((390,844));print(er,k,q.evaluate('[document.documentElement.scrollHeight,document.documentElement.scrollWidth]'),q.get_attribute('#card','aria-label'))
h=fr[0].height;W=Image.new('RGB',(1800,h*2+10))
for i,f in enumerate(fr):W.paste(f,(i%3*600,i//3*(h+10)))
W.paste(ph.resize((int(390*h/844),h)),(1250,h+10));W.save('/tmp/dual/z1.png')
