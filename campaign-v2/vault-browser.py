"""Vault gates, cancellation, one-card recovery and local Build handoff."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390,320):
  p=b.new_page(viewport={'width':width,'height':820},has_touch=width<980,reduced_motion='reduce' if width<980 else 'no-preference')
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""if(!localStorage.es2028_campaign_cards_v1)localStorage.es2028_campaign_cards_v1=JSON.stringify({dust:1000,dustCredited:1,owned:{}})""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  def wallet():return p.evaluate("JSON.parse(localStorage.es2028_campaign_cards_v1)")
  def show():
   p.locator('.albumBalance').click()
   p.locator('.packPick button').click()
  show()
  p.locator('.storeShelf nav button').last.click()
  p.locator('[data-pack=KAP]').click()
  assert p.locator('.storeView').is_disabled()
  assert 'Labor' in p.locator('.stockHead').inner_text()
  p.locator('[data-pack=GRN]').click()
  p.locator('.storeView').click()
  p.get_by_text('Cancel',exact=True).click()
  assert wallet()['dust']==1000
  p.locator('.storeView').click()
  p.locator('.packFoot button').nth(1).click()
  p.locator('.pk3.up').wait_for()
  state=wallet()
  assert state['dust']==0 and state['opened']==0 and state['owned']['bob_brown']
  p.reload()
  show()
  p.locator('.pk-back').click()
  p.wait_for_timeout(950)
  assert wallet()==state and p.locator('.pk-front .tcard').count()==1
  p.screenshot(path=f'/tmp/vault48-{width}.png')
  p.locator('.pk-front .tcard').click()
  p.locator('.inspectCard[open] .tcard').click()
  p.wait_for_timeout(600)
  assert 'CLASSIC TRAITS' not in p.locator('.inspectCard').inner_text().upper() and 'POLITICAL PROFILE' in p.locator('.inspectCard').inner_text().upper()
  p.keyboard.press('Escape')
  p.locator('.packPlay button').click()
  p.locator('.bd-pick [data-leader=bob_brown][aria-pressed=true]').wait_for()
  assert 'betaOpening' not in wallet() and not errors,errors
  assert 'Brown' in p.locator('.bd-table h1').inner_text()
  print(width,'Vault OK',flush=True)
  p.close()
 b.close()
