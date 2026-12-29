"""Test three-card turns with the static build served at the argument port."""
import os,sys
from playwright.sync_api import sync_playwright
exe='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=exe,args=['--no-sandbox'])
 for width in [1280,375]:
  p=b.new_page(viewport={'width':width,'height':850})
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(4000)
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=0')
  p.evaluate("localStorage.setItem('campaign_v2_dickson_cards_3',JSON.stringify({seed:291,version:3,revision:1,orders:[],redraw:false}))")
  p.locator('.team .commit').click()
  p.locator("[data-classic]").click()
  p.locator('.morning button').click()
  p.reload()
  p.locator('.team .commit').click()
  p.locator("[data-classic]").click()
  assert p.locator('.morning button').is_disabled()
  p.locator(".venuePin.pin0").wait_for()
  assert p.locator(".venuePin").count()==3
  p.locator(".s1 button").first.click()
  p.locator(".venuePin.pin0").press("Enter")
  assert p.locator("[data-card=rival]").get_attribute("aria-pressed")=="true"
  assert p.locator(".s1 button").first.get_attribute("aria-pressed")=="true"
  for i in range(10):
   p.locator('.bank').wait_for()
   assert p.locator('[data-card]').count()==9 and p.locator('[data-card=rival]').count()==1
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   for k in range(3):
    row=p.locator('.s'+str(k)+' button')
    choice=row.evaluate_all("es=>es.map(e=>Number(e.querySelector('.coin').textContent))")
    row.nth(choice.index(min(choice))).click()
   if i==0:
    p.wait_for_timeout(300)
    p.screenshot(path='../../hand'+str(width)+'.png',full_page=True)
   p.locator('.resolve > button').first.click()
   if p.locator('dialog[open]').count():
    if i==1:
     q=p.locator('dialog').inner_text()
     p.reload()
     p.locator('.team .commit').click()
     p.locator("[data-classic]").click()
     assert p.locator('dialog[open]').inner_text()==q
    p.locator('.story button').first.click()
  p.locator('.outcome').wait_for()
  p.locator('.outcome button').last.click()
  assert p.locator('.bank strong').inner_text()=='10'
  assert not errors, errors
  print('Passed',width)
  p.close()
 b.close()
