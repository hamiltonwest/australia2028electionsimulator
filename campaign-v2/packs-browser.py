import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [1366,390,320,800]:
  p=b.new_page(viewport={'width':width,'height':800},has_touch=width<980,reduced_motion='reduce' if width==320 else 'no-preference')
  # The flat opening, for browsers that can't draw the 3D pack. stage-browser.py plays that one.
  p.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:g.call(this,t,...a)}")
  p.set_default_timeout(8500)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  def wallet():return p.evaluate("JSON.parse(localStorage.getItem('es2028_campaign_cards_v1'))")
  def show():
   p.locator('.albumBalance').click()
   p.locator('.packPick button').click()
   if p.locator('.storeDesk[open]').count():
    p.locator('.dtShelf .dtTile h3 a').first.click();p.locator('.dtNow').click()
  show()
  pack=p.locator('.pk-pack')
  p.wait_for_timeout(800)
  p.screenshot(path=f'/tmp/sealed{width}.png')
  if width==1366:
   r=pack.bounding_box()
   x,y=r['x']+30,r['y']+20
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+40,y,steps=5);p.mouse.up()
   assert not wallet()
   p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+180,y,steps=12);p.mouse.up()
  else:p.locator('.packFoot button').nth(1).tap()
  p.locator('.pk3.up').wait_for()
  p.wait_for_timeout(1300)
  p.screenshot(path=f'/tmp/fan{width}.png')
  state=wallet()
  assert state['opened']==1 and len(state['betaCards'])==4
  p.locator('.pk-back').first.click()
  p.wait_for_timeout(600)
  assert p.locator('.pk-card.shown').count()==1
  p.reload()
  show()
  p.get_by_text('Reveal All',exact=True).click()
  p.wait_for_timeout(1200)
  p.screenshot(path=f'/tmp/pull{width}.png')
  assert wallet()==state
  assert p.locator('.pk-front .tcard,.pk-front .legendCard,.pk-front .seriesCard').count()==4
  p.locator('.pk-front .tcard').first.click()
  p.locator('.inspectCard[open] .tcard').click()
  assert p.locator('.inspectCard .flipped').count()==1
  p.keyboard.press('Escape')
  p.get_by_text('Open Binder',exact=True).click()
  p.locator('.packDialog[open]').wait_for(state='detached')
  assert 'betaOpening' not in wallet() and wallet()['opened']==1
  p.locator('.binderDesk[open]').wait_for();p.wait_for_timeout(3000);p.screenshot(path=f'/tmp/try/pk{width}.png');assert p.locator('.side:not([inert]) .pocket.mini,.side:not([inert]) .legendCard').count()
  p.get_by_role('button',name='Close binder').click();p.wait_for_timeout(500);p.locator('.albumX').click()
  assert p.locator('.bd-ticket.ready').count()>=2
  assert not errors
  print(width,'OK',flush=True)
  p.close()
 b.close()
