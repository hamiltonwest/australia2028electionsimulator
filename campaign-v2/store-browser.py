"""Store previews, collection locks and ticket handoff across desktop and phones."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
catalogue=json.loads(Path('collection/catalogue.json').read_text())['cards']
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390,320,800):
  p=b.new_page(viewport={'width':width,'height':800},has_touch=width<980,reduced_motion='reduce')
  # The flat opening, for browsers that can't draw the 3D pack. stage-browser.py plays that one.
  p.add_init_script("const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:g.call(this,t,...a)}")
  p.set_default_timeout(9000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  def show():
   p.locator('.albumBalance').click()
   p.locator('.packPick button').click()
   p.locator('.storeDesk[open]').wait_for()
  show()
  p.wait_for_timeout(400)
  p.screenshot(path=f'/tmp/store{width}.png')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert p.locator('.dtTile').count()==8 and p.locator('.dtSite').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  assert 'amazon' not in p.locator('.storeDesk').inner_text().lower()
  find=p.locator('[aria-label="Search Daintree"]')
  find.fill('Dickson');assert 'Ali France' in p.locator('.dtHints').inner_text() or p.locator('.dtHints button').count()
  find.press('Enter');assert p.locator('.dtTile').count()==1 and 'Queensland' in p.locator('.dtTile').inner_text()
  find.fill('Bjelke');find.press('Enter');assert 'No results' in p.locator('.dtMain').inner_text()
  find.fill('queensland');find.press('Enter');p.locator('.dtTile h3 a').click()
  assert 'Playable as soon as you find it' in p.locator('.dtRow').inner_text()
  p.locator('.dtRow .tcard').first.click();p.locator('.inspectCard[open] .tcard').click();p.keyboard.press('Escape');p.locator('.inspectCard').wait_for(state='detached')
  # Candidates keep their corkboard. Only leaders carry a full photo.
  assert p.evaluate("[...document.querySelectorAll('.storeDesk .tcard')].every(c=>/Leader|Adviser/.test(c.querySelector('.tc-foot').textContent)||c.querySelector('.cork'))")
  # The cart: add, change, survive a reload, and spend nothing until a pack is torn.
  p.locator('.dtBox .dtBuy').click();p.locator('.dtBag').click();p.get_by_role('button',name='One more Queensland').click();assert '2 tokens' in p.locator('.dtSum').inner_text()
  p.get_by_role('button',name='One fewer Queensland').click()
  p.reload();show();assert p.locator('.dtBag em').inner_text()=='1';p.locator('.dtBag').click();p.get_by_role('button',name='Delete').click();assert 'empty' in p.locator('.dtCartPage').inner_text()
  find.fill('New South');find.press('Enter');p.locator('.dtTile .dtBuy').click();p.locator('.dtBag').click();p.locator('.dtCartPage .dtBuy').click()
  p.locator('.packFoot button').nth(1).click()
  p.get_by_text('Reveal All',exact=True).click()
  button=p.locator('.packPlay button').first
  name=button.inner_text().replace('Build with ','').split(' →')[0]
  button.click()
  p.locator('.albumWallet[open]').wait_for(state='detached')
  assert name in p.locator('.bd-head h1').inner_text(),(name,p.locator('.bd-head h1').inner_text())
  assert p.locator('.bd-race .bd-start').is_enabled()
  p.evaluate("ids=>localStorage.setItem('campaign_v2_pack_editions_1',JSON.stringify(ids))",[c['id'] for c in catalogue if not c.get('hidden') and (c.get('state') or c['pool'])=='VIC'])
  p.reload()
  show()
  assert p.locator('.dtBag em').inner_text()=='0'
  p.locator('.dtNav button').first.click();assert '✓ You have all' in p.locator('.dtTile').last.inner_text()
  assert not errors
  print(width,'OK',flush=True)
  p.close()
 b.close()
