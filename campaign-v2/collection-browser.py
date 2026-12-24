"""Exercise the permanent profile and card viewer on the built beta."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390,320):
  p=b.new_page(viewport={'width':width,'height':800},has_touch=width<980)
  p.set_default_timeout(10000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True))
  p.add_init_script("""localStorage.setItem('es2028_campaign_cards_v1',JSON.stringify({owned:{anthony_albanese:1,bob_hawke:1},dust:789,bonusPacks:5,opened:2,foil:{anthony_albanese:2},dustCredited:1}))""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1')
  p.locator('.albumBalance').click()
  wallet=p.locator('.albumWallet')
  print(width,wallet.inner_text()[:125],flush=True)
  p.wait_for_timeout(500)
  p.screenshot(path=f'/tmp/album{width}.png')
  assert '789' in wallet.inner_text() and '4' in wallet.inner_text()
  assert wallet.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  with p.expect_download() as download:p.locator('.albumActions button').click()
  assert download.value.suggested_filename.endswith('.json')
  p.keyboard.press('Escape')
  assert not errors,errors
  p.close()
 b.close()
