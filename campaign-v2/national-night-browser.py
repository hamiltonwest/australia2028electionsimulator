"""National election night: a finished campaign from a fixed save, counted, called, reloaded, and its Wikipedia page.
Usage: python3 national-night-browser.py 4917 [--shots folder]"""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_national
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
save=json.loads((Path(__file__).parent/'nationalNight.fixture.json').read_text())
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(320,640)]:
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play');p.locator('.bd-ticket').first.wait_for(state='attached')
  p.evaluate("s=>localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_national_1_ALP_blues',JSON.stringify(s))",save)
  start_national(p,'ALP');p.locator('.natNight .nSkipBtn').wait_for()
  # While the count runs, nothing on the page gives the ending away.
  assert not p.locator('.natTitle').count() and 'Counting' in p.locator('.topBar').inner_text(),p.locator('.topBar .score').inner_text()
  assert p.get_by_role('button',name='Wikipedia').is_disabled()
  p.locator('.nControls button').nth(2).click()
  p.wait_for_function("()=>[...document.querySelectorAll('.natNight .aPct')].some(e=>+e.textContent>4)",timeout=30000)
  if shots:p.screenshot(path=f'{shots}/night_{width}_count.png')
  p.locator('.nSkipBtn').click();p.locator('.natTitle').wait_for();title=p.locator('.natTitle').inner_text();seats=[int(x) for x in p.locator('.natNight .aPct').all_inner_texts()]
  p.wait_for_timeout(1500);bar=p.locator('.topBar').inner_text();assert str(seats[0]) in bar and 'Counting' not in bar
  assert ('Minority' in title)==(max(seats)<76),(title,seats)
  assert p.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.natNight .lvAfter li,.natNight .lvAfter button,.natNight table')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)")
  if shots:p.locator('.natTitle').scroll_into_view_if_needed();p.wait_for_timeout(900);p.screenshot(path=f'{shots}/night_{width}_result.png')
  # A real scroll reaches the last button, not only the script's own jump.
  at=p.locator('.lvResults').bounding_box();p.mouse.move(at['x']+60,min(height-60,at['y']+90));p.mouse.wheel(0,9000);p.wait_for_timeout(700);box=p.locator('.natNight .nActs button').bounding_box();assert box and 0<box['y']<height,box
  p.mouse.wheel(0,-9000);p.wait_for_timeout(400)
  p.get_by_role('button',name='Wikipedia').click();p.locator('.wikiPage:visible').wait_for();p.wait_for_timeout(2500)
  text=p.evaluate("()=>{const e=document.querySelector('.wikiPage'),f=e.querySelector('iframe');return (f?.contentDocument?.body?.innerText??'')+e.innerText}");assert '2028' in text and str(seats[0]) in text and str(seats[1]) in text,text[:300]
  if shots:p.screenshot(path=f'{shots}/night_{width}_wiki.png')
  # A second visit goes straight to the result.
  p.reload();start_national(p,'ALP');p.locator('.natTitle').wait_for();assert p.locator('.natTitle').inner_text()==title and not p.locator('.nSkipBtn').count()
  assert not errors,errors
  print(width,'passed',title,seats,flush=True);p.close()
 b.close()
