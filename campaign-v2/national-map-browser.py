"""Exercise a non-default HQ, resume and verify both leaders."""
import sys
from betastart import seed_collection
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,party in [(1280,'ALP'),(390,'COA')]:
  p=b.new_page(viewport={'width':width,'height':800},reduced_motion='reduce')
  p.set_default_timeout(15000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e.stack) or print(e.stack,flush=True))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  if party=='COA':seed_collection(p)
  def select():
   p.locator('.bd-role [data-mode=national]').click()
   p.locator(f'.bd-ticket[data-party={party}]').click()
   if width<980:
    p.locator('.bd-steps button').nth(2).click()
    p.wait_for_timeout(450)
  select()
  p.locator('.bd-bases button',has_text='Brisbane').click()
  def enter():
   p.locator('.bd-dock .bd-start' if width<980 else '.bd-race .bd-start').click()
   p.locator('.basePin').wait_for(state='attached')
   assert 'Brisbane' in p.locator('.basePin').get_attribute('title')
   p.locator('.planePin').wait_for(state='attached')
  enter()
  p.reload()
  select()
  assert p.locator('.bd-bases [aria-checked=true]').inner_text().lower()=='brisbane'
  assert p.locator('.bd-bases button:enabled').count()==6
  enter()
  p.wait_for_timeout(650)
  p.screenshot(path=f'/tmp/hq{width}.png')
  key=p.evaluate("""party=>Object.keys(localStorage).find(k=>k.includes('campaign_national_1_'+party))""",party)
  p.evaluate("""key=>{const s=JSON.parse(localStorage[key]);s.seed=6;localStorage[key]=JSON.stringify(s)}""",key)
  p.reload()
  select()
  enter()
  for turn in range(8):
   p.locator('[data-card]').first.wait_for(state='attached')
   p.evaluate("""()=>{for(const row of document.querySelectorAll('.suit')){const c=[...row.querySelectorAll('[data-card]')].sort((a,b)=>a.querySelector('.coin').textContent-b.querySelector('.coin').textContent)[0];if(c.getAttribute('aria-pressed')!=='true')c.click()}}""")
   p.locator('.endTurn').click()
   p.locator('dialog[open] .commit').first.click()
   p.locator('dialog[open]').wait_for(state='detached')
  assert p.evaluate('key=>JSON.parse(localStorage[key]).orders.length',key)==8,errors
  p.locator('.htvEvent').wait_for()
  assert p.locator('.htvDeal').count()==3 and p.locator('.htvcard').count()==1
  assert p.locator('.htvSheet').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.locator('.htvDeal').nth(1).click()
  # On the Coalition card, demoting One Nation restores the original order but breaks the swap.
  p.locator('[data-mv="1"][data-k="0"]').click()
  p.locator('.htvWarn').wait_for()
  assert p.locator('.htvPrint').is_disabled()
  p.locator('.htvrs').click()
  p.locator('.htvWarn').wait_for(state='detached')
  p.screenshot(path=f'/tmp/print{width}.png')
  p.locator('.htvPrint').click()
  p.locator('.planePin').wait_for(state='attached')
  saved=p.evaluate('key=>JSON.parse(localStorage[key])',key)
  assert saved['ticket']['deal']==('greens' if party=='ALP' else 'onenation')
  assert len(saved['orders'])==8
  p.reload()
  select()
  assert p.locator('.bd-bases button:enabled').count()==1
  enter()
  assert not p.locator('.htvEvent').count()
  assert not errors,errors
  print(width,party,'HQ, day 8 and reload OK',flush=True)
  p.close()
 b.close()
