"""Exercise the beta title screen, shared collection, motion and direct setup route."""
from playwright.sync_api import sync_playwright
import sys
url='http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,h in [(1440,900),(390,844),(320,568),(844,390)]:
  p=b.new_page(viewport={'width':width,'height':h},has_touch=width<980,reduced_motion='reduce' if width==320 else 'no-preference')
  # The flat opening, for browsers that can't draw the 3D pack. stage-browser.py plays that one.
  p.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:g.call(this,t,...a)}")
  p.set_default_timeout(10000)
  p.route('https://**',lambda r:r.abort())
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True))
  p.add_init_script("localStorage.getItem('campaign_v2_menu_pan')??localStorage.setItem('campaign_v2_menu_pan','off')")
  p.goto(url)
  p.locator('.dkPaper').wait_for()
  def press(label):p.get_by_role('button',name=label,exact=True).click()
  # Everything on the desk can be reached by name, sits on screen and is big enough to tap.
  p.wait_for_timeout(2600)
  for n in ('Play','Shop','Binder','Options','Quit Game'):
   r=p.get_by_role('button',name=n,exact=True).bounding_box();assert r and r['width']>=44 and r['height']>=36 and r['x']>-20 and r['y']>-20 and r['x']+r['width']<width+20 and r['y']+r['height']<h+20,(width,n,r)
  assert p.locator('.mm').evaluate('e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1')
  still=lambda:p.locator('.dkView').get_attribute('data-moving')=='false'
  assert still()
  p.wait_for_timeout(400)
  p.screenshot(path=f'/tmp/title{width}.png')
  press('Options')
  if width!=320:
   p.locator('.mmOptions button').first.click();assert not still()
   p.locator('.mmOptions button').first.click();assert still()
   p.locator('.mmOptions select').select_option('Fast')
  p.locator('.mmOptions button').nth(1).click()
  press('Done')
  press('Binder')
  p.locator('.binderDesk[open]').wait_for()
  press('Close binder')
  p.locator('.binderDesk').wait_for(state='detached')
  press('Shop')
  p.locator('.storeDesk[open]').wait_for()
  if width in (390,1440):
   p.locator('.dtShelf .dtTile h3 a').first.click()
   p.locator('.dtNow').click()
   p.locator('.packFoot button').nth(1).click()
   press('Finish Later')
   p.locator('.dtOpen').click()
   press('Reveal All')
   btn=p.locator('.packPlay button').first
   name=btn.inner_text().replace('Build with ','').split(' →')[0]
   btn.click()
   assert name in p.locator('.bdScreen:not(.bdFlying) .bd-head h1').inner_text()
   if width==390:p.wait_for_function("()=>{const e=document.querySelector('.bd-cols');return e.scrollLeft===e.clientWidth}")
   press('Main Menu')
  else:press('Close store')
  press('Play')
  # The real build screen is on the page during the zoom, so wait for the menu to go.
  p.locator('.mm').wait_for(state='detached');p.locator('.bd-bar').wait_for()
  assert p.locator('.bd-role').bounding_box()['y']<45
  p.screenshot(path=f'/tmp/setup{width}.png')
  p.reload()
  press('Main Menu')
  assert still()
  press('Quit Game')
  p.wait_for_url('**/index.html')
  assert not errors,errors
  print(width,'OK',flush=True)
  p.close()
 b.close()
