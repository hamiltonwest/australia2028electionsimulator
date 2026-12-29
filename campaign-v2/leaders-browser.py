"""Check leader save isolation, 20-turn play, photography and election night."""
from playwright.sync_api import sync_playwright
import os,sys
exe='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=exe,args=['--no-sandbox'])
 for width,leader in [(1280,'anthony_albanese'),(375,'tanya_plibersek')]:
  p=b.new_page(viewport={'width':width,'height':850})
  p.set_default_timeout(5000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=0')
  nominee='ali_france' if width==1280 else 'tanya_plibersek'
  def pick_candidate():
   p.locator('.leadPick select >> nth=0').select_option('Dickson' if width==1280 else 'Sydney')
   p.wait_for_function("document.querySelectorAll('[data-nominee]').length===1&&Array.from(document.querySelectorAll('.leaders img')).every(i=>i.naturalWidth>0)")
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('[data-nominee='+nominee+']').click()
  def enter():
   p.locator('.team .commit').click()
   pick_candidate()
   p.wait_for_function("document.querySelectorAll('.leaders .lt-ph').length===3&&Array.from(document.querySelectorAll('.leaders img')).every(i=>i.naturalWidth>0)")
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('[data-leader='+leader+']').click()
  p.locator('.team .commit').click()
  pick_candidate()
  assert p.locator('[data-leader]').count()==1
  assert p.locator('[data-leader=anthony_albanese]').count()==1
  p.evaluate('''localStorage.setItem('es2028_campaign_hof_v1',JSON.stringify([{party:'ALP',gov:true,leader:'jim_chalmers'},{party:'ALP',gov:true,leader:'tanya_plibersek'}]))''')
  p.reload()
  enter()
  pics=set()
  for turn in range(20):
   p.locator('.bank').wait_for()
   if turn==0:
    p.wait_for_function("document.querySelectorAll('.geo .leaflet-overlay-pane svg path').length>=150",timeout=15000)
    p.wait_for_function("document.querySelectorAll('.venuePin').length===3")
    p.locator('.house > details > summary').click()
    assert p.locator('.seatList tbody tr').count()==150
    p.locator('.finder input').fill('Grayndler')
    assert p.locator('.seatList tbody tr').count()==1
    p.locator('.finder input').fill('')
    p.locator('.house > details > summary').click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert p.locator('.localRole').count()==1
   assert 'Turn '+str(turn+1)+'/20' in p.locator('.strip').inner_text()
   assert p.locator('[data-card]').count()==9
   stops=p.locator(".house > .federalStops strong").all_text_contents()
   assert len(stops)==2
   assert "backfire risk" in p.locator(".house > .federalStops").inner_text()
   assert p.locator(".rivalNotice").is_visible()
   p.evaluate("""()=>{for(let row of document.querySelectorAll('.suit'))[...row.querySelectorAll('[data-card]')].sort((a,b)=>Number(a.querySelector('.coin').textContent)-Number(b.querySelector('.coin').textContent))[0].click()}""")
   assert not p.locator('.resolve > button').first.is_disabled()
   p.locator('.resolve > button').first.evaluate('e=>e.click()')
   p.locator('dialog.resolution[open]').wait_for()
   assert p.locator('.played > div').count()==3
   assert p.locator('.verdictBanner').count()==1
   assert p.locator('.baseReach').count()==1
   assert p.locator('.tallyBar .runningReach').count()==1
   assert p.locator('.headlineLead .sceneSvg').count()==1
   assert len(p.locator('.headlineLead .subhead').inner_text())>20
   assert p.locator('.nationalReport').count()==1
   assert stops==p.locator('.nationalReport .federalStops strong').all_text_contents()
   assert p.locator(".resolution .swingMap path").count()==150
   assert p.locator('.natSeats > div').count()==3
   assert p.locator('.govProjection').count()==1
   if p.locator('.abilityCard').count():
    p.wait_for_function("Array.from(document.querySelectorAll('.abilityCard img.lt-ph')).every(i=>i.naturalWidth>0)")
   assert p.locator('dialog.resolution').evaluate('d=>d.scrollWidth<=d.clientWidth')
   assert p.locator('.reportBody').evaluate('e=>e.scrollWidth<=e.clientWidth')
   assert p.locator('.abilityCard').evaluate_all('''cards=>cards.every(c=>
    c.querySelector('.tc-face').getBoundingClientRect().right<=c.querySelector('.abilityEffect').getBoundingClientRect().left)''')
   if turn==0:
    for selector in ['.scoreDetails','.nationalReport']:
     p.locator(selector+' > summary').click()
     assert p.locator(selector).evaluate('e=>e.open && e.scrollWidth<=e.clientWidth')
     assert p.locator('.pinnedPoll').evaluate('''e=>e.getBoundingClientRect().top>=0 &&
      e.getBoundingClientRect().bottom<=document.querySelector('.reportBody').getBoundingClientRect().top+1''')
    was_sound=p.locator('dialog.resolution .soundToggle').get_attribute('aria-pressed')
    p.locator('dialog.resolution .soundToggle').click()
    assert p.locator('dialog.resolution .soundToggle').get_attribute('aria-pressed')!=was_sound
    p.reload()
    enter()
    p.locator('dialog.resolution[open]').wait_for()
    assert p.locator('dialog.resolution .soundToggle').get_attribute('aria-pressed')!=was_sound
   if turn==2 and p.locator('dialog.resolution.scoring').count():
    p.keyboard.press('Space')
    assert p.locator('dialog.resolution.scoring').count()==0
   p.locator('.advance').click()
   if p.locator('dialog.dispatch[open]').count():
    if turn==1:
     p.reload()
     enter()
    p.wait_for_function("document.querySelector('dialog figure img')?.naturalWidth>0")
    pics.add(p.locator('dialog figure img').get_attribute('src'))
    choice=len(pics)%3
    p.locator('.story button').nth(choice).click()
    p.locator('.pressResult[open]').wait_for()
    if turn==1:
     p.reload()
     enter()
    assert p.locator('.pressResult figure img').get_attribute('src') in pics
    assert p.locator('.pressResult .decisionBox').count()==1
    assert p.locator('.pressResult .checkBanner').count()==1
    assert p.locator('.pressResult .commitmentCard').count()==(1 if choice==0 else 0)
    assert p.locator('.pressResult').evaluate('d=>d.scrollWidth<=d.clientWidth')
    p.locator('.pressResult .advance').click()
   if turn==10:
    p.locator('.strip button').click()
    pick_candidate()
    p.locator('[data-leader=jim_chalmers]').click()
    assert 'Turn 1/20' in p.locator('.strip').inner_text()
    p.locator('.strip button').click()
    pick_candidate()
    p.locator('[data-leader='+leader+']').click()
  assert len(pics) in (5,6)
  p.locator('.outcome').wait_for()
  assert not p.locator('.house > .federalStops').count()
  assert p.locator('.house details details .federalStops').count()==20
  assert 'House Results' in p.locator('.house').inner_text()
  assert p.locator('.seatList tbody tr').count()==150
  assert '20' in p.locator('.house details details summary').text_content()
  p.locator('.campaignJournal > summary').click()
  assert p.locator('.campaignJournal .journalEntry').count()==20
  p.locator('.campaignJournal .journalEntry button').first.click()
  p.locator('dialog.resolution[open]').wait_for()
  assert 'ARCHIVE' in p.locator('dialog.resolution .mast').inner_text().upper()
  p.locator('dialog.resolution .advance').click()
  assert not p.locator('dialog.resolution[open]').count()
  assert not errors,errors
  print('Passed',width,leader,len(pics))
  p.close()
 b.close()
