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
  p.goto(url)
  p.locator('.mmPan text').first.wait_for(state='attached')
  def press(label):p.get_by_role('button',name=label,exact=True).click()
  assert p.locator('.mmKey').all_inner_texts()==['Play','Shop','Binder','Options','Quit Game']
  assert p.locator('.mm').evaluate('e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1')
  def moving():return p.locator('.mmPan').evaluate("e=>getComputedStyle(e).animationName!=='none'")
  assert moving()==(width!=320)
  p.wait_for_timeout(400)
  p.screenshot(path=f'/tmp/title{width}.png')
  press('Options')
  if width!=320:
   p.locator('.mmOptions button').first.click()
   assert not moving()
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
   assert name in p.locator('.bd-head h1').inner_text()
   if width==390:p.wait_for_function("()=>{const e=document.querySelector('.bd-cols');return e.scrollLeft===e.clientWidth}")
   press('Main Menu')
  else:press('Close store')
  press('Play')
  p.locator('.bd-bar').wait_for()
  assert p.locator('.bd-role').bounding_box()['y']<45
  p.screenshot(path=f'/tmp/setup{width}.png')
  p.reload()
  press('Main Menu')
  assert not moving()
  press('Quit Game')
  p.wait_for_url('**/index.html')
  assert not errors,errors
  print(width,'OK',flush=True)
  p.close()
 b.close()
