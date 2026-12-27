"""Talks after a hung national result: sign, offer half, reload mid-talks, finish, and the same government in the article.
Usage: python3 talks-browser.py 4917 [--shots folder]"""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_national
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
save=json.loads((Path(__file__).parent/'talks.fixture.json').read_text())
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(320,640)]:
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play');p.locator('.bd-ticket').first.wait_for(state='attached')
  p.evaluate("s=>localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_national_1_ALP_blues_newrules',JSON.stringify(s))",save)
  start_national(p,'ALP','New Rules Preview');p.locator('.natNight .nSkipBtn').click();p.locator('.talks').wait_for()
  wiki=p.get_by_role('button',name='Wikipedia');assert wiki.is_disabled() and p.locator('.natTitle').inner_text()=='Hung Parliament'
  def fits():
   bad=p.evaluate("()=>[...document.querySelectorAll('.talks li,.talks button,.talks p,.talks b,.talks small,.talks span')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'||parseFloat(getComputedStyle(e).fontSize)<12||e.tagName==='BUTTON'&&r.height<44)}).map(e=>e.textContent)")
   assert not bad and p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),bad
  def shot(n):
   if shots:p.locator('.talks').evaluate('e=>e.scrollIntoView()');p.wait_for_timeout(500);p.screenshot(path=f'{shots}/{n}_{width}.png')
  fits();shot('start')
  p.locator('.tkOffers button:enabled').first.click();p.locator('.tkLast').wait_for();line=p.locator('.tkLast').inner_text();fits();shot('mid')
  p.reload();start_national(p,'ALP','New Rules Preview');p.locator('.tkLast').wait_for();assert p.locator('.tkLast').inner_text()==line
  p.get_by_role('button',name='Go Into Opposition').click();p.get_by_role('button',name='Keep Talking').click()
  for _ in range(9):
   if 'Minority' in p.locator('.natTitle').inner_text():break
   p.locator('.tkOffers button:enabled').last.click();p.wait_for_timeout(150)
  title=p.locator('.natTitle').inner_text();assert 'Forms a Minority Government' in title and not p.locator('.tkOffers').count();fits();shot('end')
  wiki.click();p.locator('.wikiPage:visible').wait_for();f=p.frame_locator('iframe.wikiPage');f.locator('#story p').first.wait_for();text=f.locator('#story').inner_text()
  who=title.split(' Forms')[0];assert who+' formed a minority government' in text,text[:600]
  assert not errors,errors;print(width,'passed',title,'|',line);p.close()
