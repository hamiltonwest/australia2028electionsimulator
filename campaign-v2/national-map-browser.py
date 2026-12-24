"""Exercise a non-default HQ, resume and verify both leaders."""
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,party in [(1280,'ALP'),(390,'COA')]:
  p=b.new_page(viewport={'width':width,'height':800},reduced_motion='reduce')
  p.set_default_timeout(15000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1')
  def select():
   p.locator('.bd-role [data-mode=national]').click()
   p.locator(f'.bd-ticket[data-party={party}]').click()
   if width<980:
    p.locator('.bd-steps button').nth(2).click()
    p.wait_for_timeout(450)
  select()
  p.locator('.bd-bases button',has_text='Brisbane').click()
  def enter():
   p.locator('.bd-dock .bd-start' if width<980 else '.bd-race .bd-start').click()
   p.locator('.basePin').wait_for(state='attached')
   assert 'Brisbane' in p.locator('.basePin').get_attribute('title')
   p.locator('.planePin').wait_for(state='attached')
  enter()
  p.reload()
  select()
  assert p.locator('.bd-bases [aria-checked=true]').inner_text().lower()=='brisbane'
  assert p.locator('.bd-bases button:enabled').count()==6
  enter()
  p.wait_for_timeout(650)
  p.screenshot(path=f'/tmp/hq{width}.png')
  assert not errors,errors
  print(width,party,'HQ OK',flush=True)
  p.close()
 b.close()
