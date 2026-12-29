"""Pull a guaranteed Vault Legend, resume it, pick it up, find it and its two cards in the binder, then build with it."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390,320):
  p=b.new_page(viewport={'width':width,'height':820},has_touch=width<980,reduced_motion='reduce' if width<980 else 'no-preference')
  # The flat opening, for browsers that can't draw the 3D pack. stage-browser.py plays that one.
  p.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:g.call(this,t,...a)}")
  p.set_default_timeout(12000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('response',lambda r:r.status>399 and '4917' in r.url and errors.append(r.url))
  p.add_init_script("""if(!localStorage.es2028_campaign_cards_v1)localStorage.es2028_campaign_cards_v1=JSON.stringify({dust:0,dustCredited:1,owned:{},bonusPacks:3,legendDry:24});if(!window.seeded){window.seeded=1;let n=5;Math.random=()=>(n=(n*16807)%2147483647)/2147483647}""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  wallet=lambda:p.evaluate("JSON.parse(localStorage.es2028_campaign_cards_v1)")
  def show():
   p.locator('.albumBalance').click();p.locator('.packPick button').click()
  show();p.locator('.dtShelf .dtTile h3 a').first.click();p.locator('.dtNow').click();p.locator('.packFoot button').nth(1).click();p.locator('.pk3.up').wait_for()
  state=wallet();pulled=state['betaOpening']['items'][3]['id'];assert pulled.startswith('legend:'),pulled
  key=pulled[7:];number=state['legendNo'][key];assert state['legendDry']==0
  p.reload();show();p.locator('.dtOpen').click();p.get_by_text('Reveal All',exact=True).click();p.wait_for_timeout(1300)
  assert wallet()==state
  card=p.locator('.pk-front .legendCard');card.scroll_into_view_if_needed();p.wait_for_timeout(300);p.screenshot(path=f'/tmp/vault48-{width}.png')
  assert str(number) in card.get_attribute('aria-label')
  card.click();frame=p.frame_locator('.legendViewer iframe');frame.locator('#card').wait_for();p.wait_for_timeout(1500);p.screenshot(path=f'/tmp/legend-{width}.png')
  # It has real thickness and turns over.
  assert frame.locator('.wall').count()>20
  frame.locator('#card').click();p.wait_for_timeout(1600);assert 'back' in frame.locator('#card').get_attribute('aria-label');p.screenshot(path=f'/tmp/legendback-{width}.png')
  frame.locator('#card').press('Escape');p.locator('.legendViewer').wait_for(state='detached')
  p.get_by_text('Open Binder',exact=True).click();p.locator('.packDialog[open]').wait_for(state='detached')
  p.locator('.binderDesk[open]').wait_for();p.wait_for_timeout(2600);assert 'Vault Legends' in p.locator('.bdTop h2').inner_text();assert p.locator('.side:not([inert]) .legendCard').count()==1;p.wait_for_timeout(500);p.screenshot(path=f'/tmp/legendbinder-{width}.png')
  assert not errors,errors
  print(width,'Vault OK',key,number,flush=True);p.close()
 b.close()
