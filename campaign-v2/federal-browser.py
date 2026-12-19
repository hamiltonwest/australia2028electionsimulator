from playwright.sync_api import sync_playwright
import os,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,party in [(1280,'ALP'),(375,'COA')]:
  p=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
  p.set_default_timeout(7000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/'+('?effects=1' if '--effects' in sys.argv else ''))
  def enter():
   p.locator('.nationalStart').click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.wait_for_function("Array.from(document.querySelectorAll('.lt-ph')).every(i=>i.naturalWidth)")
   p.locator('[data-role='+party+'] button').click()
  enter()
  if width<980:p.locator('.boardViews button').first.click()
  p.wait_for_function("document.querySelectorAll('.geo .leaflet-overlay-pane svg path').length>=150")
  p.locator('.geo .leaflet-overlay-pane svg path').nth(10).dispatch_event('click')
  p.locator('.modes button').first.click()
  p.locator('.mapSearch select').select_option('Dickson')
  for _ in range(2):
   p.locator('.modes button').first.click()
   p.locator('.modes button[aria-pressed=true]').wait_for()
   p.locator('.modes button').last.click()
   p.locator('.modes button[aria-pressed=false]').wait_for()
   p.wait_for_function("document.querySelectorAll('.leaflet-overlay-pane svg path').length>150")
  assert not p.locator('[data-card][aria-pressed=true]').count()
  if width<980:p.locator('.boardViews button').nth(1).click()
  for turn in range(20):
   assert 'Turn '+str(turn+1)+'/20' in p.locator('.strip').inner_text()
   assert p.locator('.mapSearch select option:not([disabled])').count()==150
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert p.locator('[data-card]').count() in ((5,6,7,8,9) if '--effects' in sys.argv else (9,))
   if turn==1:
    assert p.locator('.carried').count()==3
    assert p.locator('[data-card]:visible').count() in ((5,6,7,8,9) if '--effects' in sys.argv else (9,))
   if turn==19:assert not p.locator('.holdButton').count()
   p.locator('.mapSearch select').select_option(index=turn)
   p.locator('.inspection button').first.click()
   assert p.locator('.s0 [aria-pressed=true][data-card]').count()==1
   p.evaluate('''()=>{for(const row of document.querySelectorAll('.suit')){
    const cards=[...row.querySelectorAll('[data-card]')]
    cards.sort((a,b)=>Number(a.querySelector('.coin').textContent)-Number(b.querySelector('.coin').textContent))[0].click()
   }}''')
   if turn==0:
    p.locator('.compareButton').click()
    assert p.locator('.swapList button').count()==(4 if '--effects' in sys.argv else 6)
    p.locator('.swapHeader button:has-text("Close")').click()
    for k in range(3):p.locator('.s'+str(k)+' .holdButton').first.evaluate('e=>e.click()')
    assert ('4 fresh' if '--effects' in sys.argv else '6 fresh') in p.locator('.pinCount').inner_text()
   if width<980 and turn==0:p.locator('.boardViews button').last.click()
   assert p.locator('.resolve > button').first.is_enabled()
   p.locator('.resolve > button').first.click()
   p.locator('.bulletin[open]').wait_for()
   assert 'stamina' in p.locator('.tourRecap').inner_text()
   assert p.locator('.bulletin').evaluate('e=>e.scrollWidth<=e.clientWidth')
   if turn==0: first=p.locator('.bulletinBody').inner_text()
   if turn==1:
    p.reload()
    enter()
   p.locator('.bulletin .commit').click()
  p.locator('.nationalJournal summary').click()
  p.locator('.nationalJournal button').first.click()
  assert first==p.locator('.bulletinBody').inner_text()
  p.locator('.bulletin .commit').click()
  assert 'Election night' in p.locator('.strip').inner_text()
  assert p.locator('.seatList tbody tr').count()==150
  assert p.locator('.house .federalStops').count()==20
  assert not errors,errors
  print('Passed',party,width)
  p.close()
 b.close()
