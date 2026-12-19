from playwright.sync_api import sync_playwright
import os,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,party in [(1280,'ALP'),(375,'COA')]:
  p=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
  p.set_default_timeout(7000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/')
  def enter():
   p.locator('.nationalStart').click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.wait_for_function("Array.from(document.querySelectorAll('.lt-ph')).every(i=>i.naturalWidth)")
   p.locator('[data-role='+party+'] button').click()
  enter()
  for turn in range(20):
   assert 'Turn '+str(turn+1)+'/20' in p.locator('.strip').inner_text()
   assert p.locator('.brief select option').count()==150
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('.brief select').select_option(index=turn)
   p.locator('.order').nth(2 if turn%3==0 else 0).click()
   p.locator('.brief .commit').click()
   if turn==1:
    p.reload()
    enter()
  assert 'Election night' in p.locator('.strip').inner_text()
  assert p.locator('.seatList tbody tr').count()==150
  assert p.locator('.house .federalStops').count()==20
  assert not errors,errors
  print('Passed',party,width)
  p.close()
 b.close()
