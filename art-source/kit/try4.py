from playwright.sync_api import sync_playwright
from PIL import Image
import io,sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_page(viewport={'width':900,'height':940},device_scale_factor=2)
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>399 and er.append(r.url));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(1700);fr=[]
 r=g.query_selector('#card').bounding_box();X=lambda a:r['x']+r['width']*a;Y=lambda a:r['y']+r['height']*a
 clip={'x':r['x']-60,'y':r['y']-30,'width':r['width']+120,'height':r['height']+60}
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot(clip=clip))).convert('RGB').resize((520,int(520*clip['height']/clip['width'])),1))
 g.mouse.move(X(.05),Y(.9));g.wait_for_timeout(900);s()
 g.mouse.move(X(.5),Y(.5));g.mouse.down();g.mouse.move(X(.26),Y(.5),steps=8);g.wait_for_timeout(500);s();g.mouse.move(X(.78),Y(.5),steps=8);g.wait_for_timeout(500);s();g.mouse.move(X(.5),Y(.5),steps=8);g.mouse.up()
 g.keyboard.press('ArrowRight');g.wait_for_timeout(1300);g.click('#deal');g.wait_for_timeout(1300);g.mouse.move(X(.2),Y(.5));g.mouse.down();g.mouse.move(X(.44),Y(.5),steps=8);g.wait_for_timeout(500);s();g.mouse.up();g.wait_for_timeout(700)
 g.keyboard.press('ArrowRight');g.wait_for_timeout(1300);g.mouse.move(X(.5),Y(.5));g.mouse.down();g.mouse.move(X(.3),Y(.5),steps=8);g.wait_for_timeout(500);s();g.mouse.up();g.wait_for_timeout(900);g.mouse.click(X(.6),Y(.6));g.wait_for_timeout(1500);s()
 c=b.new_context(viewport={'width':396,'height':750},device_scale_factor=2,has_touch=True,is_mobile=True);q=c.new_page();q.goto('http://127.0.0.1:4931/');q.wait_for_timeout(1700);ph=Image.open(io.BytesIO(q.screenshot())).convert('RGB');print(er,q.evaluate('[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth]'))
h=fr[0].height;W=Image.new('RGB',(1580+660,h*2+10))
for i,f in enumerate(fr):W.paste(f,(i%3*527,i//3*(h+10)))
W.paste(ph.resize((int(396*1240/750),1240),1),(1585,0));W.resize((W.width*3//4,W.height*3//4),1).save('/tmp/dual/z1.png')
