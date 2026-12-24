"""Compare and apply multi-card plans without committing or spending."""
from playwright.sync_api import sync_playwright
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local,start_national
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for mode,width in [('national',375),('local',1280)]:
  p=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
  p.set_default_timeout(7000)
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  start_national(p) if mode=='national' else start_local(p)
  for k in range(3):
   p.locator('.s'+str(k)+' [data-card]').first.evaluate('e=>e.click()')
  wallet=lambda:[p.locator('.stat').nth(i).locator('.tick').text_content() for i in range(3)]
  def selection():
   return p.locator('[data-card][aria-pressed=true]').evaluate_all('es=>es.map(e=>e.dataset.card)')
  old=selection()
  before=wallet()
  p.locator('.compareButton').click()
  p.get_by_role('button',name='Multiple cards').click()
  entry=p.locator('.swapList button').first
  names=entry.locator('strong').inner_text().split(' · ')
  entry.click()
  assert sum(a!=b for a,b in zip(old,selection()))>=2
  for i,name in enumerate(names):
   face=p.locator('.s'+str(i)+' [data-card][aria-pressed=true]').text_content()
   assert name.split(' (')[0] in face,(name,face)
  assert wallet()==before
  assert p.locator('.endTurn').is_enabled()
  print(mode,width,'passed')
 b.close()
