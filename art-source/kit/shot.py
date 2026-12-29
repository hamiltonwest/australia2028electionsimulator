import sys
from playwright.sync_api import sync_playwright
src,out,w,h,s=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5])
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=s);g.goto('file://'+src);g.evaluate('document.fonts.ready');g.wait_for_timeout(500)
 if len(sys.argv)>6:
  for e in g.query_selector_all(sys.argv[6]):e.screenshot(path=out.replace('.png','-'+e.get_attribute('id')+'.png'),omit_background=True)
 g.screenshot(path=out)
