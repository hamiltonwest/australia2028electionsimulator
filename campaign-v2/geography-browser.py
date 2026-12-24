"""Serve the repository root, then run python3 geography-browser.py PORT."""
import sys,shutil
from playwright.sync_api import sync_playwright
from betastart import start_local
url='http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width,seat in [(1280,'Sydney'),(375,'Durack'),(320,'Dickson')]:
  p=b.new_page(viewport={'width':width,'height':820},reduced_motion='reduce')
  p.set_default_timeout(9500)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(url)
  p.locator('.bd-ticket[data-seat="'+seat+'"]').click()
  if width<980:p.locator('.bd-steps button').last.click()
  p.locator('.exploreSeat').click()
  panel=p.locator('.seatExplorer')
  panel.locator('select:enabled').wait_for()
  p.wait_for_timeout(400)
  assert panel.locator('svg path').count()>0
  assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  if seat=='Sydney':panel.locator('select').select_option(label='Lord Howe Island')
  else:panel.locator('select').select_option(index=1)
  assert panel.locator('[role=status]').inner_text().startswith(panel.locator('option:checked').inner_text())
  panel.get_by_text('Postcodes',exact=True).click()
  panel.locator('option[value]:not([value=""])').first.wait_for(state='attached')
  assert panel.locator('option').nth(1).inner_text().isdigit()
  p.keyboard.press('Escape')
  panel.wait_for(state='detached')
  assert not errors,errors
  print('Viewer',seat,width)
  if seat!='Durack':
   p.goto(url)
   start_local(p,seat)
   if width<980:p.locator('.mapToggle').click()
   p.locator('.venuePin').first.wait_for()
   names=p.locator('.venuePin').evaluate_all("es=>es.map(e=>e.title)")
   for layer in ['SAL','POA']:
    p.locator('.absChoice').select_option(layer)
    p.locator('.absBoundary').first.wait_for(state='attached')
    p.wait_for_timeout(350)
    assert p.locator('.absBoundary').count()>2
    assert p.locator('.venuePin').evaluate_all("es=>es.map(e=>e.title)")==names
   p.locator('.absChoice').select_option('')
   p.locator('.areaEdge').first.wait_for(state='attached')
   assert not errors,errors
   print('Active',seat,width)
  p.close()
 b.close()
