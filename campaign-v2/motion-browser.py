from playwright.sync_api import sync_playwright
import os,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width in (1280,375):
  p=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce' if width==375 else 'no-preference')
  p.set_default_timeout(9000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""window.deals=0
  const animate=Element.prototype.animate
  Element.prototype.animate=function(...args){
   if(this.matches('.handSlot'))deals++
   return animate.apply(this,args)
  }""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=0')
  def enter():
   p.locator('.nationalStart').click()
   p.locator('[data-role=ALP] button').click()
  enter()
  def deals(n):
   assert p.evaluate('window.deals')==(n if width==1280 else 0)
  deals(9)
  p.evaluate("""()=>{for(const row of document.querySelectorAll('.suit')){
   const cards=[...row.querySelectorAll('[data-card]')]
   cards.sort((a,b)=>+a.querySelector('.coin').textContent-Number(b.querySelector('.coin').textContent))[0].click()
  }}""")
  for k in range(3):p.locator('.s'+str(k)+' .holdButton').first.evaluate('e=>e.click()')
  p.locator('.resolve > button').first.click()
  p.locator('.bulletin[open]').wait_for()
  assert p.locator(".bulletin .swingMap path").count()==150
  assert p.locator('.tripCards>div').count()==3
  if width==1280:
   p.locator('.bulletin .revealControl').click()
   assert not p.locator('.bulletin.revealing').count()
   original=p.locator('.bulletinBody').inner_text()
   p.locator('.bulletin .revealControl').click()
   p.locator('.bulletin.revealing').wait_for()
   p.locator('.bulletin .commit').focus()
   p.keyboard.press('Space')
   assert p.locator('.bulletinBody').inner_text()==original
   p.locator('.footerControls select').select_option('Fast')
  else:assert not p.locator('.bulletin.revealing').count()
  deals(9)
  p.locator('.bulletin .commit').click()
  assert p.locator('.carried').count()==3
  deals(15)
  p.locator('.nationalJournal summary').click()
  p.locator('.nationalJournal button').first.click()
  p.locator('.bulletin .commit').click()
  deals(15)
  p.reload()
  enter()
  deals(0)
  assert not errors,errors
  print('Passed',width)
  p.close()
 b.close()
