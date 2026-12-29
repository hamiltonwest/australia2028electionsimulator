"""Check fresh beta ownership, binder inspection, pack grants and campaign gating."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390,320):
  p=b.new_page(viewport={'width':width,'height':800},reduced_motion='reduce',has_touch=width<980)
  p.set_default_timeout(10000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  start=p.locator('.bd-race .bd-start')
  assert p.locator('.bd-ticket.ready').wait_for(state='attached') is None
  assert p.locator('.bd-ticket.ready').get_attribute('data-seat')=='Corio' and start.is_enabled()
  p.locator('.albumBalance').click()
  assert '2 / 248' in p.locator('.albumTotals').inner_text()
  p.locator('.albumSwitch').click()
  grid=p.locator('.binderGrid')
  assert grid.locator('.collected').count()==2
  assert grid.locator('.binderSlot').count()==248 and 'Bjelke-Petersen' not in p.locator('.binder').text_content()
  assert p.locator('.albumWallet').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.wait_for_timeout(400)
  p.screenshot(path=f'/tmp/binder{width}.png')
  p.locator('.binderStar').first.click()
  p.locator('[aria-label="Collection status"]').select_option('stars')
  assert grid.locator('.binderSlot').count()==1
  p.locator('[aria-label="Collection status"]').select_option('missing')
  p.locator('[aria-label="Search binder"]').fill('Grayndler')
  assert 'NSW Candidate Pack' in grid.inner_text()
  grid.locator('.binderFace').click()
  p.locator('.inspectCard[open] .tcard').click()
  assert 'Uncollected' in p.locator('.inspectCard').inner_text()
  p.keyboard.press('Escape')
  p.locator('.albumX').click()
  p.locator('.bd-ticket[data-seat=Grayndler]').click()
  assert start.is_disabled()
  assert 'NSW Candidate Pack' in p.locator('.bd-sub').inner_text()
  p.locator('.bd-role [data-mode=national]').click()
  assert start.is_enabled()
  if width<980:p.locator('.bd-steps button').first.click()
  p.locator('[data-party=COA].bd-ticket').click()
  assert start.is_disabled()
  p.evaluate("""localStorage.setItem('campaign_v2_pack_editions_1',JSON.stringify(['candidate:anthony_albanese','leader:angus_taylor']))""")
  p.reload()
  p.locator('.bd-ticket.ready[data-seat=Grayndler]').click()
  assert start.is_enabled()
  p.locator('.bd-role [data-mode=national]').click()
  if width<980:p.locator('.bd-steps button').first.click()
  p.locator('[data-party=COA].bd-ticket').click()
  assert start.is_enabled()
  assert not errors
  print(width,'binder and locks OK',flush=True)
  p.close()
 b.close()
