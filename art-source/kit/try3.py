from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_page(viewport={'width':900,'height':900},device_scale_factor=2)
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>399 and er.append(r.url));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(1600);fr=[]
 r=g.query_selector('#card').bounding_box();X=lambda a:r['x']+r['width']*a;Y=lambda a:r['y']+r['height']*a
 clip={'x':r['x']-60,'y':r['y']-20,'width':r['width']+120,'height':r['height']+50}
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot(clip=clip))).convert('RGB').resize((500,int(500*clip['height']/clip['width'])),1))
 g.mouse.move(X(.05),Y(.9));g.wait_for_timeout(900);s();g.mouse.move(X(.95),Y(.1));g.wait_for_timeout(900);s()
 g.keyboard.press('ArrowRight');g.wait_for_timeout(1200);g.mouse.move(X(.5),Y(.5));g.mouse.down();g.mouse.move(X(.3),Y(.5),steps=8);g.wait_for_timeout(500);s();g.mouse.up();g.wait_for_timeout(900);g.mouse.click(X(.7),Y(.7));g.wait_for_timeout(1500);s()
 c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True);q=c.new_page();q.goto('http://127.0.0.1:4931/');q.wait_for_timeout(1500);ph=Image.open(io.BytesIO(q.screenshot())).convert('RGB').resize((390,844));print(er,q.evaluate('[document.documentElement.scrollHeight,document.documentElement.scrollWidth]'))
h=fr[0].height;W=Image.new('RGB',(1900,h*2+10))
for i,f in enumerate(fr):W.paste(f,(i%2*510,i//2*(h+10)))
W.paste(ph.resize((610,1320),1),(1060,0));W.save('/tmp/dual/z1.png')
