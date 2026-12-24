"""Store previews, collection locks and ticket handoff across desktop and phones."""
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
catalogue=json.loads(Path('collection/catalogue.json').read_text())['cards']
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390,320,800):
  p=b.new_page(viewport={'width':width,'height':800},has_touch=width<980,reduced_motion='reduce')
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
  assert p.locator('.storeDesk').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  assert p.locator('[data-pack]').count()==8
  p.locator('.storeShelf nav button').nth(1).click()
  p.locator('[data-pack=LIB]').click()
  assert p.locator('.storeView').is_disabled()
  assert 'Classic only' not in p.locator('.stockHead').inner_text()
  assert 'Needs a matching candidate' in p.locator('.storeList').inner_text()
  p.locator('.storeList button').first.click()
  p.locator('.inspectCard[open] .tcard').click()
  assert 'Taylor' in p.locator('.inspectCard').inner_text()
  p.keyboard.press('Escape')
  p.locator('.storeShelf nav button').last.click()
  assert p.locator('.storeView').is_disabled()
  assert p.locator('[data-pack]').count()==6
  p.locator('.storeShelf nav button').first.click()
  p.locator('[data-pack=NSW]').click()
  p.locator('.storeView').click()
  p.locator('.packFoot button').nth(1).click()
  p.get_by_text('Reveal All',exact=True).click()
  button=p.locator('.packPlay button').first
  name=button.inner_text().replace('Build with ','').split(' →')[0]
  button.click()
  p.locator('.albumWallet[open]').wait_for(state='detached')
  assert name in p.locator('.bd-head h1').inner_text(),(name,p.locator('.bd-head h1').inner_text())
  assert p.locator('.bd-race .bd-start').is_enabled()
  p.evaluate("ids=>localStorage.setItem('campaign_v2_pack_editions_1',JSON.stringify(ids))",[c['id'] for c in catalogue if c['pool']=='VIC'])
  p.reload()
  show()
  assert p.locator('.storeView').is_disabled()
  p.locator('.storeSuggest').click()
  assert 'Complete' not in p.locator('.storeView').inner_text()
  assert not errors
  print(width,'OK',flush=True)
  p.close()
 b.close()
