"""Exercise the three pins, a signature combo, redraw and reload in fresh profiles."""
from playwright.sync_api import sync_playwright
import os,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width in (1280,375,320):
  p=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce' if width!=1280 else 'no-preference')
  p.set_default_timeout(8000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""window.deals=[]
  const animate=Element.prototype.animate
  Element.prototype.animate=function(...args){
   if(this.matches('.handSlot'))deals.push(this.querySelector('[data-card]').dataset.card)
   return animate.apply(this,args)
  }""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=0')
  p.evaluate("""localStorage.setItem('campaign_v2_7_tight_Dickson_ali_france_anthony_albanese',JSON.stringify({version:3,revision:1,leader:'anthony_albanese',nominee:'ali_france',orders:[],seed:0,redraw:false}))""")
  def enter():
   for selector in ['.team .commit','[data-nominee]','[data-leader]']:
    p.locator(selector).first.click()
  def card(name):return p.locator('[data-card='+name+']')
  def pin(name):card(name).locator('..').locator('.holdButton').click()
  enter()
  pin('forum')
  pin('photo')
  assert p.locator('.pinned').count()==1
  card('photo').click()
  assert not p.locator('.pinned').count()
  for name in ['rival','forum','volunteers']:card(name).click()
  assert 'Taking the Fight' in p.locator('.resolve').inner_text()
  p.locator('.compareButton').click()
  assert p.locator('.swapList button').count()==6
  p.locator('.swapList button').filter(has_text='Volunteer Drivers').first.click()
  assert card('drivers').get_attribute('aria-pressed')=='true'
  card('volunteers').click()
  for name in ['tv','radio','drivers']:pin(name)
  assert '6 new' in p.locator('.pinCount').inner_text()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if width<980:
   p.locator('.boardViews button').last.click()
   assert p.locator('[data-card]:visible').count()==6
  p.locator('.resolve > button').first.click()
  p.locator('.advance').click()
  if width<980:
   assert p.locator('[data-card]:visible').count()==9
  def carried():
   return p.locator('.carried [data-card]').evaluate_all('es=>es.map(e=>e.dataset.card)')
  assert carried()==['tv','radio','drivers']
  assert p.evaluate('deals.length')==(6 if width==1280 else 0)
  card('radio').click()
  p.locator('.morning button').click()
  assert carried()==['tv','radio','drivers']
  assert card('radio').get_attribute('aria-pressed')=='true'
  deals=p.evaluate('deals')
  assert len(deals)==(11 if width==1280 else 0)
  assert set(deals).isdisjoint(carried())
  p.reload()
  enter()
  assert carried()==['tv','radio','drivers']
  assert not p.locator('.carried .holdButton').count()
  assert not p.evaluate("deals.length")
  assert not errors,errors
  print('Passed',width)
  p.close()
 b.close()
