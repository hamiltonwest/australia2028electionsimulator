"""Buy, tear, pull, turn and finish real packs in the 3D scene, on a phone and a computer. Pass a folder to keep pictures."""
import json,sys
from playwright.sync_api import sync_playwright
K='es2028_campaign_cards_v1';out=sys.argv[2] if len(sys.argv)>2 else None
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 for width,height in ((390,780),(1280,760)):
  p=b.new_page(viewport={'width':width,'height':height},has_touch=width<900);p.set_default_timeout(60000);errors=[];n=[0]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True));p.on('requestfailed',lambda r:None);p.on('response',lambda r:errors.append(r.url) if r.status==404 and 'packs/' in r.url else None)
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  p.evaluate('([k,v])=>localStorage.setItem(k,v)',[K,json.dumps({'dust':0,'dustCredited':1,'opened':0,'bonusPacks':5,'owned':{},'legendDry':0})]);p.reload()
  wallet=lambda:p.evaluate('k=>JSON.parse(localStorage.getItem(k))',K)
  def shot(name):
   if out:p.screenshot(path=f'{out}/{name}-{width}.png')
  def enter():
   p.locator('.albumBalance').click();p.locator('.packPick button').click()
  enter();tiles=p.locator('.dtShelf .dtTile .dtBuy');tiles.nth(0).click();p.wait_for_timeout(900);tiles.nth(1).click();p.wait_for_timeout(900)
  p.locator('.dtBag').click();p.wait_for_timeout(500);shot('0-cart');p.locator('.dtBox .dtBuy').click()
  p.locator('.packStage[open] iframe').wait_for();f=next(x for _ in range(200) for x in [next((g for g in p.frames if '/packs/open/' in g.url),None)] if x or p.wait_for_timeout(100))
  f.wait_for_function("window.scene3d?.mode==='hold'&&document.querySelector('#load').classList.contains('gone')",timeout=90000);p.wait_for_timeout(1500);shot('1-pack')
  # Nothing is spent until the foil gives, and what was fetched is what comes out.
  assert not wallet().get('opened') and 'betaOpening' not in wallet()
  f.wait_for_function('scene3d.cards().length===4');guess=f.evaluate('scene3d.cards().map(c=>c.info.id)')
  f.locator('#main').click();f.wait_for_function("scene3d.mode==='pull'",timeout=60000)
  w1=wallet();assert w1['opened']==1 and [i['id'] for i in w1['betaOpening']['items']]==guess,(guess,w1.get('betaOpening'))
  p.wait_for_timeout(700);shot('2-torn')
  # Leave halfway. The same cards are waiting in a torn pack.
  f.locator('#shut').click();p.locator('.packStage').wait_for(state='detached');p.reload();enter();p.wait_for_timeout(500);shot('2b-shop');p.locator('.dtOpen').click()
  f=next(x for _ in range(200) for x in [next((g for g in p.frames if '/packs/open/' in g.url),None)] if x or p.wait_for_timeout(100))
  f.wait_for_function("window.scene3d?.mode==='pull'",timeout=90000);assert f.evaluate('scene3d.cards().map(c=>c.info.id)')==guess and wallet()['opened']==1
  p.wait_for_timeout(900);shot('3-resumed');f.locator('#main').click();f.wait_for_function("scene3d.mode==='reveal'")
  for i in range(4):
   p.wait_for_timeout(700);f.locator('#main').click();f.wait_for_function(f'scene3d.cards()[{i}].turned===1',timeout=60000);p.wait_for_timeout(700);shot(f'4-card{i}')
   # Tapping the card shows its own back, not the plain one.
   if i in (0,3):
    f.wait_for_function(f'!!scene3d.cards()[{i}].real',timeout=30000);f.evaluate('scene3d.turn()');p.wait_for_timeout(1500);shot(f'4-back{i}');f.evaluate('scene3d.turn()');p.wait_for_timeout(500)
   f.locator('#main').click()
  f.wait_for_function("scene3d.mode==='spread'");p.wait_for_timeout(1500);shot('5-all');assert 'betaOpening' not in wallet()
  assert 'Dust' in f.locator('#say p').inner_text() and f.locator('#main').inner_text()=='See in Binder'
  f.locator('#main').click();p.locator('.binderDesk[open]').wait_for();p.wait_for_timeout(3000);shot('6-binder')
  p.get_by_role('button',name='Close binder').click();p.wait_for_timeout(500)
  # A run of packs goes straight on to the next one.
  if p.locator('.albumX').is_visible():p.locator('.albumX').click()
  enter();p.locator('.dtBag').click();p.wait_for_timeout(400)
  if p.get_by_role('button',name='One more').count():p.get_by_role('button',name='One more').first.click()
  p.locator('.dtBox .dtBuy').click();f=next(x for _ in range(200) for x in [next((g for g in p.frames if '/packs/open/' in g.url),None)] if x or p.wait_for_timeout(100))
  f.wait_for_function("window.scene3d?.mode==='hold'",timeout=90000);p.wait_for_timeout(800);f.locator('#main').click();f.wait_for_function("scene3d.mode==='pull'",timeout=60000);p.wait_for_timeout(600);f.locator('#main').click();f.wait_for_function("scene3d.mode==='reveal'")
  for i in range(4):p.wait_for_timeout(700);f.locator('#main').click();f.wait_for_function(f'scene3d.cards()[{i}].turned===1',timeout=60000);p.wait_for_timeout(500);f.locator('#main').click()
  f.wait_for_function("scene3d.mode==='spread'");p.wait_for_timeout(500);assert f.locator('#main').inner_text().startswith('Next Pack'),f.locator('#main').inner_text()
  f.locator('#main').click();f.wait_for_function("scene3d.mode==='hold'",timeout=90000);p.wait_for_timeout(900);shot('7-next');assert wallet()['opened']==2
  p.keyboard.press('Escape');p.locator('.packStage').wait_for(state='detached');assert wallet()['opened']==2
  assert not errors,errors
  print(width,'3D packs OK',flush=True);p.close()
 b.close()
