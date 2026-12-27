"""N1.1: pairs, prices and place names on the hand. Every tap order gives the same plan, and two quick End Turn taps play one day.
Usage: python3 n1-browser.py 4917"""
import itertools,json,os,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local
# Seed 1274 deals a Town Hall with the rival there, a Community Forum, a Listening Session and Volunteers.
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(320,640),(844,390)]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.set_default_timeout(12000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  key=p.evaluate("""()=>{const k='beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_v2_7_blues_Dickson_ali_france_anthony_albanese'
   localStorage.setItem(k,JSON.stringify({experiment:true,version:3,revision:1,leader:'anthony_albanese',nominee:'ali_france',orders:[],seed:1274,redraw:false}));return k}""")
  start_local(p)
  tap=lambda c:p.locator(f'[data-card={c}]').evaluate('e=>e.click()')
  chosen=lambda:p.locator('[data-card][aria-pressed=true]').count()
  # Before any tap: both signature pairs are named, and the place is still printed beside the hint.
  assert 'Taking the Fight to Them' in p.locator('.planOutcome').text_content()
  hall=p.locator('[data-card=hall]')
  assert p.locator('.handSlot:has([data-card=hall]) .cardTab .ribbon').count()==1 and 'Town Hall' in hall.locator('.siteTag').text_content()
  p.locator('.pairsButton').click();sheet=p.locator('.pairSheet[open]')
  assert 'Packed Hall' in sheet.inner_text() and 'Needs Reply to Residents' in sheet.inner_text()
  assert p.evaluate("()=>document.querySelector('.pairSheet').scrollWidth<=document.querySelector('.pairSheet').clientWidth+1")
  p.keyboard.press('Escape');assert chosen()==0
  results=set()
  for order in itertools.permutations(['hall','forum','volunteers']):
   for c in order:tap(c)
   p.wait_for_function("()=>document.querySelectorAll('[data-card][aria-pressed=true]').length===3")
   details=p.locator('.planDetails').text_content()
   assert 'its' in details and 'Packed Hall also fits' in details and '10 of 10 stamina' in details,details
   results.add(details)
   # A swap keeps the place and says what is lost.
   if width<=980:
    note=p.locator('[data-card=office] .swapNote');assert 'Lose Taking the Fight to Them' in note.text_content()
    assert p.locator('[data-card=office] .siteTag').count()==1
   for _ in range(3):p.locator('.planUndo').evaluate('e=>e.click()')
   # Undo keeps one step, so start again from a clean desk.
   if chosen():
    p.reload();start_local(p) if p.locator('.bd-ticket').count() else p.locator('.cdesk [data-card]').first.wait_for()
  assert len(results)==1,results
  for c in ('hall','forum','volunteers'):tap(c)
  p.locator('.endTurn').evaluate('e=>{e.click();e.click()}')
  p.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).orders.length>0",arg=key);p.wait_for_timeout(800)
  assert len(json.loads(p.evaluate('k=>localStorage.getItem(k)',key))['orders'])==1
  assert not errors,errors
  print(width,height,'passed');p.close()
 b.close()
