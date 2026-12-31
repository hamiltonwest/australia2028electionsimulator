"""Check fresh beta ownership, binder inspection, pack grants and campaign gating."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in (1366,390,320):
  p=b.new_page(viewport={'width':width,'height':800},reduced_motion='reduce',has_touch=width<980)
  p.set_default_timeout(10000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True))
  # This fixture checks the original Corio collection and its binder layout.
  p.add_init_script("""if(!localStorage.getItem('campaign_v2_pack_editions_1'))localStorage.setItem('campaign_v2_pack_editions_1','["candidate:richard_marles"]')""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  start=p.locator('.bd-race .bd-start')
  assert p.locator('.bd-ticket.ready').wait_for(state='attached') is None
  assert p.locator('.bd-ticket.ready').get_attribute('data-seat')=='Corio' and start.is_enabled()
  p.locator('.albumBalance').click()
  assert '3 / 335' in p.locator('.albumTotals').inner_text()
  p.locator('.albumSwitch').click()
  grid=p.locator('.binderGrid')
  desk=p.locator('.binderDesk[open]');desk.wait_for()
  assert '3 of 335' in p.locator('.bdTop h2').inner_text() and 'Vault' not in p.locator('.bdContents').inner_text()
  page=p.locator('.side:not([inert])')
  p.locator('.bdTabs button').first.click()
  p.locator('.side:not([inert]) .ckOpen').first.click();assert p.locator('.ckViewer .ckState li').count()==216;p.locator('.ckViewer nav button').nth(1).click();assert p.locator('.ckViewer .ckSeries').count()==16 and p.evaluate("(e=>e.scrollWidth<=e.clientWidth+1)(document.querySelector('.ckViewer'))");p.keyboard.press('Escape')
  p.locator('.bdTabs button').nth(1).click()
  assert 'True Believers' in p.locator('.bdTop h2').inner_text() and page.locator('.gap').count()>=9
  p.locator('.bdTabs button[aria-label=Victoria]').click()
  assert 'Victoria' in p.locator('.bdTop h2').inner_text()
  # Sleeves keep the card's own shape, with one even margin.
  gaps=p.evaluate('''()=>{const s=document.querySelector('.side:not([inert]) .pocket').getBoundingClientRect(),m=parseFloat(getComputedStyle(document.querySelector('.binderDesk')).getPropertyValue('--m'));return Math.abs((s.width-2*m)/(s.height-2*m)-340/475)}''')
  assert gaps<.012,gaps
  assert page.locator('.pocket.mini .tc-art.cork').count()==1
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  p.screenshot(path=f'/tmp/binder{width}.png')
  page.locator('.pocket.mini .tcard').first.click();p.locator('.inspectFoot button[aria-pressed]').click();p.keyboard.press('Escape')
  assert page.locator('.starStick').count()==1
  p.get_by_role('button',name='Find').click()
  p.locator('[aria-label="Collection status"]').select_option('stars')
  assert '1 found' in p.locator('.bdFindFoot').inner_text()
  p.locator('[aria-label="Collection status"]').select_option('missing')
  p.locator('[aria-label="Search binder"]').fill('Bjelke');assert '0 found' in p.locator('.bdFindFoot').inner_text()
  p.locator('[aria-label="Search binder"]').fill('Grayndler')
  p.get_by_role('button',name='Show Pages').click()
  page.locator('.gap').click()
  slip=p.locator('.orderSlip');assert 'NSW Pack' in slip.inner_text() and '10,000' in slip.inner_text() and p.locator('.slipBuy').is_disabled()
  p.get_by_text('Look at the Card').click()
  p.locator('.inspectCard[open] .tcard').click()
  assert 'Uncollected' in p.locator('.inspectCard').inner_text()
  p.keyboard.press('Escape');p.keyboard.press('Escape')
  # Buying takes the Dust and fills the sleeve.
  p.evaluate("()=>{const k='es2028_campaign_cards_v1',w=JSON.parse(localStorage[k]??'{}');localStorage[k]=JSON.stringify({owned:{},...w,dust:12000,dustCredited:1})}")
  p.reload();p.locator('.albumBalance').click();p.locator('.albumSwitch').click();p.get_by_role('button',name='Find').click();p.locator('[aria-label="Search binder"]').fill('Bean');p.get_by_role('button',name='Show Pages').click()
  before=p.evaluate("JSON.parse(localStorage.es2028_campaign_cards_v1).dust")
  page.locator('.gap').first.click();price=int(p.locator('.slipPrice b').inner_text().replace(',',''));p.locator('.slipBuy').click()
  page.locator('.pocket.mini').first.wait_for()
  assert p.evaluate("JSON.parse(localStorage.es2028_campaign_cards_v1).dust")==before-price
  p.get_by_role('button',name='Close binder').click()
  p.locator('.albumX').click()
  p.locator('.bd-ticket[data-seat=Grayndler]').click()
  assert start.is_disabled()
  assert 'NSW Pack' in p.locator('.bd-sub').inner_text()
  p.locator('.bd-role [data-mode=national]').click()
  assert start.is_enabled()
  if width<980:p.locator('.bd-steps button').first.click()
  p.locator('[data-party=COA].bd-ticket').click()
  assert start.is_enabled()
  p.evaluate("""localStorage.setItem('campaign_v2_pack_editions_1',JSON.stringify(['candidate:anthony_albanese','leader:angus_taylor']))""")
  p.reload()
  p.locator('.bd-ticket.ready[data-seat=Grayndler]').click()
  assert start.is_enabled()
  p.locator('.bd-role [data-mode=national]').click()
  if width<980:p.locator('.bd-steps button').first.click()
  p.locator('[data-party=COA].bd-ticket').click()
  assert start.is_enabled()
  assert not errors
  print(width,'binder and locks OK',flush=True)
  p.close()
 b.close()
