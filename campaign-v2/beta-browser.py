"""Test the homepage link, same-build resume and next-build reset."""
from playwright.sync_api import sync_playwright
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local,start_national
import sys, os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,mode in [(375,'local'),(1280,'national')]:
  p=b.new_page(viewport={'width':width,'height':800},reduced_motion='reduce')
  p.set_default_timeout(9000)
  p.route('https://**',lambda r:r.abort())
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/')
  link=p.locator('.fr-beta a')
  assert link.is_visible() and link.bounding_box()['y']<740
  link.click()
  assert p.url.endswith('/campaign-build/?effects=1')
  p.get_by_role('button',name='Play',exact=True).click()
  p.locator('.bd-bar').wait_for()
  def enter():
   start_national(p) if mode=='national' else start_local(p,'Corio')
   p.locator('.topBar').wait_for()
  def key():
   return p.evaluate("""()=>Object.keys(localStorage).find(k=>k.startsWith('beta_'+document.querySelector('meta[name=campaign-build]').content+'_'))""")
  enter()
  old=key()
  assert old
  p.evaluate("""k=>{const save=JSON.parse(localStorage.getItem(k));save.seed=777;localStorage.setItem(k,JSON.stringify(save))}""",old)
  p.reload()
  enter()
  assert key()==old and p.evaluate("k=>JSON.parse(localStorage.getItem(k)).seed",old)==777
  def update(r):
   response=r.fetch()
   r.fulfill(response=response,body=response.text().replace('name="campaign-build" content="','name="campaign-build" content="next-'))
  p.route('**/campaign-build/?effects=1',update)
  p.reload()
  enter()
  assert key()!=old and key().startswith('beta_next-')
  print(mode,'passed')
 b.close()
