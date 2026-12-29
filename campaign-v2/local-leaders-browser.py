"""Local alternatives without owning their default leaders, plus the independent adviser."""
import json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from betastart import _go
cases={'Wide Bay':'david_littleproud','Ryan':'adam_bandt','Farrer':'barnaby_joyce',
       'Bradfield':'monique_ryan','Canning':'andrew_hastie','Bowman':'andrew_hastie'}
cards=json.loads(Path('collection/catalogue.json').read_text())['cards']
owned=[c['id'] for c in cards if c.get('seat') in cases or c['id'] in {'leader:'+i for i in cases.values()}]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390):
  p=b.new_page(viewport={'width':width,'height':800},has_touch=width<980,reduced_motion='reduce')
  p.set_default_timeout(15000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("localStorage.setItem('campaign_v2_pack_editions_1',JSON.stringify("+json.dumps(owned)+"))")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  for seat,leader in cases.items():
   if width<980:
    p.locator('.bd-steps button').first.click()
    p.wait_for_function("document.querySelector('.bd-cols').scrollLeft<2")
   p.locator(f'.bd-ticket.ready[data-seat="{seat}"]').click()
   if width<980:p.wait_for_function("()=>{const el=document.querySelector('.bd-cols');return Math.abs(el.scrollLeft-el.clientWidth)<2}")
   choice=p.locator(f'.bd-pick button[data-leader="{leader}"]').first
   # Taylor comes with everyone's first card, so Coalition seats open with him until someone else is picked.
   first={'Bradfield':'campaign_manager','Wide Bay':'angus_taylor','Canning':'angus_taylor'}.get(seat)
   if first:
    assert p.locator(f'.bd-pick button[data-leader={first}]').first.get_attribute('aria-pressed')=='true',seat
    choice.click()
   assert choice.get_attribute('aria-pressed')=='true',seat
   print(width,seat,leader,flush=True)
  p.wait_for_timeout(500)
  p.screenshot(path=f'/tmp/leaders{width}.png')
  _go(p)
  p.locator('.topBar').wait_for()
  p.wait_for_function("Object.keys(localStorage).some(k=>k.includes('Bowman')&&k.includes('andrew_hastie'))")
  assert not errors,errors
  p.close()
 b.close()
