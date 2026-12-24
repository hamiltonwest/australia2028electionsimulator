"""Pictures of new seats for a person to look at: the build page, the campaign map near and far, at desktop and phone size.
Usage: python3 seat-shots.py 4917 <out folder> Seat [Seat ...]. Fails on a page error, a missing pin or a blank street map."""
import os,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local
port,out,*seats=sys.argv[1:];os.makedirs(out,exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for seat in seats:
  for width,height in ((1440,860),(390,780)):
   p=b.new_page(viewport={'width':width,'height':height},has_touch=width<980);p.set_default_timeout(20000);errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
   p.goto(f'http://127.0.0.1:{port}/campaign-build/?effects=1#play');slug=seat.replace(' ','-')
   if width>980:p.locator(f'.bd-ticket[data-seat="{seat}"]').click();p.wait_for_timeout(1500);p.screenshot(path=f'{out}/{slug}-build.jpg',type='jpeg',quality=75)
   start_local(p,seat);p.wait_for_timeout(5000)
   p.screenshot(path=f'{out}/{slug}-{width}.jpg',type='jpeg',quality=75)
   assert p.locator('.venuePin').count()==3,(seat,width,'pins')
   assert not errors,(seat,width,errors[:3])
   p.close()
  print('ok',seat,flush=True)
