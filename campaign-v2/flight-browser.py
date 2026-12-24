"""Played cards must fly into the report at phone and desktop sizes, then clean up.
Usage: python3 flight-browser.py 4917 [--webkit]"""
import os,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local,start_national
with sync_playwright() as w:
 b=w.webkit.launch() if '--webkit' in sys.argv else w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in ((390,720),(320,640),(1280,720)):
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(9000);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""window.seen=[];new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)if(n.classList?.contains('flight'))seen.push(n.children.length)}).observe(document,{childList:true,subtree:true})""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  p.evaluate("localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_national_1_ALP_blues',JSON.stringify({experiment:true,party:'ALP',scenario:'blues',seed:6,orders:[]}))")
  start_national(p)
  for turn in (1,2):
   p.locator('[data-card]').first.wait_for(state='attached')
   p.evaluate("""()=>{for(const row of document.querySelectorAll('.suit')){const c=[...row.querySelectorAll('[data-card]')].sort((a,b)=>a.querySelector('.coin').textContent-b.querySelector('.coin').textContent)[0];if(c.getAttribute('aria-pressed')!=='true')c.click()}}""")
   p.locator('.endTurn').click()
   p.locator('dialog[open] .reportCard').first.wait_for()
   p.wait_for_function("!document.querySelector('.flight')")
   assert p.evaluate('seen')==[3]*turn,(width,p.evaluate('seen'))
   assert all(o=='' for o in p.evaluate("[...document.querySelectorAll('.reportCard .frame')].map(e=>e.style.opacity)"))
   p.locator('dialog[open] .commit').first.click();p.locator('dialog[open]').wait_for(state='detached')
   assert p.evaluate("[...document.querySelectorAll('.handSlot')].every(e=>e.style.visibility!=='hidden')")
  assert not errors,errors
  print(width,'flights',p.evaluate('seen'));p.close()
 b.close()
