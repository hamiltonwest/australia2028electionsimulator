from playwright.sync_api import sync_playwright
from PIL import Image
import io
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);g=b.new_context(viewport={'width':396,'height':754},device_scale_factor=3).new_page()
 er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>399 and er.append(r.url));g.goto('http://127.0.0.1:4931/');g.wait_for_timeout(2000);fr=[]
 s=lambda:fr.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((594,1131),1))
 s();g.focus('#card');g.keyboard.press('Enter');g.wait_for_timeout(1800);s()
 nm=set();want=['Determine','handwritten'];bad=[]
 nx=g.query_selector_all('button');nx=[x for x in nx if x.inner_text().strip()=='›'][0]
 for _ in range(75):
  nx.click(force=True);t=g.inner_text('#pname');nm.add(t)
  if g.evaluate("(()=>{const e=document.getElementById('pname'),r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length>1||e.scrollWidth>270+38})()"):bad.append(t)
  if want and want[0] in t:want.pop(0);g.wait_for_timeout(900);s()
 print(er,len(nm),set(bad),g.evaluate("document.fonts.check('15px \"Yeseva One\"')"))
W=Image.new('RGB',(594*4,1131))
for i,f in enumerate(fr):W.paste(f,(i*594,0))
W.crop((0,0,2376,960)).save('/tmp/dual/z1.png')
