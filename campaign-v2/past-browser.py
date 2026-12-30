"""Two finished campaigns: compare them, read the older article, return, and open them from My Collection.
Usage: python3 past-browser.py 4917 [--shots folder]"""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_national
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
url='http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(320,640)]:
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def finish(name):
   p.goto('about:blank');p.goto(url);p.locator('.bd-ticket').first.wait_for(state='attached')
   save=json.loads((Path(__file__).parent/(name+'.fixture.json')).read_text())
   p.evaluate("s=>localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_national_1_ALP_blues',JSON.stringify(s))",save)
   start_national(p,'ALP');p.locator('.natNight .nSkipBtn').click();p.locator('.natTitle').wait_for()
  finish('nationalNight');finish('talks')
  for _ in range(9):
   if not p.locator('.tkOffers button:enabled').count():break
   p.locator('.tkOffers button:enabled').last.click();p.wait_for_timeout(150)
  tab=lambda n:p.locator('.wikiDesk nav .wkTab').nth(n).click();tab(0);f=p.frame_locator('iframe.wikiPage');f.locator('#story p').first.wait_for()
  now=f.locator('#story').inner_text();tab(1);future=f.locator('.pmscroll').inner_text();assert not f.locator('#story').is_visible();tab(2)
  assert f.locator('.pastList>div').count()==1
  f.get_by_role('button',name='Compare').click();assert f.locator('#comparison .resultsTable').first.is_visible()
  assert p.frames[-1].evaluate('document.documentElement.scrollWidth<=innerWidth')
  if shots:f.locator('#pastTitle').scroll_into_view_if_needed();p.wait_for_timeout(300);p.screenshot(path=f'{shots}/past_{width}.png')
  f.get_by_role('button',name='Read',exact=True).click();f.locator('#pastNote button').wait_for();old=f.locator('#story').inner_text();assert old!=now and 'undefined' not in old
  f.locator('#pastNote button').click();f.locator('#pastNote').wait_for(state='hidden');f.locator('#story p').first.wait_for()
  # The same election always has the same future.
  assert f.locator('#story').inner_text()==now;tab(1);assert f.locator('.pmscroll').inner_text()==future
  p.goto('about:blank');p.goto(url);p.locator('.albumBalance').click();p.locator('.albumPast').click()
  f=p.frame_locator('.pastDialog iframe');f.locator('.pastList').wait_for();go=lambda n:p.locator('.pastDialog nav button').nth(n).click();go(0);f.locator('#story p').first.wait_for();assert f.locator('#story').inner_text()==now;go(1);assert f.locator('.pmscroll').inner_text()==future;go(2)
  if shots:p.wait_for_timeout(500);p.screenshot(path=f'{shots}/pastdialog_{width}.png')
  p.locator('.pastDialog .pastX').click();p.locator('.pastDialog').wait_for(state='detached');assert p.locator('.albumWallet').is_visible()
  if shots:p.wait_for_timeout(300);p.screenshot(path=f'{shots}/pastwallet_{width}.png')
  assert not errors,errors;print(width,'passed',flush=True);p.close()
