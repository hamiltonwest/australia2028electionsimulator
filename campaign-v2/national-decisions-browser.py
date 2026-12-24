"""National Decisions through commitment, replay and reload against the production build."""
import os,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local,start_national
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for party,width in [('ALP',1280),('COA',375)]:
  p=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
  p.set_default_timeout(6000)
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  def start():
   start_national(p,party)
  start()
  if width<980:p.locator('.mapToggle').click()
  p.locator('[aria-label="Inspect Electorate"]').select_option('Lindsay')
  p.locator('.inspection button').last.click()
  p.evaluate("""()=>{for(const row of document.querySelectorAll('.s1,.s2')){
    const cards=[...row.querySelectorAll('[data-card]')]
    cards.sort((a,b)=>Number(a.querySelector('.coin').textContent)-Number(b.querySelector('.coin').textContent))[0].click()
  }}""")
  p.locator('.decisionToggle').click()
  drawer=p.locator('.decisionDrawer .tile',has_text='Digital Blitz')
  target=drawer.locator('select option').nth(1).inner_text()
  drawer.locator('select').select_option(target)
  drawer.locator('.tileSide button').click()
  assert target in p.locator('.chip.queued').inner_text()
  p.locator(".blitzTarget").first.wait_for(state="attached")
  p.locator('.endTurn').click()
  assert target in p.locator('dialog.bulletin[open]').inner_text()
  p.reload()
  start()
  assert target in p.locator('dialog.bulletin[open]').inner_text()
  p.locator('.bulletin .commit').click()
  assert ('21' if party=='ALP' else '20') in p.locator('.stat').nth(2).inner_text()
  print(party,width,target,'passed')
 b.close()
