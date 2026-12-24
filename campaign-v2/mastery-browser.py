"""Verify played and mastered filters, separate editions and the inspected career."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390,320):
  p=b.new_page(viewport={'width':width,'height':840},has_touch=width<980,reduced_motion='reduce')
  p.set_default_timeout(12000)
  p.add_init_script("""localStorage.es2028_campaign_cards_v1=JSON.stringify({betaMastery:{
   'leader:anthony_albanese':{runs:6,wins:5,goals:4},
   'candidate:richard_marles':{runs:2,wins:1,goals:1}
  }})""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  p.locator('.albumBalance').click()
  p.locator('.albumSwitch').click()
  filter=p.locator('[aria-label="Collection status"]')
  filter.select_option('played')
  grid=p.locator('.binderGrid')
  assert grid.locator('.binderRank').count()==2
  assert '4/6' in grid.inner_text()
  assert p.locator('.albumWallet').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.wait_for_timeout(400)
  p.screenshot(path=f'/tmp/mastery{width}.png')
  filter.select_option('mastered')
  assert grid.locator('.binderFace').count()==1
  grid.locator('.binderFace').click()
  p.locator('.inspectCard[open] .tcard').click()
  back=p.locator('.flipped .careerBack')
  back.wait_for()
  p.wait_for_timeout(500)
  assert 'Campaigns 6' in back.inner_text() and '15 points' in back.inner_text()
  p.screenshot(path=f'/tmp/career{width}.png')
  print(width,'mastery OK',flush=True)
  p.close()
 b.close()
