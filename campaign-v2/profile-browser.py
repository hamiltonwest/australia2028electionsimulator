"""Main menu profile, Classic cheats, text download, reset and restore in isolated test browsers."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1440,390,320):
  p=b.new_page(viewport={'width':width,'height':800},has_touch=width<980,reduced_motion='reduce')
  p.route('https://**',lambda r:r.abort())
  p.set_default_timeout(12000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1')
  def click(name):p.get_by_role('button',name=name,exact=True).click()
  p.get_by_role('button',name='Play',exact=True).wait_for()
  starter=p.evaluate("JSON.parse(localStorage.campaign_v2_starter_editions_1)")
  assert len(starter)==6 and 'candidate:richard_marles' not in starter
  p.reload()
  p.get_by_role('button',name='Play',exact=True).wait_for()
  assert p.evaluate("JSON.parse(localStorage.campaign_v2_starter_editions_1)")==starter
  click('Options')
  click('Save / Load Profile')
  panel=p.locator('.profilePanel')
  box=panel.locator('textarea')
  assert not panel.locator('.pfCheats').count()
  for _ in range(3):click('Saved')
  panel.locator('.pfCheats').wait_for()
  assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.screenshot(path=f'/tmp/pf{width}.png')
  panel.locator('.pfCheats button').filter(has_text='PackRippers').click()
  click('Load Profile')
  panel.get_by_text('251 tokens',exact=False).wait_for()
  assert not panel.locator('.pfCheats button').filter(has_text='PackAddict').count()
  for phrase in ['DustVault','CheatMachine']:
   box.fill(phrase)
   click('Load Profile')
   panel.get_by_text(phrase+' applied.',exact=True).wait_for()
  panel.get_by_text('380 cards',exact=False).wait_for()
  with p.expect_download() as download:click('Download .txt')
  saved=download.value.path()
  assert 'ES28-PROFILE-1:' in saved.read_text()
  box.fill('ResetProfile')
  p.once('dialog',lambda d:d.dismiss())
  click('Load Profile')
  assert '380 cards' in panel.inner_text()
  p.once('dialog',lambda d:d.accept())
  click('Load Profile')
  panel.get_by_text('6 cards',exact=False).wait_for()
  panel.locator('input').set_input_files(saved)
  panel.get_by_text('File ready.',exact=False).wait_for()
  click('Load Profile')
  panel.get_by_text('380 cards',exact=False).wait_for()
  click('Close profile')
  click('Done')
  click('Play')
  p.locator('.bd-ticket.ready').first.wait_for()
  assert p.locator('.bd-ticket.ready').count()==150
  assert not p.locator('.bd-ticket.ready>img').first.evaluate("e=>getComputedStyle(e).filter.includes('grayscale')")
  p.locator('[data-mode=national][role=radio]').click()
  assert p.locator('.bd-ticket.ready').count()==16
  assert p.locator('.bd-ticket.ready').filter(has_text='Jim Chalmers').is_visible()
  assert not errors,errors
  print(width,'Profile OK',flush=True)
  p.close()
 b.close()
