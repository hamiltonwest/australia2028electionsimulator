"""Photographs every candidate card for the 3D packs, front and back. Run it after changing what a card says, with the repo root served: python3 card-pictures.py 4917
Leader series pictures come from their own drafts, not from here."""
import hashlib,io,json,os,sys
from PIL import Image
from playwright.sync_api import sync_playwright
C=[x for x in json.load(open('collection/catalogue.json'))['cards'] if x['kind']=='candidate' and not x.get('hidden')];O='../assets/packs/cards/'
# A few new or changed cards: --missing for the fronts that have no picture yet, then --backs --only=anne_ruston,dave_sharma
ONLY=set(','.join(a[7:] for a in sys.argv if a.startswith('--only=')).split(','))-{''}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox']);p=b.new_page(viewport={'width':1366,'height':900},device_scale_factor=6.8 if '--backs' not in sys.argv else 3,reduced_motion='reduce')
 p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play');p.evaluate('v=>localStorage.setItem("es2028_campaign_cards_v1",v)',json.dumps({'dust':0,'dustCredited':1,'opened':0,'owned':{},'betaCards':[c['id'] for c in C]}));p.reload()
 p.locator('.albumBalance').click();p.locator('.albumSwitch').click();p.wait_for_timeout(600);p.add_style_tag(content='.pocket::before,.pocket::after,.side .shade{display:none!important}');got={'candidate:'+f[:-5] for f in os.listdir(O) if f.endswith('.webp')} if '--missing' in sys.argv else set()
 p.evaluate('document.fonts.ready');p.wait_for_timeout(1500)
 for _ in range(60 if '--backs' not in sys.argv else 0):
  p.wait_for_timeout(1200)
  for e in p.locator('.side:not([inert]) .pocket.mini[data-card]').all():
   i=e.get_attribute('data-card')
   if i in got or not i.startswith('candidate:'):continue
   Image.open(io.BytesIO(e.locator('.fitCard').screenshot())).convert('RGB').resize((1020,1428),Image.LANCZOS).save(O+i[10:]+'.webp',quality=80,method=6);got.add(i)
  n=p.locator('.bdTurn.next')
  if n.is_disabled():break
  n.click()
 # The backs, turned over one at a time in the hand. A new card has no stars, so the pack adds any that were earned.
 if '--missing' in sys.argv:sys.exit()
 number={c['number']:c['id'][10:] for c in C};done=set()
 for state in [t.get_attribute('aria-label') for t in p.locator('.bdTabs button').all()]:
  if state in ('Checklist','Leader Series','Vault Legends'):continue
  p.locator(f'.bdTabs button[aria-label="{state}"]').click();p.wait_for_timeout(700);p.locator('.side:not([inert]) .pocket.mini .tcard').first.click();p.wait_for_timeout(350);first=None
  while True:
   p.locator('.inspectCard .tcard').click();p.wait_for_timeout(330);no=p.locator('.inspectCard .cr-no b').inner_text().split()[-1]
   if no==first:break
   first=first or no;who=number[no];done.add(who)
   if not ONLY or who in ONLY:Image.open(io.BytesIO(p.locator('.inspectCard .tcard').screenshot())).convert('RGB').resize((1020,1428),Image.LANCZOS).save(O+'back/'+who+'.webp',quality=74,method=6)
   p.keyboard.press('ArrowRight');p.wait_for_timeout(140)
  p.keyboard.press('Escape');p.wait_for_timeout(250)
 assert len(done)==len(C),(len(done),set(number.values())-done)
 b.close()
assert '--backs' in sys.argv or len(got)==len(C),(len(got),len(C))
print(len(C),'cards. Now run: node card-pictures.mjs')
