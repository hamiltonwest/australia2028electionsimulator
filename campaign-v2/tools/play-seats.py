"""Play whole campaigns, one per seat: start, day 8 deals, day 9 and election night. Saves a picture of each.

Serve the repository root on port 4917, then: python3 tools/play-seats.py [phone] Ryan "New England"
Pictures go to $SHOTS or /tmp/campaign-shots. It lists lines that mention Labor or a raw party code, for checking other parties' wording,
and prints page errors. It uses the temporary dev skip tool, so it stops working once that is removed.
"""
import os,re,sys
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from playwright.sync_api import sync_playwright
from betastart import start_local
OUT=os.environ.get('SHOTS','/tmp/campaign-shots');os.makedirs(OUT,exist_ok=True)
phone='phone' in sys.argv;seats=[a for a in sys.argv[1:] if a!='phone']
out={}
with sync_playwright() as w:
 import os
 b=w.chromium.launch(args=['--no-sandbox'],executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None)
 for seat in seats:
  p=b.new_page(viewport={'width':390,'height':780} if phone else {'width':1440,'height':860},has_touch=phone);p.set_default_timeout(25000);err=[];texts=[]
  p.on('pageerror',lambda e:err.append(str(e)));p.on('response',lambda r:err.append(str(r.status)+r.url) if r.status>=400 else None)
  tag=('p-' if phone else 'd-')+seat.replace(' ','-')
  def shot(n):
   p.screenshot(path=f'{OUT}/{tag}-{n}.jpg',type='jpeg',quality=80)
   t=p.locator('body').inner_text();texts.append(t)
   if True:
    for l in t.split('\n'):
     if 'Labor' in l or re.search(r'\b(GVIC|GRN|LIB|NAT|CSA|XEN|KAP|undefined|NaN|ON)\b',l):print('  ',n,'|',l[:170])
  def skip(d):
   p.evaluate("()=>document.querySelector('.barMenu,[aria-label=\"Menu\"],[aria-label*=\"enu\"]').click()");p.wait_for_timeout(400)
   p.evaluate("()=>{document.querySelector('.devSkip').open=true}");s=p.locator('.devSkip select');
   if s.count():s.select_option(str(d))
   else:p.locator('.devSkip input').fill(str(d))
   p.locator('.devSkip button.menuRow').click();p.wait_for_timeout(2500)
  p.goto('http://127.0.0.1:4917/campaign-build/?effects=1');start_local(p,seat);p.wait_for_timeout(2500)
  print(seat)
  shot('start');skip(9);
  if p.locator('.htvEvent').count():
   shot('deals');p.locator('.htvDeal').nth(1).click();p.wait_for_timeout(600);shot('deal1');p.locator('.htvPrint').click();p.wait_for_timeout(1500)
  else:print('no htv event')
  shot('day8');skip(22);p.wait_for_timeout(2500);shot('night0')
  if p.locator('.nSkipBtn').count():p.locator('.nSkipBtn').first.click()
  p.wait_for_timeout(9000);shot('night')
  print('  errors',err[:4]);p.close()
