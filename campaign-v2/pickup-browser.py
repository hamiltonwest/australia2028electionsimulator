"""Check origin-aware card motion, return, immediate dismissal and short screens."""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height,speed in [(1440,900,'Normal'),(390,844,'Normal'),(320,568,'Fast'),(844,390,'Instant')]:
  p=b.new_page(viewport={'width':width,'height':height},has_touch=width<980)
  p.set_default_timeout(10000)
  p.route('https://**',lambda r:r.abort())
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script(f"localStorage.campaign_v2_dispatch_speed='{speed}';localStorage.campaign_v2_menu_pan='off'")
  p.add_init_script("""window.lifts=[]
  const animate=Element.prototype.animate
  Element.prototype.animate=function(frames,options){
   if(this.matches('.inspectLift'))lifts.push({frames,duration:options.duration})
   return animate.call(this,frames,options)
  }""")
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1')
  p.get_by_role('button',name='Binder',exact=True).click()
  p.wait_for_timeout(1300)
  p.locator('.bdTabs button',has_text='VIC').click()
  p.wait_for_timeout(1500)
  face=p.locator('.side:not([inert]) .pocket.mini .tcard').first
  def pick():
   if width<980:face.tap()
   else:face.click()
  pick()
  viewer=p.locator('.inspectCard[open]')
  viewer.wait_for()
  assert viewer.locator('button:not(.tcard)').count()>=1
  assert p.locator('.pocket .interactiveCard[data-lifted]').evaluate('e=>getComputedStyle(e).opacity==="0"')
  p.wait_for_timeout(400)
  assert viewer.evaluate('''e=>{
   const face=e.querySelector('.tc-front')
   for(let n=face.parentElement;n&&n!==e;n=n.parentElement)if(getComputedStyle(n).overflow!=='visible')return false
   const r=e.querySelector('.tcard').getBoundingClientRect()
   const peak=r.height*(1100/(1100-170))
   const mid=(r.top+r.bottom)/2
   return mid-peak/2>=4 && mid+peak/2<=innerHeight-4 && e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1
  }''')
  card=viewer.locator('.tcard')
  if width<980:card.tap()
  else:card.click()
  p.wait_for_timeout(120)
  assert viewer.evaluate('''e=>{
   const r=e.querySelector('.tc-front,.tc-back').getBoundingClientRect()
   return r.top>=0 && r.bottom<=innerHeight
  }''')
  p.wait_for_timeout(380)
  assert viewer.locator('.flipped').count()>=1
  box=card.bounding_box()
  outside_x=max(6,box['x']-12) if box['x']>18 else 6
  outside_y=max(6,box['y']-10) if box['y']>16 else 6
  if width<980:p.touchscreen.tap(outside_x,outside_y)
  else:p.mouse.click(outside_x,outside_y)
  viewer.wait_for(state='detached')
  assert p.locator('[data-lifted]').count()==0
  lifts=p.evaluate('lifts')
  if speed=='Instant':assert not lifts
  else:
   assert len(lifts)==2 and lifts[0]['duration']==(330 if speed=='Normal' else 132)
   for frame in (lifts[0]['frames'][0],lifts[1]['frames'][-1]):
    assert 'translate(' in frame['transform'] and 'scale(' in frame['transform'],frame
  pick()
  viewer.wait_for()
  p.keyboard.press('Escape')
  viewer.wait_for(state='detached')
  assert not errors,errors
  print(width,speed,'OK',flush=True)
  p.close()
 b.close()
