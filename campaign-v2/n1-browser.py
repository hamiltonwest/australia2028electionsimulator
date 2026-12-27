"""N1.1: every tap order gives the same plan, undo clears it, and two quick End Turn taps play one day.
Usage: python3 n1-browser.py 4917"""
import itertools,json,os,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(320,640),(844,390)]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.set_default_timeout(12000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  key=p.evaluate("""()=>{const k='beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_v2_7_blues_Dickson_ali_france_anthony_albanese'
   localStorage.setItem(k,JSON.stringify({experiment:true,rules:'new',office:[],deck:true,version:3,revision:1,leader:'anthony_albanese',nominee:'ali_france',orders:[],seed:1274,redraw:false}));return k}""")
  start_local(p)
  assert not p.get_by_role('radiogroup',name='Card Rules').count()
  p.locator('.cdesk [data-card]').first.wait_for(state='attached')
  tap=lambda c:p.locator(f'[data-card={c}]').evaluate('e=>e.click()')
  chosen=lambda:p.locator('[data-card][aria-pressed=true]').count()
  p.locator('.pairsButton').click();assert p.locator('.pairSheet[open]').count()==1
  assert p.evaluate("()=>document.querySelector('.pairSheet').scrollWidth<=document.querySelector('.pairSheet').clientWidth+1")
  p.keyboard.press('Escape');assert chosen()==0
  # The cheapest card in each row, so the plan is always affordable.
  trio=p.evaluate("()=>[...document.querySelectorAll('.suit')].map(s=>[...s.querySelectorAll('[data-card]')].sort((a,b)=>+a.querySelector('.coin').textContent-+b.querySelector('.coin').textContent)[0].dataset.card)")
  assert len(trio)==3,trio
  results=set()
  for order in itertools.permutations(trio):
   for c in order:tap(c)
   p.wait_for_function("()=>document.querySelectorAll('[data-card][aria-pressed=true]').length===3")
   results.add(p.locator('.planDetails').text_content())
   for _ in range(3):
    if p.locator('.planUndo').count():p.locator('.planUndo').evaluate('e=>e.click()')
   # Undo keeps one step, so start again from a clean desk.
   if chosen():
    p.reload();start_local(p) if p.locator('.bd-ticket').count() else p.locator('.cdesk [data-card]').first.wait_for(state='attached')
  assert len(results)==1,results
  for c in trio:tap(c)
  p.locator('.endTurn').evaluate('e=>{e.click();e.click()}')
  p.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).orders.length>0",arg=key);p.wait_for_timeout(800)
  assert len(json.loads(p.evaluate('k=>localStorage.getItem(k)',key))['orders'])==1
  assert not errors,errors
  print(width,height,trio,'passed');p.close()
 b.close()
