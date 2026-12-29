from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_context(viewport={'width':396,'height':754},device_scale_factor=2).new_page()
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>399 and er.append(r.url));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(1500);fr=[]
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
 g.query_selector_all('#pick button')[1].click();g.wait_for_timeout(1500);s()
 r=g.query_selector('#card').bounding_box();x=r['x']+r['width']/2;y=r['y']+250
 for d in(-90,150):
  g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+d,y,steps=9);g.wait_for_timeout(600);s();g.mouse.move(x,y,steps=9);g.mouse.up();g.wait_for_timeout(900)
 nx=[q for q in g.query_selector_all('button') if q.inner_text().strip()=='›'][0]
 bad=set();nm=set()
 for _ in range(75):
  nx.click(force=True);t=g.inner_text('#pname') or g.evaluate("document.getElementById('pname').textContent");nm.add(t)
  if g.evaluate("(()=>{const e=document.getElementById('pname'),r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width/ (document.getElementById('card').clientWidth/400)>292})()"):bad.add(t)
 while '“No' not in g.evaluate("document.getElementById('pname').textContent"):nx.click(force=True)
 g.wait_for_timeout(300);s();g.focus('#card');g.keyboard.press('Enter');g.wait_for_timeout(1800);s()
 g.query_selector_all('#pick button')[0].click();g.wait_for_timeout(1200);print(er,sorted(nm),bad,g.inner_text('#say'),g.evaluate("[document.documentElement.scrollHeight,innerHeight]"))
W=Image.new('RGB',(792*5,1508));[W.paste(f,(i*792,0)) for i,f in enumerate(fr)];W.resize((2376,905),1).save('/tmp/dual/z1.png')
